import { BrowserWindow, session, shell, WebContents, WebContentsView } from 'electron'
import fsSync from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import hideWindowHtml from '../../../resources/hideWindow.html?asset'

import mainPreload from '../../../resources/preload.js?asset'
import api from '../api'
import { CALL_AI_VIEW_HEIGHT, CALL_AI_WINDOW_WIDTH, WINDOW_WIDTH } from '../common/constants'
import { DEFAULT_PLUGIN_HEIGHT } from '../../shared/mainWindowLayout'
import detachedWindowManager, {
  type DetachedPluginUpgradeSnapshot
} from '../core/detachedWindowManager'
import { GLOBAL_SCROLLBAR_CSS } from '../core/globalStyles'
import { buildPluginThemeCSS, getCurrentPluginThemeState } from '../core/pluginTheme'
import {
  CUSTOM_INTERNAL_API_PLUGIN_NAMES_KEY,
  canPluginUseInternalApi,
  isBundledInternalPlugin,
  normalizeCustomInternalApiPluginNames
} from '../core/internalPlugins'
import pluginWindowManager from '../core/pluginWindowManager'
import { registerIconProtocolForSession } from '../core/iconProtocol'
import lmdbInstance from '../core/lmdb/lmdbInstance'
import databaseAPI from '../api/shared/database'
import proxyManager from './proxyManager'
import { ensurePluginSessionPreload } from '../core/pluginSessionPreload'
import { forceRepaintView } from '../core/viewRepaint'
import { requestPluginResponse } from '../core/pluginRpc'
import {
  EnterPayload,
  PluginAssemblyCoordinator,
  type AssemblySession
} from './pluginAssemblyCoordinator'
import devToolsShortcut, { getDevToolsMode } from '../utils/devToolsShortcut'
import windowManager from './windowManager'
import { getPluginDataPrefix, getPluginSessionPartition } from '../../shared/pluginRuntimeNamespace'
import { resolvePluginWindowConfig } from '../../shared/pluginWindowConfig'
import type { CursorPoint } from '../../shared/windowPlacement'
import { readRememberedWindowSize, writeRememberedWindowSize } from '../core/windowSizeMemory'
import aiRequestStatusTracker from '../core/aiRequestStatusTracker'
import {
  applyToolsWindowIdentity,
  getToolsWindowTitle,
  resetToolsWindowIdentity
} from '../core/toolsWindowIdentity'
import {
  isToolsPluginPath,
  releaseToolsView,
  getRetiringToolsOwner,
  stopRetiringToolsViews
} from '../core/toolsLifecycle'

console.log('[Plugin] mainPreload', mainPreload)

const PLUGIN_OUT_GRACE_MS = 200

/**
 * 为插件视图注册外部链接拦截器
 * 同源 http/https 导航保留在插件内部，跨源链接使用系统默认浏览器打开，避免开发中插件热更新导致错误地在浏览器打开
 */
export function registerExternalLinkInterceptor(webContents: WebContents): void {
  const isHttpUrl = (url: string): boolean =>
    url.startsWith('http://') || url.startsWith('https://')

  const isSameHttpOrigin = (currentUrl: string, targetUrl: string): boolean => {
    if (!isHttpUrl(currentUrl) || !isHttpUrl(targetUrl)) return false

    try {
      return new URL(currentUrl).origin === new URL(targetUrl).origin
    } catch {
      return false
    }
  }

  // 拦截插件内部的页面跳转（如 <a href="..."> 点击）
  webContents.on('will-navigate', (event, url) => {
    const currentUrl = webContents.getURL()
    if (isHttpUrl(url) && !isSameHttpOrigin(currentUrl, url)) {
      event.preventDefault()
      console.log('[Plugin] 拦截跨源页面跳转，使用默认浏览器打开:', {
        from: currentUrl,
        to: url
      })
      shell.openExternal(url)
    }
  })

  // 拦截 target="_blank" 或 window.open 打开的链接，统一交给系统默认浏览器
  webContents.setWindowOpenHandler(({ url }) => {
    if (isHttpUrl(url)) {
      console.log('[Plugin] 拦截新窗口打开，使用默认浏览器打开:', url)
      shell.openExternal(url)
    }
    return { action: 'deny' }
  })
}

interface PluginViewInfo {
  path: string
  name: string
  view: WebContentsView
  cmdName?: string
  height?: number
  subInputPlaceholder?: string
  subInputValue?: string // 搜索框的值
  subInputVisible?: boolean // 子输入框是否可见
  logo?: string
  isDevelopment?: boolean
  backgroundRunning?: boolean // plugin.json pluginSetting.backgroundRunning，后台不节流
  single?: boolean // plugin.json pluginSetting.single, true/默认 = 单例不可多开, false = 允许多开
}

interface PluginLastEnterState {
  featureCode: string
  cmdType: string
}

export interface PluginUpgradeRelaunchContext {
  surface: 'main' | 'detached'
  pluginName: string
  pluginPath: string
  featureCode: string
  cmdName?: string
  cmdType: string
  param: any
  height: number
  detachedSnapshot?: DetachedPluginUpgradeSnapshot
}

export class PluginManager {
  private readonly runtimeUsers = new Map<string, number>()
  private readonly pendingPreloads = new Map<string, Promise<void>>()
  private readonly pluginConfigCache = new Map<
    string,
    { mtimeMs: number; size: number; config: any }
  >()

  /**
   * 为一次显式后台能力调用持有运行时，最后一个调用结束后退役隐藏页面。
   * @param pluginPath 目标插件路径。
   * @returns 必须在 finally 中调用的幂等释放器。
   */
  public retainPluginRuntime(pluginPath: string): () => void {
    this.runtimeUsers.set(pluginPath, (this.runtimeUsers.get(pluginPath) || 0) + 1)
    let released = false
    return () => {
      if (released) return
      released = true
      const remaining = (this.runtimeUsers.get(pluginPath) || 1) - 1
      if (remaining > 0) {
        this.runtimeUsers.set(pluginPath, remaining)
        return
      }
      this.runtimeUsers.delete(pluginPath)
      // 仍可见的当前页面由前台会话持有，不受一次后台调用结束影响。
      if (this.currentPluginPath === pluginPath) return
      const cached = this.pluginViews.find((entry) => entry.path === pluginPath)
      if (!cached) return
      this.pluginViews = this.pluginViews.filter((entry) => entry !== cached)
      this.pluginLastEnterState.delete(pluginPath)
      const id = cached.view.webContents.id
      releaseToolsView(cached.view.webContents, () => this.assemblyCoordinator.clearDomReady(id), {
        name: cached.name,
        path: pluginPath,
        logo: cached.logo
      })
    }
  }

  // ==================== 插件配置/视图创建辅助方法 ====================

  /**
   * 从数据库查询插件信息
   */
  private fetchPluginInfoFromDB(pluginPath: string): any {
    try {
      const plugins = api.dbGet('plugins')
      if (plugins && Array.isArray(plugins)) {
        return plugins.find((p: any) => p.path === pluginPath) || null
      }
    } catch (error) {
      console.error('[Plugin] 查询插件信息失败:', error)
    }
    return null
  }

  /**
   * 判断插件是否为需要保护源码的正式闭源插件。
   * 开发模式插件即使来源类型为 closed_source，也保留调试能力，方便本地开发联调。
   */
  private isClosedSourcePlugin(pluginPath: string): boolean {
    const pluginInfo = this.fetchPluginInfoFromDB(pluginPath)
    if (pluginInfo?.isDevelopment === true) return false

    if (pluginInfo?.sourceType === 'closed_source') return true

    // 兼容尚未写入注册表 sourceType 的插件；plugin.json 只能提供更严格的限制，
    // 不能把一个已标记为闭源的插件降级成开源。
    try {
      return this.readPluginConfig(pluginPath)?.sourceType === 'closed_source'
    } catch {
      return false
    }
  }

  /**
   * 获取插件 DevTools 权限。
   * @param pluginPath 插件物理路径
   */
  public getPluginDevToolsPermission(pluginPath: string): {
    allowed: boolean
    error?: string
  } {
    if (this.isClosedSourcePlugin(pluginPath)) {
      return { allowed: false, error: '闭源插件不支持打开开发者工具' }
    }
    return { allowed: true }
  }

