import { app, dialog, IpcMainInvokeEvent, ipcMain } from 'electron'
import type { PluginManager } from '../../managers/pluginManager'
import windowManager from '../../managers/windowManager.js'
import dndManager from '../../core/dndManager.js'
import alwaysOnTopService, { type AlwaysOnTopConfig } from '../../core/alwaysOnTopService.js'
import clipboardManager from '../../managers/clipboardManager.js'
import detachedWindowManager from '../../core/detachedWindowManager.js'
import httpServer from '../../core/httpServer.js'
import superPanelManager from '../../core/superPanelManager.js'
import translationManager from '../../core/translationManager.js'
import { openFloating } from '../../core/toolsFloating'
import { openWordPicker } from '../../core/wordPicker'
import { isToolsPluginPath } from '../../core/toolsLifecycle'
import { launchWebQuickOpen, cancelWebQuickOpen } from '../../core/webQuickOpen'
import {
  recorderSources,
  startRecorder,
  cancelRecorderStart,
  stopRecorder
} from '../../core/screenRecorder'
import { runMedia, cancelMedia } from '../../core/mediaProcessor'
import { openPresentation, closePresentation } from '../../core/presentationRecorder'
import builtinProviderService from '../../core/provider/builtinProviderService'
import providerManager from '../../core/provider/providerManager.js'
import aiModelsAPI from '../renderer/aiModels.js'
import commandsAPI from '../renderer/commands.js'
import pluginsAPI from '../renderer/plugins.js'
import type { DeletePluginOptions } from '../renderer/plugins'
import { promises as fs } from 'fs'
import settingsAPI from '../renderer/settings.js'
import systemAPI from '../renderer/system.js'
import windowAPI from '../renderer/window.js'
import databaseAPI from '../shared/database'
import { analyzeImage } from '../shared/imageAnalysis'
import updaterAPI from '../updater.js'
import {
  COMMAND_ALIASES_KEY,
  normalizeCommandAliases,
  type CommandAliasStore
} from '@shared/commandShared'
import { normalizeSearchWallpaperConfig, type SearchWallpaperConfig } from '@shared/searchWallpaper'
import path from 'node:path'
import { getWindowsExplorerPath } from '../renderer/systemCommands'
import {
  openCallAi,
  saveCallAiMatchedImage,
  closeCallAi,
  sendCallAi,
  stopCallAi,
  answerCallAi,
  setCallAiMode,
  callAiState,
  checkCallAiRuntime,
  saveCallAiSettings,
  maintainCallAiRuntime,
  readCallAiPackages,
  installCallAiSkill,
  readCallAiSkillDescription,
  inspectCallAiMcpTools,
  cancelCallAiMcpInspection,
  installCallAiMcpPackage,
  configureCallAiMcp,
  removeCallAiSkill,
  setCallAiSkillEnabled,
  setCallAiWebKey,
  chooseCallAiOutput,
  cleanCallAiOutputs,
  revealCallAiOutput,
  accessCallAiArtifact
} from '../../core/callAiService'

/**
 * 权限错误类
 */
class PermissionDeniedError extends Error {
  constructor(apiName: string) {
    super(`API "${apiName}" 仅限内置插件调用`)
    this.name = 'PermissionDeniedError'
  }
}

/**
 * 检查是否为内置插件调用
 * @param pluginManager 插件管理器实例
 * @param event IPC 事件对象
 * @returns 是否允许调用（内置插件或主渲染进程）
 */
export function requireInternalPlugin(
  pluginManager: PluginManager | null,
  event: IpcMainInvokeEvent
): boolean {
  if (!pluginManager) return true // 没有 pluginManager，允许通过
  const pluginInfo = pluginManager.getPluginInfoByWebContents(event.sender)

  if (!pluginInfo) {
    // 不是插件调用（可能是主渲染进程），允许通过
    return true
  }

  // 检查是否拥有内部 API 权限
  return pluginInfo.canUseInternalApi
}

/**
 * 读取匹配窗口的所在目录，优先使用资源管理器当前目录。
 * @param input 当前窗口载荷。
 * @returns 目录路径或空字符串。
 */
async function resolveCallAiWindowPath(input: any): Promise<string> {
  const payload = input || windowManager.getPreviousActiveWindow()
  const explorer = getWindowsExplorerPath(payload || {})
  const source = explorer || payload?.path || payload?.appPath || ''
  if (!source) return ''
  const stat = await fs.stat(source).catch(() => null)
  return stat?.isFile() ? path.dirname(source) : source
}

/**
 * 内置插件专用 API 类
 * 提供与主渲染进程相同的 API，但仅限内置插件调用
 * 采用转发策略：将内置插件的 API 调用转发到已有的 renderer API
 */
export class InternalPluginAPI {
  /** 当前用于鉴权和插件查询的插件管理器。 */
  private pluginManager: PluginManager | null = null
  /** 当前主窗口实例，供部分内部能力复用。 */
  private mainWindow: Electron.BrowserWindow | null = null

