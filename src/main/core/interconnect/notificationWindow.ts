import { BrowserWindow, screen, type Rectangle } from 'electron'
import notificationPreload from '../../../../resources/interconnect-progress-preload.cjs?asset'
import { applyToolsWindowIdentity, getToolsWindowIcon } from '../toolsWindowIdentity'

/** 点击互联通知后打开的目标界面。 */
export type InterconnectNotificationTarget = 'settings' | 'panel'

/** 通知弹窗展示内容。 */
export interface InterconnectNotificationPayload {
  /** 通知标题。 */
  title: string
  /** 通知正文。 */
  body: string
  /** 点击通知后打开的目标界面。 */
  target: InterconnectNotificationTarget
  /** 底部操作提示文案。 */
  actionLabel: string
  /** 左上角 TabDo / 互联图标 data URL。 */
  iconUrl: string
}

/** 通知弹窗固定宽度。 */
const NOTIFICATION_WIDTH = 356

/** 通知弹窗固定高度。 */
const NOTIFICATION_HEIGHT = 126

/** 与屏幕边缘及其他悬浮窗的间距。 */
const EDGE_MARGIN = 18

/** 避让传输进度窗时的垂直间距。 */
const STACK_GAP = 10

/** 普通通知自动关闭时长（毫秒）。 */
const DEFAULT_TIMEOUT_MS = 6500

/** 需要用户确认或排查的配对/失败通知自动关闭时长（毫秒）。 */
const IMPORTANT_TIMEOUT_MS = 8500

/**
 * 读取可安全内嵌进通知页的本地 PNG 图标 data URL。
 * @returns PNG data URL；读取失败时返回空字符串。
 */
function loadNotificationIconUrl(): string {
  try {
    const icon = getToolsWindowIcon('interconnect-transfer')
    if (icon.isEmpty()) return ''
    return icon.resize({ width: 18, height: 18 }).toDataURL()
  } catch {
    return ''
  }
}

/**
 * 生成互联通知弹窗的自包含静态页面。
 * @returns 可直接加载的 data URL。
 */
