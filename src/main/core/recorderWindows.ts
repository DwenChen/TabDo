import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { app, desktopCapturer, screen } from 'electron'

export interface RecorderWindowTarget {
  id: string
  hwnd: number
  name: string
  x: number
  y: number
  width: number
  height: number
}

interface RawWindowRect {
  id: number
  x: number
  y: number
  width: number
  height: number
}

// 使用 DWM 可见边界并过滤虚拟桌面/挂起窗口（DWMWA_CLOAKED=14），保持与系统真实前后层级一致。
const ENUMERATE_WINDOWS_SCRIPT = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Collections.Generic;
public static class TabDoRecorderWindows {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] static extern IntPtr GetTopWindow(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint command);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT rect);
  [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out RECT rect, int size);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out int value, int size);
  public class Entry { public long id; public int x, y, width, height; }
  public static Entry[] List() {
    SetThreadDpiAwarenessContext(new IntPtr(-4));
    var list = new List<Entry>();
    var seen = new HashSet<long>();
    for (var h = GetTopWindow(IntPtr.Zero); h != IntPtr.Zero && seen.Add(h.ToInt64()); h = GetWindow(h, 2)) {
      if (!IsWindowVisible(h) || IsIconic(h)) continue;
      int cloaked = 0;
      if (DwmGetWindowAttribute(h, 14, out cloaked, 4) == 0 && cloaked != 0) continue;
      RECT rect;
      if (DwmGetWindowAttribute(h, 9, out rect, Marshal.SizeOf(typeof(RECT))) != 0 && !GetWindowRect(h, out rect)) continue;
      if (rect.Right <= rect.Left || rect.Bottom <= rect.Top) continue;
      list.Add(new Entry { id = h.ToInt64(), x = rect.Left, y = rect.Top, width = rect.Right - rect.Left, height = rect.Bottom - rect.Top });
    }
    return list.ToArray();
  }
}
"@
[Console]::WriteLine((ConvertTo-Json -Depth 4 -Compress -InputObject @([TabDoRecorderWindows]::List())))
`

/**
 * 解析 desktopCapturer 窗口源中的原生 HWND 数值。
 * @param sourceId 形如 `window:123456:0` 的来源标识。
 * @returns 有效句柄整数；非窗口或无效时返回空值。
 */
function parseWindowHandle(sourceId: string): number | null {
  const match = /^window:(\d+)/.exec(sourceId)
  if (!match) return null
  const handle = Number(match[1])
  return Number.isSafeInteger(handle) && handle > 0 ? handle : null
}

/**
 * 解析随包或源码构建的轻量窗口枚举工具路径。
 * @returns `resources/win-window-enum.exe` 的绝对路径。
 */
function resolveWindowEnumExePath(): string {
  const base = app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked')
    : app.getAppPath()
  return path.join(base, 'resources', 'win-window-enum.exe')
}

/**
 * 优先运行原生 `win-window-enum.exe` 快速枚举顶层可见窗口物理边界；缺失时回退 PowerShell。
 * @param signal 本次选区启动的取消信号。
 * @returns 按从前到后层级排序的物理像素窗口矩形列表。
 */
function queryTopLevelWindows(signal: AbortSignal): Promise<RawWindowRect[]> {
  if (process.platform !== 'win32' || signal.aborted) return Promise.resolve([])
  const exePath = resolveWindowEnumExePath()
  const useNativeExe = fs.existsSync(exePath)
  return new Promise((resolve) => {
    // 优先使用预编译原生程序（约 95ms 且无常驻内存），避免 PowerShell Add-Type 1s+ 冷编译。
    const child = useNativeExe
      ? spawn(exePath, ['list'], {
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'ignore']
        })
      : spawn(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', ENUMERATE_WINDOWS_SCRIPT],
          {
            windowsHide: true,
            stdio: ['ignore', 'pipe', 'ignore']
          }
        )
    let stdout = ''
    let settled = false
    /**
     * 清理定时器和取消监听，仅结算一次。
     * @param result 解析出的窗口列表。
     * @returns 无返回值。
     */
    const finish = (result: RawWindowRect[]): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      resolve(result)
    }
    /**
     * 仅终止本次查询创建的子进程。
     * @returns 无返回值。
     */
    const abort = (): void => {
      try {
        child.kill()
      } catch {
        // 进程可能已退出。
      }
      finish([])
    }
    const timer = setTimeout(abort, useNativeExe ? 3000 : 6000)
    signal.addEventListener('abort', abort, { once: true })
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8')
    })
    child.once('error', () => finish([]))
    child.once('close', (code) => {
      if (code !== 0 || !stdout.trim()) return finish([])
      try {
        const parsed = JSON.parse(stdout.trim())
        finish(Array.isArray(parsed) ? (parsed as RawWindowRect[]) : [])
      } catch {
        finish([])
      }
    })
  })
}

/**
 * 列出指定显示器上可自动感知并框选的可见应用窗口，坐标转换为显示器相对 DIP。
 * @param display 当前覆盖层所属显示器。
 * @param excludeHwnds 需要排除的本进程窗口句柄（如遮罩、隐藏宿主窗口）。
 * @param signal 选区启动取消信号。
 * @returns 与显示器相交并按真实 Z 序排列的可选窗口列表。
 */
export async function listRecorderWindows(
  display: Electron.Display,
  excludeHwnds: Set<number>,
  signal: AbortSignal
): Promise<RecorderWindowTarget[]> {
  if (process.platform !== 'win32' || signal.aborted) return []
  // 并发获取可捕获窗口元数据与 DWM 真实 Z 序，缩短选区打开等待时间。
  const [sources, entries] = await Promise.all([
    desktopCapturer
      .getSources({
        types: ['window'],
        thumbnailSize: { width: 0, height: 0 },
        fetchWindowIcons: false
      })
      .catch(() => []),
    queryTopLevelWindows(signal)
  ])
  if (signal.aborted) return []
  const byHwnd = new Map<number, Electron.DesktopCapturerSource>()
  for (const source of sources) {
    const hwnd = parseWindowHandle(source.id)
    if (hwnd && !excludeHwnds.has(hwnd)) byHwnd.set(hwnd, source)
  }
  const { x: dx, y: dy, width: dw, height: dh } = display.bounds
  const result: RecorderWindowTarget[] = []
  for (const entry of entries) {
    const source = byHwnd.get(entry.id)
    if (!source) continue
    if (
      ![entry.x, entry.y, entry.width, entry.height].every(Number.isFinite) ||
      entry.width <= 0 ||
      entry.height <= 0
    ) {
      continue
    }
    const dip = screen.screenToDipRect(null, entry)
    // 将窗口裁剪到当前显示器范围内，便于覆盖层直接渲染与命中判断。
    const left = Math.max(dx, Math.round(dip.x))
    const top = Math.max(dy, Math.round(dip.y))
    const right = Math.min(dx + dw, Math.round(dip.x + dip.width))
    const bottom = Math.min(dy + dh, Math.round(dip.y + dip.height))
    const width = right - left
    const height = bottom - top
    if (width < 16 || height < 16) continue
    result.push({
      id: source.id,
      hwnd: entry.id,
      name: source.name || '窗口',
      x: left - dx,
      y: top - dy,
      width,
      height
    })
  }
  return result
}