  /**
   * 初始化内置插件专用 API，并注册对应的 IPC 通道。
   * @param mainWindow 当前宿主窗口。
   * @param pluginManager 用于核对请求所属工具会话的管理器。
   * @returns 无返回值。
   */
  public init(mainWindow: Electron.BrowserWindow, pluginManager: PluginManager): void {
    this.mainWindow = mainWindow
    this.pluginManager = pluginManager
    ipcMain.handle('internal:call-ai', async (event, operation: string, input: any) => {
      // 错误只回给所属正文，避免Electron自动把对话输出写入主进程错误日志。
      return await (async () => {
        const info = pluginManager.getPluginInfoByWebContents(event.sender)
        const tools = Boolean(info && isToolsPluginPath(info.path))
        const settings = Boolean(info?.isBundledInternal && info.name === 'setting')
        if (!tools && !settings) throw new Error('仅呼叫AI工具或内置设置可调用')
        // 设置能力单独鉴权，不能从聊天正文更新全局规则或清理持久产物。
        if (
          [
            'state',
            'check',
            'save',
            'runtime',
            'packages',
            'install-skill',
            'skill-description',
            'mcp-tools',
            'cancel-mcp-tools',
            'install-mcp',
            'configure-mcp',
            'remove-skill',
            'toggle-skill',
            'set-web-key',
            'choose-output',
            'clean-outputs'
          ].includes(operation)
        ) {
          if (!settings) throw new Error('此操作仅限内置设置')
          switch (operation) {
            case 'state':
              return callAiState()
            case 'check':
              return checkCallAiRuntime()
            case 'save':
              return saveCallAiSettings(input)
            case 'runtime':
              return maintainCallAiRuntime(input.action, input.kind, input.ids)
            case 'packages':
              return readCallAiPackages(input)
            case 'install-skill':
              return installCallAiSkill()
            case 'skill-description':
              return readCallAiSkillDescription(input)
            case 'mcp-tools':
              return inspectCallAiMcpTools(event.sender, input)
            case 'cancel-mcp-tools':
              return cancelCallAiMcpInspection(event.sender.id)
            case 'install-mcp':
              return installCallAiMcpPackage(input)
            case 'configure-mcp':
              return configureCallAiMcp(input)
            case 'remove-skill':
              return removeCallAiSkill(input)
            case 'toggle-skill':
              return setCallAiSkillEnabled(input)
            case 'set-web-key':
              return setCallAiWebKey(input)
            case 'choose-output':
              return chooseCallAiOutput()
            case 'clean-outputs':
              return cleanCallAiOutputs()
          }
        }
        if (!tools || !pluginManager.isFeatureSession(event.sender, 'call-ai'))
          throw new Error('仅当前呼叫AI会话可调用')
        switch (operation) {
          case 'open': {
            // 分离期间抑制宿主失焦，确保聊天正文完整交给独立窗口。
            return windowManager.withBlurHideSuppressed(async () => {
              if (!detachedWindowManager.getWindowByPluginWebContents(event.sender.id)) {
                const detached = await pluginManager.detachCurrentPlugin()
                if (!detached.success) throw new Error(detached.error || '无法创建呼叫AI窗口')
              }
              const state = await openCallAi(event.sender)
              if (input?.type === 'window') {
                state.windowPath = await resolveCallAiWindowPath(input.payload)
              }
              return state
            })
          }
          case 'save-matched-image':
            return saveCallAiMatchedImage(event.sender.id, input)
          case 'send':
            return sendCallAi(event.sender.id, input)
          case 'answer':
            return answerCallAi(event.sender.id, input.id, input.value)
          case 'mode':
            return setCallAiMode(event.sender.id, input)
          case 'stop':
            return stopCallAi(event.sender.id)
          case 'close':
            return closeCallAi(event.sender.id)
          case 'output':
            return revealCallAiOutput(event.sender.id)
          case 'artifact':
            return accessCallAiArtifact(event.sender.id, input?.id, input?.action)
          case 'export-reply-svg': {
            const data = input?.svg
            // 正文仅传入重建后的 SVG。检查尺寸与外层标记后交给原生保存对话框。
            if (
              typeof data !== 'string' ||
              data.length > 120000 ||
              !/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[\s>]/.test(data) ||
              !data.endsWith('</svg>')
            )
              throw new Error('SVG 数据无效或过大')
            const targetWindow = detachedWindowManager.getWindowByPluginWebContents(event.sender.id)
            if (!targetWindow) throw new Error('呼叫AI窗口已关闭')
            const title =
              typeof input?.title === 'string'
                ? input.title
                    .slice(0, 80)
                    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
                    .replace(/[. ]+$/, '')
                : ''
            const result = await windowManager.withBlurHideSuppressed(() =>
              dialog.showSaveDialog(targetWindow, {
                title: '导出 SVG',
                defaultPath: (title || 'SVG 图示') + '.svg',
                filters: [{ name: 'SVG', extensions: ['svg'] }]
              })
            )
            if (result.canceled || !result.filePath || event.sender.isDestroyed()) return false
            await fs.writeFile(result.filePath, data, 'utf8')
            return true
          }
          case 'window-path':
            return resolveCallAiWindowPath(input)
          default:
            throw new Error('未知呼叫AI操作')
        }
      })().catch((error: unknown) => ({
        __callAiFailure: error instanceof Error ? error.message : String(error)
      }))
    })
    ipcMain.handle('internal:presentation-open', async (event, file?: string) => {
      const info = pluginManager.getPluginInfoByWebContents(event.sender)
      if (!info || !isToolsPluginPath(info.path)) throw new Error('仅工具会话可打开演示录屏')
      // 先把同一视图交给独立宿主，控制条获取焦点不会触发主窗口的失焦退役。
      if (!detachedWindowManager.getWindowByPluginWebContents(event.sender.id)) {
        const detached = await pluginManager.detachCurrentPlugin({ show: Boolean(file) })
        if (!detached.success) throw new Error(detached.error || '无法创建演示窗口')
      }
      try {
        return await openPresentation(event.sender, file)
      } catch (error) {
        // 准备失败时恢复错误提示，不能把没有控制条的会话留在隐藏窗口。
        detachedWindowManager.getWindowByPluginWebContents(event.sender.id)?.show()
        throw error
      }
    })
    ipcMain.handle('internal:presentation-close', (event) => closePresentation(event.sender))
    this.setupIPC()
  }