  /**
   * 读取并按 mtime/size 有界缓存 plugin.json 配置，避免单次启动重复同步解析。
   * @param pluginPath 插件根目录绝对路径。
   * @returns 解析后的插件清单对象（只读使用）。
   * @throws 清单不存在或 JSON 非法时抛出。
   */
  private readPluginConfig(pluginPath: string): any {
    const pluginJsonPath = path.join(pluginPath, 'plugin.json')
    const stat = fsSync.statSync(pluginJsonPath)
    const cached = this.pluginConfigCache.get(pluginPath)
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      return cached.config
    }
    const config = JSON.parse(fsSync.readFileSync(pluginJsonPath, 'utf-8'))
    // 有界缓存最多保留 64 份不可变清单，防止开发期反复挂载造成内存增长。
    if (this.pluginConfigCache.size >= 64) {
      const oldestKey = this.pluginConfigCache.keys().next().value
      if (oldestKey !== undefined) this.pluginConfigCache.delete(oldestKey)
    }
    this.pluginConfigCache.set(pluginPath, { mtimeMs: stat.mtimeMs, size: stat.size, config })
    return config
  }

  /**
   * 供启动器复用的 plugin.json 缓存读取入口。
   * @param pluginPath 插件根目录绝对路径。
   * @returns 解析后的清单对象；读取失败时返回 null。
   */
  public getPluginConfig(pluginPath: string): any {
    try {
      return this.readPluginConfig(pluginPath)
    } catch (error) {
      console.error('[Plugin] 读取 plugin.json 失败:', error)
      return null
    }
  }

  /**
   * 判断指定 feature 是否设置了 mainHide
   * 同时检查 plugin.json 静态配置和数据库中的动态指令
   */
  private isFeatureMainHide(pluginPath: string, featureCode: string): boolean {
    try {
      // 1. 检查 plugin.json 中的静态 features
      const pluginConfig = this.readPluginConfig(pluginPath)
      const staticFeature = pluginConfig.features?.find((f: any) => f.code === featureCode)
      if (staticFeature?.mainHide === true) return true

      // 2. 检查数据库中的动态 features
      const pluginInfoFromDB = this.fetchPluginInfoFromDB(pluginPath)
      const effectiveName = pluginInfoFromDB?.name || pluginConfig.name
      if (effectiveName) {
        const doc = lmdbInstance.get(`${getPluginDataPrefix(effectiveName)}dynamic-features`)
        if (doc?.data) {
          const dynamicFeatures = JSON.parse(doc.data).features || []
          const dynamicFeature = dynamicFeatures.find((f: any) => f.code === featureCode)
          if (dynamicFeature?.mainHide === true) return true
        }
      }

      return false
    } catch {
      return false
    }
  }

  /**
   * 判断启动指定 feature 时是否应保持主窗口隐藏。
   * @param pluginPath 插件目录路径。
   * @param featureCode 要启动的 feature code。
   * @returns feature 设置了 `mainHide: true` 时返回 true，否则返回 false。
   */
  public shouldKeepMainWindowHidden(pluginPath: string, featureCode: string): boolean {
    return this.isFeatureMainHide(pluginPath, featureCode)
  }

  /**
   * 判断功能是否始终在独立窗口打开，用于启动前收起宿主搜索界面。
   * @param pluginPath 插件物理路径。
   * @param featureCode 要启动的功能代码。
   * @returns 内置设置和呼叫AI返回 true。
   */
  public shouldLaunchInDetachedWindow(pluginPath: string, featureCode: string): boolean {
    try {
      const pluginConfig = this.readPluginConfig(pluginPath)
      return (
        pluginConfig?.name === 'setting' ||
        (pluginConfig?.name === 'system' && featureCode === 'call-ai')
      )
    } catch {
      return false
    }
  }

  /**
   * 读取清单声明的默认正文高度，作为内嵌视图的首帧高度。
   * @param pluginPath 插件目录。
   * @param featureCode 本次子组件指令。
   * @returns 声明的正文高度，未声明或读取失败时返回 undefined。
   */
  private declaredViewHeight(pluginPath: string, featureCode: string): number | undefined {
    try {
      return resolvePluginWindowConfig(this.readPluginConfig(pluginPath), featureCode).height
    } catch {
      return undefined
    }
  }

  /**
   * 给固定内容工具使用紧凑的首帧高度，避免进入后先展开默认大页面。
   * @param pluginPath 插件目录。
   * @param featureCode 本次子组件指令。
   * @returns 固定工具初始高度，其他插件返回 undefined 沿用缓存策略。
   */
  private initialToolsHeight(pluginPath: string, featureCode: string): number | undefined {
    if (!isToolsPluginPath(pluginPath)) return this.declaredViewHeight(pluginPath, featureCode)
    return (
      {
        'qrcode-scan': 270,
        'call-ai': CALL_AI_VIEW_HEIGHT,
        'folder-break': 180,
        'file-renamer': 580,
        'file-locksmith': 540,
        'screen-recorder': 0,
        'presentation-recorder': 0,
        'presentation-editor': 680,
        'screen-recorder-stop': 0,
        'image-batch': 540,
        'image-batch-folder': 540,
        'image-manual-crop': 540,
        'image-merge': 540,
        'video-batch': 540,
        'web-quick-open': 480,
        'web-search-text': 0,
        'web-search-image': 0
      } as Record<string, number>
    )[featureCode]
  }

  /**
   * 判断插件是否允许多开（pluginSetting.single 默认/true = 不可多开, false = 允许多开）
   */
  private isPluginMultiOpenAllowed(pluginPath: string): boolean {
    const cached = this.pluginViews.find((v) => v.path === pluginPath)
    if (cached) return cached.single === false
    try {
      const pluginConfig = this.readPluginConfig(pluginPath)
      return pluginConfig.pluginSetting?.single === false
    } catch {
      return false
    }
  }

  /**
   * 构建插件 logo 的 file:// URL
   */
  private buildPluginLogoUrl(pluginPath: string, logoRelPath?: string): string {
    return logoRelPath ? pathToFileURL(path.join(pluginPath, logoRelPath)).href : ''
  }

  /**
   * 根据插件类型和运行环境解析插件视图入口 URL。
   * @param pluginPath 插件文件所在目录
   * @param pluginConfig 插件配置
   * @param isDevelopment 是否以开发模式运行插件
   * @returns 插件入口 URL 及无界面插件标记
   */
  /**
   * 解析插件入口 URL，内置工具附加目标功能码以便并行预取对应异步组件块。
   * @param pluginPath 插件文件所在目录
   * @param pluginConfig 插件配置
   * @param isDevelopment 是否以开发模式运行插件
   * @param featureCode 可选的目标功能码
   * @returns 插件入口 URL 及无界面插件标记
   */
  private resolvePluginUrl(
    pluginPath: string,
    pluginConfig: any,
    isDevelopment: boolean,
    featureCode?: string
  ): { pluginUrl: string; isConfigHeadless: boolean } {
    const isConfigHeadless = !pluginConfig.main

    if (isConfigHeadless) {
      console.log('[Plugin] 检测到无界面插件(Config):', pluginConfig.name)
      return { pluginUrl: pathToFileURL(hideWindowHtml).href, isConfigHeadless }
    }
    let rawUrl: string
    if (isDevelopment) {
      // E2E 使用独立端口，避免占用日常设置插件开发服务器的 5177 端口。
      const developmentMain =
        pluginConfig.name === 'setting' && process.env.TABDO_SETTING_DEV_SERVER_URL
          ? process.env.TABDO_SETTING_DEV_SERVER_URL
          : pluginConfig.name === 'system' && process.env.TABDO_SOURCE_PREVIEW === '1'
            ? 'http://127.0.0.1:15178'
            : pluginConfig.development?.main
      if (developmentMain) {
        console.log('[Plugin] 开发中插件，使用 development.main:', developmentMain)
        rawUrl = developmentMain
      } else if (pluginConfig.main.startsWith('http')) {
        console.log('[Plugin] 网络插件:', pluginConfig.main)
        rawUrl = pluginConfig.main
      } else {
        rawUrl = pathToFileURL(path.join(pluginPath, pluginConfig.main)).href
      }
    } else if (pluginConfig.main.startsWith('http')) {
      console.log('[Plugin] 网络插件:', pluginConfig.main)
      rawUrl = pluginConfig.main
    } else {
      rawUrl = pathToFileURL(path.join(pluginPath, pluginConfig.main)).href
    }
    // 仅为内置工具附加 code 查询参数，让 App.vue 与 dom-ready 并行预取单个目标子组件。
    if (pluginConfig.name === 'system' && featureCode) {
      try {
        const parsed = new URL(rawUrl)
        parsed.searchParams.set('code', featureCode)
        return { pluginUrl: parsed.href, isConfigHeadless }
      } catch {
        // 保留原始地址避免异常 URL 阻断加载。
      }
    }
    return { pluginUrl: rawUrl, isConfigHeadless }
  }

  /**
   * 复用插件 Session 并幂等配置公共 preload、代理和图标协议。
   * @param pluginName 插件有效名称。
   * @param pluginPath 插件路径。
   * @returns 配置完成的插件 Session。
   * @throws 代理或 Session 初始化失败时抛出。
   */
  private async setupPluginSession(
    pluginName: string,
    pluginPath: string
  ): Promise<Electron.Session> {
    const partition = getPluginSessionPartition(pluginName)
    console.log('[Plugin] 设置插件 Session:', {
      pluginName,
      pluginPath,
      partition
    })
    const sess = session.fromPartition(partition)
    ensurePluginSessionPreload(sess, mainPreload)
    await proxyManager.applyProxyToSession(sess, `插件 ${pluginName}`)
    if (isBundledInternalPlugin(pluginName)) {
      registerIconProtocolForSession(sess)
    }
    return sess
  }

  /**
   * 创建插件的 WebContentsView 实例
   */
  private createPluginWebContentsView(
    sess: Electron.Session,
    preloadPath?: string
  ): WebContentsView {
    const view = new WebContentsView({
      webPreferences: {
        backgroundThrottling: false,
        contextIsolation: false,
        nodeIntegration: false,
        webSecurity: false,
        sandbox: false,
        allowRunningInsecureContent: true,
        webviewTag: true,
        preload: preloadPath,
        session: sess,
        defaultFontSize: 14
      }
    })
    view.setBackgroundColor('#00000000')
    return view
  }

  /**
   * 按插件后台运行策略设置 WebContents 节流
   * @param view 插件视图
   * @param _pluginPath 兼容调用位置的插件路径。
   * @param hidden true=后台隐藏；false=前台展示。
   * @returns 无返回值。
   */
  private applyBackgroundThrottlingByPolicy(
    view: WebContentsView,
    _pluginPath: string | null | undefined,
    hidden: boolean
  ): void {
    if (view.webContents.isDestroyed()) return

    // 前台展示时始终关闭节流，保证交互响应
    if (!hidden) {
      view.webContents.backgroundThrottling = false
      return
    }

    // 后台页面只用于有限调用；退出后由统一作用域收束。
    view.webContents.backgroundThrottling = hidden
  }

  /**
   * 通知宿主渲染进程显示已打开的插件及其当前指令。
   * @param pluginConfig 插件配置。
   * @param pluginPath 插件路径。
   * @param logoUrl 宿主图标地址。
   * @param featureCode 当前功能码。
   * @param cmdName 当前指令名称。
   * @param subInputPlaceholder 子输入框占位文案。
   * @param subInputVisible 子输入框是否可见。
   * @returns 无返回值。
   */
  private sendPluginOpenedEvent(
    pluginConfig: any,
    pluginPath: string,
    logoUrl: string,
    featureCode: string,
    cmdName: string,
    subInputPlaceholder: string,
    subInputVisible: boolean
  ): void {
    const pluginInfoFromDB = this.fetchPluginInfoFromDB(pluginPath)
    const sourceType =
      pluginInfoFromDB?.isDevelopment === true
        ? 'open_source'
        : pluginInfoFromDB?.sourceType === 'closed_source' ||
            pluginConfig.sourceType === 'closed_source'
          ? 'closed_source'
          : 'open_source'
    this.mainWindow?.webContents.send('plugin-opened', {
      name: pluginConfig.name,
      title: pluginConfig.title || pluginConfig.name,
      logo: logoUrl,
      path: pluginPath,
      featureCode,
      cmdName,
      subInputPlaceholder,
      subInputVisible,
      sourceType
    })
  }

  /**
   * 通知渲染进程：插件页面已加载完成
   */
  private sendPluginLoadedEvent(pluginName: string, pluginPath: string): void {
    this.mainWindow?.webContents.send('plugin-loaded', {
      name: pluginName,
      path: pluginPath
    })
  }
  private mainWindow: BrowserWindow | null = null
  private pluginView: WebContentsView | null = null
  private currentPluginPath: string | null = null
  private pluginViews: Array<PluginViewInfo> = []
  private assemblyCoordinator = new PluginAssemblyCoordinator()
  // 记录最近一次插件 ESC 触发的时间，用于短时间内抑制主窗口 hide
  private lastPluginEscTime: number | null = null
  // 插件正文默认高度（未在清单声明窗口高度时使用）
  private readonly pluginDefaultHeight: number = DEFAULT_PLUGIN_HEIGHT
  // 各插件正文独立的进入状态及按功能恢复的窗口尺寸。
  private pluginLastEnterState: Map<string, PluginLastEnterState> = new Map()
  // 以历史尺寸恢复的正文：首次显示后忽略插件按内容请求的高度。
  private restoredSizeViews = new Set<number>()
  // 内嵌窗口尺寸只在用户拖动结束后写入一次。
  private embeddedSizeSaveTimer: NodeJS.Timeout | null = null
  // 重入判断属于正文会话；同插件其他页面进入或退出不能覆盖常驻页面的状态。
  private readonly viewLastEnterState = new WeakMap<WebContents, PluginLastEnterState>()

  /**
   * 判断指定正文是否为同一文本功能的无操作重入。
   * @param featureCode 本次功能码。
   * @param contents 目标正文，省略时使用主窗口当前正文。
   * @returns 是否保留当前页面而不重新发送进入事件。
   */
  private shouldSkipReEnter(featureCode: string, contents = this.pluginView?.webContents): boolean {
    const lastState = contents && this.viewLastEnterState.get(contents)
    if (!lastState) return false
    const currentCmdType = api.getLaunchParam()?.type || 'text'
    return (
      lastState.cmdType === 'text' &&
      currentCmdType === 'text' &&
      lastState.featureCode === featureCode
    )
  }
  /**
   * 校验内置能力的正文功能归属，隔离同一system插件中的其他子组件。
   * @param contents 发起操作的正文。
   * @param featureCode 所需功能码。
   * @returns 当前或已登记正文是否属于该功能。
   */
  public isFeatureSession(contents: WebContents, featureCode: string): boolean {
    return (
      this.viewLastEnterState.get(contents)?.featureCode === featureCode ||
      (this.pluginView?.webContents === contents && api.getLaunchParam()?.code === featureCode)
    )
  }

  /**
   * 记录插件路径信息及各正文独立的进入状态。
   * @param pluginPath 插件路径，供主窗口标题及升级快照使用。
   * @param featureCode 本次功能码。
   * @param contents 进入事件所属正文，省略时使用主窗口当前正文。
   * @returns 无返回值；会话状态随正文回收，不影响其他窗口。
   */
  private recordEnterState(
    pluginPath: string,
    featureCode: string,
    contents = this.pluginView?.webContents
  ): void {
    const cmdType = api.getLaunchParam()?.type || 'text'
    this.pluginLastEnterState.set(pluginPath, { featureCode, cmdType })
    if (contents) this.viewLastEnterState.set(contents, { featureCode, cmdType })
  }

  /**
   * 复用独立单例；内置工具按功能匹配，其他子组件继续创建自己的会话。
   * @param pluginPath 目标插件路径。
   * @param featureCode 本次功能码。
   * @param source 发起复用检查的入口。
   * @returns 是否已在匹配的独立窗口中处理本次启动。
   */
  public async reuseDetachedSingletonIfExists(
    pluginPath: string,
    featureCode: string,
    source: 'main-window' | 'detached-window' | 'launch-precheck'
  ): Promise<boolean> {
    if (this.isPluginMultiOpenAllowed(pluginPath)) {
      return false
    }

    // 所有内置子组件共用 system 路径，不能把不同功能的指令发送给常驻正文。
    const toolFeatureCode = isToolsPluginPath(pluginPath) ? featureCode : undefined
    const detachedView = detachedWindowManager.getViewByPlugin(pluginPath, toolFeatureCode)
    if (!detachedView) {
      return false
    }

    console.log('[Plugin] 复用已存在的分离窗口单例插件:', {
      pluginPath,
      featureCode,
      source
    })
    detachedWindowManager.focusByPlugin(pluginPath, toolFeatureCode)

    if (!this.shouldSkipReEnter(featureCode, detachedView.webContents)) {
      console.log('[Plugin] 分离窗口单例重入，触发 onPluginEnter:', {
        pluginPath,
        featureCode,
        source
      })
      const enterPayload = this.assemblyCoordinator.buildEnterPayload(
        api.getLaunchParam() as EnterPayload
      )
      await this.assemblyCoordinator.dispatchLifecycleEvent(
        detachedView,
        'PluginEnter',
        enterPayload
      )
      this.recordEnterState(pluginPath, featureCode, detachedView.webContents)
    } else {
      console.log('[Plugin] 分离窗口单例同文本指令重入，仅聚焦:', {
        pluginPath,
        featureCode,
        source
      })
    }

    return true
  }

  /**
   * 绑定主窗口，插件界面隐藏或最小化时立即退役所属会话。
   * @param mainWindow 当前宿主主窗口。
   * @returns 无返回值。
   */
  public init(mainWindow: BrowserWindow): void {
    this.mainWindow = mainWindow
    // 直接调用 BrowserWindow.hide 的入口也必须遵守工具清理策略。
    /**
     * 退役失去可见宿主的工具界面并重置搜索状态。
     * @returns 无返回值。
     */
    const releaseHiddenTools = (): void => {
      if (!this.currentPluginPath) return
      this.hidePluginView()
      windowManager.notifyBackToSearch()
    }
    mainWindow.on('hide', releaseHiddenTools)
    mainWindow.on('minimize', releaseHiddenTools)
  }

  /**
   * 创建或复用目标插件视图，并在单例重入时完成宿主加载状态。
   * @param pluginPath 目标插件路径。
   * @param featureCode 需要进入的功能代码。
   * @param cmdName 可选的指令显示名称。
   * @returns 插件创建或恢复完成后的 Promise。
   */
  public async createPluginView(
    pluginPath: string,
    featureCode: string,
    cmdName?: string
  ): Promise<void> {
    if (!this.mainWindow) return

    // 先尝试复用已存在的分离窗口单例插件，再决定是否切走主窗口当前插件。
    // 这里顺序不能后置，否则设置页等主窗口插件入口会先被 hide，再发现目标其实只需要聚焦已有分离窗口。
    if (
      this.currentPluginPath !== pluginPath &&
      (await this.reuseDetachedSingletonIfExists(pluginPath, featureCode, 'main-window'))
    ) {
      return
    }

    // 工具的不同子组件不能通过同一插件路径复用旧页面，直接入口也遵守该约束。
    this.retireToolsViewForLaunch(pluginPath, featureCode)

    // 先处理当前视图切换，再开始新装配会话，避免 hidePluginView 误中断新会话
    if (this.currentPluginPath != null && this.currentPluginPath !== pluginPath) {
      this.assemblyCoordinator.trace('hide-current-plugin-before-switch', {
        pluginPath,
        featureCode,
        currentPluginPath: this.currentPluginPath
      })
      this.hidePluginView(true)
    }

    const assembly = this.assemblyCoordinator.beginAssembly(pluginPath, featureCode)

    console.log('[Plugin] 准备加载插件:', { assemblyId: assembly.id, pluginPath, featureCode })
    this.assemblyCoordinator.trace('create-plugin-view-enter', {
      assemblyId: assembly.id,
      pluginPath,
      featureCode,
      currentPluginPath: this.currentPluginPath
    })

    const pluginInfoFromDB = this.fetchPluginInfoFromDB(pluginPath)

    // 如果当前插件就是这个插件，直接返回
    if (this.currentPluginPath === pluginPath) {
      const cached = this.pluginViews.find((v) => v.path === pluginPath)
      if (cached) {
        // 单例重入：同文本指令 + 同 featureCode → 仅保持当前状态，不重新触发
        if (this.shouldSkipReEnter(featureCode)) {
          console.log('[Plugin] 同文本指令重入，跳过 onPluginEnter:', { pluginPath, featureCode })
          this.assemblyCoordinator.abortCurrentSession('singleton-skip-reenter')
          // 启动器已发布占位态；复用同一插件也必须结束本次加载指示。
          this.sendPluginLoadedEvent(cached.name, pluginPath)
          return
        }
        this.assemblyCoordinator.trace('reuse-current-plugin-view', {
          assemblyId: assembly.id,
          pluginPath,
          featureCode
        })
        await this.processPluginMode(pluginPath, featureCode, cached.view, assembly)
      }
      return
    }

    // 先尝试从缓存中复用已有视图
    const cached = this.pluginViews.find((v) => v.path === pluginPath)
    if (cached) {
      this.assemblyCoordinator.trace('restore-cached-plugin-view', {
        assemblyId: assembly.id,
        pluginPath,
        featureCode
      })
      await this.restoreCachedPluginView(
        cached,
        pluginPath,
        pluginInfoFromDB,
        featureCode,
        cmdName,
        assembly
      )
      return
    }

    // 缓存未命中，创建新的插件视图
    this.assemblyCoordinator.trace('create-new-plugin-view', {
      assemblyId: assembly.id,
      pluginPath,
      featureCode
    })
    await this.createNewPluginView(pluginPath, pluginInfoFromDB, featureCode, cmdName, assembly)
  }

  /**
   * 在新入口显示前移除旧插件页面；同一文本入口无操作重入保留当前前台。
   * @param pluginPath 目标插件路径。
   * @param featureCode 本次目标功能。
   * @returns 无返回值。
   */
  public retireToolsViewForLaunch(pluginPath: string, featureCode: string): void {
    if (!this.currentPluginPath) return
    if (this.currentPluginPath === pluginPath && this.shouldSkipReEnter(featureCode)) return
    this.hidePluginView(true)
  }

  /**
   * 恢复缓存的插件视图
   */
  private async restoreCachedPluginView(
    cached: PluginViewInfo,
    pluginPath: string,
    pluginInfoFromDB: any,
    featureCode: string,
    cmdName?: string,
    assembly?: AssemblySession
  ): Promise<void> {
    if (!this.mainWindow) return
    this.assemblyCoordinator.trace('restore-cached-start', {
      assemblyId: assembly?.id,
      pluginPath,
      featureCode
    })

    // 使用局部变量持有视图引用。
    // 关键：延迟设置 this.pluginView，直到所有 async 操作完成。
    // 这样在 await 期间若 hidePluginView() 被竞态调用（focus-search → hidePlugin IPC），
    // 因 this.pluginView 仍为 null，守卫条件不通过，装配会话不会被误中断。
    const view = cached.view
    this.mainWindow.contentView.addChildView(view)
    // 工具正文重新可见后恢复主窗口的可调整能力。
    windowManager.setToolWindowResizable(true)

    // 恢复显示时关闭节流
    this.applyBackgroundThrottlingByPolicy(view, pluginPath, false)

    // 内置工具全部采用 ui 模式，无需跨进程等待 get-plugin-mode 回执。
    const mode = isToolsPluginPath(pluginPath)
      ? 'ui'
      : await this.getPluginMode(view.webContents, featureCode)

    // await 之后检查装配会话是否仍然有效
    if (assembly && !this.assemblyCoordinator.isActiveSession(assembly)) {
      console.log('[Plugin] 装配会话在 getPluginMode 期间被中断，跳过后续恢复:', pluginPath)
      this.mainWindow.contentView.removeChildView(view)
      windowManager.setToolWindowResizable(false)
      return
    }

    // === 所有 async 操作完成，提交状态 ===
    this.pluginView = view
    this.currentPluginPath = pluginPath
    cached.cmdName = cmdName || ''

    console.log('[Plugin] 插件视图获取焦点')
    view.webContents.focus()

    // 恢复之前的高度或使用默认高度
    const isConfigHeadless = !pluginInfoFromDB?.main
    if (isConfigHeadless) {
      this.setExpendHeight(0, false)
    } else if (mode === 'list') {
      // list 模式先收起，等待 preload 根据列表内容重新设置高度，避免复用旧高度闪烁
      this.setExpendHeight(0, false)
    } else if (this.isFeatureMainHide(pluginPath, featureCode)) {
      // mainHide 的 feature 不需要展示主界面，高度设为 0 避免闪烁
      this.setExpendHeight(0, false)
    } else {
      // 有历史尺寸时优先恢复用户上次选择，否则使用开发者默认值。
      const rememberedHeight = this.applyRememberedViewSize(view, pluginPath, featureCode)
      this.setExpendHeight(
        rememberedHeight ??
          this.initialToolsHeight(pluginPath, featureCode) ??
          (cached.height || this.pluginDefaultHeight),
        false
      )
    }

    // 读取插件配置并通知渲染进程
    try {
      const pluginConfig = this.readPluginConfig(pluginPath)
      const logoUrl = this.buildPluginLogoUrl(pluginPath, pluginConfig.logo)

      this.sendPluginOpenedEvent(
        pluginConfig,
        pluginPath,
        logoUrl,
        featureCode,
        cmdName || '',
        cached.subInputPlaceholder || '搜索',
        cached.subInputVisible !== undefined ? cached.subInputVisible : false
      )
      this.sendPluginLoadedEvent(pluginConfig.name, pluginPath)
    } catch (error) {
      console.error('[Plugin] 读取插件配置失败:', error)
    }

    console.log('[Plugin] 复用缓存的 Plugin BrowserView')
    this.assemblyCoordinator.trace('restore-cached-finish', {
      assemblyId: assembly?.id,
      pluginPath,
      featureCode
    })
    await this.processPluginMode(pluginPath, featureCode, view, assembly, mode)

    // 修复部分 Windows 系统重新挂载 WebContentsView 后白屏问题：
    // removeChildView/addChildView 后某些 GPU 驱动下 compositor 不重绘 surface，
    // 通过 bounds 微调 (+1px/-1px) 强制 compositor 重新合成
    this.forceRepaintView(view)
  }

  /**
   * 创建全新的插件视图（缓存未命中时调用）
   */
  private async createNewPluginView(
    pluginPath: string,
    pluginInfoFromDB: any,
    featureCode: string,
    cmdName?: string,
    assembly?: AssemblySession
  ): Promise<void> {
    if (!this.mainWindow) return

    try {
      this.assemblyCoordinator.trace('create-new-view-start', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode
      })
      // 插件加载时，先将窗口高度设置为 1px，避免节流
      const mainContentHeight = windowManager.getMainWindowHeaderHeight()
      api.resizeWindow(mainContentHeight + 1)
      const pluginConfig = this.readPluginConfig(pluginPath)
      const isDevelopment = !!pluginInfoFromDB?.isDevelopment
      const effectiveName = pluginInfoFromDB?.name || pluginConfig.name
      const { pluginUrl } = this.resolvePluginUrl(
        pluginPath,
        pluginConfig,
        isDevelopment,
        featureCode
      )

      const preloadPath = pluginConfig.preload
        ? path.join(pluginPath, pluginConfig.preload)
        : undefined

      const sess = await this.setupPluginSession(effectiveName, pluginPath)
      this.pluginView = this.createPluginWebContentsView(sess, preloadPath)

      // 注册主窗口专属的事件监听
      this.registerMainWindowPluginEvents(this.pluginView, pluginPath)

      this.mainWindow.contentView.addChildView(this.pluginView)
      // 工具正文显示期间允许拖动窗口边缘调整大小。
      windowManager.setToolWindowResizable(true)

      // 设置初始布局；工具模式沿用用户已拖出的宽度，搜索状态使用标准宽度。
      const windowWidth = windowManager.getToolWindowWidth()
      // 设置初始高度为 1px，避免节流
      this.pluginView.setBounds({ x: 0, y: mainContentHeight, width: windowWidth, height: 1 })

      // 缓存新创建的视图
      const logoUrl = this.buildPluginLogoUrl(pluginPath, pluginConfig.logo)
      const pluginInfo: PluginViewInfo = {
        path: pluginPath,
        name: effectiveName,
        view: this.pluginView,
        cmdName: cmdName || '',
        subInputPlaceholder: '搜索',
        subInputVisible: false,
        logo: logoUrl,
        isDevelopment,
        backgroundRunning: !!pluginConfig.pluginSetting?.backgroundRunning,
        single: pluginConfig.pluginSetting?.single
      }
      this.pluginViews.push(pluginInfo)
      this.currentPluginPath = pluginPath

      // 通知渲染进程插件已打开
      this.sendPluginOpenedEvent(
        pluginConfig,
        pluginPath,
        logoUrl,
        featureCode,
        cmdName || '',
        pluginInfo.subInputPlaceholder!,
        pluginInfo.subInputVisible!
      )

      const view = this.pluginView
      view.webContents.loadURL(pluginUrl)

      view.webContents.once('dom-ready', async () => {
        this.assemblyCoordinator.markDomReady(view.webContents.id)
        if (assembly && !this.assemblyCoordinator.isActiveSession(assembly)) {
          this.assemblyCoordinator.trace('dom-ready-ignored-inactive-session', {
            assemblyId: assembly.id,
            pluginPath,
            featureCode
          })
          return
        }
        if (assembly) {
          this.assemblyCoordinator.markSessionStatus(assembly, 'domReady')
        }

        // 页面完成 DOM 初始化后注入宿主统一样式和当前主题色。
        void view.webContents.insertCSS(GLOBAL_SCROLLBAR_CSS)
        void view.webContents.insertCSS(buildPluginThemeCSS(getCurrentPluginThemeState()))
        await this.processPluginMode(pluginPath, featureCode, view, assembly)
        this.sendPluginLoadedEvent(effectiveName, pluginPath)
        // 修复 Windows 首次进入插件时的白屏：新建视图同样需要触发重绘
        this.forceRepaintView(view)
        this.assemblyCoordinator.trace('create-new-view-dom-ready-finish', {
          assemblyId: assembly?.id,
          pluginPath,
          featureCode
        })
      })

      console.log('[Plugin] Plugin WebContentsView 已创建并缓存')
      this.assemblyCoordinator.trace('create-new-view-finish', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode,
        effectiveName
      })
    } catch (error) {
      console.error('[Plugin] 加载插件配置失败:', error)
      this.assemblyCoordinator.trace('create-new-view-error', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode,
        error: error instanceof Error ? error.message : String(error)
      })
    }
  }

  /**
   * 为主窗口中运行的插件视图注册事件监听
   * （devtools、焦点、快捷键、进程崩溃等）
   */
  private registerMainWindowPluginEvents(view: WebContentsView, pluginPath: string): void {
    view.webContents.on('devtools-opened', () => {
      const permission = this.getPluginDevToolsPermission(pluginPath)
      if (!permission.allowed && !view.webContents.isDestroyed()) {
        console.warn('[Plugin] 已阻止闭源插件开发者工具:', pluginPath)
        view.webContents.closeDevTools()
        return
      }
      console.log('[Plugin] 插件开发者工具已打开')
    })

    view.webContents.on('focus', () => {
      windowManager.updateFocusTarget('plugin')
      if (!view.webContents.isDestroyed()) {
        devToolsShortcut.register(view.webContents, () => {
          void this.togglePluginDevTools(view.webContents, pluginPath)
        })
      }
    })

    view.webContents.on('blur', () => {
      devToolsShortcut.unregister()
    })

    // Cmd+D / Ctrl+D 和 Cmd+Q / Ctrl+Q 快捷键
    view.webContents.on('before-input-event', (event, input) => {
      // 未启用的按键留给插件处理，不因为宿主提供对应能力就默认拦截。
      const shortcuts = databaseAPI.dbGet('settings-general')?.builtinAppShortcutsEnabled || {}
      if (input.type === 'keyDown' && (input.meta || input.control) && !input.alt && !input.shift) {
        const owner = detachedWindowManager.getWindowByPluginWebContents(view.webContents.id)
        if (input.key === ',' && shortcuts.settings === true) {
          event.preventDefault()
          void windowManager.showSettings()
        }
        if (input.key.toLowerCase() === 'f' && shortcuts.search === true) {
          event.preventDefault()
          ;(owner || this.mainWindow)?.webContents.send('focus-sub-input')
        }
        if (input.key.toLowerCase() === 'w' && shortcuts.closePlugin === true) {
          event.preventDefault()
          if (owner) owner.close()
          else this.mainWindow?.hide()
        }
      }
      if (
        input.type === 'keyDown' &&
        (input.key === 'd' || input.key === 'D') &&
        (input.meta || input.control) &&
        databaseAPI.dbGet('settings-general')?.builtinAppShortcutsEnabled?.detach === true
      ) {
        event.preventDefault()
        console.log('[Plugin] 插件视图检测到 Cmd+D 快捷键')
        this.detachCurrentPlugin()
      }

      if (
        input.type === 'keyDown' &&
        (input.key === 'q' || input.key === 'Q') &&
        (input.meta || input.control)
      ) {
        const settings = databaseAPI.dbGet('settings-general') || {}
        const isEnabled = settings?.builtinAppShortcutsEnabled?.killPlugin === true
        if (!isEnabled) {
          // 禁用时不拦截，让按键正常传到渲染进程（供 HotkeyInput 录制）
          return
        }
        event.preventDefault()
        console.log('[Plugin] 插件视图检测到 Cmd+Q 快捷键，终止插件')
        this.killCurrentPlugin()
      }
    })

    // 插件进程崩溃或退出
    view.webContents.on('render-process-gone', (_event, details) => {
      console.log('[Plugin] 插件进程已退出:', {
        pluginPath,
        reason: details.reason,
        exitCode: details.exitCode
      })

      const currentView = this.pluginView
      if (currentView && !currentView.webContents.isDestroyed()) {
        void this.assemblyCoordinator.dispatchLifecycleEvent(currentView, 'PluginOut', true)
      }

      const index = this.pluginViews.findIndex((v) => v.path === pluginPath)
      if (index !== -1) {
        this.assemblyCoordinator.clearDomReady(this.pluginViews[index].view.webContents.id)
        this.pluginViews.splice(index, 1)
        this.pluginLastEnterState.delete(pluginPath)
        console.log('[Plugin] 已从缓存中移除崩溃的插件:', pluginPath)
      }

      if (this.currentPluginPath === pluginPath) {
        this.hidePluginView()
        windowManager.notifyBackToSearch()
        this.currentPluginPath = null
        console.log('[Plugin] 插件崩溃，已返回搜索页面')
      }

      pluginWindowManager.closeByPlugin(pluginPath)
    })

    // 拦截外部链接跳转，使用系统默认浏览器打开
    registerExternalLinkInterceptor(view.webContents)
  }

  // 发送消息到插件
  public sendPluginMessage(eventName: string, data: any): void {
    if (this.pluginView && this.pluginView.webContents) {
      this.pluginView.webContents.send(eventName, data)
    }
  }

  /**
   * 退出当前插件并立即释放前台资源，已登记的必要任务完成后销毁。
   * @param switching 是否正在进入下一个插件，避免旧关闭通知隐藏新宿主。
   * @returns 无返回值。
   */
  public hidePluginView(switching = false): void {
    if (this.pluginView && this.mainWindow) {
      const currentPath = this.currentPluginPath
      const pluginView = this.pluginView
      console.log('[Plugin] 隐藏插件视图:', {
        currentPath,
        hasAssembly: this.assemblyCoordinator.hasCurrentSession()
      })

      // 发送插件退出事件（isKill=false 表示正常退出）
      if (!pluginView.webContents.isDestroyed()) {
        void this.assemblyCoordinator.dispatchLifecycleEvent(pluginView, 'PluginOut', false)
      }

      // 获取插件名称
      const cached = this.pluginViews.find((v) => v.path === currentPath)
      const pluginName = cached?.name

      // 先撤销可见性再移除，避免合成器短暂保留旧内容；工具随后从缓存退役。
      pluginView.setVisible(false)
      // 会话结束后不再保留历史尺寸保护标记。
      this.restoredSizeViews.delete(pluginView.webContents.id)
      if (isToolsPluginPath(currentPath)) resetToolsWindowIdentity(this.mainWindow)
      this.mainWindow.contentView.removeChildView(pluginView)
      // 隐藏时按策略决定是否启用节流
      this.applyBackgroundThrottlingByPolicy(pluginView, currentPath, true)
      console.log('[Plugin] Plugin WebContentsView 已隐藏，准备退役')

      // 将当前引用清空，但缓存仍保留
      this.pluginView = null
      this.currentPluginPath = null
      this.assemblyCoordinator.abortCurrentSession('hide-view-abort-assembly')
      this.assemblyCoordinator.clearCurrentSession()

      // 通知渲染进程插件已关闭
      this.mainWindow.webContents.send('plugin-closed', { switching })
      // 直接切换工具时保留当前尺寸；回到搜索才恢复固定尺寸。
      if (!switching) windowManager.setToolWindowResizable(false)

      // 所有插件退出后移出缓存，仅等待已登记的必要任务。
      if (currentPath) {
        this.pluginViews = this.pluginViews.filter((entry) => entry.view !== pluginView)
        this.pluginLastEnterState.delete(currentPath)
        pluginWindowManager.releaseParent(pluginView.webContents)
        const contentsId = pluginView.webContents.id
        releaseToolsView(
          pluginView.webContents,
          () => this.assemblyCoordinator.clearDomReady(contentsId),
          { name: pluginName || 'system', path: currentPath, logo: cached?.logo }
        )
        return
      }
    }
  }

  /**
   * 主窗口刷新时移除插件视图，工具会话同步进入退出清理流程。
   * @returns 无返回值。
   */
  public detachPluginViewOnRefresh(): void {
    if (!this.pluginView || !this.mainWindow) return
    // 刷新不能把工具会话留在无宿主的后台缓存中。
    if (this.currentPluginPath) {
      this.hidePluginView()
      return
    }
    const pluginView = this.pluginView
    console.log('[Plugin] 检测到主渲染进程刷新，移除当前插件视图以防叠层:', this.currentPluginPath)
    this.mainWindow.contentView.removeChildView(pluginView)
    this.pluginView = null
    this.currentPluginPath = null
    // 渲染进程刷新后回到搜索界面，主窗口必须恢复固定尺寸。
    windowManager.setToolWindowResizable(false)
    this.assemblyCoordinator.abortCurrentSession('renderer-refresh-abort-assembly')
    this.assemblyCoordinator.clearCurrentSession()
  }

  // 获取当前加载的插件路径
  public getCurrentPluginPath(): string | null {
    return this.currentPluginPath
  }

  // 获取当前加载的插件视图
  public getCurrentPluginView(): WebContentsView | null {
    return this.pluginView
  }

  /**
   * 保存发起升级的插件重启上下文，并把对应插件区域收起到 0 高度。
   * @param pluginName 需要升级的插件名称
   * @param pluginPath 当前插件物理路径
   * @param webContents 发起升级请求的渲染进程
   * @returns 可用于升级后重新打开插件的上下文；调用来源不匹配时返回 null
   */
  public collapseCurrentPluginForUpgrade(
    pluginName: string,
    pluginPath: string,
    webContents?: WebContents
  ): PluginUpgradeRelaunchContext | null {
    // 独立标题栏发起升级时，保存其窗口尺寸并只收起对应的插件内容区。
    const detachedSnapshot = webContents
      ? detachedWindowManager.collapsePluginForUpgrade(pluginName, pluginPath, webContents)
      : null
    if (detachedSnapshot) {
      const lastEnterState = this.pluginLastEnterState.get(pluginPath)
      return {
        surface: 'detached',
        pluginName,
        pluginPath,
        featureCode: lastEnterState?.featureCode || '',
        cmdType: lastEnterState?.cmdType || api.getLaunchParam()?.type || 'text',
        param: api.getLaunchParam() || {},
        height: detachedSnapshot.viewHeight,
        detachedSnapshot
      }
    }

    if (
      !this.pluginView ||
      this.currentPluginPath !== pluginPath ||
      this.pluginViews.find((plugin) => plugin.path === pluginPath)?.name !== pluginName
    ) {
      return null
    }

    // 在安装器销毁旧视图前保存原指令和高度，避免升级完成后丢失进入状态。
    const cached = this.pluginViews.find((plugin) => plugin.path === pluginPath)
    const lastEnterState = this.pluginLastEnterState.get(pluginPath)
    const currentBounds = this.pluginView.getBounds()
    const height =
      currentBounds.height > 0
        ? currentBounds.height
        : cached?.height && cached.height > 0
          ? cached.height
          : this.pluginDefaultHeight
    const context: PluginUpgradeRelaunchContext = {
      surface: 'main',
      pluginName,
      pluginPath,
      featureCode: lastEnterState?.featureCode || '',
      cmdName: cached?.cmdName,
      cmdType: lastEnterState?.cmdType || api.getLaunchParam()?.type || 'text',
      param: api.getLaunchParam() || {},
      height
    }

    // 保留主搜索栏和升级进度，同时彻底隐藏即将被替换的插件内容。
    this.setExpendHeight(0, false)
    return context
  }

  /**
   * 升级结束后恢复仍存活的旧视图，或按保存的进入状态重新启动插件。
   * @param context 升级开始前保存的插件进入上下文
   * @param pluginPath 安装完成后应打开的插件物理路径
   * @param installSucceeded 市场安装是否成功完成
   * @returns 恢复或重新启动结果
   */
  public async reopenPluginAfterUpgrade(
    context: PluginUpgradeRelaunchContext,
    pluginPath: string,
    installSucceeded: boolean
  ): Promise<{ success: boolean; error?: string }> {
    if (context.surface === 'detached' && context.detachedSnapshot) {
      // 安装器通过延迟关闭发布 PluginOut，等待旧独立窗口完成清理后再决定恢复或重建。
      await new Promise<void>((resolve) => {
        setTimeout(resolve, PLUGIN_OUT_GRACE_MS + 20)
      })

      // 下载或安装失败且旧窗口仍存活时，原地恢复以保留窗口位置和焦点。
      if (
        !installSucceeded &&
        detachedWindowManager.restorePluginAfterFailedUpgrade(context.detachedSnapshot)
      ) {
        return { success: true }
      }

      // 发布成功或旧窗口已退出时，始终重新创建独立窗口并复用升级前的进入参数。
      return await this.createPluginInDetachedWindow(
        pluginPath,
        context.featureCode,
        context.param as EnterPayload
      )
    }

    if (this.pluginView && this.currentPluginPath === pluginPath) {
      // 下载或安装失败但旧视图仍存活时，直接恢复原高度和焦点。
      this.setExpendHeight(context.height, false)
      this.pluginView.webContents.focus()
      this.forceRepaintView(this.pluginView)
      return { success: true }
    }

    // 旧视图已被安装器销毁时，从当前注册路径创建新版本视图。
    return await api.launchPlugin({
      path: pluginPath,
      type: 'plugin',
      featureCode: context.featureCode || undefined,
      param: context.param,
      name: context.cmdName,
      cmdType: context.cmdType
    })
  }

  /**
   * 在主窗口显示时按需恢复当前插件视图高度。
   * mainHide feature 在启动阶段会先把高度压成 0，后续若通过 showWindow 唤起主窗口，
   * 需要把插件视图恢复到缓存高度或默认高度。
   */
  public restoreCurrentPluginViewHeightOnWindowShow(): void {
    if (!this.mainWindow || !this.pluginView || !this.currentPluginPath) {
      return
    }

    const lastState = this.pluginLastEnterState.get(this.currentPluginPath)
    if (!lastState) return

    if (!this.isFeatureMainHide(this.currentPluginPath, lastState.featureCode)) {
      return
    }

    const bounds = this.pluginView.getBounds()
    if (bounds.height > 0) {
      return
    }

    const cached = this.pluginViews.find((v) => v.path === this.currentPluginPath)
    const targetHeight =
      cached?.height && cached.height > 0 ? cached.height : this.pluginDefaultHeight

    console.log('[Plugin] showWindow 时恢复 mainHide 插件高度:', targetHeight)
    this.setExpendHeight(targetHeight, true)
    this.forceRepaintView(this.pluginView)
  }

  public focusPluginView(): void {
    if (this.pluginView && this.pluginView.webContents) {
      console.log('[Plugin] 插件视图获取焦点')
      this.pluginView.webContents.focus()
    }
  }

  /**
   * 检查插件 WebContentsView 是否当前北有焦点
   * 供 Linux blur 事件处理器判断是否是应用内部焦点转移
   */
  public isPluginViewFocused(): boolean {
    if (!this.pluginView || this.pluginView.webContents.isDestroyed()) {
      return false
    }
    return this.pluginView.webContents.isFocused()
  }

  /**
   * 为显式 provider 或动态指令调用按需创建隐藏会话。
   * @param pluginPath 目标插件路径。
   * @returns 隐藏会话创建完成后的 Promise。
   */
  public async preloadPlugin(pluginPath: string): Promise<void> {
    const pending = this.pendingPreloads.get(pluginPath)
    if (pending) return pending
    const request = this.loadPluginRuntime(pluginPath)
    this.pendingPreloads.set(pluginPath, request)
    try {
      await request
    } finally {
      this.pendingPreloads.delete(pluginPath)
    }
  }

  /**
   * 创建显式能力调用所需的隐藏页面，同一路径由 preloadPlugin 合并请求。
   * @param pluginPath 目标插件目录。
   * @returns 页面创建完成后的 Promise。
   */
  private async loadPluginRuntime(pluginPath: string): Promise<void> {
    if (!this.mainWindow) return

    // 如果已经在缓存中，跳过
    const existing = this.pluginViews.find((v) => v.path === pluginPath)
    if (existing) {
      console.log('[Plugin] 插件已在运行中，跳过预加载:', pluginPath)
      return
    }

    try {
      console.log('[Plugin] 开始后台预加载插件:', { pluginPath })
      const pluginInfoFromDB = this.fetchPluginInfoFromDB(pluginPath)
      const pluginConfig = this.readPluginConfig(pluginPath)
      const isDevelopment = !!pluginInfoFromDB?.isDevelopment
      const effectiveName = pluginInfoFromDB?.name || pluginConfig.name
      const { pluginUrl } = this.resolvePluginUrl(pluginPath, pluginConfig, isDevelopment)

      const preloadPath = pluginConfig.preload
        ? path.join(pluginPath, pluginConfig.preload)
        : undefined

      const sess = await this.setupPluginSession(effectiveName, pluginPath)
      const view = this.createPluginWebContentsView(sess, preloadPath)

      // 注册事件监听
      this.registerMainWindowPluginEvents(view, pluginPath)

      // 缓存视图（但不添加到主窗口、不设为当前插件）
      const logoUrl = this.buildPluginLogoUrl(pluginPath, pluginConfig.logo)
      const pluginInfo: PluginViewInfo = {
        path: pluginPath,
        name: effectiveName,
        view,
        subInputPlaceholder: '搜索',
        subInputVisible: false,
        logo: logoUrl,
        isDevelopment,
        backgroundRunning: !!pluginConfig.pluginSetting?.backgroundRunning,
        single: pluginConfig.pluginSetting?.single
      }
      this.pluginViews.push(pluginInfo)

      // 预加载后视图处于后台态，按策略设置节流（默认启用，backgroundRunning=true 例外）
      this.applyBackgroundThrottlingByPolicy(view, pluginPath, true)

      // 加载插件 URL
      view.webContents.loadURL(pluginUrl)

      view.webContents.once('dom-ready', () => {
        this.assemblyCoordinator.markDomReady(view.webContents.id)
        // 后台页面也需要先具备主题色，避免首次切到前台时出现颜色闪烁。
        void view.webContents.insertCSS(GLOBAL_SCROLLBAR_CSS)
        void view.webContents.insertCSS(buildPluginThemeCSS(getCurrentPluginThemeState()))
        console.log('[Plugin] 后台预加载插件完成:', {
          pluginName: effectiveName,
          pluginPath,
          webContentsId: view.webContents.id
        })
      })

      console.log('[Plugin] 后台预加载插件:', {
        pluginName: effectiveName,
        pluginPath
      })
    } catch (error) {
      console.error('[Plugin] 后台预加载插件失败:', pluginPath, error)
    }
  }

  // 获取所有运行中的插件路径（包括分离窗口中的插件）
  public getRunningPlugins(): string[] {
    const mainWindowPlugins = this.pluginViews.map((v) => v.path)
    const detachedPlugins = detachedWindowManager.getAllWindows().map((w) => w.pluginPath)
    return [...new Set([...mainWindowPlugins, ...detachedPlugins])]
  }

  // 获取所有运行中的插件信息（包括分离窗口中的插件）
  public getRunningPluginsInfo(): Array<{ path: string; name: string }> {
    const mainWindowPlugins = this.pluginViews.map((v) => ({ path: v.path, name: v.name }))
    const detachedPlugins = detachedWindowManager
      .getAllWindows()
      .map((w) => ({ path: w.pluginPath, name: w.pluginName }))
    const seen = new Set<string>()
    return [...mainWindowPlugins, ...detachedPlugins].filter((p) => {
      if (seen.has(p.path)) return false
      seen.add(p.path)
      return true
    })
  }

  // 获取所有插件视图
  public getAllPluginViews(): Array<PluginViewInfo> {
    return this.pluginViews
  }

  /**
   * 查询视图或正在完成必要任务的旧工具会话的插件名称。
   * @param webContents 发起调用的 WebContents。
   * @returns 插件名称，无法识别时返回 null。
   */
  public getPluginNameByWebContents(webContents: any): string | null {
    const plugin = this.pluginViews.find((v) => v.view.webContents === webContents)
    return plugin?.name || getRetiringToolsOwner(webContents)?.name || null
  }

  /**
   * 强制终止指定插件的活动视图、分离窗口及尚在收束的旧工具任务。
   * @param pluginPath 需要终止的插件路径。
   * @returns 是否找到并终止了对应运行时。
   */
  public killPlugin(pluginPath: string): boolean {
    try {
      const retiredCount = stopRetiringToolsViews(pluginPath)
      console.log('[Plugin] killPlugin 开始:', { pluginPath })
      const index = this.pluginViews.findIndex((v) => v.path === pluginPath)

      if (index !== -1) {
        // 插件在主窗口中运行
        const { view } = this.pluginViews[index]

        // 发送插件退出事件（isKill=true 表示进程结束），并给 renderer 一个短暂处理窗口。
        this.dispatchPluginOutBeforeClose(view, true)

        // 如果是当前显示的插件，先隐藏
        if (this.currentPluginPath === pluginPath && this.mainWindow) {
          if (isToolsPluginPath(pluginPath)) resetToolsWindowIdentity(this.mainWindow)
          this.mainWindow.contentView.removeChildView(view)
          this.pluginView = null
          this.currentPluginPath = null
          this.assemblyCoordinator.clearCurrentSession()
        }

        // 关闭该插件创建的所有窗口
        pluginWindowManager.closeByPlugin(pluginPath)

        // 从缓存中移除
        this.pluginViews.splice(index, 1)
        this.pluginLastEnterState.delete(pluginPath)

        console.log('[Plugin] 插件已终止:', pluginPath)
        console.log('[Plugin] killPlugin 完成:', {
          pluginPath,
          remainingPlugins: this.pluginViews.length
        })
        return true
      }

      // 插件可能在分离窗口中运行
      const detachedWindows = detachedWindowManager.getAllWindows()
      const isDetached = detachedWindows.some((w) => w.pluginPath === pluginPath)
      if (isDetached) {
        const detachedView = detachedWindowManager.getViewByPlugin(pluginPath)
        if (detachedView && !detachedView.webContents.isDestroyed()) {
          void this.assemblyCoordinator.dispatchLifecycleEvent(detachedView, 'PluginOut', true)
        }
        // 关闭该插件创建的所有独立窗口
        pluginWindowManager.closeByPlugin(pluginPath)
        // 关闭分离窗口（内部会销毁 webContents）
        setTimeout(() => {
          detachedWindowManager.closeByPlugin(pluginPath)
        }, PLUGIN_OUT_GRACE_MS)
        this.pluginLastEnterState.delete(pluginPath)
        console.log('[Plugin] 分离窗口插件已终止:', pluginPath)
        return true
      }

      console.log('[Plugin] 插件未运行:', pluginPath)
      return retiredCount > 0
    } catch (error) {
      console.error('[Plugin] 终止插件失败:', error)
      return false
    }
  }

  // 通过插件名称终止插件
  public killPluginByName(pluginName: string): boolean {
    const plugin = this.pluginViews.find((v) => v.name === pluginName)
    if (plugin) {
      return this.killPlugin(plugin.path)
    }
    // 查找分离窗口中的插件
    const detachedWindow = detachedWindowManager
      .getAllWindows()
      .find((w) => w.pluginName === pluginName)
    if (detachedWindow) {
      return this.killPlugin(detachedWindow.pluginPath)
    }
    console.log('[Plugin] 未找到插件:', pluginName)
    return false
  }

  /**
   * 强制终止全部活动插件、分离窗口和仍在完成任务的旧工具会话。
   * @returns 无返回值。
   */
  public killAllPlugins(): void {
    stopRetiringToolsViews()
    console.log('[Plugin] killAllPlugins 开始:', { total: this.pluginViews.length })
    for (const { view, path } of this.pluginViews) {
      try {
        // 发送插件退出事件（isKill=true 表示进程结束）
        this.dispatchPluginOutBeforeClose(view, true)
        // 关闭该插件创建的所有窗口
        pluginWindowManager.closeByPlugin(path)
        console.log('[Plugin] 插件已终止:', path)
      } catch (error) {
        console.error('[Plugin] 终止插件失败:', path, error)
      }
    }

    if (this.mainWindow && this.pluginView) {
      this.mainWindow.contentView.removeChildView(this.pluginView)
    }

    this.pluginViews = []
    this.pluginView = null
    this.currentPluginPath = null
    this.assemblyCoordinator.clearCurrentSession()
    this.pluginLastEnterState.clear()

    // 关闭所有分离窗口中的插件
    for (const detachedWindow of detachedWindowManager.getAllWindows()) {
      if (!detachedWindow.view.webContents.isDestroyed()) {
        void this.assemblyCoordinator.dispatchLifecycleEvent(detachedWindow.view, 'PluginOut', true)
      }
    }
    setTimeout(() => {
      detachedWindowManager.closeAll()
    }, PLUGIN_OUT_GRACE_MS)

    console.log('[Plugin] killAllPlugins 完成')
  }

  private dispatchPluginOutBeforeClose(view: WebContentsView, isKill: boolean): void {
    const webContents = view.webContents
    if (webContents.isDestroyed()) return

    const webContentsId = webContents.id
    void this.assemblyCoordinator.dispatchLifecycleEvent(view, 'PluginOut', isKill)
    setTimeout(() => {
      if (!webContents.isDestroyed()) {
        webContents.close()
      }
      this.assemblyCoordinator.clearDomReady(webContentsId)
    }, PLUGIN_OUT_GRACE_MS)
  }

  /**
   * 终止当前插件并返回搜索页面
   * 用于 Cmd+Q / Ctrl+Q 快捷键
   */
  public killCurrentPlugin(): void {
    if (!this.currentPluginPath) {
      console.log('[Plugin] 没有正在运行的插件')
      return
    }

    const pluginPath = this.currentPluginPath

    // 终止插件
    const success = this.killPlugin(pluginPath)

    if (success && this.mainWindow) {
      windowManager.notifyBackToSearch()
      // 主窗口获取焦点
      this.mainWindow.webContents.focus()
      console.log('[Plugin] 已终止插件并返回搜索页面')
    }
  }

  // 发送输入事件到当前插件（统一接口）
  public sendInputEvent(
    event: Electron.MouseInputEvent | Electron.MouseWheelInputEvent | Electron.KeyboardInputEvent
  ): boolean {
    try {
      if (!this.pluginView || this.pluginView.webContents.isDestroyed()) {
        console.log('[Plugin] 没有活动的插件视图')
        return false
      }

      this.pluginView.webContents.sendInputEvent(event)

      console.log('[Plugin] 发送输入事件:', event)
      return true
    } catch (error) {
      console.error('[Plugin] 发送输入事件失败:', error)
      return false
    }
  }

  /**
   * 切换指定插件视图的开发者工具，并统一执行闭源插件限制。
   * @param webContents 插件视图的 WebContents
   * @param pluginPath 插件物理路径
   */
  public togglePluginDevTools(
    webContents: WebContents,
    pluginPath: string
  ): { success: boolean; error?: string } {
    try {
      if (webContents.isDestroyed()) {
        return { success: false, error: '插件视图不可用' }
      }

      // 已打开时允许关闭，避免权限变化后残留 DevTools 窗口。
      if (webContents.isDevToolsOpened()) {
        webContents.closeDevTools()
        console.log('[Plugin] 已关闭插件开发者工具')
        return { success: true }
      }

      const permission = this.getPluginDevToolsPermission(pluginPath)
      if (!permission.allowed) {
        console.warn('[Plugin] 已拒绝打开闭源插件开发者工具:', pluginPath)
        return { success: false, error: permission.error }
      }

      const mode = getDevToolsMode()
      webContents.openDevTools({ mode })
      console.log('[Plugin] 已打开插件开发者工具')
      return { success: true }
    } catch (error) {
      console.error('[Plugin] 切换插件开发者工具失败:', error)
      return { success: false, error: error instanceof Error ? error.message : '未知错误' }
    }
  }

  // 切换当前插件的开发者工具（打开/关闭）
  public async openPluginDevTools(): Promise<{ success: boolean; error?: string }> {
    try {
      if (
        !this.pluginView ||
        this.pluginView.webContents.isDestroyed() ||
        !this.currentPluginPath
      ) {
        console.log('[Plugin] 没有活动的插件视图')
        return { success: false, error: '没有活动的插件' }
      }

      return this.togglePluginDevTools(this.pluginView.webContents, this.currentPluginPath)
    } catch (error) {
      console.error('[Plugin] 切换插件开发者工具失败:', error)
      return { success: false, error: error instanceof Error ? error.message : '未知错误' }
    }
  }

  /**
   * 强制重绘 WebContentsView（修复部分 Windows 系统白屏问题）
   * 通过 bounds 微调迫使 Chromium compositor 重新合成 surface。
   *
   * 关键：两次 setBounds 必须跨 event loop tick 执行。
   * 若在同一 tick 内同步调用，Chromium compositor 会合并两次操作，
   * 只取最终值在下次 vsync 渲染，+1px 中间状态从未触达 GPU 合成阶段，修复失效。
   * 用 setImmediate 将第二次调用推入下一 tick；会话释放或布局变化后不再恢复旧尺寸。
   * @param view 本次需要重绘的插件视图。
   * @returns 无返回值。
   */
  private forceRepaintView(view: WebContentsView): void {
    forceRepaintView(view)
  }

  /**
   * 强制重绘当前插件视图（供外部调用，如窗口唤醒时）
   */
  public forceRepaintCurrentView(): void {
    if (this.pluginView) {
      this.forceRepaintView(this.pluginView)
    }
  }

  /**
   * 设置主窗口插件视图高度，并按当前顶部栏高度同步窗口尺寸和视图偏移。
   * @param height 插件正文期望高度，单位为像素。
   * @param updateCache 是否更新当前插件缓存中的正文高度。
   * @returns 无返回值。
   */
  public setExpendHeight(height: number, updateCache: boolean = true): void {
    if (!this.mainWindow || !this.pluginView) return

    console.log('[Plugin] 设置插件高度:', height)

    // 顶部栏高度由当前紧凑模式统一决定。
    const mainContentHeight = windowManager.getMainWindowHeaderHeight()
    // 计算总窗口高度
    const totalHeight = height + mainContentHeight

    // 工具正文允许用户改宽；搜索状态继续使用固定宽度避免 DPI 漂移。
    const width = windowManager.getToolWindowWidth()

    // 通过 api.resizeWindow 调整主窗口大小
    api.resizeWindow(totalHeight)

    // 调整插件视图大小
    this.pluginView.setBounds({
      x: 0,
      y: mainContentHeight,
      width: width,
      height: height
    })

    // 更新缓存中的高度
    if (updateCache) {
      const cached = this.pluginViews.find((v) => v.view === this.pluginView)
      if (cached) {
        cached.height = height
      }
    }
  }

  // 设置子输入框 placeholder
  public setSubInputPlaceholder(placeholder: string): void {
    if (!this.pluginView) return

    // 更新缓存中的 placeholder
    const cached = this.pluginViews.find((v) => v.view === this.pluginView)
    if (cached) {
      cached.subInputPlaceholder = placeholder
    }
  }

  // 设置子输入框可见性
  public setSubInputVisible(pluginPath: string, visible: boolean): void {
    const cached = this.pluginViews.find((v) => v.path === pluginPath)
    if (cached) {
      cached.subInputVisible = visible
      console.log(`更新插件 ${pluginPath} 的子输入框可见性:`, visible)
    }
  }

  // 设置子输入框值
  public setSubInputValue(value: string): void {
    if (!this.pluginView) return

    // 更新缓存中的值
    const cached = this.pluginViews.find((v) => v.view === this.pluginView)
    if (cached) {
      cached.subInputValue = value
    }
  }

  /**
   * 根据主窗口尺寸更新当前插件视图边界。
   * @param width 主窗口内容宽度，单位为像素。
   * @param height 主窗口内容高度，单位为像素。
   * @param userInitiated 是否由用户拖动窗口边缘触发。
   * @returns 无返回值。
   */
  public updatePluginViewBounds(width: number, height: number, userInitiated = false): void {
    if (!this.pluginView) return

    const mainContentHeight = windowManager.getMainWindowHeaderHeight()
    const viewHeight = height - mainContentHeight

    if (viewHeight > 0) {
      this.pluginView.setBounds({
        x: 0,
        y: mainContentHeight,
        width: width,
        height: viewHeight
      })

      // 更新缓存中的高度
      const cached = this.pluginViews.find((v) => v.view === this.pluginView)
      if (cached) {
        cached.height = viewHeight
      }

      // 用户拖动后解除历史尺寸保护，并记录本次选择。
      if (userInitiated) {
        this.restoredSizeViews.delete(this.pluginView.webContents.id)
        this.rememberEmbeddedToolSize(width, viewHeight)
      }
    }
  }

  /**
   * 在顶部栏密度变化后重新布局当前插件，并保持插件正文高度不变。
   * @returns 无返回值。
   */
  public refreshMainWindowHeaderLayout(): void {
    if (!this.pluginView) return

    // 使用当前视图真实高度，避免切换密度时覆盖插件主动设置的高度。
    const { height } = this.pluginView.getBounds()
    this.setExpendHeight(height, false)
  }

  /**
   * 查询插件模式，并在超时或销毁后解除本次响应监听。
   * @param webContents 目标插件运行时。
   * @param featureCode 目标功能代码。
   * @returns 模式；插件未响应时返回 undefined。
   * @throws IPC 发送失败时抛出。
   */
  private getPluginMode(
    webContents: WebContents,
    featureCode: string
  ): Promise<string | undefined> {
    if (webContents.isDestroyed()) return Promise.resolve(undefined)

    const callId = Math.random().toString(36).substring(2, 11)
    return requestPluginResponse(
      webContents,
      'get-plugin-mode',
      `plugin-mode-result-${callId}`,
      { featureCode, callId },
      1000
    )
  }

  // ==================== 无界面插件相关方法 ====================

  // 处理插件模式
  /**
   * 按插件模式装配正文，并在可见工具进入时更新任务栏身份。
   * @param pluginPath 插件物理路径。
   * @param featureCode 当前功能码。
   * @param view 本次装配的插件视图。
   * @param assembly 可选的装配会话。
   * @param resolvedMode 已解析的插件模式。
   * @returns 模式装配结束后的 Promise。
   */
  private async processPluginMode(
    pluginPath: string,
    featureCode: string,
    view: WebContentsView,
    assembly?: AssemblySession,
    resolvedMode?: string
  ): Promise<void> {
    const mode =
      resolvedMode ??
      (isToolsPluginPath(pluginPath)
        ? 'ui'
        : await this.getPluginMode(view.webContents, featureCode))
    console.log('[Plugin] 插件模式:', {
      assemblyId: assembly?.id,
      pluginPath,
      featureCode,
      mode
    })

    if (assembly && !this.assemblyCoordinator.isActiveSession(assembly)) {
      this.assemblyCoordinator.trace('process-mode-skip-inactive-session', {
        assemblyId: assembly.id,
        pluginPath,
        featureCode,
        mode
      })
      return
    }

    // 检查视图是否仍是活动视图
    if (this.pluginView !== view) {
      this.assemblyCoordinator.trace('process-mode-skip-inactive-view', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode
      })
      return
    }

    if (mode === 'none') {
      // 无界面插件，调用插件方法
      this.setExpendHeight(0, false) // 不更新缓存，保留上次的 UI 高度
      this.callHeadlessPluginMethod(pluginPath, featureCode, api.getLaunchParam())
      this.recordEnterState(pluginPath, featureCode)
      this.assemblyCoordinator.trace('process-mode-headless', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode
      })
      if (assembly) this.assemblyCoordinator.markSessionStatus(assembly, 'displayed')
    } else if (mode === 'list') {
      // list 模式先收起，等待 preload 渲染完成后再根据内容精确设置高度
      this.setExpendHeight(0, false)

      // 列表模式：在插件的 WebContentsView 内渲染列表 UI
      if (assembly) {
        this.assemblyCoordinator.markSessionStatus(assembly, 'readyToDisplay')
        const ack = await this.assemblyCoordinator.requestRendererAck(this.mainWindow, assembly)
        if (!ack || !this.assemblyCoordinator.isActiveSession(assembly)) return
      }

      // 通知插件的 preload 激活列表模式（preload 会自行渲染 UI、设置子输入框）
      view.webContents.send('activate-list-mode', {
        featureCode,
        action: api.getLaunchParam(),
        pluginPath
      })

      this.recordEnterState(pluginPath, featureCode)
      if (assembly) this.assemblyCoordinator.markSessionStatus(assembly, 'displayed')
    } else {
      if (assembly) {
        this.assemblyCoordinator.markSessionStatus(assembly, 'readyToDisplay')
        const ack = await this.assemblyCoordinator.requestRendererAck(this.mainWindow, assembly)
        this.assemblyCoordinator.trace('process-mode-ack-result', {
          assemblyId: assembly.id,
          pluginPath,
          featureCode,
          ack
        })
        if (!ack || !this.assemblyCoordinator.isActiveSession(assembly)) {
          this.assemblyCoordinator.trace('process-mode-skip-after-ack', {
            assemblyId: assembly.id,
            pluginPath,
            featureCode,
            ack
          })
          return
        }
      }

      // 有界面插件
      // mainHide 的 feature 不需要展示主界面，高度设为 0 避免闪烁
      let targetHeight = 0
      if (this.isFeatureMainHide(pluginPath, featureCode)) {
        this.setExpendHeight(0, false)
        console.log('[Plugin] mainHide feature, 设置高度为 0')
      } else {
        // 恢复高度: 优先使用按功能记忆的用户尺寸，其次缓存高度，最后使用默认高度
        const cached = this.pluginViews.find((v) => v.path === pluginPath)
        const rememberedHeight = this.applyRememberedViewSize(view, pluginPath, featureCode)
        targetHeight =
          rememberedHeight ??
          this.initialToolsHeight(pluginPath, featureCode) ??
          (cached?.height || this.pluginDefaultHeight)

        // 如果目标高度无效（可能被错误置为0），重置为默认值
        if (targetHeight <= 0) targetHeight = this.pluginDefaultHeight

        this.setExpendHeight(targetHeight, true)
      }

      // 工具正文可见时发布对应任务栏图标；只负责转交的隐藏入口不占任务栏。
      if (this.mainWindow && isToolsPluginPath(pluginPath) && targetHeight > 0) {
        applyToolsWindowIdentity(this.mainWindow, featureCode)
        this.mainWindow.setTitle(getToolsWindowTitle(featureCode))
      }

      // 让插件视图获取焦点
      view.webContents.focus()
      // 通知插件进入事件
      const enterPayload = this.assemblyCoordinator.buildEnterPayload(
        api.getLaunchParam() as EnterPayload,
        assembly
      )
      await this.assemblyCoordinator.dispatchLifecycleEvent(view, 'PluginReady')
      await this.assemblyCoordinator.dispatchLifecycleEvent(view, 'PluginEnter', enterPayload)
      this.recordEnterState(pluginPath, featureCode)
      this.assemblyCoordinator.trace('process-mode-enter-dispatched', {
        assemblyId: assembly?.id,
        pluginPath,
        featureCode,
        targetHeight,
        enterAssemblyId: enterPayload.__assemblyId,
        enterTs: enterPayload.__ts
      })
      if (assembly) this.assemblyCoordinator.markSessionStatus(assembly, 'displayed')
    }
  }

  /**
   * 调用无界面插件方法，完成、超时或销毁均释放响应监听。
   * @param pluginPath 插件路径。
   * @param featureCode 功能代码。
   * @param action 操作负载。
   * @returns 插件返回的操作结果。
   * @throws 插件不可用、超时或操作失败时抛出。
   */
  public async callHeadlessPluginMethod(
    pluginPath: string,
    featureCode: string,
    action: any
  ): Promise<any> {
    const plugin = this.pluginViews.find((p) => p.path === pluginPath)
    if (!plugin) {
      throw new Error('Plugin not found')
    }

    if (plugin.view.webContents.isDestroyed()) {
      throw new Error('Plugin view is destroyed')
    }

    console.log('[Plugin] 调用无界面插件方法:', { pluginPath, featureCode, action })

    // 生成唯一的调用 ID
    const callId = `${Date.now()}_${Math.random().toString(36).substring(2, 11)}`

    const result = await requestPluginResponse<{ success: boolean; result?: any; error?: string }>(
      plugin.view.webContents,
      'call-plugin-method',
      `plugin-method-result-${callId}`,
      { featureCode, action, callId },
      30000
    )
    if (!result) throw new Error('Plugin method call timeout (30s)')
    if (!result.success) throw new Error(result.error)
    return result.result
  }

  // ==================== mainPush 相关方法 ====================

  /**
   * 查询动态搜索结果，首次按需装载插件，超时后不保留响应监听。
   * @param pluginPath 插件路径。
   * @param _featureCode 兼容的功能代码参数。
   * @param queryData 搜索负载。
   * @returns 插件动态结果；不可用或超时时返回空数组。
   * @throws 预加载或 IPC 发送失败时抛出。
   */
  public async queryMainPush(
    pluginPath: string,
    _featureCode: string,
    queryData: { code: string; type: string; payload: string }
  ): Promise<any[]> {
    const releaseRuntime = this.retainPluginRuntime(pluginPath)
    try {
      console.log('[Plugin][MainPush] query start:', { pluginPath, queryData })
      // 确保插件已加载
      let plugin = this.pluginViews.find((v) => v.path === pluginPath)
      if (!plugin) {
        console.log('[Plugin][MainPush] plugin not loaded, preload first:', { pluginPath })
        await this.preloadPlugin(pluginPath)
        // 等待 dom-ready（最多 5 秒）
        plugin = this.pluginViews.find((v) => v.path === pluginPath)
        if (plugin && !plugin.view.webContents.isDestroyed()) {
          console.log('[Plugin][MainPush] waiting dom-ready after preload:', { pluginPath })
          await this.assemblyCoordinator.waitForDomReady(plugin.view, 5000)
        }
      }

      if (!plugin || plugin.view.webContents.isDestroyed()) {
        console.warn('[Plugin][MainPush] query aborted: plugin unavailable', { pluginPath })
        return []
      }

      const callId = `mp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`

      const result = await requestPluginResponse<{ success: boolean; results?: any[] }>(
        plugin.view.webContents,
        'main-push-query',
        `main-push-result-${callId}`,
        { queryData, callId },
        3000
      )
      if (!result?.success || !Array.isArray(result.results)) return []
      // 只派生展示图标地址，不修改插件返回的原始 icon。
      return result.results.map((item: any) => {
        if (
          item.icon &&
          !item.icon.startsWith('http') &&
          !item.icon.startsWith('file:') &&
          !item.icon.startsWith('data:')
        )
          return { ...item, _resolvedIcon: pathToFileURL(path.join(pluginPath, item.icon)).href }
        return item
      })
    } finally {
      releaseRuntime()
    }
  }

  /**
   * 通知插件选择动态结果，并在收束时释放监听。
   * @param pluginPath 插件路径。
   * @param _featureCode 兼容的功能代码参数。
   * @param selectData 用户选择的结果。
   * @returns 是否需要进入插件界面
   * @throws IPC 发送失败时抛出。
   */
  public async selectMainPush(
    pluginPath: string,
    _featureCode: string,
    selectData: { code: string; type: string; payload: string; option: any }
  ): Promise<boolean> {
    const releaseRuntime = this.retainPluginRuntime(pluginPath)
    try {
      await this.preloadPlugin(pluginPath)
      const plugin = this.pluginViews.find((v) => v.path === pluginPath)
      if (plugin) await this.assemblyCoordinator.waitForDomReady(plugin.view, 5000)
      if (!plugin || plugin.view.webContents.isDestroyed()) {
        return Promise.resolve(false)
      }

      const callId = `mps_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`

      const result = await requestPluginResponse<{ success: boolean; shouldEnterPlugin?: boolean }>(
        plugin.view.webContents,
        'main-push-select',
        `main-push-select-result-${callId}`,
        { selectData, callId },
        3000
      )
      return !!(result?.success && result.shouldEnterPlugin)
    } finally {
      releaseRuntime()
    }
  }

  /**
   * 处理主窗口插件 WebContents 上报的 ESC，并按用户设置返回搜索或直接隐藏。
   * @returns 无返回值。
   */
  public handlePluginEsc(): void {
    // 记录 ESC 触发时间
    this.lastPluginEscTime = Date.now()

    const settings = databaseAPI.dbGet('settings-general') || {}
    if (settings.hideMainWindowOnPluginEsc === true) {
      // 隐藏流程会按已强制为 immediately 的自动返回配置在后台退出插件。
      console.log('[Plugin] 插件按下 ESC，直接隐藏主窗口')
      windowManager.hideWindow()
      return
    }

    console.log('[Plugin] 插件按下 ESC 键 (Main Process)，返回搜索页面')
    this.hidePluginView()
    windowManager.notifyBackToSearch()
    // 主窗口获取焦点
    this.mainWindow?.webContents.focus()
  }

  /**
   * 在插件 ESC 之后的极短时间内（默认 100ms）抑制主窗口 hide
   */
  public shouldSuppressMainHide(withinMs: number = 100): boolean {
    if (this.lastPluginEscTime == null) return false
    const diff = Date.now() - this.lastPluginEscTime
    if (diff <= withinMs) {
      return true
    }
    return false
  }
  // 检查插件是否处于开发模式
  public isPluginDev(webContentsId: number): boolean {
    // 首先检查是否是插件视图
    const plugin = this.pluginViews.find((v) => v.view.webContents.id === webContentsId)
    if (plugin) {
      return !!plugin.isDevelopment
    }

    // 然后检查是否是插件创建的窗口
    const pluginPath = pluginWindowManager.getPluginPathByWebContentsId(webContentsId)
    if (pluginPath) {
      // 根据插件路径查找对应的插件视图，确认是否处于开发模式
      const pluginView = this.pluginViews.find((v) => v.path === pluginPath)
      return !!pluginView?.isDevelopment
    }

    return false
  }

  /**
   * 读取用户是否允许可调整的子组件和插件窗口记住上次尺寸。
   * @returns 未明确关闭时返回 true，保持既有窗口体验。
   */
  private isToolWindowSizeRemembered(): boolean {
    const settings = databaseAPI.dbGet('settings-general') || {}
    return settings.rememberToolWindowSize !== false
  }

  /**
   * 读取分离窗口的上次尺寸。
   * @param pluginName 插件有效名称。
   * @param toolFeatureCode 内置工具功能码。
   * @returns 可用的历史尺寸，缺失时返回 null。
   */
  private getStoredDetachedSize(
    pluginName: string,
    toolFeatureCode?: string
  ): { width: number; height: number } | null {
    return readRememberedWindowSize(pluginName, toolFeatureCode)
  }

  /**
   * 读取内嵌正文按功能记忆的窗口尺寸。
   * @param pluginPath 插件物理路径。
   * @param featureCode 当前功能码。
   * @returns 可用尺寸；关闭记忆、不可调整或缺失时返回 null。
   */
  private getRememberedViewSize(
    pluginPath: string,
    featureCode: string
  ): { width: number; height: number } | null {
    if (!this.isToolWindowSizeRemembered()) return null
    try {
      const pluginConfig = this.readPluginConfig(pluginPath)
      const targetName = this.fetchPluginInfoFromDB(pluginPath)?.name || pluginConfig.name
      if (!targetName) return null
      if (!resolvePluginWindowConfig(pluginConfig, featureCode).resizable) return null
      return readRememberedWindowSize(
        targetName,
        isToolsPluginPath(pluginPath) ? featureCode : undefined
      )
    } catch (error) {
      console.error('[Plugin] 读取内嵌窗口尺寸失败:', error)
      return null
    }
  }

  /**
   * 在首次布局前应用内嵌正文的历史尺寸，并标记本次会话保护。
   * @param view 即将显示的正文视图。
   * @param pluginPath 插件物理路径。
   * @param featureCode 当前功能码。
   * @returns 需要使用的正文高度；没有历史尺寸时返回 null。
   */
  private applyRememberedViewSize(
    view: WebContentsView,
    pluginPath: string,
    featureCode: string
  ): number | null {
    const remembered = this.getRememberedViewSize(pluginPath, featureCode)
    if (!remembered) return null
    windowManager.setToolWindowWidth(remembered.width)
    this.restoredSizeViews.add(view.webContents.id)
    return remembered.height
  }

  /**
   * 用户拖动主窗口后记录当前子组件或插件的尺寸。
   * @param width 主窗口内容宽度。
   * @param viewHeight 正文高度。
   * @returns 无返回值。
   */
  private rememberEmbeddedToolSize(width: number, viewHeight: number): void {
    if (!this.currentPluginPath || !this.pluginView) return
    if (!this.isToolWindowSizeRemembered()) return
    const cached = this.pluginViews.find((entry) => entry.view === this.pluginView)
    const featureCode = this.pluginLastEnterState.get(this.currentPluginPath)?.featureCode
    if (!cached?.name || !featureCode) return
    try {
      if (
        !resolvePluginWindowConfig(this.readPluginConfig(this.currentPluginPath), featureCode)
          .resizable
      )
        return
    } catch {
      return
    }

    const toolFeatureCode = isToolsPluginPath(this.currentPluginPath) ? featureCode : undefined
    // 拖动过程会连续触发 resize，只在最后一次结束后写入。
    if (this.embeddedSizeSaveTimer) clearTimeout(this.embeddedSizeSaveTimer)
    this.embeddedSizeSaveTimer = setTimeout(() => {
      this.embeddedSizeSaveTimer = null
      writeRememberedWindowSize(cached.name, toolFeatureCode, width, viewHeight)
    }, 300)
    this.embeddedSizeSaveTimer.unref?.()
  }

  /**
   * 应用插件页面请求的正文高度；使用历史尺寸恢复的会话忽略内容高度。
   * @param webContentsId 发起请求的插件正文。
   * @param height 插件请求的正文高度。
   * @returns 无返回值。
   */
  public applyPluginExpendHeight(webContentsId: number, height: number): void {
    if (this.pluginView?.webContents.id !== webContentsId) return
    if (this.restoredSizeViews.has(webContentsId)) return
    this.setExpendHeight(height)
  }

  /**
   * 直接在独立窗口中创建插件（用于自动分离模式）
   * @param pluginPath 插件路径
   * @param featureCode 功能代码
   * @param enterParam 插件进入参数；省略时读取当前全局启动参数
   * @param options 可选的触发光标，用于按超级面板触发点定位
   * @returns 创建结果
   */
  public async createPluginInDetachedWindow(
    pluginPath: string,
    featureCode: string,
    enterParam?: EnterPayload,
    options: { cursorPoint?: CursorPoint } = {}
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('[Plugin] 直接在独立窗口中创建插件:', { pluginPath, featureCode })
      // 进入参数在等待会话和页面加载前快照，避免随后其他启动覆盖全局参数。
      const launchPayload = enterParam ?? (api.getLaunchParam() as EnterPayload)

      if (await this.reuseDetachedSingletonIfExists(pluginPath, featureCode, 'detached-window')) {
        return { success: true }
      }

      const pluginInfoFromDB = this.fetchPluginInfoFromDB(pluginPath)
      const pluginConfig = this.readPluginConfig(pluginPath)
      const isDevelopment = !!pluginInfoFromDB?.isDevelopment
      const effectiveName = pluginInfoFromDB?.name || pluginConfig.name
      const { pluginUrl, isConfigHeadless } = this.resolvePluginUrl(
        pluginPath,
        pluginConfig,
        isDevelopment,
        featureCode
      )

      if (isConfigHeadless) {
        return { success: false, error: '无界面插件不支持在独立窗口中打开' }
      }

      const preloadPath = pluginConfig.preload
        ? path.join(pluginPath, pluginConfig.preload)
        : undefined

      const sess = await this.setupPluginSession(effectiveName, pluginPath)
      const pluginView = this.createPluginWebContentsView(sess, preloadPath)

      // 监听插件进程崩溃或退出
      pluginView.webContents.on('render-process-gone', (_event, details) => {
        console.log('[Plugin] 独立窗口插件进程已退出:', {
          pluginPath,
          reason: details.reason,
          exitCode: details.exitCode
        })
      })

      // 正文与标题栏并行加载：先登记完成处理并立即请求页面，窗口创建不再推迟正文首帧。
      pluginView.webContents.on('did-finish-load', () => {
        if (pluginView.webContents.isDestroyed()) return
        // 独立插件窗口加载完成后注入与主视图一致的主题色变量。
        void pluginView.webContents.insertCSS(GLOBAL_SCROLLBAR_CSS)
        void pluginView.webContents.insertCSS(buildPluginThemeCSS(getCurrentPluginThemeState()))
        // 使用启动前快照的进入参数，页面加载期间的其他启动不能改写功能代码。
        const enterPayload = this.assemblyCoordinator.buildEnterPayload(launchPayload)
        void this.assemblyCoordinator.dispatchLifecycleEvent(
          pluginView,
          'PluginEnter',
          enterPayload
        )
        this.recordEnterState(pluginPath, featureCode, pluginView.webContents)
      })
      pluginView.webContents.loadURL(pluginUrl)

      // 呼叫AI首次使用专用尺寸，其他工具的历史尺寸不影响它。
      const toolFeatureCode = isToolsPluginPath(pluginPath) ? featureCode : undefined
      const isCallAi = toolFeatureCode === 'call-ai'
      const windowConfig = resolvePluginWindowConfig(pluginConfig, featureCode)
      const rememberSize = windowConfig.resizable && this.isToolWindowSizeRemembered()
      const storedSize = rememberSize
        ? this.getStoredDetachedSize(effectiveName, toolFeatureCode)
        : null
      const windowWidth =
        storedSize?.width ?? windowConfig.width ?? (isCallAi ? CALL_AI_WINDOW_WIDTH : WINDOW_WIDTH)
      const viewHeight =
        storedSize?.height ??
        windowConfig.height ??
        (isCallAi ? CALL_AI_VIEW_HEIGHT : this.pluginDefaultHeight)
      const logoUrl = this.buildPluginLogoUrl(pluginPath, pluginConfig.logo)

      const detachedWindow = detachedWindowManager.createDetachedWindow(
        pluginPath,
        effectiveName,
        pluginView,
        {
          width: windowWidth,
          height: viewHeight,
          // 呼叫AI固定在当前显示器居中打开，不跟随触发光标。
          position: isCallAi ? 'fixed' : windowConfig.position,
          cursorPoint: isCallAi ? undefined : options.cursorPoint,
          resizable: windowConfig.resizable,
          rememberSize,
          restoredSize: storedSize !== null,
          title: isToolsPluginPath(pluginPath)
            ? getToolsWindowTitle(featureCode)
            : pluginConfig.title || pluginConfig.name,
          toolFeatureCode,
          logo: logoUrl,
          searchQuery: '',
          searchPlaceholder: '搜索...',
          // 子组件需要子输入框时由插件在进入后主动显示，避免空搜索条先出现。
          subInputVisible: false,
          // 新正文会话等页面首帧再做首次显示，避免先亮出标题栏占位或空正文。
          awaitContentReady: true,
          toggleDevTools: (webContents, currentPluginPath) =>
            this.togglePluginDevTools(webContents, currentPluginPath)
        }
      )

      if (!detachedWindow) {
        if (!pluginView.webContents.isDestroyed()) {
          pluginView.webContents.close()
        }
        return { success: false, error: '创建独立窗口失败' }
      }

      // 目标窗口完成首次显示后再结束启动流程，调用方随后隐藏来源窗口不会出现空白间隙。
      await detachedWindowManager.waitForWindowVisible(detachedWindow)

      console.log('[Plugin] 插件已在独立窗口中创建:', {
        pluginName: effectiveName,
        pluginPath
      })
      return { success: true }
    } catch (error: unknown) {
      console.error('[Plugin] 在独立窗口中创建插件失败:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }

  /**
   * 将当前在主窗口中运行的插件视图迁移到独立窗口。
   * @param options 可选的初始可见性；控制条工作流等待辅助窗口就绪后再显示正文。
   * @returns 分离是否成功以及可选错误信息
   */
  public async detachCurrentPlugin(
    options: { show?: boolean } = {}
  ): Promise<{ success: boolean; error?: string }> {
    if (!this.mainWindow || !this.pluginView || !this.currentPluginPath) {
      return { success: false, error: '没有正在运行的插件' }
    }

    try {
      // 获取当前插件信息
      const cached = this.pluginViews.find((v) => v.path === this.currentPluginPath)
      if (!cached) {
        return { success: false, error: '插件信息未找到' }
      }

      // 读取插件配置
      const pluginJsonPath = path.join(this.currentPluginPath, 'plugin.json')
      const pluginConfig = JSON.parse(fsSync.readFileSync(pluginJsonPath, 'utf-8'))

      const toolFeatureCode = isToolsPluginPath(this.currentPluginPath)
        ? this.pluginLastEnterState.get(this.currentPluginPath)?.featureCode
        : undefined
      const isCallAi = toolFeatureCode === 'call-ai'
      const windowConfig = resolvePluginWindowConfig(pluginConfig, toolFeatureCode)
      const rememberSize = windowConfig.resizable && this.isToolWindowSizeRemembered()
      const storedSize = rememberSize
        ? this.getStoredDetachedSize(cached.name, toolFeatureCode)
        : null
      const defaultViewHeight = this.pluginDefaultHeight

      // 开发者默认尺寸优先，其次沿用分离前正文高度，最后回退宿主默认值。
      const windowWidth =
        storedSize?.width ?? windowConfig.width ?? (isCallAi ? CALL_AI_WINDOW_WIDTH : WINDOW_WIDTH)
      // 载入和隐藏过程中的零高度只是临时状态，不能成为分离窗口的正文尺寸。
      const viewHeight = Math.max(
        200,
        storedSize?.height ??
          windowConfig.height ??
          (isCallAi ? CALL_AI_VIEW_HEIGHT : (cached.height ?? defaultViewHeight))
      )

      // 发送插件分离事件（在分离之前通知插件）
      if (!cached.view.webContents.isDestroyed()) {
        void this.assemblyCoordinator.dispatchLifecycleEvent(cached.view, 'PluginDetach')
      }

      // 检测主窗口是否处于焦点状态，且输入框是否处于聚焦状态
      let shouldAutoFocusSubInput = false
      try {
        const isMainWindowFocused = this.mainWindow.webContents.isFocused()
        const isInputFocused = await this.mainWindow.webContents.executeJavaScript(
          'document.activeElement?.classList.contains("search-input")'
        )
        shouldAutoFocusSubInput = isMainWindowFocused && isInputFocused
        console.log('[Plugin] 主窗口聚焦状态:', {
          windowFocused: isMainWindowFocused,
          inputFocused: isInputFocused,
          shouldAutoFocus: shouldAutoFocusSubInput
        })
      } catch (error) {
        console.error('[Plugin] 检测输入框聚焦状态失败:', error)
      }

      // 等待焦点查询时可能已切换插件，只迁移仍属于当前宿主的同一视图。
      if (this.pluginView !== cached.view || this.currentPluginPath !== cached.path)
        return { success: false, error: '插件已切换，请重新分离当前插件' }
      this.mainWindow.contentView.removeChildView(cached.view)
      // 正文迁移到独立窗口后，主窗口下次显示即为搜索界面。
      windowManager.setToolWindowResizable(false)

      // 使用新的分离窗口管理器创建窗口（使用缓存的搜索框状态）
      const detachedWindow = detachedWindowManager.createDetachedWindow(
        this.currentPluginPath,
        cached.name,
        cached.view,
        {
          width: windowWidth,
          height: viewHeight,
          show: options.show,
          // 呼叫AI保持在当前显示器居中，不因手动分离改变位置策略。
          position: isCallAi ? 'fixed' : windowConfig.position,
          resizable: windowConfig.resizable,
          rememberSize,
          restoredSize: storedSize !== null,
          title: isToolsPluginPath(this.currentPluginPath)
            ? getToolsWindowTitle(toolFeatureCode || '')
            : pluginConfig.title || pluginConfig.name,
          toolFeatureCode,
          logo: cached.logo,
          searchQuery: cached.subInputValue || '',
          searchPlaceholder: cached.subInputPlaceholder || '搜索...',
          // 未显式显示过子输入框时保持隐藏，分离后不能凭空出现搜索条。
          subInputVisible: cached.subInputVisible === true,
          autoFocusSubInput: shouldAutoFocusSubInput, // 只有主窗口输入框聚焦时才自动聚焦
          // 独立标题栏可能晚于请求开始加载，因此初始化时同步当前聚合状态。
          aiRequestStatus: aiRequestStatusTracker.get(cached.view.webContents.id),
          toggleDevTools: (webContents, currentPluginPath) =>
            this.togglePluginDevTools(webContents, currentPluginPath)
        }
      )

      if (!detachedWindow) {
        // 新窗口创建失败时恢复原父视图，不能把仍可用的插件留在无宿主状态。
        this.mainWindow.contentView.addChildView(cached.view)
        this.forceRepaintView(cached.view)
        return { success: false, error: '创建独立窗口失败' }
      }

      // 可见交接完成后再隐藏来源窗口；隐藏型入口由调用方自行显示目标窗口。
      if (options.show !== false) await detachedWindowManager.waitForWindowVisible(detachedWindow)

      // 从缓存中移除
      if (isToolsPluginPath(this.currentPluginPath)) resetToolsWindowIdentity(this.mainWindow)
      const index = this.pluginViews.findIndex((v) => v.path === this.currentPluginPath)
      if (index !== -1) {
        this.pluginViews.splice(index, 1)
      }

      // 通知渲染进程插件已关闭
      this.mainWindow.webContents.send('plugin-closed')
      windowManager.notifyBackToSearch()

      // 清空当前引用
      this.pluginView = null
      this.currentPluginPath = null

      console.log('[Plugin] 插件已分离到独立窗口:', {
        pluginName: cached.name
      })
      return { success: true }
    } catch (error: unknown) {
      console.error('[Plugin] 分离插件失败:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }

  private getCustomInternalApiPluginNames(): string[] {
    const settings = databaseAPI.dbGet('settings-general') || {}
    return normalizeCustomInternalApiPluginNames(settings[CUSTOM_INTERNAL_API_PLUGIN_NAMES_KEY])
  }

  /**
   * 根据 WebContents 获取插件信息
   * @param webContents WebContents 实例
   * @returns 插件信息，如果不是插件则返回 null
   */
  public getPluginInfoByWebContents(webContents: WebContents): {
    name: string
    path: string
    canUseInternalApi: boolean
    isBundledInternal: boolean
    logo?: string
  } | null {
    const customInternalApiPluginNames = this.getCustomInternalApiPluginNames()

    // 必要任务的后续 IPC 保持原身份和存储隔离，但该视图不能被重新复用。
    const retiringOwner = getRetiringToolsOwner(webContents)
    if (retiringOwner)
      return {
        ...retiringOwner,
        canUseInternalApi: canPluginUseInternalApi(
          retiringOwner.name,
          customInternalApiPluginNames
        ),
        isBundledInternal: isBundledInternalPlugin(retiringOwner.name)
      }

    // 1. 先检查主窗口中的插件视图
    for (const pluginViewInfo of this.pluginViews) {
      if (pluginViewInfo.view.webContents === webContents) {
        return {
          name: pluginViewInfo.name,
          path: pluginViewInfo.path,
          canUseInternalApi: canPluginUseInternalApi(
            pluginViewInfo.name,
            customInternalApiPluginNames
          ),
          isBundledInternal: isBundledInternalPlugin(pluginViewInfo.name),
          logo: pluginViewInfo.logo
        }
      }
    }

    // 2. 检查分离窗口中的插件
    const detachedWindows = detachedWindowManager.getAllWindows()
    for (const windowInfo of detachedWindows) {
      if (windowInfo.view.webContents === webContents) {
        return {
          name: windowInfo.pluginName,
          path: windowInfo.pluginPath,
          canUseInternalApi: canPluginUseInternalApi(
            windowInfo.pluginName,
            customInternalApiPluginNames
          ),
          isBundledInternal: isBundledInternalPlugin(windowInfo.pluginName)
        }
      }
    }

    return null
  }

  /**
   * 获取调用 WebContents 对应清单中的规范插件名称。
   * @param webContents 插件页面的 WebContents 实例。
   * @returns 清单名称与运行时插件匹配时返回规范名称，否则返回 null。
   */
  public getPluginManifestNameByWebContents(webContents: WebContents): string | null {
    const pluginInfo = this.getPluginInfoByWebContents(webContents)
    if (!pluginInfo) return null

    try {
      // 开发插件会附加 __dev 后缀，鉴权身份仍使用原始清单名称。
      const manifestName = this.readPluginConfig(pluginInfo.path)?.name
      if (typeof manifestName !== 'string' || !manifestName.trim()) return null
      const canonicalName = manifestName.trim()
      if (pluginInfo.name !== canonicalName && pluginInfo.name !== `${canonicalName}__dev`) {
        return null
      }
      return canonicalName
    } catch {
      return null
    }
  }

  /**
   * 根据插件名称获取插件的 WebContents
   * @param name 插件名称
   * @returns WebContents 实例，如果未找到则返回 null
   */
  public getPluginWebContentsByName(name: string): WebContents | null {
    const plugin = this.pluginViews.find((v) => v.name === name)
    return plugin ? plugin.view.webContents : null
  }

  /**
   * 根据插件路径获取运行中的 WebContents。
   * 同时覆盖主窗口中的插件视图和分离窗口中的插件实例。
   */
  public getPluginWebContentsByPath(pluginPath: string): WebContents | null {
    const plugin = this.pluginViews.find((v) => v.path === pluginPath)
    if (plugin) return plugin.view.webContents

    const detachedWindow = detachedWindowManager
      .getAllWindows()
      .find((windowInfo) => windowInfo.pluginPath === pluginPath)
    return detachedWindow?.view.webContents ?? null
  }

  /**
   * 检查调用者是否为内置插件
   * @param event IPC 事件对象
   * @returns 是否为内置插件调用
   */
  public isInternalPluginCaller(event: Electron.IpcMainInvokeEvent): boolean {
    const pluginInfo = this.getPluginInfoByWebContents(event.sender)
    return pluginInfo?.canUseInternalApi ?? false
  }

  /**
   * 获取指定插件的内存使用情况
   * @param pluginPath 插件路径
   * @returns 内存信息（单位：MB）
   */
  public async getPluginMemoryInfo(pluginPath: string): Promise<{
    private: number
    shared: number
    total: number
  } | null> {
    const plugin = this.pluginViews.find((v) => v.path === pluginPath)
    if (!plugin) {
      console.warn('[Plugin] 未找到插件视图:', pluginPath)
      console.log(
        '[Plugin] 当前运行中的插件:',
        this.pluginViews.map((v) => v.path)
      )
      return null
    }

    if (plugin.view.webContents.isDestroyed()) {
      console.warn('[Plugin] 插件 webContents 已销毁:', pluginPath)
      return null
    }

    try {
      // 获取操作系统进程 ID（而不是 Chromium 内部 ID）
      const processId = plugin.view.webContents.getOSProcessId()
      // 使用 app.getAppMetrics() 获取所有进程的内存信息
      const { app } = await import('electron')
      const metrics = app.getAppMetrics()

      // 找到对应进程的内存信息
      const processMetric = metrics.find((metric) => metric.pid === processId)

      if (!processMetric) {
        console.warn('[Plugin] 未找到进程指标，进程ID:', processId)
        console.log(
          '[Plugin] 所有进程ID:',
          metrics.map((m) => m.pid)
        )
        return null
      }

      if (!processMetric.memory) {
        console.warn('[Plugin] 进程指标中没有内存信息:', processMetric)
        return null
      }
      // memory.workingSetSize 是工作集大小（KB）
      // memory.privateBytes 是私有字节数（KB）
      const workingSetSize = processMetric.memory.workingSetSize || 0
      const privateBytes = processMetric.memory.privateBytes || 0

      // 转换为 MB
      const result = {
        private: Math.round(privateBytes / 1024),
        shared: Math.round((workingSetSize - privateBytes) / 1024),
        total: Math.round(workingSetSize / 1024)
      }
      return result
    } catch (error) {
      console.error('[Plugin] 获取插件内存信息失败:', error)
      return null
    }
  }
}

export default new PluginManager()