function buildNotificationPage(): string {
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>TabDo</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
  body {
    font-family: "Segoe UI", "Microsoft YaHei", system-ui, sans-serif;
    background: #ffffff;
    color: #1f2328;
    user-select: none;
  }
  .card {
    width: 100%;
    height: 100%;
    padding: 10px 14px;
    border: 1px solid #e5e7eb;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    gap: 6px;
    cursor: pointer;
    transition: background-color .15s ease, border-color .15s ease;
  }
  .card:hover {
    background: #f8fafc;
    border-color: #d0d7de;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 20px;
  }
  .brand-icon {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    flex: none;
    object-fit: contain;
  }
  .brand-icon.hidden { display: none; }
  .brand-name {
    font-size: 12px;
    font-weight: 600;
    color: #4b5563;
    letter-spacing: 0.1px;
  }
  .close-btn {
    margin-left: auto;
    width: 22px;
    height: 22px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #6b7280;
    font-size: 15px;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .close-btn:hover {
    background: rgba(15, 23, 42, .08);
    color: #111827;
  }
  .title {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .body {
    font-size: 12px;
    line-height: 1.45;
    color: #4b5563;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-word;
    flex: 1;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 500;
    color: #2563eb;
    padding-top: 2px;
  }
  @media (prefers-color-scheme: dark) {
    body, .card {
      background: #1f2126;
      color: #e8eaed;
    }
    .card {
      border-color: #353941;
    }
    .card:hover {
      background: #262930;
      border-color: #454a54;
    }
    .brand-name { color: #b4bac4; }
    .body { color: #a7aeb8; }
    .close-btn { color: #9aa0a6; }
    .close-btn:hover {
      background: rgba(255, 255, 255, .1);
      color: #f1f3f4;
    }
    .footer { color: #60a5fa; }
  }
</style>
</head>
<body>
  <div class="card" id="card" role="button" tabindex="0">
    <div class="header">
      <img class="brand-icon hidden" id="brand-icon" alt="" />
      <span class="brand-name">TabDo</span>
      <button class="close-btn" id="close-btn" type="button" aria-label="关闭通知" title="关闭">×</button>
    </div>
    <div class="title" id="title"></div>
    <div class="body" id="body"></div>
    <div class="footer">
      <span id="action-label"></span>
      <span aria-hidden="true">›</span>
    </div>
  </div>
<script>
  const card = document.getElementById('card')
  const iconEl = document.getElementById('brand-icon')
  const titleEl = document.getElementById('title')
  const bodyEl = document.getElementById('body')
  const actionEl = document.getElementById('action-label')
  const closeBtn = document.getElementById('close-btn')

  function render(payload) {
    if (!payload) return
    if (payload.iconUrl) {
      iconEl.src = payload.iconUrl
      iconEl.classList.remove('hidden')
    } else {
      iconEl.classList.add('hidden')
    }
    titleEl.textContent = payload.title || 'TabDo'
    bodyEl.textContent = payload.body || ''
    actionEl.textContent = payload.actionLabel || ''
  }

  window.interconnectProgress && window.interconnectProgress.onNotification(render)

  card.addEventListener('click', () => {
    window.interconnectProgress && window.interconnectProgress.activateNotification()
  })
  closeBtn.addEventListener('click', (event) => {
    event.stopPropagation()
    window.interconnectProgress && window.interconnectProgress.dismissNotification()
  })
  card.addEventListener('mouseenter', () => {
    window.interconnectProgress && window.interconnectProgress.pauseNotification(true)
  })
  card.addEventListener('mouseleave', () => {
    window.interconnectProgress && window.interconnectProgress.pauseNotification(false)
  })
</script>
</body>
</html>`
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
}

/**
 * 依据通知标题与正文决定点击通知后打开设置页还是传输面板。
 * @param title 通知标题。
 * @param body 通知正文。
 * @param explicitTarget 调用方显式指定的目标页面。
 * @returns 目标页面类型。
 */
export function resolveNotificationTarget(
  title: string,
  body: string,
  explicitTarget?: InterconnectNotificationTarget
): InterconnectNotificationTarget {
  if (explicitTarget) return explicitTarget
  if (
    title === '互联服务' ||
    body.includes('设置') ||
    body.includes('配对') ||
    body.includes('未启动') ||
    body.includes('在线设备')
  ) {
    return 'settings'
  }
  return 'panel'
}

/**
 * 依据标题与跳转目标生成底部操作提示文本。
 * @param target 点击后的目标界面。
 * @returns 简短明确的中文操作引导。
 */
export function buildNotificationActionLabel(target: InterconnectNotificationTarget): string {
  return target === 'settings' ? '点击前往「设置 → 互联服务」' : '点击打开「互联传输」窗口'
}

/**
 * 计算通知弹窗在工作区右下角的位置，若进度窗可见则自动放到其上方避免遮挡。
 * @param workArea 主显示器工作区矩形。
 * @param anchorBounds 可选的进度窗可见矩形。
 * @returns 通知弹窗左上角坐标。
 */
export function computeNotificationPosition(
  workArea: Rectangle,
  anchorBounds: Rectangle | null
): { x: number; y: number } {
  const x = Math.max(workArea.x, workArea.x + workArea.width - NOTIFICATION_WIDTH - EDGE_MARGIN)
  const defaultY = Math.max(
    workArea.y,
    workArea.y + workArea.height - NOTIFICATION_HEIGHT - EDGE_MARGIN
  )
  if (!anchorBounds) return { x, y: defaultY }

  // 仅当进度窗停靠在通知弹窗所在的右下角区域时向上避让。
  const overlapsHorizontally =
    anchorBounds.x < x + NOTIFICATION_WIDTH && anchorBounds.x + anchorBounds.width > x
  const overlapsVertically =
    anchorBounds.y < defaultY + NOTIFICATION_HEIGHT &&
    anchorBounds.y + anchorBounds.height > defaultY
  if (!overlapsHorizontally || !overlapsVertically) return { x, y: defaultY }

  const stackedY = anchorBounds.y - NOTIFICATION_HEIGHT - STACK_GAP
  if (stackedY >= workArea.y + EDGE_MARGIN) {
    return { x, y: stackedY }
  }
  // 屏幕高度极矮时改为贴靠进度窗左侧。
  const leftX = Math.max(workArea.x + EDGE_MARGIN, anchorBounds.x - NOTIFICATION_WIDTH - STACK_GAP)
  return { x: leftX, y: defaultY }
}

/**
 * 互联服务与互联传输的自绘桌面通知弹窗。
 *
 * 替代依赖 Windows Start Menu / AUMID 注册的 Electron 系统通知，
 * 避免左上角显示“Electron”以及点击后误拉起 Electron 主页，并支持直达设置页或传输面板。
 */
export class InterconnectNotificationWindow {
  private window: BrowserWindow | null = null
  private closeTimer: NodeJS.Timeout | null = null
  private currentPayload: InterconnectNotificationPayload | null = null
  private paused = false
  private currentDurationMs = DEFAULT_TIMEOUT_MS

  /**
   * 创建通知弹窗管理器。
   * @param onActivate 点击通知正文时的跳转回调。
   * @param getAnchorBounds 读取当前传输进度窗可见矩形，用于避让排版。
   */
  constructor(
    private readonly onActivate: (target: InterconnectNotificationTarget) => void,
    private readonly getAnchorBounds: () => Rectangle | null
  ) {}

  /**
   * 展示或更新一条互联通知弹窗。
   * @param title 通知标题。
   * @param body 通知正文。
   * @param target 点击后跳转的目标页面。
   * @returns 无返回值。
   */
  public show(title: string, body: string, target: InterconnectNotificationTarget): void {
    const payload: InterconnectNotificationPayload = {
      title,
      body,
      target,
      actionLabel: buildNotificationActionLabel(target),
      iconUrl: loadNotificationIconUrl()
    }
    this.currentPayload = payload
    this.paused = false
    this.currentDurationMs =
      target === 'settings' || title.includes('失败') ? IMPORTANT_TIMEOUT_MS : DEFAULT_TIMEOUT_MS

    const position = this.resolvePosition()
    if (!this.window || this.window.isDestroyed()) {
      this.create(position, payload)
    } else {
      this.window.setBounds({
        x: position.x,
        y: position.y,
        width: NOTIFICATION_WIDTH,
        height: NOTIFICATION_HEIGHT
      })
      if (!this.window.webContents.isDestroyed() && !this.window.webContents.isLoadingMainFrame()) {
        this.window.webContents.send('interconnect-notification-update', payload)
      }
      if (!this.window.isVisible()) this.window.showInactive()
    }
    this.scheduleAutoClose(this.currentDurationMs)
  }

  /**
   * 判定 IPC 发送方是否属于当前通知弹窗。
   * @param webContentsId 页面 WebContents 标识。
   * @returns 匹配存活通知弹窗时返回 true。
   */
  public owns(webContentsId: number): boolean {
    return (
      !!this.window &&
      !this.window.isDestroyed() &&
      !this.window.webContents.isDestroyed() &&
      this.window.webContents.id === webContentsId
    )
  }

  /**
   * 响应用户点击通知正文：先关闭弹窗，再打开对应目标界面。
   * @returns 无返回值。
   */
  public activate(): void {
    const target = this.currentPayload?.target
    this.dispose()
    if (target) this.onActivate(target)
  }

  /**
   * 根据鼠标悬停状态暂停或恢复自动关闭计时。
   * @param paused true 表示悬停暂停，false 表示移出恢复。
   * @returns 无返回值。
   */
  public setPaused(paused: boolean): void {
    this.paused = paused
    if (paused) {
      this.clearCloseTimer()
      return
    }
    if (this.window && !this.window.isDestroyed()) {
      // 鼠标移出后保留较短的阅读收尾时长，避免刚移开就瞬间消失。
      this.scheduleAutoClose(Math.min(this.currentDurationMs, 3500))
    }
  }

  /**
   * 立即关闭通知弹窗并清理计时器，不保留后台窗口或视图。
   * @returns 无返回值。
   */
  public dispose(): void {
    this.clearCloseTimer()
    this.paused = false
    this.currentPayload = null
    if (this.window && !this.window.isDestroyed()) this.window.close()
    this.window = null
  }

  /**
   * 计算弹窗在当前主显示器工作区的坐标。
   * @returns 屏幕坐标。
   */
  private resolvePosition(): { x: number; y: number } {
    const { workArea } = screen.getPrimaryDisplay()
    return computeNotificationPosition(workArea, this.getAnchorBounds())
  }

  /**
   * 创建无焦点非抢占的通知弹窗并加载内容。
   * @param position 目标坐标。
   * @param payload 初始展示内容。
   * @returns 无返回值。
   */
  private create(
    position: { x: number; y: number },
    payload: InterconnectNotificationPayload
  ): void {
    this.window = new BrowserWindow({
      title: 'TabDo',
      width: NOTIFICATION_WIDTH,
      height: NOTIFICATION_HEIGHT,
      x: position.x,
      y: position.y,
      resizable: false,
      maximizable: false,
      minimizable: false,
      fullscreenable: false,
      frame: false,
      skipTaskbar: true,
      focusable: false,
      alwaysOnTop: true,
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        preload: notificationPreload
      }
    })
    // 通知弹窗统一使用 TabDo 互联身份并保持不在任务栏占位。
    applyToolsWindowIdentity(this.window, 'interconnect-transfer', true)
    this.window.setAlwaysOnTop(true, 'pop-up-menu')
    this.window.setMenuBarVisibility(false)
    this.window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    this.window.webContents.on('will-navigate', (event) => event.preventDefault())
    this.window.loadURL(buildNotificationPage())
    this.window.webContents.on('did-finish-load', () => {
      if (!this.window || this.window.isDestroyed()) return
      this.window.webContents.send(
        'interconnect-notification-update',
        this.currentPayload ?? payload
      )
      this.window.showInactive()
    })
    this.window.on('closed', () => {
      this.clearCloseTimer()
      this.window = null
      this.currentPayload = null
    })
    this.window.on('page-title-updated', (event) => event.preventDefault())
  }

  /**
   * 重新安排通知自动关闭定时器。
   * @param delayMs 延迟毫秒数。
   * @returns 无返回值。
   */
  private scheduleAutoClose(delayMs: number): void {
    this.clearCloseTimer()
    if (this.paused) return
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null
      this.dispose()
    }, delayMs)
  }

  /**
   * 清除自动关闭定时器。
   * @returns 无返回值。
   */
  private clearCloseTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer)
      this.closeTimer = null
    }
  }
}
