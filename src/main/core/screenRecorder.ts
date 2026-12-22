import {
  app,
  BrowserWindow,
  desktopCapturer,
  dialog,
  ipcMain,
  Notification,
  screen,
  shell
} from 'electron'
import { spawn, execFile, type ChildProcess } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { UiohookKey } from 'uiohook-napi'
import globalInputManager from './globalInputManager'
import {
  buildRecorderExportPlan,
  clampTrimRange,
  placeRecorderControl,
  type RecorderFormat,
  type RecorderQuality
} from '../../shared/recorderLayout'
import { listRecorderWindows, type RecorderWindowTarget } from './recorderWindows'
import { applyToolsWindowIdentity, getToolsWindowIcon } from './toolsWindowIdentity'
import { ColorPicker } from './native/index'
import { writeClipboardFiles } from '../utils/clipboardFiles'
import databaseAPI from '../api/shared/database'
import { requestIdleMemoryReclaim } from './idleMemoryReclaimer'

export interface RecorderPreferences {
  systemAudio?: boolean
  microphone?: boolean
  cursor?: boolean
  format?: RecorderFormat
  quality?: RecorderQuality
  outputDirectory?: string
  clicks?: boolean
  keys?: boolean
  clickColor?: string
  rightColor?: string
  clickStyle?: string
  clickEmoji?: string
  rightEmoji?: string
  keyStyle?: string
  keyPosition?: string
}

interface RecorderOptions extends RecorderPreferences {
  id: string
  mode?: 'auto' | 'screen' | 'window' | 'region'
  source?: string
  theme?: string
  primaryColor?: string
}

type SelectionKind = 'screen' | 'window' | 'region'

interface SelectionChoice {
  kind: SelectionKind
  hwnd?: number
  x: number
  y: number
  width: number
  height: number
  preferences: RecorderPreferences
}

interface RegionSession {
  window: BrowserWindow
  options: RecorderOptions
  windows: RecorderWindowTarget[]
  display: Electron.Display
  blurLocked: boolean
  suspendBlurCount: number
  resolve: (choice: SelectionChoice | null) => void
}

interface MediaInfo {
  width: number
  height: number
  duration: number
  audio: boolean
}

interface PreviewSession {
  window: BrowserWindow
  folder: string
  file: string
  info: MediaInfo
  format: RecorderFormat
  quality: RecorderQuality
  outputDirectory: string
  theme: string
  primaryColor: string
  exportController: AbortController | null
  exportPromise: Promise<unknown> | null
  cachedKey: string
  cachedPath: string
  closing: Promise<void> | null
  resolveClosed?: () => void
}

interface Session {
  control: BrowserWindow
  controller: AbortController
  worker?: ChildProcess
  closed?: Promise<void>
  result?: number
  error?: string
  output: string
  outputDirectory: string
  format: RecorderFormat
  quality: RecorderQuality
  theme: string
  primaryColor: string
  folder: string
  file: string
  phase: string
  message: string
  started: number
  finishing?: Promise<void>
  effects?: BrowserWindow
  reveal: boolean
}

const PREF_BOOL_KEYS = ['systemAudio', 'microphone', 'cursor', 'clicks', 'keys'] as const
const PREF_STRING_KEYS = [
  'outputDirectory',
  'clickColor',
  'rightColor',
  'clickStyle',
  'clickEmoji',
  'rightEmoji',
  'keyStyle',
  'keyPosition'
] as const

let session: Session | null = null
let pending: {
  owner: number
  id: string
  controller: AbortController
  closed: Promise<void>
} | null = null
let region: RegionSession | null = null
let previewSession: PreviewSession | null = null
let registered = false

/**
 * 归一化渲染器或覆盖层提交的偏好快照，拒绝未知键与非法枚举值。
 * @param raw 外部传入的原始偏好对象。
 * @returns 安全且字段受控的录屏偏好对象。
 */
function sanitizePreferences(raw: unknown): RecorderPreferences {
  const result: RecorderPreferences = {}
  if (!raw || typeof raw !== 'object') return result
  const source = raw as Record<string, unknown>
  for (const key of PREF_BOOL_KEYS) {
    if (typeof source[key] === 'boolean') result[key] = source[key]
  }
  if (source.format === 'mp4' || source.format === 'gif') result.format = source.format
  if (source.quality === 'standard' || source.quality === 'high') result.quality = source.quality
  for (const key of PREF_STRING_KEYS) {
    if (typeof source[key] === 'string') result[key] = source[key].slice(0, 512)
  }
  if (result.keyStyle === 'light') result.keyStyle = 'apple-wireless'
  return result
}

/**
 * 从完整选项对象中提取可持久化回写的偏好字段。
 * @param options 当前录制选项。
 * @returns 仅包含用户偏好的对象。
 */
function extractPreferences(options: RecorderOptions): RecorderPreferences {
  return sanitizePreferences(options)
}

/**
 * 读取媒体引擎模块（兼容开发源码与解包后的便携预览）。
 * @returns 随包媒体引擎导出对象。
 */
function loadMediaEngine(): {
  videoInfo: (file: string, signal: AbortSignal) => Promise<MediaInfo>
  ffmpeg: (args: string[], signal: AbortSignal, probe?: boolean) => Promise<string>
  publish: (source: string, directory: string, name: string) => Promise<string>
} {
  const runtimeRequire = createRequire(path.join(app.getAppPath(), 'package.json'))
  return runtimeRequire(resource('media/engine.cjs'))
}

