const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('recorder', {
  /**
   * 订阅本窗口拥有的录制状态。
   * @param {Function} callback 状态处理器。
   * @returns {void} 无返回值。
   */
  onState(callback) {
    ipcRenderer.on('recorder:state', (_, state) => callback(state))
    ipcRenderer.send('recorder:ready')
  },
  /**
   * 请求停止当前控制条拥有的录制。
   * @returns {void} 无返回值。
   */
  stop() {
    ipcRenderer.send('recorder:stop')
  },
  /**
   * 提交当前一体化选区窗口的选择结果（屏幕、窗口或自定义区域），空值表示取消。
   * @param {object|null} choice 选择目标与最新偏好。
   * @returns {void} 无返回值。
   */
  select(choice) {
    ipcRenderer.send('recorder:region', choice)
  },
  /**
   * 在选区窗口打开期间实时同步设置变更，确保取消后仍能保留修改。
   * @param {object} preferences 当前偏好快照。
   * @returns {void} 无返回值。
   */
  savePreferences(preferences) {
    ipcRenderer.send('recorder:region-preferences', preferences)
  },
  /**
   * 切换选区窗口失焦自动取消锁，防止打开原生下拉框或设置面板时误关覆盖层。
   * @param {boolean} locked 是否暂停失焦取消。
   * @returns {void} 无返回值。
   */
  setBlurLock(locked) {
    ipcRenderer.send('recorder:suspend-blur', Boolean(locked))
  },
  /**
   * 打开系统目录选择对话框以修改录屏存储位置。
   * @returns {Promise<string>} 用户选择的绝对目录路径；取消返回空串。
   */
  chooseDirectory() {
    return ipcRenderer.invoke('recorder:choose-directory')
  },
  /**
   * 启动系统屏幕取色并在完成后恢复选区覆盖层焦点。
   * @returns {Promise<string>} 选取的 HEX 颜色；取消返回空串。
   */
  pickColor() {
    return ipcRenderer.invoke('recorder:pick-color')
  },
  /**
   * 获取所属一体化选区窗口的初始上下文（窗口列表、光标、目录与偏好）。
   * @param {Function} callback 上下文处理器。
   * @returns {void} 无返回值。
   */
  onRegion(callback) {
    ipcRenderer.on('recorder:region-options', (_, value) => callback(value))
    ipcRenderer.send('recorder:region-ready')
  },
  /**
   * 接收后台并行枚举完成后推送的窗口层级列表，即时启用悬停框选。
   * @param callback 窗口列表回调。
   * @returns {void} 无返回值。
   */
  onWindows(callback) {
    ipcRenderer.on('recorder:region-windows', (_, windows) => callback(windows))
  },
  /**
   * 订阅录屏预览与裁剪窗口的初始化数据。
   * @param {Function} callback 初始化数据处理器。
   * @returns {void} 无返回值。
   */
  onPreview(callback) {
    ipcRenderer.on('recorder:preview-options', (_, value) => callback(value))
    ipcRenderer.send('recorder:preview-ready')
  },
  /**
   * 控制无边框预览窗口的最小化、最大化/还原或关闭。
   * @param {'minimize'|'maximize'|'close'} action 窗口动作。
   * @returns {void} 无返回值。
   */
  previewWindow(action) {
    ipcRenderer.send('recorder:preview-window', action)
  },
  /**
   * 按当前裁剪起止点导出 MP4/GIF 并执行保存、定位或复制操作。
   * @param {object} request 导出动作、起止秒数、格式与清晰度。
   * @returns {Promise<object>} 导出结果与最终文件路径。
   */
  previewExport(request) {
    return ipcRenderer.invoke('recorder:preview-export', request)
  }
})
