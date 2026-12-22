# 内置录屏引擎

原始适配参考 [ZToolsCenter screen-recorder](https://github.com/ZToolsCenter/ZTools-plugins/tree/af6dc6df9bae6dc61022dabeb3a1d0c54e6de8f2/plugins/screen-recorder) 2.0.1，原仓库 LICENSE 保留。当前 x64 引擎来自录频助手 2.1.0 及其 `.asar.unpacked`，此来源记录不把提供文件自动归为 MIT。未引入 React/MUI 前端或另一套输入钩子。完整来源见 [媒体工具说明](../../docs/specs/media-tools.md)。

- `capture-x64.exe` SHA-256：`21d3b0b96c589a7e44aea94df51d4d8ff0a5da56484f3fd0aeaaacd5f48df73f`。
- `addon-x64.node` SHA-256：`e0b6efc6c8b71eb99eb41ed29689292811f92f720ff865822e48bf57fcf8fd30`。

工具采用宿主主进程直启的 `mainHide: true` 一体化入口：点击“录屏”后不再拉起隐藏 Vue 视图，直接读取偏好并打开全屏选区覆盖层（`resources/recorder-region.html` / `recorder-region.js`），不再区分全屏、窗口与区域页签，也不保留倒计时。顶层窗口通过随包轻量原生枚举器 `resources/win-window-enum.exe`（由 `scripts/win-window-enum.cs` 与 `scripts/build-win-window-enum.cjs` 使用系统自带 .NET `csc.exe` 构建，约 5.6KB、无常驻进程，缺失时回退 PowerShell）异步查询 DWM 可见边界并排除挂起窗口，结果就绪后经 `recorder:region-windows` IPC 推送给已显示的覆盖层。移动鼠标自动框选窗口或整个屏幕，单击锁定，拖动切换为 8 手柄可调自定义区域。工具栏保留声音录制与操作录制分组，新增 MP4/GIF 二选一、标准/高清清晰度开关以及完整内嵌设置面板（存储位置、清晰度、鼠标高亮/表情、屏幕取色、五种键帽样式与九宫格位置）；打开设置、原生下拉框、目录框或屏幕取色期间暂停失焦取消。Windows Graphics Capture 要求 Windows 10 1903 或更高、x64。

`resources/recorder-worker.cjs` 在独立 Electron Node 进程内加载 addon 并启动捕获进程，2.1.0 必须传六个参数（不能继续使用旧版五参数）：模式（1 屏幕/2 HWND/3 区域）、来源（物理坐标或 HWND）、音频（0 无/1 系统/2 麦克风/3 两者）、鼠标（0/1）、高清质量标志（0 标准/1 高清）、输出 MP4。区域边界相对于显示器，按缩放换算并对齐偶数像素。进程创建只表示正在启动；确认编码器开始写入视频后才进入录制状态并计时，15 秒未产生输出则结束本次启动，避免过早停止时交付空结果。

录制归独立可见控制条所有，入口工具页面不保活。停止时调用 addon.quit，等待捕获进程封装并退出，再等待工作进程关闭后发布视频。F10、停止按钮、控制条关闭/隐藏/最小化、宿主真正退出均走同一清理链。异常恢复文件路径会通知用户；不删除已有视频。超时仅结束本会话创建的进程。

控制条为透明窗口内的 12px 圆角矩形，支持明暗主题、拖动与停止。首次显示前启用 `setContentProtection(true)`，Windows 10 2004 及以后使用系统排除捕获能力；更早版本的保护可能表现为黑块。区域录制还会按全局 DIP 坐标把控制条放到选区外，支持负坐标显示器；全屏或用户拖入选区时依靠系统保护。源码 E2E 实际把高辨识度控制条移入绿色录区，解码 MP4 核对底图和控制条像素，不以 API 标志代替视频验证。

停止录制后（非宿主退出）先通过 `resources/media/engine.cjs` 探测视频元数据，再打开紧凑尺寸的无边框预览裁剪窗口（`resources/recorder-preview.html` / `recorder-preview.js`，标题 `制作MP4` / `制作GIF`；默认画布按屏幕工作区等比收敛且不放大超过 1:1，避免高分辨率视频撑满桌面），提供播放/暂停、时间显示、可拖动左右绿色手柄裁剪区间、播放游标与打开位置/保存/复制三枚按钮。MP4 未裁剪时直接无损发布原文件，裁剪时按 libx264 + faststart 重编码；GIF 使用与批处理共用的 Lanczos 调色板管线（标准 10FPS 720px、高清 15FPS 1080px），相同裁剪区间复用已导出结果。真正退出宿主时直接排他保存原始 MP4，不弹窗也不丢弃素材。关闭预览窗口即清理所属临时目录并撤销 `hasRecorderSession()` 身份。