/**
 * 来源准备、选区、录制、保存收尾或预览裁剪均持有活动身份，防止提前回收。
 * @returns 是否仍有快速录屏相关会话。
 */
export function hasRecorderSession(): boolean {
  return Boolean(session || pending || region || previewSession)
}

/**
 * 解析目标保存目录并生成带时间戳的文件路径（不覆盖现有文件）。
 * @param directory 用户设置的默认保存目录。
 * @param format 导出格式（`mp4` 或 `gif`）。
 * @returns 目标文件路径，最终由排他发布机制写入。
 */
async function chooseOutput(
  directory: string | undefined,
  format: RecorderFormat
): Promise<{ directory: string; file: string }> {
  const target =
    directory &&
    path.isAbsolute(directory) &&
    (await fs.stat(directory).catch(() => null))?.isDirectory()
      ? directory
      : app.getPath('videos') || app.getPath('downloads')
  await fs.mkdir(target, { recursive: true })
  const stamp = new Intl.DateTimeFormat('zh-Hans-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
    .format(new Date())
    .replaceAll('/', '')
    .replace(/[ :]/g, '')
  return { directory: target, file: path.join(target, `录屏助手_${stamp}.${format}`) }
}

/**
 * 定位开发源码或免安装预览中解包的录屏资源。
 * @param file 资源相对路径。
 * @returns 资源绝对路径。
 */
function resource(file: string): string {
  return path.join(
    app.isPackaged && /\.(cjs|node|exe)$/.test(file)
      ? path.join(process.resourcesPath, 'app.asar.unpacked')
      : app.getAppPath(),
    'resources',
    file
  )
}

/**
 * 判断上游 Windows 原生录屏引擎是否受当前系统支持。
 * @returns 是否支持硬件录屏。
 */
function supported(): boolean {
  return (
    process.platform === 'win32' &&
    process.arch === 'x64' &&
    Number(os.release().split('.')[2]) >= 18362
  )
}

/**
 * 读取系统目录选项供选区覆盖层内的设置面板展示。
 * @returns 系统常见目录及其真实路径。
 */
function getStorageLocations(): Array<{ key: string; label: string; path: string }> {
  const items: Array<{ key: Parameters<typeof app.getPath>[0]; label: string }> = [
    { key: 'videos', label: '视频目录' },
    { key: 'downloads', label: '下载目录' },
    { key: 'desktop', label: '桌面' },
    { key: 'documents', label: '文档目录' }
  ]
  return items.map((item) => ({ key: item.key, label: item.label, path: app.getPath(item.key) }))
}

/**
 * 按模式读取屏幕大图或窗口应用图标，不持有捕获流。
 * @param mode 当前来源类型，省略时为全屏。
 * @returns 来源列表及录制状态。
 */
export async function recorderSources(mode = 'screen'): Promise<object> {
  if (!supported()) return { supported: false, sources: [], recording: !!session }
  const own = new Set(
    BrowserWindow.getAllWindows().map(
      (window) => `window:${window.getNativeWindowHandle().readBigUInt64LE()}:0`
    )
  )
  const sources = await desktopCapturer.getSources({
    types: [mode === 'window' ? 'window' : 'screen'],
    thumbnailSize: mode === 'window' ? { width: 0, height: 0 } : { width: 400, height: 400 },
    fetchWindowIcons: mode === 'window'
  })
  return {
    supported: true,
    recording: !!session,
    started: session?.started || 0,
    sources: sources
      .filter((source) => !own.has(source.id))
      .map((source) => ({
        id: source.id,
        name: source.name,
        displayId: source.display_id,
        thumbnail: source.thumbnail.toDataURL(),
        appIcon: source.appIcon?.toDataURL() || ''
      }))
  }
}

/**
 * 向当前控制条发布录制状态。
 * @param current 独立录制会话。
 * @returns 无返回值。
 */
function publish(current: Session): void {
  if (!current.control.isDestroyed()) {
    current.control.webContents.send('recorder:state', {
      phase: current.phase,
      message: current.message,
      started: current.started
    })
  }
}

/**
 * 超时仅终止本会话的工作进程树，避免原生异常留下捕获进程。
 * @param worker 本会话直接创建且仍在运行的工作进程。
 * @returns 无返回值。
 */
function killWorkerTree(worker: ChildProcess): void {
  if (worker.exitCode !== null || worker.signalCode !== null || !worker.pid) return
  if (process.platform === 'win32') {
    execFile(
      'taskkill.exe',
      ['/PID', String(worker.pid), '/T', '/F'],
      { windowsHide: true },
      (error) => {
        if (error && worker.exitCode === null) worker.kill()
      }
    )
  } else {
    worker.kill()
  }
}

/**
 * 校验并执行预览窗口的导出操作（保存、定位或复制），对相同参数复用结果。
 * @param preview 当前预览窗口会话。
 * @param request 前端提交的导出请求。
 * @returns 导出结果与最终文件路径。
 * @throws 导出失败或取消时抛出。
 */
async function executePreviewExport(
  preview: PreviewSession,
  request: {
    action?: 'save' | 'reveal' | 'copy'
    trimStart?: number
    trimEnd?: number
    format?: RecorderFormat
    quality?: RecorderQuality
  }
): Promise<{ ok: true; path: string; reused: boolean; action: string }> {
  if (preview.exportPromise) throw new Error('正在导出，请稍候…')
  const action =
    request?.action === 'reveal' || request?.action === 'copy' ? request.action : 'save'
  const format: RecorderFormat =
    request?.format === 'gif' || request?.format === 'mp4' ? request.format : preview.format
  const quality: RecorderQuality =
    request?.quality === 'high' || request?.quality === 'standard'
      ? request.quality
      : preview.quality
  const trim = clampTrimRange(
    Number(request?.trimStart ?? 0),
    Number(request?.trimEnd ?? preview.info.duration),
    preview.info.duration
  )
  const cacheKey = `${format}|${quality}|${trim.start.toFixed(3)}|${trim.end.toFixed(3)}`
  const controller = new AbortController()
  preview.exportController = controller
  const task = (async () => {
    let targetPath = ''
    let reused = false
    if (preview.cachedKey === cacheKey && preview.cachedPath) {
      const exists = await fs.stat(preview.cachedPath).catch(() => null)
      if (exists?.isFile()) {
        targetPath = preview.cachedPath
        reused = true
      }
    }
    if (!targetPath) {
      const { ffmpeg, publish: publishMedia } = loadMediaEngine()
      const destination = await chooseOutput(preview.outputDirectory, format)
      const stagedPath = path.join(preview.folder, `export-${Date.now()}.${format}`)
      const plan = buildRecorderExportPlan({
        format,
        quality,
        inputPath: preview.file,
        outputPath: stagedPath,
        width: preview.info.width,
        height: preview.info.height,
        duration: preview.info.duration,
        hasAudio: preview.info.audio,
        trimStart: trim.start,
        trimEnd: trim.end
      })
      if (plan.copyDirect) {
        targetPath = await publishMedia(
          preview.file,
          destination.directory,
          path.basename(destination.file)
        )
      } else {
        try {
          await ffmpeg(plan.args, controller.signal)
          targetPath = await publishMedia(
            stagedPath,
            destination.directory,
            path.basename(destination.file)
          )
        } finally {
          await fs.rm(stagedPath, { force: true }).catch(() => undefined)
        }
      }
      preview.cachedKey = cacheKey
      preview.cachedPath = targetPath
    }
    if (action === 'reveal') {
      shell.showItemInFolder(targetPath)
    } else if (action === 'copy') {
      const copied = writeClipboardFiles([targetPath])
      if (!copied) throw new Error('未能写入系统剪贴板')
    }
    return { ok: true as const, path: targetPath, reused, action }
  })()
  preview.exportPromise = task
  try {
    return await task
  } finally {
    if (preview.exportPromise === task) preview.exportPromise = null
    if (preview.exportController === controller) preview.exportController = null
  }
}

/**
 * 销毁预览窗口会话并清理关联临时录制文件，不影响已发布到用户目录的成片。
 * @param preview 待关闭的预览会话。
 * @returns 清理完成后的 Promise。
 */
function closePreviewSession(preview: PreviewSession): Promise<void> {
  if (preview.closing) return preview.closing
  preview.closing = (async () => {
    preview.exportController?.abort()
    if (preview.exportPromise) {
      await preview.exportPromise.catch(() => undefined)
    }
    if (!preview.window.isDestroyed()) preview.window.destroy()
    await fs
      .rm(preview.folder, { recursive: true, force: true, maxRetries: 3 })
      .catch((error) => console.warn('[Recorder] 预览临时文件清理失败:', error))
    if (previewSession === preview) previewSession = null
    preview.resolveClosed?.()
    requestIdleMemoryReclaim()
  })()
  return preview.closing
}

/**
 * 打开录制完成后的精简预览与快速裁剪窗口。
 * @param current 刚结束录制的会话信息。
 * @param info 探测到的源视频元数据。
 * @returns 预览窗口就绪后的 Promise。
 */
async function openPreviewWindow(current: Session, info: MediaInfo): Promise<void> {
  if (previewSession) await closePreviewSession(previewSession)
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
  const workArea = display.workArea
  // 根据源视频比例自适应紧凑初始尺寸（不放大超过原尺寸），避免全屏预览窗口过大。
  const chromeHeight = 138
  const maxCanvasW = Math.max(420, Math.min(720, Math.round(workArea.width * 0.5)))
  const maxCanvasH = Math.max(240, Math.min(440, Math.round(workArea.height * 0.58) - chromeHeight))
  const scale = Math.min(
    maxCanvasW / Math.max(1, info.width),
    maxCanvasH / Math.max(1, info.height),
    1
  )
  const width = Math.max(
    480,
    Math.min(Math.round(workArea.width * 0.62), Math.round(info.width * scale))
  )
  const height = Math.max(
    320,
    Math.min(Math.round(workArea.height * 0.7), Math.round(info.height * scale) + chromeHeight)
  )
  const x = Math.round(workArea.x + (workArea.width - width) / 2)
  const y = Math.round(workArea.y + (workArea.height - height) / 2)
  const title = current.format === 'gif' ? '制作GIF' : '制作MP4'
  const window = new BrowserWindow({
    x,
    y,
    width,
    height,
    minWidth: 460,
    minHeight: 300,
    title,
    icon: getToolsWindowIcon('screen-recorder'),
    frame: false,
    resizable: true,
    maximizable: true,
    minimizable: true,
    skipTaskbar: false,
    show: false,
    backgroundColor: current.theme === 'light' ? '#f5f7f6' : '#181818',
    webPreferences: {
      preload: resource('recorder-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  applyToolsWindowIdentity(window, 'screen-recorder')
  const preview: PreviewSession = {
    window,
    folder: current.folder,
    file: current.file,
    info,
    format: current.format,
    quality: current.quality,
    outputDirectory: current.outputDirectory,
    theme: current.theme,
    primaryColor: current.primaryColor,
    exportController: null,
    exportPromise: null,
    cachedKey: '',
    cachedPath: '',
    closing: null
  }
  previewSession = preview
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  window.on('close', (event) => {
    event.preventDefault()
    void closePreviewSession(preview)
  })
  window.webContents.on('render-process-gone', () => {
    void closePreviewSession(preview)
  })
  await window.loadFile(resource('recorder-preview.html'))
  if (!window.isDestroyed()) {
    window.show()
    window.focus()
  }
}

/**
 * 注册严格按所属窗口鉴权的控制条、一体化选区及预览导出通道。
 * @returns 无返回值。
 */
function registerIPC(): void {
  if (registered) return
  registered = true
  ipcMain.on('recorder:ready', (event) => {
    if (session && session.control.webContents === event.sender) publish(session)
  })
  ipcMain.on('recorder:stop', (event) => {
    if (session && session.control.webContents === event.sender) void finish(session)
  })
  ipcMain.on('recorder:region-ready', (event) => {
    if (!region || region.window.webContents !== event.sender) return
    const cursorDip = screen.getCursorScreenPoint()
    event.sender.send('recorder:region-options', {
      options: region.options,
      windows: region.windows,
      displayBounds: {
        width: region.display.bounds.width,
        height: region.display.bounds.height
      },
      cursor: {
        x: cursorDip.x - region.display.bounds.x,
        y: cursorDip.y - region.display.bounds.y
      },
      locations: getStorageLocations()
    })
  })
  ipcMain.on('recorder:region-preferences', (event, rawPreferences) => {
    if (!region || region.window.webContents !== event.sender) return
    region.options = { ...region.options, ...sanitizePreferences(rawPreferences) }
  })
  ipcMain.on('recorder:suspend-blur', (event, locked) => {
    if (!region || region.window.webContents !== event.sender) return
    region.blurLocked = Boolean(locked)
  })
  ipcMain.handle('recorder:choose-directory', async (event) => {
    if (!region || region.window.webContents !== event.sender) return ''
    const active = region
    active.suspendBlurCount++
    try {
      const result = await dialog.showOpenDialog(active.window, {
        title: '存储位置',
        defaultPath: active.options.outputDirectory || app.getPath('videos'),
        properties: ['openDirectory']
      })
      const selected = !result.canceled && result.filePaths[0] ? result.filePaths[0] : ''
      if (selected && region === active) {
        active.options = { ...active.options, outputDirectory: selected }
      }
      return selected
    } finally {
      active.suspendBlurCount = Math.max(0, active.suspendBlurCount - 1)
      if (region === active && !active.window.isDestroyed()) active.window.focus()
    }
  })
  ipcMain.handle('recorder:pick-color', async (event) => {
    if (!region || region.window.webContents !== event.sender) return ''
    const active = region
    active.suspendBlurCount++
    // 取色时先隐藏覆盖层，避免半透明暗色遮罩干扰取色结果。
    if (!active.window.isDestroyed()) active.window.hide()
    try {
      const hex = await new Promise<string>((resolve) => {
        ColorPicker.start((result) => {
          resolve(result.success && result.hex ? result.hex : '')
        })
      })
      return /^#[\da-f]{6}$/i.test(hex) ? hex : ''
    } finally {
      active.suspendBlurCount = Math.max(0, active.suspendBlurCount - 1)
      if (region === active && !active.window.isDestroyed()) {
        active.window.show()
        active.window.focus()
      }
    }
  })
  ipcMain.on('recorder:region', (event, value) => {
    if (!region || region.window.webContents !== event.sender) return
    const nextPrefs = {
      ...extractPreferences(region.options),
      ...sanitizePreferences(value?.preferences)
    }
    region.options = { ...region.options, ...nextPrefs }
    if (!value) {
      region.resolve(null)
      return
    }
    const { width: dw, height: dh } = region.display.bounds
    const kind: SelectionKind =
      value.kind === 'screen' || value.kind === 'window' || value.kind === 'region'
        ? value.kind
        : 'region'
    if (kind === 'screen') {
      region.resolve({ kind: 'screen', x: 0, y: 0, width: dw, height: dh, preferences: nextPrefs })
      return
    }
    if (kind === 'window') {
      const matched = region.windows.find((item) => item.hwnd === Number(value.hwnd))
      if (!matched) {
        region.resolve(null)
        return
      }
      region.resolve({
        kind: 'window',
        hwnd: matched.hwnd,
        x: matched.x,
        y: matched.y,
        width: matched.width,
        height: matched.height,
        preferences: nextPrefs
      })
      return
    }
    const valid =
      ['x', 'y', 'width', 'height'].every((key) => Number.isFinite(value[key])) &&
      value.x >= 0 &&
      value.y >= 0 &&
      value.width >= 16 &&
      value.height >= 16 &&
      value.x + value.width <= dw &&
      value.y + value.height <= dh
    region.resolve(
      valid
        ? {
            kind: 'region',
            x: Math.round(value.x),
            y: Math.round(value.y),
            width: Math.round(value.width),
            height: Math.round(value.height),
            preferences: nextPrefs
          }
        : null
    )
  })
  ipcMain.on('recorder:preview-ready', (event) => {
    if (!previewSession || previewSession.window.webContents !== event.sender) return
    event.sender.send('recorder:preview-options', {
      title: previewSession.format === 'gif' ? '制作GIF' : '制作MP4',
      format: previewSession.format,
      quality: previewSession.quality,
      videoUrl: pathToFileURL(previewSession.file).href,
      duration: previewSession.info.duration,
      width: previewSession.info.width,
      height: previewSession.info.height,
      outputDirectory: previewSession.outputDirectory,
      theme: previewSession.theme,
      primaryColor: previewSession.primaryColor
    })
  })
  ipcMain.on('recorder:preview-window', (event, action) => {
    if (!previewSession || previewSession.window.webContents !== event.sender) return
    const win = previewSession.window
    if (action === 'minimize') win.minimize()
    else if (action === 'maximize') {
      if (win.isMaximized()) win.unmaximize()
      else win.maximize()
    } else if (action === 'close') {
      void closePreviewSession(previewSession)
    }
  })
  ipcMain.handle('recorder:preview-export', (event, request) => {
    if (!previewSession || previewSession.window.webContents !== event.sender) {
      throw new Error('预览窗口已失效')
    }
    return executePreviewExport(previewSession, request || {})
  })
}

/**
 * 在目标显示器上展示一体化屏幕/窗口/区域选择覆盖层。
 * @param display 所属显示器。
 * @param windows 提前枚举的可捕获窗口列表（按 Z 序）。
 * @param signal 启动任务取消信号。
 * @param options 当前偏好与主题选项。
 * @returns 用户确认的选择目标；取消时返回空值并保留最新偏好在 `region` 退出前。
 */
async function selectTarget(
  display: Electron.Display,
  windowsPromise: Promise<RecorderWindowTarget[]>,
  signal: AbortSignal,
  options: RecorderOptions
): Promise<{ choice: SelectionChoice | null; preferences: RecorderPreferences }> {
  const window = new BrowserWindow({
    ...display.bounds,
    frame: false,
    thickFrame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    fullscreenable: true,
    fullscreen: process.platform === 'win32',
    show: false,
    backgroundColor: '#00000000',
    hasShadow: false,
    roundedCorners: false,
    webPreferences: {
      preload: resource('recorder-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  return await new Promise((resolve, reject) => {
    let settled = false
    /**
     * 销毁选择窗口并仅结算一次，同时带回会话内修改的最新偏好。
     * @param choice 最终选择结果或空值。
     * @returns 无返回值。
     */
    const complete = (choice: SelectionChoice | null): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      const latestPreferences = region
        ? extractPreferences(region.options)
        : extractPreferences(options)
      region = null
      if (!window.isDestroyed()) window.destroy()
      resolve({ choice, preferences: choice?.preferences ?? latestPreferences })
    }
    /**
     * 取消选择并销毁遮罩窗口。
     * @returns 无返回值。
     */
    const cancel = (): void => complete(null)
    const timer = setTimeout(cancel, 300000)
    const active: RegionSession = {
      window,
      options: { ...options },
      windows: [],
      display,
      blurLocked: false,
      suspendBlurCount: 0,
      resolve: complete
    }
    region = active
    void windowsPromise.then((list) => {
      if (settled || region !== active || window.isDestroyed()) return
      active.windows = list
      window.webContents.send('recorder:region-windows', list)
    })
    signal.addEventListener('abort', cancel, { once: true })
    window.once('closed', cancel)
    // 设置面板、原生下拉框、目录框或屏幕取色打开期间不因失焦误关选区。
    window.on('blur', () => {
      if (region === active && !active.blurLocked && active.suspendBlurCount === 0) cancel()
    })
    void window
      .loadFile(resource('recorder-region.html'))
      .then(() => {
        if (!settled) {
          window.show()
          window.focus()
        }
      })
      .catch((error) => {
        complete(null)
        reject(error)
      })
    if (signal.aborted) cancel()
  })
}

/**
 * 启动独立 Node 工作进程，让原生模块与捕获进程随本次录制一起结束。
 * @param current 当前录制会话。
 * @param args 上游原生录制参数。
 * @returns 原生捕获进程就绪并写出首个视频字节后的 Promise。
 * @throws 原生启动失败或编码器未在时限内产生输出时抛出。
 */
async function launchWorker(current: Session, args: string[]): Promise<void> {
  const worker = spawn(process.execPath, [resource('recorder-worker.cjs')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'ignore', 'ipc']
  })
  current.worker = worker
  current.closed = new Promise((resolve) => worker.once('close', () => resolve()))
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('录制器启动超时')), 12000)
    worker.on(
      'message',
      (message: { type?: string; message?: string; code?: number; diagnostic?: string }) => {
        if (message.type === 'ready') {
          clearTimeout(timer)
          resolve()
        }
        if (message.type === 'error') {
          current.error = message.message || '录制器启动失败'
          clearTimeout(timer)
          reject(new Error(current.error))
        }
        if (message.type === 'finished') {
          current.result = message.code ?? 1
          if (current.result !== 0)
            current.error = `原生录制器退出（${current.result}）${message.diagnostic ? '：' + message.diagnostic : ''}`
        }
      }
    )
    worker.once('error', (error) => {
      current.error = error.message
      clearTimeout(timer)
      reject(error)
    })
    worker.once('close', () => {
      clearTimeout(timer)
      reject(new Error(current.error || '录制器提前退出'))
      if (!current.finishing) {
        if (!current.started && !current.error) current.error = '录制来源在开始前已结束'
        void finish(current)
      }
    })
    worker.send({
      type: 'start',
      executable: resource('recorder/win32/capture-x64.exe'),
      addon: resource('recorder/win32/addon-x64.node'),
      args
    })
  })
  // 进程已创建不代表编码器已就绪；收到首个输出后才开始计时。
  const deadline = Date.now() + 15000
  while (!current.controller.signal.aborted) {
    const stat = await fs.stat(current.file).catch(() => null)
    if (stat?.size) return
    if (Date.now() >= deadline) throw new Error('编码器未能开始写入视频，请检查录制来源或显卡驱动')
    await new Promise<void>((resolve) => setTimeout(resolve, 100))
  }
}

/**
 * 停止捕获并等待封装；正常停止弹出预览裁剪窗口，宿主退出时直接保存原始成片。
 * @param current 当前录制会话。
 * @returns 全部进程与窗口切换完成后的 Promise。
 */
function finish(current: Session): Promise<void> {
  if (current.finishing) return current.finishing
  current.finishing = Promise.resolve().then(async () => {
    current.controller.abort()
    current.phase = 'saving'
    current.message = '正在收尾…'
    publish(current)
    globalInputManager.release('tools-recorder')
    if (current.effects && !current.effects.isDestroyed()) current.effects.destroy()
    current.effects = undefined
    let published = false
    let handedOffToPreview = false
    try {
      if (current.worker) {
        if (current.worker.connected) current.worker.send({ type: 'stop' })
        const worker = current.worker
        const timer = setTimeout(() => killWorkerTree(worker), 10000)
        await current.closed
        clearTimeout(timer)
        const stat = await fs.stat(current.file).catch(() => null)
        if (!stat?.size && !current.started && !current.error) return
        if (current.result !== 0 || !stat?.size || current.error)
          throw new Error(current.error || '录制未正常结束')
        if (!app.isReady() || !current.reveal) {
          // 宿主退出等非交互停止直接落盘 MP4，避免丢失用户已录内容。
          const { publish: publishMedia } = loadMediaEngine()
          const fallbackTarget = await chooseOutput(current.outputDirectory, 'mp4')
          current.output = await publishMedia(
            current.file,
            fallbackTarget.directory,
            path.basename(fallbackTarget.file)
          )
          published = true
          return
        }
        const { videoInfo } = loadMediaEngine()
        const info = await videoInfo(current.file, new AbortController().signal)
        handedOffToPreview = true
        await openPreviewWindow(current, info)
      }
    } catch (error) {
      console.error('[Recorder] 收尾失败:', error)
      const stat = await fs.stat(current.file).catch(() => null)
      const body = `${error instanceof Error ? error.message : String(error)}${stat?.size ? `；恢复文件：${current.file}` : ''}`
      new Notification({ title: '录屏处理失败', body }).show()
    } finally {
      if (
        !handedOffToPreview &&
        (published || !(await fs.stat(current.file).catch(() => null))?.size)
      ) {
        await fs
          .rm(current.folder, { recursive: true, force: true })
          .catch((error) => console.warn('[Recorder] 临时文件清理失败:', error))
      }
      if (!current.control.isDestroyed()) current.control.destroy()
      if (session === current) session = null
      current.worker = undefined
      requestIdleMemoryReclaim()
    }
  })
  return current.finishing
}

/**
 * 打开一体化屏幕/窗口/区域选择覆盖层并在确认后立即启动无倒计时硬件录制。
 * @param owner 发起工具会话的 WebContents ID。
 * @param options 用户偏好与主题参数。
 * @returns 启动或取消结果（含最新偏好）。
 * @throws 不支持、已有录屏或原生引擎启动失败时抛出。
 */
export async function startRecorder(owner: number, options: RecorderOptions): Promise<object> {
  if (!supported()) throw new Error('录屏需要 Windows 10 1903 或更高版本（x64）')
  if (session || pending || region) throw new Error('已有录屏正在运行，请先通过控制条停止')
  if (!options || !/^[\w-]{1,80}$/.test(options.id)) throw new Error('录制选项无效')
  registerIPC()
  const controller = new AbortController()
  const operation = { owner, id: options.id, controller, closed: Promise.resolve() }
  let completeStart!: () => void
  operation.closed = new Promise<void>((resolve) => {
    completeStart = resolve
  })
  pending = operation
  requestIdleMemoryReclaim()
  let current: Session | null = null
  let preparedFolder = ''
  try {
    const normalizedOptions: RecorderOptions = {
      ...options,
      ...sanitizePreferences(options),
      format: options.format === 'gif' ? 'gif' : 'mp4',
      quality: options.quality === 'high' ? 'high' : 'standard'
    }
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
    const excludeHwnds = new Set(
      BrowserWindow.getAllWindows()
        .filter((win) => !win.isVisible())
        .map((win) => Number(win.getNativeWindowHandle().readBigUInt64LE()))
        .filter((hwnd) => Number.isSafeInteger(hwnd) && hwnd > 0)
    )
    // 立即打开选区覆盖层，窗口层级在后台并行枚举并通过 IPC 推送，避免首帧等待。
    const windowsPromise = listRecorderWindows(display, excludeHwnds, controller.signal).catch(
      () => []
    )
    const selectionResult = await selectTarget(
      display,
      windowsPromise,
      controller.signal,
      normalizedOptions
    )
    const mergedOptions: RecorderOptions = {
      ...normalizedOptions,
      ...selectionResult.preferences,
      format:
        selectionResult.preferences.format === 'gif' || selectionResult.preferences.format === 'mp4'
          ? selectionResult.preferences.format
          : normalizedOptions.format,
      quality:
        selectionResult.preferences.quality === 'high' ||
        selectionResult.preferences.quality === 'standard'
          ? selectionResult.preferences.quality
          : normalizedOptions.quality
    }
    if (controller.signal.aborted || !selectionResult.choice) {
      return { cancelled: true, preferences: extractPreferences(mergedOptions) }
    }
    const chosen = selectionResult.choice
    const format: RecorderFormat = mergedOptions.format === 'gif' ? 'gif' : 'mp4'
    const quality: RecorderQuality = mergedOptions.quality === 'high' ? 'high' : 'standard'
    const destination = await chooseOutput(mergedOptions.outputDirectory, format)
    if (controller.signal.aborted) {
      return { cancelled: true, preferences: extractPreferences(mergedOptions) }
    }
    const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'tabdo-recorder-'))
    preparedFolder = folder
    // 选区返回显示器相对 DIP 坐标，控制条与效果层统一转为桌面全局 DIP 坐标。
    const capture =
      chosen.kind === 'screen'
        ? display.bounds
        : {
            x: display.bounds.x + chosen.x,
            y: display.bounds.y + chosen.y,
            width: chosen.width,
            height: chosen.height
          }
    const placement = placeRecorderControl(
      capture,
      [
        display.workArea,
        ...screen
          .getAllDisplays()
          .filter((item) => item.id !== display.id)
          .map((item) => item.workArea)
      ],
      { width: 300, height: 66 }
    )
    const control = new BrowserWindow({
      ...placement,
      title: '录屏',
      icon: getToolsWindowIcon('screen-recorder'),
      frame: false,
      thickFrame: false,
      transparent: true,
      backgroundColor: '#00000000',
      hasShadow: false,
      resizable: false,
      maximizable: false,
      alwaysOnTop: true,
      skipTaskbar: false,
      show: false,
      webPreferences: {
        preload: resource('recorder-preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false
      }
    })
    applyToolsWindowIdentity(control, 'screen-recorder')
    control.setContentProtection(true)
    current = {
      control,
      controller,
      output: destination.file,
      outputDirectory: destination.directory,
      format,
      quality,
      theme: mergedOptions.theme === 'light' ? 'light' : 'dark',
      primaryColor: /^#[\da-f]{3,8}$/i.test(mergedOptions.primaryColor || '')
        ? mergedOptions.primaryColor!
        : '#059669',
      folder,
      file: path.join(folder, 'capture.mp4'),
      phase: 'preparing',
      message: '正在启动录制…',
      started: 0,
      reveal: true
    }
    session = current
    control.on('close', (event) => {
      event.preventDefault()
      if (current) void finish(current)
    })
    control.on('hide', () => {
      if (current) void finish(current)
    })
    control.on('minimize', () => {
      if (current) void finish(current)
    })
    control.webContents.on('render-process-gone', () => {
      if (current) void finish(current)
    })
    control.webContents.on('will-navigate', (event) => event.preventDefault())
    control.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    await control.loadFile(resource('recorder-control.html'))
    if (controller.signal.aborted) {
      return { cancelled: true, preferences: extractPreferences(mergedOptions) }
    }
    globalInputManager.on('tools-recorder', 'keydown', (event) => {
      if (
        current &&
        session === current &&
        event.keycode === UiohookKey.F10 &&
        databaseAPI.dbGet('settings-general')?.builtinAppShortcutsEnabled?.recorderStop === true
      ) {
        void finish(current)
      }
    })
    globalInputManager.acquire('tools-recorder')
    // 计算原生捕获模式与物理像素参数（不再包含倒计时）。
    const physical = screen.dipToScreenRect(null, display.bounds)
    const center = [
      physical.x + Math.round(physical.width / 2),
      physical.y + Math.round(physical.height / 2)
    ]
    const crop =
      chosen.kind === 'region'
        ? [chosen.x, chosen.y, chosen.x + chosen.width, chosen.y + chosen.height].map(
            (value) => Math.round((value * display.scaleFactor) / 2) * 2
          )
        : []
    const mode = chosen.kind === 'window' ? 2 : chosen.kind === 'region' ? 3 : 1
    const target = chosen.kind === 'window' ? String(chosen.hwnd) : [...center, ...crop].join(',')
    publish(current)
    control.showInactive()
    if ((mergedOptions.clicks || mergedOptions.keys) && chosen.kind !== 'window') {
      const effects = new BrowserWindow({
        ...capture,
        frame: false,
        thickFrame: false,
        transparent: true,
        focusable: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        show: false,
        resizable: false,
        webPreferences: {
          preload: resource('recorder-effects-preload.cjs'),
          contextIsolation: true,
          nodeIntegration: false
        }
      })
      current.effects = effects
      effects.setIgnoreMouseEvents(true)
      effects.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
      effects.webContents.on('will-navigate', (event) => event.preventDefault())
      await effects.loadFile(resource('recorder-effects.html'))
      if (controller.signal.aborted) {
        return { cancelled: true, preferences: extractPreferences(mergedOptions) }
      }
      effects.showInactive()
      if (mergedOptions.clicks) {
        globalInputManager.on('tools-recorder', 'mousedown', (event) => {
          if (effects.isDestroyed()) return
          const point = screen.screenToDipPoint({ x: event.x, y: event.y })
          if (
            point.x < capture.x ||
            point.y < capture.y ||
            point.x > capture.x + capture.width ||
            point.y > capture.y + capture.height
          ) {
            return
          }
          const color = event.button === 2 ? mergedOptions.rightColor : mergedOptions.clickColor
          effects.webContents.send('recorder:effect', {
            type: 'click',
            x: point.x - capture.x,
            y: point.y - capture.y,
            color: /^#[a-f0-9]{6}$/i.test(color || '') ? color : '#34d399',
            emoji:
              mergedOptions.clickStyle === 'emoji'
                ? String(
                    (event.button === 2 ? mergedOptions.rightEmoji : mergedOptions.clickEmoji) ||
                      (event.button === 2 ? '🤣' : '😎')
                  ).slice(0, 16)
                : ''
          })
        })
      }
      if (mergedOptions.keys) {
        globalInputManager.on('tools-recorder', 'keydown', (event) => {
          if (effects.isDestroyed()) return
          const key = Object.keys(UiohookKey).find((name) => UiohookKey[name] === event.keycode)
          if (!key || key === 'F10') return
          const keys = [
            event.ctrlKey ? 'Ctrl' : '',
            event.altKey ? 'Alt' : '',
            event.shiftKey ? 'Shift' : '',
            event.metaKey ? 'Win' : '',
            key
          ].filter(Boolean)
          effects.webContents.send('recorder:effect', {
            type: 'key',
            keys: [...new Set(keys)].join(' + '),
            style: ['default', 'apple-wireless', 'claymorphism', 'mechanical', 'rgb'].includes(
              mergedOptions.keyStyle || ''
            )
              ? mergedOptions.keyStyle
              : 'default',
            position: mergedOptions.keyPosition
          })
        })
      }
    }
    await launchWorker(current, [
      String(mode),
      target,
      mergedOptions.systemAudio && mergedOptions.microphone
        ? '3'
        : mergedOptions.systemAudio
          ? '1'
          : mergedOptions.microphone
            ? '2'
            : '0',
      mergedOptions.cursor === false ? '0' : '1',
      quality === 'high' ? '1' : '0',
      current.file
    ])
    if (controller.signal.aborted) {
      return { cancelled: true, preferences: extractPreferences(mergedOptions) }
    }
    current.phase = 'recording'
    current.started = Date.now()
    publish(current)
    return { recording: true, preferences: extractPreferences(mergedOptions) }
  } catch (error) {
    if (current) {
      current.error = error instanceof Error ? error.message : String(error)
      await finish(current)
    }
    throw error
  } finally {
    try {
      if (controller.signal.aborted && current) await finish(current)
      if (!current && preparedFolder) {
        await fs.rm(preparedFolder, { recursive: true, force: true, maxRetries: 3 })
      }
    } finally {
      if (pending === operation) pending = null
      completeStart()
      requestIdleMemoryReclaim()
    }
  }
}

/**
 * 只取消指定旧会话尚未转交的启动操作。
 * @param owner 调用页面 ID。
 * @param id 启动请求 ID。
 * @returns 无返回值。
 */
export function cancelRecorderStart(owner: number, id: string): void {
  if (pending?.owner === owner && pending.id === id) pending.controller.abort()
}

/**
 * 收束当前录屏会话及预览窗口，不影响其他工具或全局剪贴板采集。
 * @param reveal 用户主动停止时打开预览窗口，宿主退出时直接保存 MP4 并关闭预览。
 * @returns 录制与预览资源清理完成后的 Promise。
 */
export async function stopRecorder(reveal = true): Promise<void> {
  const starting = pending
  starting?.controller.abort()
  region?.resolve(null)
  if (session) {
    session.reveal = reveal
    await finish(session)
  }
  if (!reveal && previewSession) {
    await closePreviewSession(previewSession)
  }
  if (starting) await starting.closed
}