  /**
   * 注册仅允许内置插件访问的 IPC 能力。
   * @returns 无返回值
   */
  private setupIPC(): void {
    ipcMain.handle('internal:tools-media', (event, request) => {
      this.requireTools(event)
      return runMedia(event.sender.id, request, (value) => {
        if (!event.sender.isDestroyed())
          event.sender.send('internal:tools-media-progress', request.id, value)
      })
    })
    ipcMain.handle('internal:tools-media-cancel', (event, id) => {
      this.requireTools(event)
      cancelMedia(event.sender.id, id)
    })
    // 新增能力只接受内置工具的当前或正在收尾的会话，普通页面不能调用。
    ipcMain.handle('internal:tools-web-open', (event, request) => {
      this.requireTools(event)
      return launchWebQuickOpen(event.sender.id, request)
    })
    ipcMain.handle('internal:tools-web-cancel', (event, id) => {
      this.requireTools(event)
      cancelWebQuickOpen(event.sender.id, id)
    })
    ipcMain.handle('internal:tools-recorder-sources', (event, mode) => {
      this.requireTools(event)
      return recorderSources(mode)
    })
    ipcMain.handle('internal:tools-recorder-stop', (event) => {
      this.requireTools(event)
      return stopRecorder()
    })
    ipcMain.handle('internal:tools-recorder-start', (event, options) => {
      this.requireTools(event)
      return startRecorder(event.sender.id, options)
    })
    ipcMain.handle('internal:tools-recorder-cancel', (event, id) => {
      this.requireTools(event)
      cancelRecorderStart(event.sender.id, id)
    })
    ipcMain.handle('internal:tools-float', (event, content) => {
      if (!requireInternalPlugin(this.pluginManager, event))
        throw new PermissionDeniedError('internal:tools-float')
      return openFloating(content)
    })
    // 剪贴板等内置页面只提交文本，选词窗口与复制登记由宿主完成。
    ipcMain.handle('internal:tools-word-picker', (event, request) => {
      if (!requireInternalPlugin(this.pluginManager, event))
        throw new PermissionDeniedError('internal:tools-word-picker')
      const text = typeof request?.text === 'string' ? request.text : ''
      return openWordPicker(text)
    })
    // 扫码复制等完成后自动关闭当前工具会话（分离窗口关闭自身，嵌入模式隐藏主窗口并恢复焦点）。
    ipcMain.handle('internal:tools-close-session', (event) => {
      this.requireTools(event)
      const owner = detachedWindowManager.getWindowByPluginWebContents(event.sender.id)
      if (owner && !owner.isDestroyed()) {
        setImmediate(() => {
          if (!owner.isDestroyed()) owner.close()
        })
        return true
      }
      setImmediate(() => {
        windowManager.hideWindow(true)
      })
      return true
    })
    // ==================== 数据库 API (ZTOOLS/ 命名空间) ====================
    ipcMain.handle('internal:db-put', (event, key: string, value: any) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:db-put')
      }
      return databaseAPI.dbPut(key, value)
    })

    ipcMain.handle('internal:db-get', (event, key: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:db-get')
      }
      return databaseAPI.dbGet(key)
    })

    // ==================== 应用启动 API ====================
    ipcMain.handle('internal:launch', async (event, options: any) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:launch')
      }
      console.log('[Internal] 启动应用', options)
      return await commandsAPI.launch(options)
    })

    ipcMain.handle('internal:quit-app', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:quit-app')
      }
      // 与托盘「退出」一致：设置退出标志后再 quit，否则 before-quit 会阻止并只隐藏窗口
      windowManager.setQuitting(true)
      app.quit()
      return { success: true }
    })

    // ==================== 指令管理 API ====================
    ipcMain.handle('internal:get-commands', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-commands')
      }

      // 设置页使用这份 canonical commands 构建 alias 目标列表，不在这里展开 alias 搜索字段。
      // 强制刷新缓存，确保获取最新的指令列表（包括本地启动项）
      console.log('[Internal] 收到获取指令列表请求（设置页 alias 目标），强制刷新缓存')
      commandsAPI.invalidateCommandsCache(false)
      const result = await commandsAPI.getCommands()
      console.log('[Internal] 返回指令列表摘要:', {
        commands: result.commands?.length || 0,
        regexCommands: result.regexCommands?.length || 0,
        plugins: result.plugins?.length || 0
      })
      return result
    })

    ipcMain.handle('internal:update-command-aliases', async (event, aliases: CommandAliasStore) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-command-aliases')
      }

      const inputCommandCount = Object.keys(aliases || {}).length
      const inputAliasCount = Object.values(aliases || {}).reduce(
        (count, entries) => count + (Array.isArray(entries) ? entries.length : 0),
        0
      )
      console.log('[Internal] 收到更新指令别名请求:', {
        commandCount: inputCommandCount,
        aliasCount: inputAliasCount
      })

      // alias 保存链路：归一化 -> 持久化 -> 通知主窗口按当前缓存重建 alias 搜索索引。
      const normalizedAliases = normalizeCommandAliases(aliases)
      const normalizedCommandCount = Object.keys(normalizedAliases).length
      const normalizedAliasEntries = Object.values(normalizedAliases).flat()
      console.log('[Internal] 指令别名归一化完成:', {
        commandCount: normalizedCommandCount,
        aliasCount: normalizedAliasEntries.length,
        aliasWithIconCount: normalizedAliasEntries.filter((entry) => Boolean(entry.icon)).length
      })

      try {
        const saveResult = databaseAPI.dbPut(COMMAND_ALIASES_KEY, normalizedAliases)
        if (!saveResult?.ok) {
          console.error('[Internal] 指令别名写入数据库失败:', saveResult)
          throw new Error(saveResult?.message || '指令别名写入数据库失败')
        }

        console.log('[Internal] 指令别名已写入数据库:', {
          key: COMMAND_ALIASES_KEY,
          commandCount: normalizedCommandCount,
          aliasCount: normalizedAliasEntries.length
        })
        this.mainWindow?.webContents.send('command-aliases-changed')
        console.log('[Internal] 已通知主窗口按当前缓存刷新 alias 搜索索引')

        return { success: true }
      } catch (error) {
        console.error('[Internal] 更新指令别名失败:', error)
        throw error
      }
    })

    // ==================== 插件管理 API ====================
    ipcMain.handle('internal:get-plugins', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-plugins')
      }
      return await pluginsAPI.getPlugins()
    })

    ipcMain.handle('internal:get-disabled-plugins', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-disabled-plugins')
      }
      return pluginsAPI.getDisabledPlugins()
    })

    ipcMain.handle(
      'internal:set-plugin-disabled',
      async (event, pluginPath: string, disabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:set-plugin-disabled')
        }
        return await pluginsAPI.setPluginDisabled(pluginPath, disabled)
      }
    )

    ipcMain.handle('internal:get-all-plugins', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-all-plugins')
      }
      return await pluginsAPI.getAllPlugins()
    })

    ipcMain.handle(
      'internal:set-plugin-main-push-enabled',
      async (event, pluginName: string, enabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:set-plugin-main-push-enabled')
        }
        return await pluginsAPI.setPluginMainPushEnabled(pluginName, enabled)
      }
    )

    ipcMain.handle('internal:select-plugin-file', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:select-plugin-file')
      }
      return await pluginsAPI.installer.selectPluginFile()
    })

    ipcMain.handle('internal:import-plugin', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:import-plugin')
      }
      return await pluginsAPI.installer.importPlugin()
    })

    ipcMain.handle('internal:read-plugin-info-from-zpx', async (event, zpxPath: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:read-plugin-info-from-zpx')
      }
      return await pluginsAPI.installer.readPluginInfoFromZpx(zpxPath)
    })

    ipcMain.handle('internal:install-plugin-from-path', async (event, zpxPath: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:install-plugin-from-path')
      }
      return await pluginsAPI.installer.installPluginFromPath(zpxPath)
    })

    ipcMain.handle('internal:import-dev-plugin', async (event, pluginJsonPath?: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:import-dev-plugin')
      }
      return await pluginsAPI.devProjects.importDevPlugin(pluginJsonPath)
    })

    ipcMain.handle(
      'internal:update-dev-project-meta',
      async (
        event,
        projectName: string,
        meta: { title?: string; description?: string; platform?: string[]; author?: string }
      ) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-dev-project-meta')
        }
        return await pluginsAPI.devProjects.updateDevProjectMeta(projectName, meta)
      }
    )

    ipcMain.handle(
      'internal:upsert-dev-project-by-config-path',
      async (event, pluginJsonPath: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:upsert-dev-project-by-config-path')
        }
        return await pluginsAPI.devProjects.upsertDevProjectByConfigPath(pluginJsonPath)
      }
    )

    ipcMain.handle('internal:get-dev-projects', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-dev-projects')
      }
      return await pluginsAPI.devProjects.getDevProjects()
    })

    ipcMain.handle('internal:update-dev-projects-order', async (event, pluginNames: string[]) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-dev-projects-order')
      }
      return await pluginsAPI.devProjects.updateDevProjectsOrder(pluginNames)
    })

    ipcMain.handle('internal:remove-dev-project', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:remove-dev-project')
      }
      return await pluginsAPI.devProjects.removeDevProject(pluginName)
    })

    ipcMain.handle('internal:install-dev-plugin', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:install-dev-plugin')
      }
      return await pluginsAPI.devProjects.installDevPlugin(pluginName)
    })

    ipcMain.handle('internal:uninstall-dev-plugin', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:uninstall-dev-plugin')
      }
      return await pluginsAPI.devProjects.uninstallDevPlugin(pluginName)
    })

    ipcMain.handle('internal:validate-dev-project', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:validate-dev-project')
      }
      return await pluginsAPI.devProjects.validateDevProject(pluginName)
    })

    ipcMain.handle(
      'internal:select-dev-project-config',
      async (event, pluginName: string, configPath?: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:select-dev-project-config')
        }
        return await pluginsAPI.devProjects.selectDevProjectConfig(pluginName, configPath)
      }
    )

    ipcMain.handle(
      'internal:package-dev-project',
      async (
        event,
        pluginName: string,
        packagePath?: string,
        version?: string,
        outputMode?: 'save' | 'temporary'
      ) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:package-dev-project')
        }
        return await pluginsAPI.devProjects.packageDevProject(
          pluginName,
          packagePath,
          version,
          outputMode
        )
      }
    )

    ipcMain.handle(
      'internal:delete-plugin',
      async (event, pluginPath: string, options?: DeletePluginOptions) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:delete-plugin')
        }
        return await pluginsAPI.deletePlugin(pluginPath, options)
      }
    )

    ipcMain.handle('internal:get-running-plugins', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-running-plugins')
      }
      return pluginsAPI.getRunningPlugins()
    })

    ipcMain.handle('internal:kill-plugin', async (event, pluginPath: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:kill-plugin')
      }
      return pluginsAPI.killPlugin(pluginPath)
    })

    ipcMain.handle('internal:fetch-plugin-market', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:fetch-plugin-market')
      }
      return await pluginsAPI.market.fetchPluginMarket()
    })

    ipcMain.handle(
      'internal:fetch-plugin-market-recommendations',
      async (event, limit?: number) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:fetch-plugin-market-recommendations')
        }
        return await pluginsAPI.market.fetchPluginMarketRecommendations(limit)
      }
    )

    ipcMain.handle(
      'internal:fetch-plugin-market-comments',
      async (event, pluginName: string, page?: number, pageSize?: number, anchorId?: number) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:fetch-plugin-market-comments')
        }
        return await pluginsAPI.market.fetchComments(pluginName, page, pageSize, anchorId)
      }
    )

    ipcMain.handle(
      'internal:create-plugin-market-comment',
      async (event, input: { pluginName: string; content: string; parentId?: number | null }) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:create-plugin-market-comment')
        }
        return await pluginsAPI.market.createComment(input)
      }
    )

    ipcMain.handle(
      'internal:toggle-plugin-market-comment-like',
      async (event, commentId: number) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:toggle-plugin-market-comment-like')
        }
        return await pluginsAPI.market.toggleCommentLike(commentId)
      }
    )

    ipcMain.handle('internal:delete-plugin-market-comment', async (event, commentId: number) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:delete-plugin-market-comment')
      }
      return await pluginsAPI.market.deleteComment(commentId)
    })

    ipcMain.handle('internal:install-plugin-from-market', async (event, plugin: any) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:install-plugin-from-market')
      }
      return await pluginsAPI.installer.installPluginFromMarket(plugin, event.sender)
    })

    ipcMain.handle(
      'internal:cancel-plugin-market-download',
      async (event, pluginNameOrTaskId: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:cancel-plugin-market-download')
        }
        return pluginsAPI.installer.cancelPluginMarketDownload(pluginNameOrTaskId)
      }
    )

    ipcMain.handle(
      'internal:install-plugin-from-npm',
      async (event, options: { packageName: string; useChinaMirror?: boolean }) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:install-plugin-from-npm')
        }
        return await pluginsAPI.installer.installPluginFromNpm(
          options.packageName,
          options.useChinaMirror
        )
      }
    )

    ipcMain.handle(
      'internal:get-plugin-readme',
      async (event, pluginPathOrName: string, pluginName?: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:get-plugin-readme')
        }
        return await pluginsAPI.getPluginReadme(pluginPathOrName, pluginName)
      }
    )

    ipcMain.handle(
      'internal:get-plugin-release-history',
      async (event, pluginName: string, offset?: number) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:get-plugin-release-history')
        }
        return await pluginsAPI.market.fetchReleaseHistory(pluginName, offset)
      }
    )

    ipcMain.handle('internal:get-plugin-doc-keys', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-plugin-doc-keys')
      }
      return await databaseAPI.getPluginDocKeys(pluginName)
    })

    ipcMain.handle('internal:get-plugin-doc', async (event, pluginName: string, docKey: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-plugin-doc')
      }
      return await databaseAPI.getPluginDoc(pluginName, docKey)
    })

    ipcMain.handle(
      'internal:delete-plugin-doc',
      async (event, pluginName: string, docKey: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:delete-plugin-doc')
        }
        return await databaseAPI.deletePluginDoc(pluginName, docKey)
      }
    )

    ipcMain.handle(
      'internal:export-plugin-doc',
      async (event, pluginName: string, docKey: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:export-plugin-doc')
        }

        const result = await databaseAPI.getPluginDoc(pluginName, docKey)
        if (!result.success) return result

        const targetWindow =
          detachedWindowManager.getWindowByPluginWebContents(event.sender.id) || this.mainWindow
        if (!targetWindow) {
          return { success: false, error: '未找到窗口' }
        }

        const safePluginName = pluginName.replace(/[\\/:*?"<>|]/g, '_')
        const safeDocKey = docKey.replace(/[\\/:*?"<>|]/g, '_')
        const saveResult = await windowManager.withBlurHideSuppressed(() =>
          dialog.showSaveDialog(targetWindow, {
            title: '导出文档',
            defaultPath: `${safePluginName}-${safeDocKey}.json`,
            filters: [{ name: 'JSON', extensions: ['json'] }]
          })
        )

        if (saveResult.canceled || !saveResult.filePath) {
          return { success: false, canceled: true }
        }

        await fs.writeFile(saveResult.filePath, JSON.stringify(result.data, null, 2), 'utf-8')
        return { success: true, exportPath: saveResult.filePath }
      }
    )

    ipcMain.handle('internal:get-plugin-data-stats', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-plugin-data-stats')
      }
      return await databaseAPI.getPluginDataStats()
    })

    ipcMain.handle('internal:clear-plugin-data', async (event, pluginName: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:clear-plugin-data')
      }
      return await databaseAPI.clearPluginData(pluginName)
    })

    ipcMain.handle('internal:export-all-plugins', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:export-all-plugins')
      }
      return await pluginsAPI.installer.exportAllPlugins()
    })

    ipcMain.handle('internal:get-plugin-memory-info', async (event, pluginPath: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-plugin-memory-info')
      }
      try {
        const memoryInfo = await this.pluginManager?.getPluginMemoryInfo(pluginPath)
        return { success: true, data: memoryInfo }
      } catch (error: unknown) {
        console.error('[Internal API] 获取内存信息失败:', error)
        return { success: false, error: error instanceof Error ? error.message : '获取失败' }
      }
    })

    // ==================== AI 供应商管理 API ====================
    ipcMain.handle('internal:ai-providers-get-all', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:ai-providers-get-all')
      }
      try {
        const providers = aiModelsAPI.getAllProviders()
        return { success: true, data: providers }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        }
      }
    })

    ipcMain.handle('internal:ai-providers-add', async (event, provider: any) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:ai-providers-add')
      }
      return aiModelsAPI.addProvider(provider)
    })

    ipcMain.handle('internal:ai-providers-update', async (event, provider: any): Promise<any> => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:ai-providers-update')
      }
      return aiModelsAPI.updateProvider(provider)
    })

    ipcMain.handle('internal:ai-providers-delete', async (event, providerId: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:ai-providers-delete')
      }
      return aiModelsAPI.deleteProvider(providerId)
    })

    ipcMain.handle(
      'internal:ai-providers-set-enabled',
      async (event, providerId: string, enabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:ai-providers-set-enabled')
        }
        return aiModelsAPI.setProviderEnabled(providerId, enabled)
      }
    )

    ipcMain.handle(
      'internal:ai-providers-fetch-models',
      async (event, apiUrl: string, apiKey: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:ai-providers-fetch-models')
        }
        try {
          const data = await aiModelsAPI.fetchModels(apiUrl, apiKey)
          return { success: true, data }
        } catch (error: unknown) {
          return {
            success: false,
            error: error instanceof Error ? error.message : '获取模型列表失败'
          }
        }
      }
    )

    // ==================== Provider（翻译 / OCR 等）管理 API ====================
    ipcMain.handle('internal:providers-get-all', async (event, type?: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:providers-get-all')
      }
      try {
        const data = providerManager.getAllProviders(type as never)
        return { success: true, data }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        }
      }
    })

    ipcMain.handle('internal:providers-get-settings', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:providers-get-settings')
      }
      try {
        return { success: true, data: providerManager.getSettings() }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        }
      }
    })

    ipcMain.handle(
      'internal:providers-set-enabled',
      async (event, providerId: string, enabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:providers-set-enabled')
        }
        try {
          const data = providerId.startsWith('builtin-')
            ? await builtinProviderService.setEnabled(providerId, enabled)
            : providerManager.setEnabled(providerId, enabled)
          return { success: true, data }
        } catch (error: unknown) {
          return {
            success: false,
            error: error instanceof Error ? error.message : '未知错误'
          }
        }
      }
    )

    ipcMain.handle(
      'internal:providers-set-default',
      async (event, type: string, providerId: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:providers-set-default')
        }
        try {
          // 先验证类型归属，避免错误默认请求先启用另一种能力。
          if (type === 'formula') {
            const data = builtinProviderService.setFormulaDefault(providerId)
            return { success: true, data }
          }
          if (
            !providerManager.getAllProviders(type as never).some((entry) => entry.id === providerId)
          ) {
            throw new Error(`未找到 ${type} 提供商`)
          }
          if (providerId.startsWith('builtin-'))
            await builtinProviderService.setEnabled(providerId, true)
          const data = providerManager.setDefault(type as never, providerId)
          return { success: true, data }
        } catch (error: unknown) {
          return {
            success: false,
            error: error instanceof Error ? error.message : '未知错误'
          }
        }
      }
    )

    ipcMain.handle('internal:providers-get-params', async (event, providerId: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:providers-get-params')
      }
      try {
        return { success: true, data: providerManager.getParams(providerId) }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        }
      }
    })

    ipcMain.handle(
      'internal:providers-set-params',
      async (event, providerId: string, params: Record<string, unknown>) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:providers-set-params')
        }
        try {
          const data = providerManager.setParams(providerId, params)
          return { success: true, data }
        } catch (error: unknown) {
          return {
            success: false,
            error: error instanceof Error ? error.message : '未知错误'
          }
        }
      }
    )

    // 内置配置与操作只开放给已验证的内部页面；取消必须匹配调用所有者。
    ipcMain.handle('internal:providers-builtin-state', (event) => {
      if (!requireInternalPlugin(this.pluginManager, event))
        throw new PermissionDeniedError('internal:providers-builtin-state')
      return builtinProviderService.getState()
    })
    ipcMain.handle('internal:providers-remove-model', async (event, id: string) => {
      if (!requireInternalPlugin(this.pluginManager, event))
        throw new PermissionDeniedError('internal:providers-remove-model')
      await builtinProviderService.removeModel(id)
      return { success: true }
    })
    ipcMain.handle(
      'internal:providers-builtin-invoke',
      async (event, id: string, input: any, requestId: string) => {
        if (!requireInternalPlugin(this.pluginManager, event))
          throw new PermissionDeniedError('internal:providers-builtin-invoke')
        return builtinProviderService.invoke(id, input, event.sender, requestId)
      }
    )
    ipcMain.handle('internal:providers-builtin-cancel', (event, requestId: string) => {
      if (!requireInternalPlugin(this.pluginManager, event))
        throw new PermissionDeniedError('internal:providers-builtin-cancel')
      return builtinProviderService.cancel(requestId, event.sender)
    })

    // 超级面板翻译状态（供翻译 tab 展示内置 Bergamot 引擎状态）
    ipcMain.handle('internal:providers-translation-status', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:providers-translation-status')
      }
      return translationManager.getStatus()
    })

    ipcMain.handle(
      'internal:providers-translation-set-enabled',
      async (event, enabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:providers-translation-set-enabled')
        }
        await builtinProviderService.setEnabled('builtin-bergamot', enabled)
        return { success: true }
      }
    )

    // ==================== 全局快捷键 API ====================
    ipcMain.handle(
      'internal:register-global-shortcut',
      async (
        event,
        shortcut: string,
        target: string,
        autoCopy?: boolean,
        preScreenshotOptimization?: boolean
      ) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:register-global-shortcut')
        }
        return settingsAPI.registerGlobalShortcut(
          shortcut,
          target,
          autoCopy ?? false,
          preScreenshotOptimization ?? false
        )
      }
    )

    ipcMain.handle('internal:unregister-global-shortcut', async (event, shortcut: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:unregister-global-shortcut')
      }
      return settingsAPI.unregisterGlobalShortcut(shortcut)
    })

    ipcMain.handle('internal:start-hotkey-recording', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:start-hotkey-recording')
      }
      return await settingsAPI.startHotkeyRecording()
    })

    ipcMain.handle('internal:stop-hotkey-recording', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:stop-hotkey-recording')
      }
      settingsAPI.stopHotkeyRecording()
    })

    ipcMain.handle('internal:get-current-shortcut', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-current-shortcut')
      }
      return settingsAPI.getCurrentShortcutValue()
    })

    ipcMain.handle('internal:update-shortcut', async (event, shortcut: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-shortcut')
      }
      return await settingsAPI.updateShortcut(shortcut)
    })

    ipcMain.handle(
      'internal:update-global-shortcut-config',
      async (
        event,
        shortcut: string,
        config: { autoCopy: boolean; preScreenshotOptimization: boolean }
      ) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-global-shortcut-config')
        }
        return await settingsAPI.updateGlobalShortcutConfig(shortcut, config)
      }
    )

    // ==================== 应用快捷键 API ====================
    ipcMain.handle(
      'internal:register-app-shortcut',
      async (event, shortcut: string, target: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:register-app-shortcut')
        }
        return settingsAPI.registerAppShortcut(shortcut, target)
      }
    )

    ipcMain.handle('internal:unregister-app-shortcut', async (event, shortcut: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:unregister-app-shortcut')
      }
      return settingsAPI.unregisterAppShortcut(shortcut)
    })

    // ==================== 系统设置 API ====================
    ipcMain.handle('internal:set-window-opacity', async (event, opacity: number) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-window-opacity')
      }
      return await windowAPI.setWindowOpacity(opacity)
    })

    ipcMain.handle('internal:set-compact-main-window-header', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-compact-main-window-header')
      }
      return settingsAPI.setCompactMainWindowHeader(enabled)
    })

    ipcMain.handle('internal:select-avatar', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:select-avatar')
      }
      return await systemAPI.selectAvatar()
    })

    ipcMain.handle('internal:select-image-file', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:select-image-file')
      }
      return await systemAPI.selectImageFile()
    })

    ipcMain.handle('internal:select-search-wallpaper', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:select-search-wallpaper')
      }
      return await systemAPI.selectSearchWallpaper()
    })

    ipcMain.handle('internal:set-theme', async (event, theme: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-theme')
      }
      return await settingsAPI.setTheme(theme)
    })

    ipcMain.handle('internal:set-tray-icon-visible', async (event, visible: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-tray-icon-visible')
      }
      return await windowAPI.setTrayIconVisible(visible)
    })

    ipcMain.handle(
      'internal:set-window-material',
      async (event, material: 'mica' | 'acrylic' | 'none') => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:set-window-material')
        }
        return await windowAPI.setWindowMaterial(material)
      }
    )

    ipcMain.handle('internal:get-window-material', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-window-material')
      }
      return await windowAPI.getWindowMaterial()
    })

    ipcMain.handle('internal:set-launch-at-login', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-launch-at-login')
      }
      return await settingsAPI.setLaunchAtLogin(enabled)
    })

    ipcMain.handle('internal:get-launch-at-login', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-launch-at-login')
      }
      return await settingsAPI.getLaunchAtLogin()
    })

    // 设置代理配置
    ipcMain.handle(
      'internal:set-proxy-config',
      async (event, config: { enabled: boolean; url: string }) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:set-proxy-config')
        }
        return await settingsAPI.setProxyConfig(config)
      }
    )

    // 通知主渲染进程更新搜索框提示文字
    ipcMain.handle('internal:update-placeholder', async (event, placeholder: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-placeholder')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-placeholder', placeholder)
      return { success: true }
    })

    // 通知主渲染进程更新头像
    ipcMain.handle('internal:update-avatar', async (event, avatar: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-avatar')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-avatar', avatar)

      // 广播到超级面板窗口
      superPanelManager.broadcastToSuperPanel('update-avatar', avatar)

      return { success: true }
    })

    // 主搜索壁纸只属于宿主搜索视图，不向超级面板或分离窗口广播。
    ipcMain.handle(
      'internal:update-search-wallpaper',
      async (event, wallpaper: SearchWallpaperConfig | null) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-search-wallpaper')
        }

        // 在跨进程边界再次规范化，避免无效路径配置进入主渲染进程。
        const normalizedWallpaper = normalizeSearchWallpaperConfig(wallpaper)
        this.mainWindow?.webContents.send('update-search-wallpaper', normalizedWallpaper)
        return { success: true }
      }
    )

    // 通知主渲染进程更新自动粘贴配置
    ipcMain.handle('internal:update-auto-paste', async (event, autoPaste: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-auto-paste')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-auto-paste', autoPaste)
      return { success: true }
    })

    // 通知主渲染进程更新自动清空配置
    ipcMain.handle('internal:update-auto-clear', async (event, autoClear: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-auto-clear')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-auto-clear', autoClear)
      return { success: true }
    })

    // 更新自动返回搜索配置（直接通知主进程）
    ipcMain.handle(
      'internal:update-auto-back-to-search',
      async (event, autoBackToSearch: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-auto-back-to-search')
        }
        // 直接通知 windowManager 更新配置
        await windowAPI.updateAutoBackToSearch(autoBackToSearch)
        return { success: true }
      }
    )

    ipcMain.handle(
      'internal:update-hide-main-window-on-plugin-esc',
      async (event, enabled: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-hide-main-window-on-plugin-esc')
        }

        const hideMainWindowOnPluginEsc = enabled === true
        // 主渲染层处理顶部栏获得焦点时的 ESC，插件 WebContents 路径由主进程读取持久化配置。
        this.mainWindow?.webContents.send(
          'update-hide-main-window-on-plugin-esc',
          hideMainWindowOnPluginEsc
        )
        if (hideMainWindowOnPluginEsc) {
          // 直接隐藏后必须立即退出插件，保证下次呼出显示搜索页。
          await windowAPI.updateAutoBackToSearch('immediately')
        }
        return { success: true }
      }
    )

    // 更新窗口呼出位置策略（直接通知主进程）
    ipcMain.handle('internal:update-window-position-strategy', async (event, strategy: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-window-position-strategy')
      }
      await windowAPI.updateWindowPositionStrategy(strategy)
      return { success: true }
    })

    // 通知主渲染进程更新显示最近使用配置
    ipcMain.handle(
      'internal:update-show-recent-in-search',
      async (event, showRecentInSearch: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-show-recent-in-search')
        }
        // 广播到主渲染进程
        this.mainWindow?.webContents.send('update-show-recent-in-search', showRecentInSearch)
        return { success: true }
      }
    )

    // 通知主渲染进程更新匹配推荐配置
    ipcMain.handle(
      'internal:update-match-recommendation',
      async (event, showMatchRecommendation: boolean) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-match-recommendation')
        }
        this.mainWindow?.webContents.send('update-match-recommendation', showMatchRecommendation)
        return { success: true }
      }
    )

    // 通知主渲染进程更新最近使用行数
    ipcMain.handle('internal:update-recent-rows', async (event, rows: number) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-recent-rows')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-recent-rows', rows)
      return { success: true }
    })

    // 通知主渲染进程更新固定栏行数
    ipcMain.handle('internal:update-pinned-rows', async (event, rows: number) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-pinned-rows')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-pinned-rows', rows)
      return { success: true }
    })

    // 通知主渲染进程更新搜索框模式
    ipcMain.handle('internal:update-search-mode', async (event, mode: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-search-mode')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-search-mode', mode)
      return { success: true }
    })

    // 通知主渲染进程更新 Tab 键目标指令
    ipcMain.handle('internal:update-tab-target', async (event, target: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-tab-target')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-tab-target', target)
      return { success: true }
    })

    // 通知主渲染进程更新 Tab 键功能配置
    ipcMain.handle(
      'internal:update-tab-key-function',
      async (event, mode: 'navigate' | 'target-command') => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-tab-key-function')
        }
        // 广播到主渲染进程
        this.mainWindow?.webContents.send('update-tab-key-function', mode)
        return { success: true }
      }
    )

    // 通知主渲染进程更新空格打开指令配置
    ipcMain.handle('internal:update-space-open-command', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-space-open-command')
      }
      // 广播到主渲染进程
      this.mainWindow?.webContents.send('update-space-open-command', enabled)
      return { success: true }
    })

    // 通知主渲染进程更新本地应用搜索配置
    ipcMain.handle('internal:update-local-app-search', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-local-app-search')
      }
      // 更新 commandsAPI 中的配置
      commandsAPI.setLocalAppSearch(enabled)
      return { success: true }
    })

    // 通知主渲染进程更新主题色
    ipcMain.handle(
      'internal:update-primary-color',
      async (event, primaryColor: string, customColor?: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-primary-color')
        }
        const data = { primaryColor, customColor }
        // 广播到主渲染进程
        this.mainWindow?.webContents.send('update-primary-color', data)

        // 广播到所有分离窗口
        detachedWindowManager.broadcastToAllWindows('update-primary-color', data)

        // 通知插件主题信息变更
        windowManager.notifyThemeInfoChanged()

        return { success: true }
      }
    )

    // 通知主渲染进程更新亚克力透明度
    ipcMain.handle(
      'internal:update-acrylic-opacity',
      async (event, lightOpacity: number, darkOpacity: number) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-acrylic-opacity')
        }
        // 广播到主渲染进程
        this.mainWindow?.webContents.send('update-acrylic-opacity', { lightOpacity, darkOpacity })

        // 广播到所有分离窗口
        detachedWindowManager.broadcastToAllWindows('update-acrylic-opacity', {
          lightOpacity,
          darkOpacity
        })

        return { success: true }
      }
    )

    ipcMain.on('internal:get-platform', (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        event.returnValue = null
        return
      }
      event.returnValue = process.platform
    })

    // ==================== 应用更新 API ====================
    ipcMain.handle('internal:updater-check-update', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:updater-check-update')
      }
      return await updaterAPI.checkUpdate()
    })

    ipcMain.handle('internal:updater-start-update', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:updater-start-update')
      }
      return await updaterAPI.startUpdate()
    })

    ipcMain.handle('internal:updater-set-auto-check', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:updater-set-auto-check')
      }
      updaterAPI.setAutoCheck(enabled)
      return { success: true }
    })

    // ==================== 其他 API ====================
    ipcMain.handle('internal:reveal-in-finder', async (event, path: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:reveal-in-finder')
      }
      return await systemAPI.revealInFinder(path)
    })

    // 通知主渲染进程禁用指令列表已更改
    ipcMain.handle('internal:notify-disabled-commands-changed', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:notify-disabled-commands-changed')
      }
      this.mainWindow?.webContents.send('disabled-commands-changed')
      return { success: true }
    })

    // 固定指令到搜索窗口
    ipcMain.handle('internal:pin-app', async (event, app: any) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:pin-app')
      }
      return commandsAPI.pinApp(app)
    })

    // 取消固定指令
    ipcMain.handle(
      'internal:unpin-app',
      async (event, appPath: string, featureCode?: string, name?: string) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:unpin-app')
        }
        return commandsAPI.unpinApp(appPath, featureCode, name)
      }
    )

    // ==================== 超级面板 API ====================
    ipcMain.handle('internal:update-clipboard-quick-match', (event, seconds: number) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-clipboard-quick-match')
      }
      superPanelManager.updateClipboardQuickMatch(seconds)
      return { success: true }
    })
    ipcMain.handle(
      'internal:update-super-panel-config',
      async (event, config: { enabled: boolean; mouseButton: string; longPressMs: number }) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-super-panel-config')
        }
        // 转发给 superPanelManager
        superPanelManager.updateConfig(config)
        return { success: true }
      }
    )

    ipcMain.handle(
      'internal:update-super-panel-blocked-apps',
      async (event, blockedApps: Array<{ app: string; bundleId?: string; label?: string }>) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:update-super-panel-blocked-apps')
        }
        superPanelManager.updateBlockedApps(blockedApps)
        return { success: true }
      }
    )

    ipcMain.handle('internal:set-game-mode', async (event, v: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-game-mode')
      }
      dndManager.manualEnabled = v
      windowManager.refreshTrayMenu()
      return { success: true }
    })

    ipcMain.handle('internal:set-ignore-hotkeys-on-fullscreen', async (event, v: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-ignore-hotkeys-on-fullscreen')
      }
      dndManager.setIgnoreOnFullscreen(v)
      return { success: true }
    })

    ipcMain.handle('internal:set-awake-enabled', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:set-awake-enabled')
      }
      if (typeof enabled !== 'boolean') return { success: false, error: '参数无效' }
      return windowManager.setAwakeEnabled(enabled)
    })

    ipcMain.handle('internal:update-always-on-top-config', async (event, patch: unknown) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-always-on-top-config')
      }
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
        return { success: false, error: '参数无效' }
      }
      return alwaysOnTopService.updateConfig(patch as Partial<AlwaysOnTopConfig>)
    })

    ipcMain.handle('internal:get-current-window-info', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-current-window-info')
      }
      return clipboardManager.getCurrentWindow()
    })

    // ==================== 超级面板翻译 API ====================
    ipcMain.handle('internal:update-super-panel-translate', async (event, enabled: boolean) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:update-super-panel-translate')
      }
      await builtinProviderService.setEnabled('builtin-bergamot', enabled)
      return { success: true }
    })

    ipcMain.handle('internal:get-translation-status', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:get-translation-status')
      }
      return translationManager.getStatus()
    })

    // ==================== 图片分析 API ====================
    ipcMain.handle('internal:analyze-image', async (event, imagePath: string) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:analyze-image')
      }
      return await analyzeImage(imagePath)
    })

    // ==================== HTTP 服务 API ====================
    ipcMain.handle('internal:http-server-get-config', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:http-server-get-config')
      }
      try {
        const config = httpServer.getConfig()
        return { success: true, config }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '获取配置失败'
        }
      }
    })

    ipcMain.handle(
      'internal:http-server-save-config',
      async (event, config: { enabled: boolean; port: number; apiKey: string }) => {
        if (!requireInternalPlugin(this.pluginManager, event)) {
          throw new PermissionDeniedError('internal:http-server-save-config')
        }
        try {
          const wasRunning = httpServer.isRunning()
          const savedConfig = await httpServer.saveConfig(config)

          if (savedConfig.enabled && !wasRunning) {
            httpServer.start()
          } else if (!savedConfig.enabled && wasRunning) {
            httpServer.stop()
          } else if (savedConfig.enabled && wasRunning) {
            httpServer.stop()
            httpServer.start()
          }

          return { success: true, config: savedConfig }
        } catch (error: unknown) {
          return {
            success: false,
            error: error instanceof Error ? error.message : '保存配置失败'
          }
        }
      }
    )

    ipcMain.handle('internal:http-server-regenerate-key', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:http-server-regenerate-key')
      }
      try {
        const newKey = httpServer.generateApiKey()
        await httpServer.saveConfig({ apiKey: newKey })
        return { success: true, apiKey: newKey }
      } catch (error: unknown) {
        return {
          success: false,
          error: error instanceof Error ? error.message : '重新生成密钥失败'
        }
      }
    })

    ipcMain.handle('internal:http-server-status', async (event) => {
      if (!requireInternalPlugin(this.pluginManager, event)) {
        throw new PermissionDeniedError('internal:http-server-status')
      }
      return { success: true, running: httpServer.isRunning() }
    })
  }

  /**
   * 对工具专用能力校验调用页面身份，覆盖必要任务期间的旧会话。
   * @param event 调用事件。
   * @returns 无返回值。
   * @throws 调用者不是内置工具时拒绝。
   */
  private requireTools(event: Electron.IpcMainEvent | IpcMainInvokeEvent): void {
    const info = this.pluginManager?.getPluginInfoByWebContents(event.sender)
    if (!info?.isBundledInternal || !isToolsPluginPath(info.path))
      throw new PermissionDeniedError('tools')
  }
}

export default new InternalPluginAPI()
