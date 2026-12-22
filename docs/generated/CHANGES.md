# 变更索引

> 自动生成；结构化台账见 [CHANGES.json](../CHANGES.json)，分轮原始记录在 [entries](../history/entries/)。

## 2026-12-22 · 完成文档与双教程审校，升级版本至 TabDo 1.5.17，准备推送 main 并以标签 v1.5.17 触发云端 Release

记录：[2026-12-22-06-release-1-5-17](../../docs/history/entries/2026-12-22-06-release-1-5-17.json)；版本：1.5.17。

- 升级 package.json 版本号至 1.5.17，同步 README.md 基准版本与 changelog.md 的 TabDo 1.5.17 条目（汇总文件占用目录句柄检测、互联文本广播与接收通知去重、一体化录屏选区与预览裁剪窗、原生窗口枚举与高亮边框优化、工具启动加速、文件搜索轻量文档预览与 Excel 固定视口滚动条、图片/视频编辑预览交互深度优化及测试集与规范修订）。
- 审校并同步更新两份本地教程（internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts 与 docs/specs/usage-guide.md），补齐文件搜索常见文档预览/临时常驻、文件占用目录句柄以及图片/视频预览交互说明。
- 按用户授权准备提交推送 main 并推送 v1.5.17 标签触发 .github/workflows/release.yml 云端构建与正式 Release；不运行全量测试。

- 验证：推送前执行 corepack pnpm typecheck、corepack pnpm typecheck:setting、corepack pnpm maintain、corepack pnpm docs:check、corepack pnpm maintain:check 与 git diff --check（不含全量回归测试）。
- 验证：待推送 v1.5.17 后跟踪云端 Release 工作流运行状态、标签指向、正式 Release 状态及 4 个附件上传结果。

## 2026-12-22 · 基于当前所有已有改动修订测试集，移除陈旧断言与过时夹具，并将测试集同步更新与清理要求写入仓库规范

记录：[2026-12-22-05-test-suite-revision-and-specs](../../docs/history/entries/2026-12-22-05-test-suite-revision-and-specs.json)；版本：未发布。

- 清理 tests/e2e/media-batch.spec.ts 尾部已废弃的旧 Vue 录屏配置页断言（.source、.countdown-options 3–9 秒、窗口录制/全屏录制标签页、.window-sources-box、旧录屏设置弹窗及 Emoji/RGB 键盘断言），改为注释指向现行替代覆盖 tests/e2e/recorder-overlay.spec.ts 与 tests/e2e/tools-recorder-web.spec.ts；同时补齐冷启动阶段 .plugin-host 与首次工具视图（15178）就绪的 20s 轮询超时，消除冷启动抖动。
- 修订 tests/renderer/toolFeatureGroups.test.ts，移除已删除的 screen-recorder-region（区域录屏）夹具，改用当前真实存在的录屏分组（screen-recorder-stop 在前、screen-recorder 在后），继续验证主入口图标优先覆盖与筛选/第三方隔离行为。
- 修订 tests/main/interconnectNotification.test.ts，将已取消弹窗的“已接收 photo.png”夹具替换为现行仍会触发面板路由的“已发送 photo.png”并补充说明注释。
- 同步更新 tests/regressions/README.md：修订 TX-41（移除倒计时取消描述，补注不再打开已移除的 recorder-countdown.html）、TX-48（更新为统一自动感知选区浮层、MP4/GIF、清晰度与紧凑预览裁剪窗，并登记 media-preview-ux.spec.ts 覆盖）与 TX-51（对齐当前 docs/specs/tools-catalog.md 的 42 功能码、16 分类、31 普通入口口径）。
- 将测试集同步更新与陈旧断言清理要求写入规范：更新 AGENTS.md（“测试与校验边界”）、docs/Maintenance.md（标准维护流程第 3 步）与 tests/README.md（新增“测试集修订与清理规范”小节）。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2057 个文件，66234558 字节，SHA-256 45ae95c6c718162d9761548f95ea581e9658a2de3b9cf03a551b9e78ac1f20f0）。
- 验证：全量检索 tests/ 确认已无 presentation-picker、presentation-area、presentationAreaSelection、框选区域录制、cropWindowsAreaVideo、RecorderSettings、RecorderIcon、screen-recorder-region 或旧倒计时选项残留；tools-recorder-web.spec.ts 第 325 行保留了针对 recorder-countdown.html 未打开的有效反向回归断言。
- 验证：corepack pnpm exec prettier --check 与 eslint --no-cache --max-warnings=0 检查所有改动文件均通过。
- 验证：受影响单测通过：tests/renderer/toolFeatureGroups.test.ts（2/2）与 tests/main/interconnectNotification.test.ts（合计首轮 2 文件 8/8 通过，调整图标顺序后复测 toolFeatureGroups.test.ts 2/2 通过）。
- 验证：受影响源码 E2E 通过：tests/e2e/media-batch.spec.ts（1 passed, 1.1m；归档 .artifacts/runs/2026-12-22T15-22-09-501Z-e2e），完整覆盖图片/视频批处理、手动裁剪、主题与取消清理；前两次因冷启动 5s 默认超时在等待 .plugin-host 与首次 15178 工具视图处超时，补齐 20s 轮询超时后通过。
- 验证：收尾执行 corepack pnpm maintain、corepack pnpm docs:check、corepack pnpm maintain:check 与 git diff --check（结果见当轮收尾命令）。

## 2026-12-22 · 修复 Excel/表格预览须下滑到底才能操作横向滚动条的问题，并深度优化图片与视频处理的编辑预览及交互体验

记录：[2026-12-22-04-excel-scrollbar-and-media-preview-ux](../../docs/history/entries/2026-12-22-04-excel-scrollbar-and-media-preview-ux.json)；版本：未发布。

- Excel/CSV/TSV 预览视口与滚动条优化（internal-plugins/system/src/components/LocalSearch.vue）：将 .search-preview 设为定高 flex 列（overflow: hidden），标题栏固定在顶部；.preview-content 自身接管滚动，.preview-content.is-table 与 .is-pdf 固定在可见视口内并让 .preview-table-wrap 自适应剩余高度执行双向滚动（列宽 min-width: 72px、width: max-content）；显式增强横/纵滚动条对比度与宽度（9px），无需下滑到底即可随时横向拖动查看多列表格。
- 图片与视频处理编辑预览与交互深度优化（internal-plugins/system/src/components/MediaBatch.vue）：预览画布增加透明棋盘格底纹（清晰显示圆角、留白与水印透明度），参数微调期间保留上一帧并叠加“更新中…”角标避免闪回原图，顶部增加“放大”弹窗（支持 Esc 关闭弹窗与设置面板）；自由比例裁剪升级为 8 方向手柄（固定比例保持 4 角手柄）、外侧暗色遮罩拆入独立 .crop-mask-clip（消除贴边手柄被裁切）、三分线网格、实时像素尺寸角标，修复边缘固定比例越界并延迟至拖动结束后再触发后台预览；修正左侧裁剪说明文案区分八手柄/四角与图片/视频。
- 视频编辑交互修复与增强：直接写入 playbackRate 属性修复倍速播放不实时生效；补齐原生播放器 @timeupdate / @loadedmetadata 与时间轴双向同步且正常播放时不反复中断或重启后台 FFmpeg 帧预览；跨模式切换保留当前定位帧（仅切文件时重置）；新增自定义轨道背景与翡翠绿可视选区高亮段（修复原生 range 轨道遮挡）、−0.1s/+0.1s 微调、试播选区（到终点自动暂停）、重置区间、重设起点保留有效终点、统一两位小数时间显示；收敛默认视口预览高度（clamp(148px, 28vh, 290px)）并固定 header/footer flex: none，消除底部操作栏与提示文字裁切；队列上次输出行追加相对原文件大小的增减百分比。
- 新增 tests/e2e/media-preview-ux.spec.ts 并登记到 tests/regressions/suites.json；在 tests/e2e/file-search-actions.spec.ts 中新增 16 列 × 60 行宽长 .xlsx 滚动条几何断言与截图；同步更新 docs/specs/media-tools.md 与 docs/specs/tools-development.md。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2055 个文件，66221978 字节，SHA-256 93cb29c12d9270c930c74a6fb27391a82bde3dc08e2daaeaf0c5df91b96b8568）。
- 验证：corepack pnpm typecheck:web、Prettier 与 eslint --no-cache --max-warnings=0 均通过。
- 验证：源码 E2E 复测通过：tests/e2e/file-search-actions.spec.ts（29.7s，验证外层无纵向溢出且表格容器横/纵双向溢出、底边完整位于预览窗内）与 tests/e2e/media-preview-ux.spec.ts（21.5s，验证棋盘格圆角、放大+Esc、8 手柄/4 手柄裁剪、选区高亮条、−0.1s/+0.1s、重设起点保留终点、跨模式保留播放帧与倍速实时同步），归档 .artifacts/runs/2026-12-22T15-00-15-384Z-e2e。
- 验证：视觉审查（子代理）：首轮发现 5 处细节问题（深色下 Excel 滚动条对比度弱、贴边裁剪手柄被裁切、原生 range 轨道遮挡视频选区高亮条、底部提示文字与操作栏被裁切、左侧文案写死图片/四角），全部修复后复审 4 张新截图（file-search-preview-xlsx.png、media-image-crop-ux.png、media-video-trim-ux.png、media-video-crop-ux.png）全部 4/4 通过，media-image-corner-ux.png 首轮已通过。
- 验证：完整构建（build:call-ai、设置插件 vite build、build:tools、electron-vite build）通过；node scripts/sync-portable-preview.cjs 同步 .local/portable-preview（版本 1.5.16，保留 345 个既有配置与插件文件，校验 2147 个程序文件，回退目录 update-1797951823818/previous-resources）。

## 2026-12-22 · 撤销演示录屏区域录制功能、优化内置工具子组件打开路径，并为文件搜索启用临时常驻声明与轻量化常见文档预览

记录：[2026-12-22-03-revert-presentation-area-launch-speed-and-doc-preview](../../docs/history/entries/2026-12-22-03-revert-presentation-area-launch-speed-and-doc-preview.json)；版本：未发布。

- 撤销演示录屏 Windows 区域录制功能：恢复 internal-plugins/system/presentation/electron/electron-env.d.ts、captureSelection.ts、register/capturePicker.ts、register/recording.ts、sourceArea.ts、preload.ts、CapturePicker.tsx、LaunchWindow.tsx、SourceSelector.tsx 与 tests/e2e/presentation-recorder.spec.ts，删除 resources/presentation-picker.html/js、tests/e2e/presentation-area.spec.ts 与 tests/main/presentationAreaSelection.test.ts，清理 eslint.config.mjs、src/main/core/presentationRecorder.ts、tabdo-windows.ts 与 tests/regressions/suites.json；保留 win-window-enum.exe（用于窗口列表枚举加速）与 tabdo-windows.ts/windows.ts 中 2px 翡翠绿实线边框样式；同步更新 presentation/README.md、docs/specs/tools-catalog.md、docs/specs/tools-development.md、docs/specs/usage-guide.md 与 tutorialChapters.ts。
- 优化内置工具子组件打开速度：在 src/main/managers/pluginManager.ts 中为 readPluginConfig 增加基于 mtimeMs/size 的有界缓存（上限 64 份）并新增 getPluginConfig 供 src/main/api/renderer/commands.ts 复用；在 src/main/managers/pluginAssemblyCoordinator.ts 中将 requestRendererAck 的两次顺序 executeJavaScript 合并为单次往返；内置 system 插件跳过冗余 get-plugin-mode 跨进程查询并在 resolvePluginUrl 中附加 ?code=<featureCode>，让 internal-plugins/system/src/App.vue 与 dom-ready 并行预取目标异步组件块；internal-plugins/system/public/preload.js 改为在初始化阶段按 URL ?code= 加载 presentation-bridge.cjs（~13ms）与 file-locksmith.cjs（~2ms），保留 tools-files.cjs 在初始化阶段加载以避免跨上下文 require 触发 no access 错误。
- 文件搜索临时常驻与轻量化文档预览：在 internal-plugins/system/src/components/LocalSearch.vue 中挂载时调用 window.tabdo.enableTemporaryResident(true) 仅声明支持宿主原生开关（不主动开启、不落盘），退出未中止时撤销声明，并将首次 search() 与 setSubInput 并行执行；在 internal-plugins/system/public/tools-files.cjs 中新增纯 Node 有界 ZIP 中央目录解析器（不整包读入、不落盘解包），支持 PDF（≤50MB 内置查看器 #toolbar=0&navpanes=0&view=FitH，切换/卸载立即置空 iframe）、Word（.docx 与伪装/旧版 .doc 摘要）、PPTX（前 12 页）、XLSX（首表前 80×20 单元格）、ODT、RTF、CSV/TSV 表格与 BOM/UTF-8/GB18030 智能解码（保留 128KiB 文本有界读取与文件夹直接子项预览）；全程采用 Vue 文本插值与原生表格渲染，不使用 v-html；同步修正 LocalSearch.vue 模板中 action 变量遮蔽警告与 file-search-actions.spec.ts 两处函数返回类型。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2058 个文件，66212307 字节，SHA-256 e328b1f5c0a7a4b2c06e0028839ea5fe7a0fe90aa346dc90784d92d58e237a58）。
- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web、corepack pnpm typecheck:setting 均通过；全部修改的 JS/TS/Vue 文件经 Prettier 与 eslint --no-cache --max-warnings=0 检查零错误零警告。
- 验证：单测：node scripts/run-tests.cjs unit tests/main/toolsFiles.test.ts tests/main/localSearchQuery.test.ts tests/main/temporaryResidencyApi.test.ts tests/main/recorderLayout.test.ts 共 4 个文件 33 项全部通过（覆盖 PDF、DOCX、伪装 .doc、XLSX、PPTX、RTF、CSV、UTF-8 截断边界与旧版 .doc 摘要）。
- 验证：源码 E2E：tests/e2e/recorder-overlay.spec.ts 通过（24.1s，上轮 25.1s、最初 30.6s）；tests/e2e/tools-catalog.spec.ts 通过（1.0m，42 功能码/31 普通指令/任务栏图标与退出释放）；tests/e2e/file-search-actions.spec.ts 通过（31.1s，验证临时常驻声明 { supported: true, enabled: false } 以及 TXT、DOCX、CSV、PDF 实时预览，归档 .artifacts/runs/2026-12-22T14-27-54-769Z-e2e）。日志观测：创建视图约 139ms、跳过 get-plugin-mode 后 mode 解析 4ms、合并后的 requestRendererAck 单次往返 4–8ms（源码开发模式下首次 Vite 编译仍占主要耗时，E2E 冷开 local-search 约 12.8s–13.3s）。
- 验证：视觉检查：直接读图核验 file-search-preview-docx.png（Word 标签、中文段落清晰无重叠）与 file-search-preview-pdf.png（PDF 标签、Chromium 内置查看器完整渲染 PDF 正文与滚动条）。独立 Electron 41 探针确认无需 plugins: true，http:// 加载 file:// PDF 可直接渲染（87% 白色页面像素）。
- 验证：完整构建（build:call-ai、设置插件 vite build、build:tools、electron-vite build）通过；已确认源码、规范文档与测试中无演示区域录制残留引用。
- 验证：预览同步：用户关闭预览后执行 node scripts/sync-portable-preview.cjs 同步 .local/portable-preview（版本 1.5.16，保留 344 个既有配置与插件文件，校验 2147 个程序文件，回退目录 update-1797950122070/previous-resources）；确认 win-window-enum.exe 保留、presentation-picker.html/js 已移除。

## 2026-12-22 · 快速录屏与演示录屏区域选择启动性能优化、预览窗默认尺寸收敛及区域录制翡翠绿实线边框优化

记录：[2026-12-22-02-recorder-performance-and-border](../../docs/history/entries/2026-12-22-02-recorder-performance-and-border.json)；版本：未发布。

- 新增无常驻轻量原生窗口枚举器 scripts/win-window-enum.cs 与 scripts/build-win-window-enum.cjs，使用 Windows 自带 .NET Framework csc.exe 构建 resources/win-window-enum.exe（5632 字节，支持 list/bounds/front、Per-Monitor DPI v2 与 DWMWA_CLOAKED=14 挂起过滤，实测热调用约 96ms、闲置 0MB 内存），替换原先每次启动约 946ms–1500ms 的 PowerShell + Add-Type 编译路径；在 package.json 的 dev:tools、test:e2e、build:tools 中接入构建，并更新 src/main/core/recorderWindows.ts 与 internal-plugins/system/presentation/electron/ipc/windowsCaptureWorker.ts（缺失 exe 时回退 PowerShell）；capturePickerSources.ts 并行执行 getDesktopSources 与窗口枚举并排除自身选择器 HWND。
- 快速录屏直启与异步窗口推送：从 src/main/api/renderer/commands.ts 隐藏 Vue 视图分流列表中移除 screen-recorder / screen-recorder-stop，在 src/main/api/renderer/systemCommands.ts 中新增 handleScreenRecorder / handleScreenRecorderStop（直接隐藏主窗口、复用 src/main/core/pluginTheme.ts 读取主题色并移除未使用的 nativeTheme 导入、经 lmdbInstance 读写 recorder-preferences 并调用 startRecorder/stopRecorder）；src/main/core/screenRecorder.ts 先弹出全屏选区再异步推送 recorder:region-windows，resources/recorder-preload.cjs 暴露 onWindows，resources/recorder-region.js 记录 lastPointer 并在窗口列表到达后立即刷新命中高亮。
- 收敛快速录屏预览窗口默认尺寸：src/main/core/screenRecorder.ts 的 openPreviewWindow() 改为按当前显示器工作区约束画布上限（宽度 420–720 / 工作区 50%，高度 240–440 / 工作区 58% 扣除工具栏 138px）且不放大超过 1:1，窗口最小 460×300，消除高分辨率视频默认撑满桌面的问题。
- 演示录屏区域选择启动加速：internal-plugins/system/presentation/electron/ipc/register/capturePicker.ts 先创建覆盖层再异步推送 capture-picker-windows（preload.ts 与 electron-env.d.ts 暴露 onCapturePickerWindows，CapturePicker.tsx 订阅并从双 rAF 改为单 rAF）；新增零依赖静态页面 resources/presentation-picker.html 与 resources/presentation-picker.js（复用 presentation-overlay.cjs，支持悬停高亮、拖动/8 手柄缩放、确认区域/重新选择来源、Enter/Esc/右键），在 src/main/core/presentationRecorder.ts 注入 pickerHtml 并由 tabdo-windows.ts 直接 loadFile，跳过完整 React/HeroUI/PixiJS SPA 加载；eslint.config.mjs 为该静态脚本补充忽略与 JSDoc 规则；LaunchWindow.tsx 的 handlePickArea 在非准备/非倒计时态跳过 cancelRecordingStart，在非 macOS 平台跳过 preparePermissions。
- 重设计区域录制边框（tabdo-windows.ts 与 windows.ts 的 showAreaRecordingBorder）：改为 outset=2、frame:false、thickFrame:false、roundedCorners:false、hasShadow:false、resizable:false、movable:false、transparent:true，CSS 使用 2px 翡翠绿实线 rgba(16,185,129,0.92)（border-radius:2px），去除白色虚线与阴影；在 internal-plugins/system/presentation/electron/ipc/recording/windows.ts 异常退出回调补充退出码与输出日志以便排障。
- 更新 tests/e2e/presentation-area.spec.ts（改用 webContents.getAllWebContents() 定位 SessionWindow 边框窗口，校验无阴影、solid、颜色、无 boxShadow 及高 DPI 吸附后 1–2.5px 宽度）与 tests/e2e/recorder-overlay.spec.ts；同步更新 resources/recorder/README.md、internal-plugins/system/presentation/README.md、docs/specs/media-tools.md 与 docs/specs/tools-development.md。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2052 个文件，66194220 字节，SHA-256 67e73c1b277e2135427d75e9dc48d50157cac9611213e0fc35a62c2f586acf27）。
- 验证：node scripts/build-presentation.cjs 构建通过；corepack pnpm typecheck:node、corepack pnpm typecheck:web、corepack pnpm typecheck:setting 均通过；改动文件经 Prettier 与 eslint --no-cache --max-warnings=0 检查零错误零警告（含修复 systemCommands.ts 主题色键误写 themePrimaryColor 为复用 pluginTheme.ts）。
- 验证：性能对比与源码 E2E：tests/e2e/recorder-overlay.spec.ts 通过（25.1s，优化前 30.6s；预览窗口尺寸 518×460，优化前约 960×778；冷启动录屏命令主进程分发约 24ms、冷启动至选区约 1688ms）；tests/e2e/tools-recorder-web.spec.ts 通过（31.3s，优化前 36.9s）；tests/e2e/presentation-area.spec.ts 最终通过（1.0m，区域选择打开耗时 PERF presentation-area-open-ms=891，优化前 1430ms，归档 .artifacts/runs/2026-12-22T13-40-34-567Z-e2e）。此前曾因 BrowserWindow.getAllWindows() 不返回 SessionWindow 子类导致边框轮询超时，改为 webContents.getAllWebContents() 并适配高 DPI 吸附宽度（1.45455px）后稳定通过。
- 验证：视觉检查：已直接读图核验 recorder-preview-mp4.png（紧凑居中、双绿色 || 手柄与游标清晰无重叠）及区域录制边框截图 test-failed-2.png（.artifacts/runs/2026-12-22T13-26-32-726Z-e2e，2px 翡翠绿实线边框锐利清晰、无白色虚线与阴影）。
- 验证：完整构建（build:call-ai、设置插件 vite build、build:tools、electron-vite build）通过；node scripts/sync-portable-preview.cjs 同步 .local/portable-preview（版本 1.5.16，保留 290 个既有配置与插件文件，校验 2149 个程序文件，回退目录 update-1797947028979/previous-resources）；确认 win-window-enum.exe（5632B）、presentation-picker.html（4474B）、presentation-picker.js（9903B）已物理展开至 resources/app.asar.unpacked/resources/。

## 2026-12-22 · 演示录屏新增 Windows 区域录制；快速录屏升级为一体化选区、无倒计时、MP4/GIF 与清晰度切换及录后预览裁剪窗口

记录：[2026-12-22-01-recorder-unified-preview-and-presentation-area](../../docs/history/entries/2026-12-22-01-recorder-unified-preview-and-presentation-area.json)；版本：未发布。

- 演示录屏（internal-plugins/system/presentation）：放开 Windows 平台 area 框选与来源校验（capturePicker.ts、captureSelection.ts、sourceArea.ts 本地化为“区域 W×H”），在 SourceSelector 顶部增加“框选区域录制”入口并在 CapturePicker 中统一使用 TabDo 绿色描边与“确认区域”按钮；因本机无 MSVC 无法重编 wgc-capture.exe，Windows 区域录制复用原生 WGC 整屏捕获与穿透虚线边框（showAreaRecordingBorder），停止时在 register/recording.ts 中通过随包 FFmpeg 按 DIP 与视频像素比例裁剪为精确选区 MP4（偶数像素对齐、yuv420p、faststart），并同步清理边框与状态；重新运行 node scripts/build-presentation.cjs。
- 快速录屏（screen-recorder）：新增 src/main/core/recorderWindows.ts（一次性短生命周期 PowerShell/C# 枚举顶层 DWM 可见边界并过滤 DWMWA_CLOAKED=14 挂起窗口）；将 screen-recorder 调整为 mainHide: true 一体化入口（plugin.json、commands.ts、pluginManager.ts、App.vue、ScreenRecorder.vue），移除重复功能码 screen-recorder-region（清单更新为 42 个功能码、16 个分类、31 个普通文字指令）及旧 Vue 抽屉组件（RecorderSettings.vue、RecorderIcon.vue）和倒计时资源（recorder-countdown.html/js）。
- 重构 resources/recorder-region.html/js 与 src/main/core/screenRecorder.ts：打开即进入全屏选区覆盖层，随鼠标移动自动感知窗口或全屏、单击锁定、拖动切换为 8 手柄可调自定义区域，悬停工具栏期间冻结目标感知；工具栏保留声音与操作开关，新增 MP4/GIF 二选一、标准/高清清晰度切换及内嵌设置面板（完整保留存储位置、录制质量、圆形/Emoji 点击效果与屏幕取色、五种键帽样式及九宫格位置）；打开设置、目录对话框、原生控件或屏幕取色期间暂停失焦自动取消，取消亦保留期间修改的偏好。
- 新增录后无边框预览裁剪窗口（resources/recorder-preview.html/js，参考用户附图，标题“制作MP4”/“制作GIF”，含居中标题与最小化/最大化/关闭按钮、视频画布、左右绿色 || 手柄裁剪条与内侧播放游标、播放/暂停与 MM:SS 时间及“导出并打开所在文件夹”“保存到输出目录”“导出并复制文件”三个操作）；在 src/shared/recorderLayout.ts 中新增 clampTrimRange、formatRecorderTime 与 buildRecorderExportPlan（未裁剪 MP4 无损直存，裁剪 MP4 使用 libx264+faststart，GIF 使用 Lanczos 调色板管线且不放大源尺寸，同参数复用导出缓存）；宿主退出时直接排他保存原始 MP4 不丢失素材。
- 更新 tests/main/recorderLayout.test.ts、新增 tests/main/presentationAreaSelection.test.ts 与 tests/e2e/presentation-area.spec.ts，更新 tests/e2e/tools-catalog.spec.ts、tests/e2e/recorder-overlay.spec.ts、tests/e2e/tools-recorder-web.spec.ts、tests/e2e/presentation-recorder.spec.ts 与 tests/regressions/suites.json；同步更新 resources/recorder/README.md、internal-plugins/system/presentation/README.md、docs/specs/tools-catalog.md、docs/specs/tools-development.md、docs/specs/media-tools.md、docs/specs/performance-audit.md、docs/specs/usage-guide.md 与 tutorialChapters.ts。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2050 个文件，66166940 字节，SHA-256 5710dac0f336a3ccf0f0bffcab0851dcf6b7491f5d1b6dc84d3f887d06843a96）。
- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web、corepack pnpm typecheck:setting 均通过；修改与新增 JS/TS/Vue 文件经 Prettier 格式化与 ESLint（--no-cache --max-warnings=0）零错误零警告；node scripts/build-presentation.cjs 构建通过。
- 验证：单测：node scripts/run-tests.cjs unit tests/main/recorderLayout.test.ts tests/main/presentationAreaSelection.test.ts tests/renderer/toolFeatureGroups.test.ts 共 3 个文件 12 项全部通过。
- 验证：源码 E2E：tests/e2e/tools-catalog.spec.ts（60s，断言录屏组 ['录屏', '停止录屏'] 与 31 条普通指令，归档 .artifacts/runs/2026-12-22T12-39-05-033Z-e2e）、tests/e2e/tools-recorder-web.spec.ts（36.9s，验证悬停感知窗口、GIF+高清无倒计时录制与有效 GIF89a 导出，归档 .artifacts/runs/2026-12-22T12-45-58-523Z-e2e）、tests/e2e/recorder-overlay.spec.ts（30.6s，验证一体化选区、设置面板、控制条排除、制作MP4 预览导出与资源清理，归档 .artifacts/runs/2026-12-22T12-47-18-595Z-e2e）与 tests/e2e/presentation-area.spec.ts（60s，验证演示录屏框选 区域 360×240、WGC 录制及 FFmpeg 裁剪后 ffprobe 分辨率与时长，归档 .artifacts/runs/2026-12-22T12-55-22-921Z-e2e）均通过。
- 验证：视觉检查：已通过子代理与直接读图审查 region-unified.png、region-settings.png、recorder-preview-mp4.png、recorder-preview-gif.png、presentation-source-list.png 与 presentation-area-picker.png；发现并修复了两处细节（展开设置面板时避免遮挡顶部提示条并给路径下拉框增加省略号；将预览播放游标约束至左右绿色手柄内侧以避免 00:00 遮挡左侧 || 纹理），复测截图确认全部清晰无重叠。
- 验证：构建：build:call-ai、设置插件 vite build、build:tools 与 electron-vite build 均通过；node scripts/sync-portable-preview.cjs 同步 .local/portable-preview（版本 1.5.16，保留 258 个既有配置与插件文件，核验 2146 个程序文件，回退目录 update-1797944321097/previous-resources）；清理旧回退与已消费暂存后，node scripts/verify-portable-preview.cjs 通过（programFiles: 2145, builtinFiles: 367, mediaFiles: 11842）。

## 2026-12-10 · 移除互联传输接收文件完成时多余弹出的“打开互联传输窗口”桌面通知

记录：[2026-12-10-01-interconnect-receive-notify-dedup](../../docs/history/entries/2026-12-10-01-interconnect-receive-notify-dedup.json)；版本：未发布。

- src/main/core/interconnect/service.ts 在 handleIncomingFile 接收完成分支移除 this.notify('互联传输', `已接收 ...`, 'panel') 调用；接收过程已自动唤起“互联传输”进度窗展示完成态与“打开位置”按钮，不再重复弹出打开窗口的通知弹窗。
- 保留接收失败（互联传输失败）、配对请求与防火墙等待提示通知；同步更新 src/shared/interconnect.ts、internal-plugins/setting/src/views/InterconnectSetting/InterconnectSetting.vue（移除开关副标题中的“接收完成、”）与 docs/specs/settings-development.md。
- 更新 tests/e2e/interconnect.spec.ts，断言正常接收文件后不弹出“已接收”通知弹窗且进度窗展示文件名与“打开位置”，同时以接收中断场景继续验证“互联传输失败”通知弹窗排版及点击打开面板流程；补充 docs/BUGS.json（BUG-INTERCONNECT-REDUNDANT-RECEIVE-NOTIFY）与 tests/regressions/README.md（TX-188）。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2049 个文件，66162766 字节，SHA-256 781378a06163f7d32241634b72b7e4eef5adf5ef35d35b38e511b1d6dd2bae71）。
- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web 与 corepack pnpm typecheck:setting 均通过；本次修改的源码、设置页面与测试文件经 Prettier 格式化与 ESLint 检查零错误零警告。
- 验证：单测：node scripts/run-tests.cjs unit 运行 interconnectCertificate.test.ts、interconnectProtocol.test.ts、interconnectLink.test.ts、interconnectNotification.test.ts 与 clipboardInterconnectEntry.test.ts 共 5 个文件 27 项全部通过。
- 验证：源码 E2E：tests/e2e/interconnect.spec.ts 通过（39.2 秒，归档 .artifacts/runs/2026-12-10T11-20-10-997Z-e2e），验证正常接收 from-peer.txt 时不再弹出“已接收”通知弹窗且进度窗显示“打开位置”；中断接收 truncated.bin 时弹出“互联传输失败”通知并可点击打开面板。
- 验证：视觉检查 interconnect-notify-transfer.png 与 interconnect-settings-transfer.png：失败通知卡片左上角展示 TabDo 与互联图标、失败原因与“点击打开「互联传输」窗口”，设置页“系统通知”副标题更新为“传输失败、配对请求和防火墙等待提示”，排版整齐无溢出。
- 验证：build:call-ai、设置插件 vite build、build:tools 与 electron-vite build 均通过；node scripts/sync-portable-preview.cjs 更新 .local/portable-preview（版本 1.5.16，保留 258 个既有配置与插件文件，核验 2146 个程序文件）；清理上轮回退与本轮已消费暂存（14346 + 18482 个文件，约 1394.5 MiB）并保留本次回退 update-1796901806285/previous-resources 后，node scripts/verify-portable-preview.cjs 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体文件）。

## 2026-12-08 · 修复“文件占用”审查文件夹时遗漏文件夹本身句柄的问题，并将剪贴板/悬浮中转文本互联传输改为默认发送到所有已连接设备

记录：[2026-12-08-01-locksmith-folder-handle-and-interconnect-text-broadcast](../../docs/history/entries/2026-12-08-01-locksmith-folder-handle-and-interconnect-text-broadcast.json)；版本：未发布。

- internal-plugins/system/public/file-locksmith.ps1 新增 TabDoHandleScanner（基于 NtQuerySystemInformation(SystemExtendedHandleInformation)、独立 QueryWorker 与 CancelSynchronousIo 超时隔离），在 Restart Manager 文件批查询外补充扫描指向所选文件夹及子目录（与直接文件）的打开内核句柄（如工作目录 CWD、目录句柄或目录监听），解决文件夹内文件未锁定时仍无法删除却显示无占用的问题。
- internal-plugins/system/src/components/FileLocksmith.vue 新增 scanFailed 状态避免扫描失败时误显成功空态，并在仅选文件夹且 scannedFiles=0 时提示“已检查所选文件夹”及“没有进程占用这些文件或文件夹”。
- src/main/core/interconnect/service.ts 提取 getOnlinePairedDevices 与 broadcastClipboardText，将 sendEntry（type === 'text'）与 transferFromInput 的文本分支由 pickTargetDevice() 改为默认发送到全部支持剪贴板同步的已配对在线设备，多设备接收时返回“所有已连接设备（N 台）”；图片与文件传输保持多设备选择及默认设备排序。
- 新增单测 tests/main/fileLocksmith.test.ts，扩展 tests/e2e/file-locksmith.spec.ts 与 tests/e2e/interconnect.spec.ts，并同步更新 docs/specs/tools-development.md、docs/specs/settings-development.md、docs/specs/usage-guide.md、internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts、docs/BUGS.json（BUG-FILE-LOCKSMITH-FOLDER-HANDLE、BUG-INTERCONNECT-TEXT-PREFERRED-ONLY）、tests/regressions/suites.json 与 tests/regressions/README.md（TX-186、TX-187）。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2047 个文件，66151390 字节，SHA-256 8ba9760c3d73a4b8ab08cf60996817b4ce5dd5c30e010e8ea672466baa7aba69）。
- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web 与 corepack pnpm typecheck:setting 均通过；修改及新增源码/测试文件经 Prettier 格式化与 ESLint 检查零错误零警告。
- 验证：单测：tests/main/fileLocksmith.test.ts、interconnectCertificate.test.ts、interconnectProtocol.test.ts、interconnectLink.test.ts、interconnectNotification.test.ts 与 clipboardInterconnectEntry.test.ts 共 6 个文件 28 项通过；终版修改后重跑 tests/main/fileLocksmith.test.ts（1 项）通过。
- 验证：源码 E2E：tests/e2e/interconnect.spec.ts 通过（23.7 秒，归档 .artifacts/runs/2026-12-08T04-09-10-232Z-e2e），验证在配置默认设备时发送文本默认广播至两台在线对端；tests/e2e/file-locksmith.spec.ts 通过（42.5 秒，归档 .artifacts/runs/2026-12-08T04-12-50-834Z-e2e），验证文件锁与仅文件夹 CWD 句柄占用检出、确认结束及空态反馈。
- 验证：视觉检查 file-locksmith-result.png、file-locksmith-empty.png 与 file-locksmith-folder-handle.png：工具栏芯片、状态文案、进程卡片与“结束进程”按钮排版紧凑清晰，绿勾对齐文本行首，无错误提示或溢出。
- 验证：build:call-ai、设置插件 vite build、build:tools 与 electron-vite build 均通过；node scripts/sync-portable-preview.cjs 更新 .local/portable-preview（版本 1.5.16，保留 258 个既有配置与插件文件，核验 2146 个程序文件）；清理上轮回退与本轮已消费暂存（14346 + 18482 个文件，约 1394.5 MiB）并保留本次回退 update-1796703393918/previous-resources 后，node scripts/verify-portable-preview.cjs 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体文件）。

## 2026-11-30 · 将互联服务与互联传输弹窗改为 TabDo 自绘非抢占式桌面通知，消除 Electron 标题并支持点击直达设置页或传输窗口，并发布 TabDo 1.5.16

记录：[2026-11-30-01-interconnect-notification-popup](../../docs/history/entries/2026-11-30-01-interconnect-notification-popup.json)；版本：1.5.16。

- 新增 src/main/core/interconnect/notificationWindow.ts（InterconnectNotificationWindow），使用带 TabDo 与互联图标的紧凑无边框通知卡片替代 Electron 系统通知，支持明暗主题、鼠标悬停暂停、自动定时关闭及避让右下角传输进度面板。
- 新增 resolveNotificationTarget 与显式目标参数：配对请求、服务未启动或无在线设备通知在点击后打开“设置 → 互联服务”；接收完成、传输失败、防火墙等待与重试/定位失败通知在点击后打开“互联传输”面板。
- resources/interconnect-progress-preload.cjs 与 src/main/api/plugin/interconnectIpc.ts 新增互联通知弹窗订阅、点击激活、关闭与悬停暂停通道并校验证书窗口归属。
- WindowManager 新增 showSettingsRoute('Interconnect')（复用或创建独立设置窗口并以 over 类型触发路由跳转）并经 appMain 注入互联服务；InterconnectService 在关闭通知开关或停止服务时同步销毁通知弹窗。
- src/main/index.ts 为未打包开发/源码预览实例隔离 dev AppUserModelId（io.github.dwenchen.tabdo.dev），避免在 Windows 注册表中覆盖正式安装版宿主身份。
- 同步更新 package.json、README.md、changelog.md 至 1.5.16，更新 docs/specs/settings-development.md、docs/BUGS.json（BUG-INTERCONNECT-ELECTRON-TOAST）、tests/regressions/suites.json、tests/regressions/README.md（TX-185），新增单测 tests/main/interconnectNotification.test.ts 并扩展 tests/e2e/interconnect.spec.ts。

- 验证：改动前执行 corepack pnpm backup，生成 .backup/project_latest.tar.gz（2044 个文件，66137058 字节，SHA-256 957c1664bf9531c2f1a2fb3a561a309ad100e82fa781b16d0620f6929be93ab6）。
- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web 与 corepack pnpm typecheck:setting 均通过；本次修改及新增源码/测试文件经 Prettier 与 ESLint 检查零错误零警告。
- 验证：node scripts/run-tests.cjs unit 运行 tests/main/interconnectCertificate.test.ts、interconnectProtocol.test.ts、interconnectLink.test.ts、interconnectNotification.test.ts 与 clipboardInterconnectEntry.test.ts 共 5 个文件 27 项全部通过（归档 .artifacts/runs/2026-11-30T01-58-05-644Z-unit）。
- 验证：node scripts/run-tests.cjs e2e tests/e2e/interconnect.spec.ts 通过（1 项 53.6 秒，归档 .artifacts/runs/2026-11-30T01-52-20-832Z-e2e），验证配对通知与文件接收通知均展示 TabDo（无 Electron 字样）且点击分别直达“设置 → 互联服务”与“互联传输”面板。
- 验证：视觉检查 interconnect-notify-pairing.png 与 interconnect-notify-transfer.png：通知卡片左上角显示 TabDo 与互联图标、右上角含关闭按钮、底部含清晰跳转提示，排版紧凑无溢出；interconnect-transfer-interrupted.png 进度面板展示正常。
- 验证：corepack pnpm build:call-ai、设置插件构建、corepack pnpm build:tools 与 electron-vite build 均通过；node scripts/sync-portable-preview.cjs 更新 .local/portable-preview（版本 1.5.16，保留 258 个既有配置与插件文件，核验 2146 个程序文件）；清理过期程序回退与已消费暂存后 node scripts/verify-portable-preview.cjs 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体文件）。

## 2026-11-29 · 统一剪贴板图像条目的操作按钮样式，并为剪贴板与悬浮中转条目增加互联传输快捷按钮

记录：[2026-11-29-05-clipboard-image-actions-and-interconnect-entry](../../docs/history/entries/2026-11-29-05-clipboard-image-actions-and-interconnect-entry.json)；版本：未发布。

- 剪贴板图像条目的“悬浮固定”“标记图片”“悬浮中转”从图片下方有边框按钮移到条目右下角，与文本条目一样使用无边框文字按钮，并保持收藏星标在末位。
- 剪贴板文本、图片和文件条目右下角新增 ⇗“互联传输”按钮；新增 buildInterconnectEntry 将条目收敛为文本、单张图片或文件集合，过滤已删除文件与文件夹，不改变本机当前剪贴板。
- 互联服务新增 sendEntry 与 internal:interconnect-send-entry：文本走一次剪贴板同步，图片和文件走文件传输；多台可接收设备先让用户选择，路径与文件存在性由主进程校验。
- 悬浮中转每条新增 ⇗“互联传输”按钮；图片先复制到互联临时目录再发送，关闭中转窗口不会删除正在发送的源文件。
- 同步更新本地教程、使用指南、悬浮内容规范、工具清单、设置规范、README 与回归清单。

- 验证：改动前执行 pnpm backup，生成 .backup/project_latest.tar.gz（2042 个文件，66134337 字节，createdAt 2026-11-29T14:38:21.347Z）。
- 验证：pnpm typecheck:node 与 pnpm typecheck:web 均通过；修改和新增加的文件经 Prettier 格式化后 ESLint 零错误零警告（resources 下脚本按仓库规则忽略）。
- 验证：新增 tests/main/clipboardInterconnectEntry.test.ts 覆盖文本、单图、多图、缺失文件与文件夹过滤；clipboard 与 floating-relay 回归组共 9 个单测文件通过。
- 验证：pnpm build:call-ai、设置插件、pnpm build:tools 与 electron-vite build 均通过。
- 验证：首次运行 clipboard-interactions 失败：新增文字按钮使短条目操作行换行，条目中心的点击命中“编辑”并打开编辑框；改为紧凑 ⇗ 图标后重跑通过，归档 .artifacts/runs/2026-11-29T15-35-54-593Z-e2e。
- 验证：floating-relay 源码 E2E 通过，覆盖条目排序、编辑、拆分选词与按钮邻接关系，归档 .artifacts/runs/2026-11-29T15-48-24-974Z-e2e。
- 验证：视觉检查 clipboard-mixed-images.png：图像条目右下角显示“悬浮固定 标记图片 悬浮中转 ⇗ ☆”，与文本条目的无边框按钮一致且单行排列，无横向溢出。
- 验证：视觉检查 text-float.png：悬浮中转条目右侧依次为 ✎ ✂ ⇗ ⠿ ×，文本、图片和文件条目均可见互联传输图标，未遮挡正文。
- 验证：pnpm docs:check 通过（47 个文档、312 个本地链接、16 章 79 步）；pnpm maintain 生成 2 个索引文件，pnpm maintain:check 通过。
- 验证：pnpm preview:sync 更新 .local/portable-preview（版本 1.5.15，保留 258 个既有资料与插件文件，2146 个程序文件逐文件核验）；pnpm test:preview:resources 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体文件）。
- 验证：按项目空间规范移除两份更早的预览程序回退载荷，仅保留最近一次 update-1795967412582 与全部 preservation.json 收据。

## 2026-11-29 · 按工程维护规范完成仓库结构与文档体系整改，更新推送与发布验证策略，并发布 TabDo 1.5.15

记录：[maintenance-spec-docs-and-release-1.5.15](../../docs/history/entries/2026-11-29-04-maintenance-spec-docs-and-release-1.5.15.json)；版本：1.5.15。

- 新增 scripts/backup-project.cjs 与 package.json 的 backup/backup:restore 命令，在 .gitignore 与 electron-builder.yml 隔离 .backup/，实现改动前单份最新备份（.backup/project_latest.tar.gz）。
- 按工程维护规范重组文档入口：新增全局入口 AGENT.md，将 docs/maintenance.md 规范化为 docs/Maintenance.md，将 docs/project.md 与 docs/architecture.md 合并为完成态客观报告 docs/Project.md，将 docs/history/bugs.json 迁入 docs/BUGS.json 并规范 7 字段与枚举状态（新增 BUG-QR-WINDOW-RESIZE），同步由 project-maintenance.cjs 生成符合 6 字段规范的 docs/CHANGES.json，并将 26 篇专题文档归位至 docs/specs/。
- 更新 scripts/project-maintenance.cjs、scripts/check-docs.mjs 与 tests/scripts/* 测试（新增 backupProject.test.ts），使 docs:check 递归校验 docs/specs/ 与各组件 README 的全部本地链接、锚点、工具清单及教程正文。
- 更新 push、云端构建与 Release 流程规范：明确 push、云端构建与 Release 前不必运行全量回归，Release 后不必下载产物本地校验，除非当前用户明确要求。
- 全面审校修订 README.md、CONTRIBUTING.md、AGENTS.md、changelog.md、docs/README.md、docs/specs/*、internal-plugins/*/README.md、resources/*/README.md、src/main/core/lmdb/README.md 与 tests/*/README.md，拆分演示录屏长段落并同步精简 internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts 与 docs/specs/usage-guide.md；清理根目录残留 .trae-html-share-packages/、.screenshots/ 及 .artifacts/ 过期一次性脚本日志。
- 同步包含扫码独立窗口自由缩放修复在内的工作区变更，更新 package.json 与 changelog.md 至 1.5.15 并同步至 .local/portable-preview/。

- 验证：corepack pnpm backup 在改动前生成单份最新备份 .backup/project_latest.tar.gz（2039 个文件，65929577 字节，SHA-256 校验通过）。
- 验证：pnpm typecheck（node 与 web）及 pnpm typecheck:setting 均通过；eslint 针对本次修改脚本、测试与 tutorialChapters.ts 检查 0 错误。
- 验证：node scripts/run-tests.cjs unit 运行 8 个受影响单测文件共 48 项全部通过（归档 .artifacts/runs/2026-11-29T14-08-30-769Z-unit）。
- 验证：pnpm test:e2e tests/e2e/local-tutorial.spec.ts --workers=1 通过（1 项 52.2 秒，归档 .artifacts/runs/2026-11-29T14-09-10-957Z-e2e）；已查看 tutorial-presentation.png 与 tutorial-dark.png，第 9 章分段排版与明暗主题正常。
- 验证：pnpm build、pnpm preview:sync 与 pnpm test:preview:resources 通过（保留 258 个既有配置与插件文件，核验 2145 个程序文件、367 个内置插件文件、11842 个媒体依赖，版本 1.5.15）；已清理本次消费暂存与上轮 update-1795940195875/previous-resources。
- 验证：pnpm docs:check（47 个文档、312 条本地链接、43 个功能码、16 章/78 步教程，0 错误）与 pnpm maintain / pnpm maintain:check 通过。
- 验证：通过提交及推送 hooks 提交 c4ff7cf4ab5c8afaa746c5027cab89c6906707ed，并推送 main 与标签 v1.5.15（远端 main 与标签指向同一提交）。
- 验证：云端工作流 https://github.com/DwenChen/TabDo/actions/runs/46272908743 的 build（14:27:19Z–14:35:20Z）与 publish（14:35:23Z–14:36:34Z）均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.15（id 462415260，published_at 2026-11-29T14:36:22Z）非草稿、非预发布，目标提交为 c4ff7cf4ab5c8afaa746c5027cab89c6906707ed，已成为最新正式版。
- 验证：Release 已上传 latest.yml（30682 B）、TabDo-1.5.15-win-x64-setup.exe（301994654 B）、TabDo-1.5.15-win-x64-setup.exe.blockmap（313715 B）与 TabDo-1.5.15-win-x64.zip（388897553 B），状态均为 uploaded。

## 2026-11-29 · 修复扫码独立窗口无法自由缩放、横向异常自动展宽与初始默认尺寸过大问题

记录：[qr-window-resize-fix](../../docs/history/entries/2026-11-29-03-qr-window-resize-fix.json)；版本：未发布。

- detachedWindowManager.ts 新增 resolveDetachedMinWidth，内置工具默认最小宽度收紧为 360px（呼叫AI 维持 520px，未声明紧凑宽度的第三方插件维持 800px），并在 DetachedWindowInfo 记录 minWidth 防止紧凑标题栏切换时重置。
- detachedWindowManager.ts 的 setExpendHeight 改为基于 getBounds()/setBounds() 仅调整窗口高度并保留外框宽度，跳过已最大化或全屏窗口，消除 Windows 无边框窗口调用 setContentSize 触发的横向展宽。
- plugin.json 与 pluginManager.ts 将扫码初始默认尺寸收紧为 420×270；QrScanner.vue 移除 window.resize 重复触发 syncHeight 的循环，改为 height: 100vh 与 .qr-content flex: 1 自适应窗口自由缩放。
- tests/e2e/tools-expanded.spec.ts 增加扫码独立窗口初始紧凑尺寸（418×269）、解码后宽度不变及 setSize(380, 380) 自由缩窄拉高断言。

- 验证：corepack pnpm typecheck:node 与 corepack pnpm typecheck:web 通过。
- 验证：node scripts/run-tests.cjs unit tests/main/detachedWindowUpgrade.test.ts tests/main/pluginWindowConfig.test.ts tests/main/windowSizeMemory.test.ts 3 个文件 17 项全部通过（归档 .artifacts/runs/2026-11-29T08-10-48-392Z-unit）。
- 验证：corepack pnpm test:e2e tests/e2e/tools-expanded.spec.ts 通过（49.0 秒，归档 .artifacts/runs/2026-11-29T08-13-53-072Z-e2e）；已查看 tools-qr-empty.png 与 tools-qr.png，紧凑初始尺寸与 380×380 缩放后正文填充正常、无横向展宽或溢出。
- 验证：corepack pnpm build:call-ai、corepack pnpm build:tools、electron-vite build 与 corepack pnpm preview:sync 通过；清理上轮回退 update-1795936690179/previous-resources 与本次已消费暂存后，corepack pnpm test:preview:resources 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体依赖）。

## 2026-11-29 · 发布 TabDo 1.5.14，优化剪贴板与悬浮中转文本编辑、剪贴板快捷收藏、中转长文本折叠、扫码无图直出及复制后关闭，并调整文字识别结果操作与右键复制

记录：[release-1.5.14](../../docs/history/entries/2026-11-29-02-release-1.5.14.json)；版本：1.5.14。

- 更新 package.json 与 README.md 基准版本至 1.5.14，补充剪贴板编辑/快捷收藏及悬浮中转编辑/长文本折叠说明，changelog.md 新增 1.5.14 更新说明。
- 推送前复核 README.md、docs/floating-content.md、docs/tools-development.md、docs/usage-guide.md 与应用内教程 tutorialChapters.ts。
- 同步更新版本后的本地免安装预览（保留既有配置与插件），执行类型检查、维护校验与文档校验后准备提交并推送 main 与 v1.5.14。

- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web 与 corepack pnpm typecheck:setting 均通过。
- 验证：按用户指示本轮无需进行全量回归；corepack pnpm test 完整单测共 144 个文件（976 项），143 个文件（975 项）通过（归档 .artifacts/runs/2026-11-29T07-15-19-871Z-unit），仅 tests/main/presentationBehavior.test.ts:297 原生窗口列表检查因当前无交互桌面窗口返回 0 而失败。
- 验证：corepack pnpm build:call-ai、设置插件构建、corepack pnpm build:tools 与 electron-vite build 均通过。
- 验证：corepack pnpm preview:sync 同步至 .local/portable-preview，保留 257 个既有配置与插件文件，核验 2146 个程序文件（版本 1.5.14）；清理上轮回退 update-1795931476571/previous-resources 与本次已消费暂存后，corepack pnpm test:preview:resources 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体依赖）。
- 验证：corepack pnpm docs:check（38 个文档、262 条本地链接，0 错误）与 corepack pnpm maintain / maintain:check 通过。
- 验证：通过提交及推送 hooks，提交 0b8e67b04ed91b887423dfeda4cf3b755d828b23 并推送 main 与 v1.5.14，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/46238175073 的 build（07:28:46Z–07:36:52Z）与 publish（07:36:54Z–07:38:04Z）均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.14 非草稿、非预发布，目标提交为 0b8e67b04ed91b887423dfeda4cf3b755d828b23，已成为最新正式版；发行 id 462152460，published_at 2026-11-29T07:37:49Z。
- 验证：Release 已上传 latest.yml、TabDo-1.5.14-win-x64-setup.exe、TabDo-1.5.14-win-x64-setup.exe.blockmap 与 TabDo-1.5.14-win-x64.zip 四个附件，状态均为 uploaded。

## 2026-11-29 · 优化剪贴板与悬浮中转文本编辑、剪贴板快捷收藏、中转长文本折叠、扫码无图直出及复制后关闭，并调整文字识别结果操作与右键复制

记录：[tools-clipboard-qr-ocr-polish](../../docs/history/entries/2026-11-29-01-tools-clipboard-qr-ocr-polish.json)；版本：未发布。

- 剪贴板文本条目支持编辑：新增 EditTextDialog 对话框、TextItem 行内“编辑”按钮与 ContextMenu 右键“编辑”入口；历史记录通过 clipboard:update-text 与 clipboardManager.updateTextItem 持久化更新正文、摘要、MD5 及共享 classifyClipboardText 分类，收藏列表通过 useFavorites.updateFavoriteText 同步更新并保持失败回滚。
- 剪贴板全部、文本/代码/链接、图像及文件条目右下角新增 FavoriteQuickButton 收藏快捷按钮（收藏页不重复显示），点击直接打开收藏备注对话框；移除 TextItem 与 FileItem 展开按钮的绝对居中定位并调整底部元信息栏换行，避免窄窗口按钮重叠。
- 悬浮中转文本条目新增“✎”编辑按钮与 #edit-dialog 对话框（经 tools-text-float 的 edit 动作校验内容与 64MB 上限并更新字节计数），同时为长文本增加约 4 行折叠高度与“▼ 展开 / ▲ 收起”切换（随追加、编辑和 ResizeObserver 动态重算）。
- 扫码（QrScanner.vue）移除图片预览左栏，改为单栏直接展示扫描结果并收紧窗口首帧高度至 340px（plugin.json 与 pluginManager.ts）；点击“复制内容”写入剪贴板后通过 internal:tools-close-session 自动关闭当前工具会话（分离窗口关闭自身，嵌入窗口隐藏主窗口并恢复原焦点）。
- 文字识别（ProviderTools.vue）在 ocr 模式下移除“粘贴结果”按键（保留公式识别既有入口），并为识别结果、图上选中文字与翻译结果文本框增加右键菜单，右键按下时保留现有选区并提供“复制选中文字”与“全选”。
- 同步更新 docs/floating-content.md、docs/tools-development.md、docs/usage-guide.md 与设置应用内教程 tutorialChapters.ts，以及受影响的单元测试与源码 Electron E2E 用例。

- 验证：corepack pnpm typecheck:node、corepack pnpm typecheck:web 与 corepack pnpm typecheck:setting 均通过。
- 验证：eslint 检查本轮修改的 ts/js/vue 文件无错误与警告（src/main/api/plugin/internal.ts 仅存在第 251 行既有 no-control-regex 错误，未动及）。
- 验证：node scripts/run-tests.cjs unit 运行 7 个受影响单测文件（clipboardCategory、clipboardWriteContentApi、clipboardSelectionState、clipboardTypeDetection、clipboardShutdown、projectMaintenance、portablePreviewResources）56 项全部通过；归档 .artifacts/runs/2026-11-29T05-46-51-490Z-unit。
- 验证：corepack pnpm test:e2e tests/e2e/tools-expanded.spec.ts tests/e2e/tools-catalog.spec.ts 通过（含扫码无图片预览单栏空态、真实二维码解码、链接点击、复制后自动关闭及明暗主题断言）；归档 .artifacts/runs/2026-11-29T05-29-44-144Z-e2e。已查看 tools-qr-empty.png、tools-qr.png 与 tools-qr-dark.png：界面只保留单栏扫描结果与顶部操作栏，明暗主题对比清晰无横向溢出。
- 验证：corepack pnpm test:e2e tests/e2e/builtin-providers.spec.ts 通过（46.0 秒，归档 .artifacts/runs/2026-11-29T05-42-07-217Z-e2e）；覆盖文字识别移除“粘贴结果”按键及结果框选区右键“复制选中文字”。已查看 ocr-result-context-menu.png：HELLO 保持高亮，“复制选中文字”与“全选”菜单底色不透明、操作栏仅保留“复制结果”。
- 验证：tests/e2e/tools-clipboard.spec.ts 与 tests/e2e/floating-relay.spec.ts 中新增的剪贴板编辑、收藏快捷按钮、收藏编辑、悬浮中转编辑及大段文本折叠/展开断言均已在运行中通过（已查看 .artifacts/runs/2026-11-29T05-25-17-301Z-e2e 的 tools-clipboard-actions.png 与 .artifacts/runs/2026-11-29T05-32-42-055Z-e2e 的 relay-collapsed.png 及 test-failed-1.png）；两条用例后段依赖 Win32 SetCursorPos/mouse_event 的全局鼠标中键与跨窗原生拖放在当前非交互桌面会话中失败（实测 SetCursorPos 返回 False、GetForegroundWindow=0），归档保留在 .artifacts/runs/2026-11-29T05-37-41-169Z-e2e 与 .artifacts/runs/2026-11-29T05-43-54-377Z-e2e。
- 验证：corepack pnpm build:call-ai、设置插件构建、corepack pnpm build:tools 与 electron-vite build 全部通过。
- 验证：corepack pnpm preview:sync 同步至 .local/portable-preview，保留 257 个既有配置与插件文件，核验 2146 个程序文件（版本 1.5.13）；corepack pnpm test:preview:resources 通过（2145 个程序文件、367 个内置插件文件、11842 个媒体依赖）；核验 preview app.asar 已包含 clipboard:update-text、internal:tools-close-session 与 tools-text-float 编辑/折叠实现。
- 验证：按项目空间规范清理上轮程序回退 update-1795694569576/previous-resources（724.3 MiB）与本轮已消费暂存 update-1795931476571/app（670.2 MiB）、new-resources（0 MiB），共清理 1394.4 MiB；保留最近一次回退 update-1795931476571/previous-resources 及全部 preservation.json，清理后再次通过 corepack pnpm test:preview:resources。

## 2026-11-26 · 发布 TabDo 1.5.13，修复互联传输大文件中断、接收端误报完成与连接超时弹窗，并统一插件标题栏右上角元素

记录：[release-1.5.13](../../docs/history/entries/2026-11-26-03-release-1.5.13.json)；版本：1.5.13。

- 互联传输发送端只在接收方尚未连入载荷端口时计时，连入后立即清除连接等待计时，大文件不再在约 60 秒时被误判为等待超时。
- 接收载荷按对端声明的 payloadSize 校验完整性，字节不足或连接提前结束时记为失败并删除 .part 临时文件，只有达到声明长度才落盘完成。
- 主动连接的套接字保留常驻错误监听并在 connect 或 TLS 握手超时时销毁，避免系统 ETIMEDOUT 晚于握手超时到达后成为主进程未捕获异常。
- 主窗口插件标题栏移除三点菜单、独立窗口移除插件设置齿轮，右上角统一为临时常驻、置顶与窗口控制；分离、结束运行和搜索栏推送改由标题栏双击、Ctrl+D/Ctrl+Q 与设置页插件详情提供。
- 设置规范补充文档落盘完整性与连接等待说明，插件规范和工具规范补充标题栏元素约束；回归清单新增 TX-183 与 TX-184。
- 更新 package.json 与 README 基准版本到 1.5.13，changelog.md 新增 1.5.13 修复说明；README、开发规范、两份本地教程与相关模块文档对照当前源码复核。

- 验证：tsc --noEmit -p tsconfig.node.json、vue-tsc --noEmit -p tsconfig.web.json 与设置插件 vue-tsc --noEmit 通过。
- 验证：改动文件 eslint 无错误（detachedWindowManager 仅保留改动前已存在的 prettier 警告）。
- 验证：interconnect 3 个单测文件 16 项通过。
- 验证：interconnect 源码 Electron E2E 通过（36.0 秒），包含新增的截断接收失败与面板失败态截图；归档 .artifacts/runs/2026-11-26T10-53-06-265Z-e2e。
- 验证：plugin-host-regressions 源码 Electron E2E 通过（34.9 秒），断言主窗口无三点菜单、独立窗口无设置齿轮；归档 .artifacts/runs/2026-11-26T11-42-44-537Z-e2e。
- 验证：按用户指示本轮 push 前不运行全量单测与全量 E2E，仅执行受影响的类型检查、单测与源码 E2E。
- 验证：免安装预览已同步并核验：保留 257 个资料与插件文件，2146 个程序文件，版本 1.5.13；回退副本 .artifacts/backups/preview-sync/update-1795694569576。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：按项目空间规范清理上轮回退 update-1795693503022/previous-resources 与本次 update-1795694569576/app、new-resources，共约 1394.4 MiB；保留最近一次程序回退与全部 preservation.json。
- 验证：corepack pnpm maintain、corepack pnpm docs:check 与 corepack pnpm maintain:check 通过。
- 验证：通过提交及推送 hooks，提交 0770270e4c2d1cade41309b2172b4266724b76de 并推送 main 与 v1.5.13，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/45817750759 的 build（12:14–12:22）与 publish（12:22–12:23）均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.13 非草稿、非预发布，目标提交为 0770270e，已成为最新正式版；发行 id 459377981，published_at 2026-11-26T12:23:03Z。
- 验证：Release 已上传 latest.yml、TabDo-1.5.13-win-x64-setup.exe、对应 blockmap 与 TabDo-1.5.13-win-x64.zip 四个附件，状态均为 uploaded。

## 2026-11-26 · 统一插件标题栏与内置子组件的右上角元素：移除主窗口插件的三点菜单和独立窗口的插件设置按钮

记录：[plugin-titlebar-unified-actions](../../docs/history/entries/2026-11-26-02-plugin-titlebar-unified-actions.json)；版本：未发布。

- 主窗口插件标题栏移除“插件操作”三点菜单及其原生菜单逻辑，右上角只保留宿主统一的临时常驻开关，与内置子组件一致。
- 独立窗口标题栏移除“插件设置”齿轮按钮，右上角固定为临时常驻、置顶与最小化/最大化/关闭，与剪贴板等内置工具一致。
- 移除只服务该菜单的 show-plugin-menu IPC 处理与 detached-menu-result 回传，并删除不再使用的 useMainPushSetting 组合式函数；分离、结束运行与搜索栏推送分别保留标题栏双击、Ctrl+D/Ctrl+Q 和设置页插件详情入口。
- plugin-host-regressions 源码 E2E 改为断言主窗口没有“插件操作”、独立窗口没有“插件设置”，并保留分离、截图与标题栏截图核对。
- 同步插件规范与工具规范的标题栏元素约束，补记 TX-184 回归。

- 验证：corepack pnpm typecheck:node 与 typecheck:web 通过。
- 验证：eslint 检查 PluginHeader.vue、DetachedTitlebar.vue、detachedWindowManager.ts 与 plugin-host-regressions.spec.ts 无错误（detachedWindowManager 仅有改动前已存在的 prettier 警告）。
- 验证：corepack pnpm test:e2e tests/e2e/plugin-host-regressions.spec.ts 通过，34.9 秒，归档 .artifacts/runs/2026-11-26T11-42-44-537Z-e2e；前两次运行在工具开发服务器冷缓存时停在等待 15178 正文，预热后同一用例通过，失败日志与归档保留在 11-35、11-37、11-39。
- 验证：已查看 detached-titlebar.png：第三方夹具独立标题栏只剩置顶、开发者工具（源码预览）与窗口控制，无设置齿轮和三点菜单；detached-titlebar-tool.png 中剪贴板为临时常驻、置顶、开发者工具与窗口控制，常驻按钮位于置顶左侧。
- 验证：corepack pnpm exec electron-vite build 通过，主进程、预加载与渲染器重新产出。
- 验证：corepack pnpm preview:sync 同步 .local/portable-preview，保留既有 257 个资料与插件文件，核验 2146 个程序文件，版本 1.5.12；程序回退位于 .artifacts/backups/preview-sync/update-1795693503022。
- 验证：corepack pnpm test:preview:resources 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：在预览 app.asar 中核对“插件操作”“插件设置”“show-plugin-menu”“detached-menu-result”均已不存在，确认本轮标题栏入口移除已进入免安装预览。
- 验证：按项目空间规范清理上轮程序回退 update-1795690496557/previous-resources 与本次 update-1795693503022/app、new-resources，共约 1394.4 MiB；保留最近一次程序回退与全部 preservation.json。

## 2026-11-26 · 修复大文件传输进行约 60 秒后被误判失败、接收端把截断文件显示为已完成，以及连接不可达设备时主进程未捕获 ETIMEDOUT 错误弹窗

记录：[interconnect-transfer-integrity](../../docs/history/entries/2026-11-26-01-interconnect-transfer-integrity.json)；版本：未发布。

- 发送载荷时启动的 60 秒连接等待计时器改为只在接收方连入载荷端口前有效；接收方连入后立即清除，大文件传输不再因时长被中断。
- 接收载荷统一按对端声明的 payloadSize 判定完成：已接收字节不足、连接提前结束时记为失败并删除 .part 临时文件，只有达到声明长度才改名落盘；未声明长度仍按连接结束完成。
- 发送端在接收方连入后记录读流，载荷连接中途断开时立即失败并回收读流，避免任务长期停在进行中。
- 链路握手为套接字安装常驻 error 监听并在完成后停止日志输出，connect 与 TLS 握手超时时主动销毁套接字，避免系统 ETIMEDOUT 晚于 8 秒握手超时到达时成为主进程未捕获异常。
- interconnect 源码 E2E 新增截断接收场景：对端声明 4096 字节只发送 17 字节即关闭，断言接收任务失败、落点与 .part 均不存在，并截图核对面板显示失败原因。
- 同步设置规范的文件传输完整性、连接等待计时与断开失败说明，补记 TX-183 回归。

- 验证：corepack pnpm typecheck:node 通过。
- 验证：eslint 检查 src/main/core/interconnect/link.ts、src/main/core/interconnect/service.ts 与 tests/e2e/interconnect.spec.ts 无错误与警告。
- 验证：corepack pnpm exec vitest run tests/main/interconnectLink.test.ts tests/main/interconnectProtocol.test.ts tests/main/interconnectCertificate.test.ts 通过，16 项。
- 验证：corepack pnpm test:e2e tests/e2e/interconnect.spec.ts 两次通过：首次 45.1 秒（归档 .artifacts/runs/2026-11-26T10-51-22-353Z-e2e），补充面板断言后 36.0 秒（归档 .artifacts/runs/2026-11-26T10-53-06-265Z-e2e）。
- 验证：已查看 interconnect-transfer-interrupted.png：截断任务显示“失败”“接收中断：文件不完整（17 / 4113 字节）”，同一面板中的成功任务仍显示“已完成”和“打开位置”，失败计数为 1。
- 验证：corepack pnpm exec electron-vite build 通过，主进程、预加载与渲染器重新产出。
- 验证：corepack pnpm preview:sync 同步 .local/portable-preview，保留既有 257 个资料与插件文件，核验 2146 个程序文件，版本 1.5.12；程序回退位于 .artifacts/backups/preview-sync/update-1795690496557。
- 验证：corepack pnpm test:preview:resources 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：在预览 app.asar 中检出“接收中断：文件不完整”“接收方在传输完成前断开连接”文案，确认本轮主进程改动已进入免安装预览。
- 验证：按项目空间规范清理上上轮程序回退 update-1795578409661/previous-resources 与本次 update-1795690496557/app、new-resources，共约 1394.5 MiB；保留最近一次程序回退与全部 preservation.json。

## 2026-11-25 · 发布 TabDo 1.5.12，修复更新安装删除安装目录内资料与互联失效设备无法取消配对

记录：[release-1.5.12](../../docs/history/entries/2026-11-25-02-release-1.5.12.json)；版本：1.5.12。

- 数据与缓存目录迁移预检与离线工作进程都拒绝程序安装目录内的目标；更新下载与安装入口在调用安装器前检查当前数据根，位于安装目录内时直接提示先迁移，避免覆盖安装删除资料。
- 互联服务取消配对不再要求本次运行存在设备记录：仅从持久化信任恢复的离线条目直接撤销信任，本次发现后已断开的条目在撤销信任时同时移除临时记录。
- 通用设置的数据目录说明和迁移文档补充安装目录限制；设置规范补充离线条目删除要求；回归清单新增 TX-181 与 TX-182。
- 更新 package.json 与 README 基准版本到 1.5.12，changelog.md 新增 1.5.12 修复说明。
- README、开发规范、两份本地教程与相关模块文档对照当前源码复核；本轮未新增工具、指令或界面入口，无需其他结构调整。

- 验证：tsc --noEmit -p tsconfig.node.json、vue-tsc --noEmit -p tsconfig.web.json 与设置插件 vue-tsc --noEmit 通过。
- 验证：改动文件 eslint 无错误与警告。
- 验证：dataLocation 与 electronUpdater 单测 18 项通过；归档 .artifacts/runs/2026-11-24T10-33-20-803Z-unit。
- 验证：settings-cleanup 源码 Electron E2E 重试通过（24.6 秒），归档 .artifacts/runs/2026-11-24T10-34-31-896Z-e2e；首次冷启动超时失败证据保留在 .artifacts/runs/2026-11-24T10-33-48-023Z-e2e。
- 验证：interconnect 源码 Electron E2E 通过（18.6 秒），包含两种离线条目的取消配对删除；归档 .artifacts/runs/2026-11-25T02-49-27-237Z-e2e。
- 验证：按用户指示本轮 push 前不运行全量单测与全量 E2E，仅执行受影响的类型检查、单测与源码 E2E。
- 验证：免安装预览已同步并核验：保留 257 个资料与插件文件，2146 个程序文件，版本 1.5.12；回退副本 .artifacts/backups/preview-sync/update-1795578409661。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：按项目空间规范清理上轮回退 update-1795575059718/previous-resources 与本次 update-1795578409661/app、new-resources，共约 1394.5 MiB；保留最近一次程序回退与全部 preservation.json。
- 验证：corepack pnpm maintain、corepack pnpm docs:check 与 corepack pnpm maintain:check 通过。
- 验证：通过提交及推送 hooks，原子推送 main 与 v1.5.12，提交 ba624a594bcaa3eb85f7d31019b4d7cb258e229a，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/45542904116 的 build 与 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.12 非草稿、非预发布，目标提交为 ba624a59，已成为最新正式版；发行 id 457634929，published_at 2026-11-25T03:59:45Z。
- 验证：Release 已上传 latest.yml、TabDo-1.5.12-win-x64-setup.exe、对应 blockmap 与 TabDo-1.5.12-win-x64.zip 四个附件，状态均为 uploaded。

## 2026-11-25 · 修复已配对但离线或已失效的互联设备无法取消配对并从设备列表删除的问题

记录：[interconnect-stale-device-unpair](../../docs/history/entries/2026-11-25-01-interconnect-stale-device-unpair.json)；版本：未发布。

- pairDevice 的取消配对分支不再要求本次运行存在设备记录：只从持久化信任恢复的离线设备可以直接撤销信任并刷新界面，不再返回“设备不存在”。
- 存在本次运行记录时，取消配对先清除待配对状态并向仍存活的链路发送取消包；设备离线时同时移除该临时记录，避免本次发现后断开的条目继续残留。
- 请求配对与接受配对仍要求设备记录和可用链路，离线设备不能发起新配对。
- interconnect 源码 E2E 增加离线条目删除场景：删除本次运行记录以模拟升级后仅恢复信任的残留条目，再覆盖本次发现后断开的记录。
- 同步设置规范的配对与信任说明和回归清单 TX-182。

- 验证：corepack pnpm typecheck:node 通过。
- 验证：eslint 检查 src/main/core/interconnect/service.ts 与 tests/e2e/interconnect.spec.ts 无错误与警告。
- 验证：corepack pnpm test:e2e tests/e2e/interconnect.spec.ts 通过，18.6 秒；覆盖配对、剪贴板同步、双向文件传输、多设备目标选择，以及两种离线条目的取消配对删除；归档 .artifacts/runs/2026-11-25T02-49-27-237Z-e2e。
- 验证：已查看 interconnect-settings.png：互联服务开关、运行状态、设备名称与证书指纹布局正常，窄宽度无横向溢出；本轮未改设备列表模板。
- 验证：electron-vite build 通过，主进程、预加载与渲染器重新产出。
- 验证：corepack pnpm preview:sync 同步 .local/portable-preview，保留既有 257 个资料与插件文件，核验 2146 个程序文件，版本 1.5.11；程序回退位于 .artifacts/backups/preview-sync/update-1795575059718。
- 验证：corepack pnpm test:preview:resources 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：按项目空间规范清理上轮回退 update-1795516564295/previous-resources 与本次 update-1795575059718/app、new-resources，共约 1394.5 MiB；保留最近一次程序回退与全部 preservation.json。
- 验证：corepack pnpm maintain、corepack pnpm docs:check 与 corepack pnpm maintain:check 通过。

## 2026-11-24 · 修复数据与缓存目录迁移到程序安装目录内后，更新下载安装报错并删除该目录的问题

记录：[update-data-location-install-dir](../../docs/history/entries/2026-11-24-03-update-data-location-install-dir.json)；版本：未发布。

- 新增安装目录判定：打包运行时以 exe 所在目录（macOS 为 .app 包根目录）作为更新会整体替换的受保护目录。
- 迁移预检与离线工作进程的 validateDestination 增加受保护目录参数，拒绝位于程序安装目录内或等于该目录的目标；最终发布前再次复核，原资料、目标与位置记录保持不变。
- electronUpdater 在下载前和已下载安装前检查当前数据根，位于程序安装目录内时返回明确提示并拒绝调用 quitAndInstall，避免 NSIS 覆盖安装前已删除资料。
- 通用设置“数据与缓存目录”说明补充不能选择程序安装目录内的文件夹；同步迁移文档、设置规范、仓库与应用内教程。
- dataLocation 单测增加安装目录内目标被预检和离线迁移拒绝、安装目录外目标正常迁移的场景；electronUpdater 单测增加下载与安装拦截、安装目录外正常安装及同名前缀兄弟目录不误判的场景，并加入 settings-defaults 回归组。

- 验证：corepack pnpm typecheck:node 通过。
- 验证：eslint 检查 src/main/utils/appBundlePath.ts、src/main/core/dataLocationService.ts、src/main/api/electronUpdater.ts、tests/main/dataLocation.test.ts、tests/main/electronUpdater.test.ts 无错误与警告。
- 验证：node scripts/run-tests.cjs unit tests/main/dataLocation.test.ts tests/main/electronUpdater.test.ts 通过：2 个文件 18 项；归档 .artifacts/runs/2026-11-24T10-33-20-803Z-unit。
- 验证：corepack pnpm test:e2e tests/e2e/settings-cleanup.spec.ts 首次在设置页 15177 页面出现前超时失败，归档 .artifacts/runs/2026-11-24T10-33-48-023Z-e2e；随后同一命令重试通过，24.6 秒，归档 .artifacts/runs/2026-11-24T10-34-31-896Z-e2e。
- 验证：设置插件 vue-tsc 与 vite build 通过；electron-vite build 通过，主进程、预加载与渲染器重新产出。
- 验证：corepack pnpm preview:sync 同步 .local/portable-preview，保留既有 257 个资料与插件文件，核验 2146 个程序文件，版本 1.5.11；程序回退位于 .artifacts/backups/preview-sync/update-1795516564295。
- 验证：corepack pnpm test:preview:resources 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：按项目空间规范清理本轮已消费的预览同步暂存：移除上轮回退 update-1795511295950/previous-resources 与本次 update-1795516564295/app、new-resources，共约 1394.5 MiB；保留最近一次程序回退 update-1795516564295/previous-resources 及全部 preservation.json，清理后 test:preview:resources 再次通过。
- 验证：查看 general-settings.png：“数据与缓存目录”说明在默认宽度换为两行，未挤压按钮或产生横向溢出。
- 验证：corepack pnpm maintain、corepack pnpm docs:check（38 个文档、262 个本地链接、16 章 77 步）与 corepack pnpm maintain:check 均通过。

## 2026-11-24 · 发布 TabDo 1.5.11，修复与 Android KDE Connect 互联时的在线状态跳变

记录：[release-1.5.11](../../docs/history/entries/2026-11-24-02-release-1.5.11.json)；版本：1.5.11。

- 互联服务改为新链路优先生效：完成握手的链路直接替换旧链路，先接管新链路再关闭旧链路，旧链路的关闭回调不再清空新链路或推送离线状态。
- 外连失败只在该设备确实没有可用链路时清理记录，避免抹掉对端在重试期间连入的可用链路。
- 更新 package.json 与 README 基准版本到 1.5.11，changelog.md 新增 1.5.11 修复说明。
- README、开发规范、两份本地教程与相关模块文档对照当前源码复核；本轮只修正链路接管行为，无界面标签或操作流程变化，无需其他文档改动。

- 验证：tsc --noEmit -p tsconfig.node.json、vue-tsc --noEmit -p tsconfig.web.json 与设置插件 vue-tsc --noEmit 通过。
- 验证：interconnect 回归组通过：3 个单测文件 16 项与 1 个源码 Electron E2E（18.3 秒）；归档 .artifacts/runs/2026-11-24T09-00-35-988Z-unit 与 .artifacts/runs/2026-11-24T09-00-38-274Z-e2e。
- 验证：改动文件 eslint 无错误与警告。
- 验证：按用户指示本轮未运行全量单测与全量 E2E，仅执行受影响的 interconnect 单测与源码 E2E。
- 验证：免安装预览已同步并核验：保留 257 个资料与插件文件，2146 个程序文件，版本 1.5.11；回退副本 .artifacts/backups/preview-sync/update-1795511295950。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：node scripts/project-maintenance.cjs prepare/check 与 node scripts/check-docs.mjs 通过。
- 验证：通过提交及推送 hooks，原子推送 main 与 v1.5.11，提交 32d249ee642f44d29f19957ef72b81c448760ae9，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/45363229169 的 build 与 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.11 非草稿、非预发布，目标提交为 32d249ee，已成为最新正式版；发行 id 456532697，published_at 2026-11-24T09:21:31Z。
- 验证：Release 已上传 latest.yml、TabDo-1.5.11-win-x64-setup.exe、对应的 blockmap 与 TabDo-1.5.11-win-x64.zip 四个附件，状态均为 uploaded。

## 2026-11-24 · 修正与 Android KDE Connect 互联时设备在线状态反复跳变，改为新链路优先生效并在替换时保持在线状态

记录：[interconnect-android-link-replacement](../../docs/history/entries/2026-11-24-01-interconnect-android-link-replacement.json)；版本：未发布。

- 链路接管改为与 KDE Connect 一致的新链路优先：任何完成握手的链路直接替换旧链路，不再按设备 ID 字典序保留旧链路，避免把对端刚建立的可用连接关闭。
- 替换时先让新链路接管设备记录、协议包与关闭回调，再关闭旧链路；旧链路的 closed 回调不会清空新链路或向界面推送离线状态。
- 外连失败只在该设备确实没有可用链路时清理记录；对端已在重试期间连入时保留其链路，不再向界面推送离线。
- 移除设备记录中不再使用的链路发起方字段；互联 E2E 新增同一对端重连场景，断言旧链路关闭、新链路在线、替换期间无离线推送，并用新链路完成剪贴板同步。

- 验证：corepack pnpm typecheck:node 通过。
- 验证：corepack pnpm test:regressions interconnect 通过：3 个单测文件 16 项与 1 个源码 Electron E2E（18.3 秒）；归档 .artifacts/runs/2026-11-24T09-00-35-988Z-unit 与 .artifacts/runs/2026-11-24T09-00-38-274Z-e2e。
- 验证：eslint 检查 src/main/core/interconnect/service.ts 与 tests/e2e/interconnect.spec.ts 无错误与警告。
- 验证：已查看 interconnect-settings.png：互联服务开关、运行状态、本机名称与证书指纹显示正常，窄宽度无横向溢出；本次未改界面结构与标签。
- 验证：electron-vite build 通过，主进程、预加载与渲染器重新产出。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 257 个资料与插件文件，核验 2146 个程序文件，版本 1.5.11；程序回退与审计收据位于 .artifacts/backups/preview-sync/update-1795511295950。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：按项目空间规范清理 .artifacts/backups/preview-sync 中已消费的 app、new-resources 与更早的 previous-resources 共 14 项、约 6247.9 MiB，保留 27 份 preservation.json 与最近一次完整程序回退 update-1795511295950；清单与结果位于 .artifacts/cleanup-2026-11-24/，清理后 test:preview:resources 再次通过。
- 验证：node scripts/project-maintenance.cjs prepare/check 与 node scripts/check-docs.mjs 通过。

## 2026-11-23 · 发布并核验 TabDo 1.5.10

记录：[release-1.5.10](../../docs/history/entries/2026-11-23-11-release-1.5.10.json)；版本：1.5.10。

- 整合互联服务与互联传输、拆分选词、截图与图片标记的选中拖动/删除/聚光灯笔触、数据目录迁移首帧修复，以及四个既有失败 E2E 的修正。
- 更新 package.json 与 README 基准版本到 1.5.10，changelog.md 新增 1.5.10 条目，记录互联服务、互联传输、拆分选词和图片标记的变化。
- README 补齐互联服务说明与工具分类行，指向设置规范的互联服务章节；其余 README、开发规范、两份教程与历史记录对照当前源码复核，无需其他改动。

- 验证：与本轮未提交改动相关的 18 个单测文件、121 项通过：互联证书/链路/协议、分词、数据目录与启动迁移、窗口尺寸与托盘、临时常驻、内部 preload、工具宿主、悬浮指针、匹配器、内置插件、功能分组、文档与维护脚本；归档 .artifacts/runs/2026-11-23T09-00-25-717Z-unit。
- 验证：tsc --noEmit -p tsconfig.node.json、vue-tsc --noEmit -p tsconfig.web.json 与设置插件 vue-tsc --noEmit 全部通过。
- 验证：源码 Electron E2E 组 A：interconnect、split-words、image-annotation-transform、settings-cleanup、tools-catalog、tools-expanded 通过；image-annotation-interactions 首次冷启动等待 .plugin-host 超过 5 秒失败，单文件重跑通过；归档 .artifacts/runs/2026-11-23T09-01-07-990Z-e2e 与 2026-11-23T09-03-36-681Z-e2e。
- 验证：源码 Electron E2E 组 B：presentation-recorder 与 presentation-synchronization 通过，均未启用本机音频或麦克风；performance-budget 首次冷启动等待网页快开页面超过 5 秒失败，单文件重跑通过，首轮耗时 5184ms 已贴近默认超时；归档 .artifacts/runs/2026-11-23T09-04-12-186Z-e2e 与 2026-11-23T09-07-36-626Z-e2e。
- 验证：按要求未运行全量 E2E，也未运行本轮未涉及的其他 E2E 文件；两个冷启动失败均以单文件重跑确认非功能回归，未改动测试断言或超时掩盖。
- 验证：构建呼叫AI产物、设置插件、工具插件与 electron-vite 主进程输出全部成功；随后 node scripts/sync-portable-preview.cjs 同步 1.5.10，保留 257 个既有资料与插件文件，逐文件核验 2146 个程序文件，回退副本 .artifacts/backups/preview-sync/update-1795425007092。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖。
- 验证：node scripts/check-docs.mjs 通过：38 个文档、262 个本地链接、43 个功能、16 个分类、32 个普通文字指令、16 章教程、77 个步骤，无错误。
- 验证：通过提交及推送 hooks，原子推送 main 与 v1.5.10，提交 f7b37a60d2d539816c7b40e6d0387fdae1ceb178，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/45145283742 的 build 与 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.10 非草稿、非预发布，目标提交为 f7b37a60，已成为最新正式版；发行 id 455203120，published_at 2026-11-23T09:22:16Z。
- 验证：Release 已上传 latest.yml、TabDo-1.5.10-win-x64-setup.exe、对应的 blockmap 与 TabDo-1.5.10-win-x64.zip 四个附件，状态均为 uploaded。

## 2026-11-23 · 互联传输支持关闭系统通知与清空任务记录，并移除剪贴板设置中的全局立即同步入口

记录：[interconnect-notifications-clear-records](../../docs/history/entries/2026-11-23-10-interconnect-notifications-clear-records.json)；版本：未发布。

- 互联服务配置新增 notifications，默认开启；缺失或旧配置按开启处理，显式关闭写入 settings-interconnect。
- 服务内通知统一经过可关闭入口：接收完成、传输失败、配对请求、防火墙等待提示、重试失败和定位文件失败都受该开关控制；关闭后不再弹出系统通知，传输面板与设备状态仍正常更新。
- “互联服务 → 文件传输”新增“系统通知”开关，说明覆盖接收完成、传输失败、配对请求和防火墙等待提示。
- 互联传输进度面板新增“清空记录”：只移除已完成和失败的任务记录，不删除已落盘文件，进行中的任务继续保留；IPC 校验发送者必须是当前面板。
- 剪贴板设置移除全局“立即同步一次”，需要时继续对单台已配对在线设备使用设备行的“同步剪贴板”。
- 同步设置规范、工具清单与历史回归说明，记录通知开关、清空记录和移除全局手动同步的行为。

- 验证：tests/main/interconnectProtocol.test.ts 11 项单测通过，新增显式关闭通知与缺失字段补齐断言；归档 .artifacts/runs/2026-11-23T08-40-59-216Z-unit。
- 验证：tsc --noEmit -p tsconfig.node.json --composite false 与设置插件 vue-tsc --noEmit 通过。
- 验证：源码 Electron E2E tests/e2e/interconnect.spec.ts 通过：设置页通知开关写入并保留关闭值，重新开启恢复；进度面板清空记录后任务数为 0、显示空态、源文件保留；归档 .artifacts/runs/2026-11-23T08-41-14-181Z-e2e。
- 验证：已查看 interconnect-settings-transfer.png、interconnect-progress-done.png 与 interconnect-progress-cleared.png：文件传输卡片通知开关清晰，剪贴板区不再出现“立即同步一次”；清空记录按钮在已完成任务时可点击、清空后禁用，空态文案正常。
- 验证：构建设置插件与 electron-vite 主进程输出后同步免安装预览：node scripts/sync-portable-preview.cjs 报告 2146 个程序文件、保留 257 个资料与插件文件，回退副本 .artifacts/backups/preview-sync/update-1795423720441，版本 1.5.9。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖；预览设置包包含“系统通知”且不再包含“立即同步一次”，主进程包含 interconnect-clear-transfers。
- 验证：node scripts/project-maintenance.cjs prepare/check 与 node scripts/check-docs.mjs 通过。
- 验证：回收本次首次同步与上一轮的程序回退 update-1795423361041、update-1795421022342，仅保留最新一次回退与审计收据。

## 2026-11-23 · 新增“拆分选词”文本取词窗口与剪贴板、悬浮中转、匹配指令入口，并隐藏互联传输进度窗的原生标题栏

记录：[split-words-picker-progress-titlebar](../../docs/history/entries/2026-11-23-09-split-words-picker-progress-titlebar.json)；版本：未发布。

- 新增文本匹配指令“拆分选词”（功能码 split-words，匹配类型 over）：接收选中文字后隐藏宿主并打开独立选词窗口，不新增普通文字入口。
- 拆分选词使用 Intl.Segmenter 智能分词，按空白、标点和换行分开，中文按语义词、英文与数字按整词保留；最多渲染 3000 个词并在截断时提示。
- 选词窗口为无边框独立窗口，顶部标题行可拖动；点选词语后“复制选中”按原文顺序拼接写入剪贴板并登记文本历史（英文和数字之间保留空格，连续中文直接拼接），双击单个词直接复制，支持 Ctrl+A 全选、Enter 复制、Esc 关闭。三处入口复用同一窗口，重复触发时替换正文。
- 剪贴板文本条目在行内“悬浮中转”左侧和右键菜单新增“拆分选词”，只提交当前条目正文，不改动剪贴板历史与选择集。
- 悬浮中转文本条目在删除按钮左侧新增剪刀按钮，只读取所属条目正文；主进程校验发送者、条目标识和文本类型，非法调用明确反馈。
- 新增与 Lucide 线条风格一致的原创图标 split-words.svg / 128px PNG，并登记到 sources.json 与 tools-catalog。
- 互联传输进度窗改为无原生标题栏窗口：顶部标题行作为拖动区域，按钮和列表保持可交互，页面“关闭”按钮继续结束面板；保留专属图标与任务栏身份。
- 同步 README、工具清单、悬浮内容规范、使用教程与应用内教程，补充拆分选词入口、分词规则、快捷键和进度窗拖动说明。

- 验证：新增 tests/main/wordSegments.test.ts，4 项分词单测通过：英文整词与数字、中文顺序、上限截断、空文本；归档 .artifacts/runs/2026-11-23T07-59-20-078Z-unit。
- 验证：node --check 通过 resources/word-picker.js、word-picker-preload.cjs 与 tools-text-float.js；plugin.json 与 sources.json 可正常解析。
- 验证：tsc --noEmit -p tsconfig.node.json --composite false 通过。
- 验证：源码 Electron E2E tests/e2e/split-words.spec.ts 通过：剪贴板行内入口、悬浮中转剪刀入口、文本匹配指令复用同一无边框窗口，点选复制得到 Hello world、连续中文复制得到“拆分”，双击复制得到单词；归档 .artifacts/runs/2026-11-23T08-03-06-993Z-e2e。
- 验证：已查看 clipboard-split-entry.png、relay-split-entry.png 与 split-words-picker.png：两个按钮和剪刀图标可辨认，选中态、计数与复制按钮清晰，窗口无原生标题栏。
- 验证：源码 Electron E2E tests/e2e/interconnect.spec.ts 继续通过；核对 interconnect-progress.png 与 interconnect-progress-done.png，进度窗已无原生标题栏，顶部标题与“关闭”按钮正常；归档 .artifacts/runs/2026-11-23T07-44-54-340Z-e2e。
- 验证：tests/regressions/suites.json 的 floating-relay 分组加入分词单测与拆分选词 E2E，回归说明新增 TX-178。
- 验证：tools-catalog 源码 E2E 首次冷启动等待设置页超过 5 秒失败，立即重跑通过（分类归属、任务栏图标与退出释放未见回归）；tests/renderer/toolFeatureGroups.test.ts 通过，归档 .artifacts/runs/2026-11-23T08-00-22-390Z-e2e 与 2026-11-23T08-00-06-909Z-unit。
- 验证：构建工具插件、设置插件与 electron-vite 主进程输出后同步免安装预览：node scripts/sync-portable-preview.cjs 报告 2146 个程序文件、保留 257 个资料与插件文件，回退副本 .artifacts/backups/preview-sync/update-1795421022342，版本 1.5.9。
- 验证：node scripts/verify-portable-preview.cjs 通过：2145 个程序文件、367 个内置插件文件、11842 个媒体依赖；预览内已检出 icons/split-words.png、split-words.svg、plugin.json 的 split-words 功能与 resources/word-picker.*。
- 验证：node scripts/project-maintenance.cjs prepare/check 与 node scripts/check-docs.mjs 通过（43 个功能、16 个分类、32 个普通文字指令，16 章教程）。
- 验证：回收本轮前两次同步产生的回退载荷 update-1795420045283 与 update-1795420406281，仅保留最新一次程序回退与审计收据。

## 2026-11-23 · 修复截图聚光灯笔触因 GDI+ 交替填充导致清晰区出现镂空的问题

记录：[spotlight-brush-fill-mode](../../docs/history/entries/2026-11-23-08-spotlight-brush-fill-mode.json)；版本：未发布。

- 截图原生的笔触聚光灯用 GraphicsPath 叠加每个采样点的圆与连接四边形；GraphicsPath 默认 FillModeAlternate，重叠胶囊会按奇偶互相抵消，压暗遮罩在笔触内部留下成片镂空。
- 在构建路径前设置 Gdiplus::FillModeWinding，使所有顺时针圆与四边形按绕向求和，重叠区域稳定取并集，笔触内部保持完整清晰区。
- 确认四边形顶点顺序始终为 A-n、B-n、B+n、A+n，与椭圆同向，不会在反向拖动时抵消。

- 验证：截图原生模块重新编译成功（GCC 11.2 + Electron 42.1 头文件），node 可加载并返回 4 个导出；二进制 resources/lib/win/tabdo_screenshot.node 已更新。
- 验证：图片标记的笔触聚光灯不受影响：其 Canvas Path2D 与非零填充保持一致，同一 E2E 继续通过。
- 验证：sync-portable-preview 同步 2142 个程序文件并保留 253 个资料与插件文件，版本 1.5.9，回退副本 .artifacts/backups/preview-sync/update-1795418116714；verify-portable-preview 通过（2141 个程序文件、365 个内置插件文件、11842 个媒体依赖），预览内截图模块更新为 1660059 字节。
- 验证：project-maintenance prepare/check 与 check-docs 通过；回收旧预览程序载荷约 1394MB。

## 2026-11-23 · 修正互联传输窗口与任务栏误用工具图标，并为截图和图片标记的聚光灯增加笔触模式

记录：[interconnect-icon-spotlight-brush](../../docs/history/entries/2026-11-23-07-interconnect-icon-spotlight-brush.json)；版本：未发布。

- 补充 internal-plugins/system/public/icons/interconnect-transfer.png：窗口身份按功能码互联传输查找图标，此前缺少同名 PNG 而回退到工具总图标；进度窗与设备选择窗的标题栏、任务栏图标恢复为互联传输专属图标。
- 图片标记的聚光灯新增框选/笔触模式与三档笔触大小，子菜单复用马赛克的像素布局与圆点样式；笔触沿路径生成胶囊并集，与框选聚光灯共同挖出清晰区域，重叠不重复压暗。
- 图片标记重绘改为先在原图上叠加马赛克与聚光灯，再预留标记层；聚光灯挖孔使用不透明源，避免 destination-out 按半透明 alpha 擦除导致清晰区发灰。
- 笔触聚光灯参与命中、拖动与包围盒：拖动整体平移路径，不提供缩放手柄；框选聚光灯保留八向手柄。颜色与笔触参数子菜单继续对聚光灯隐藏。
- 截图原生模块新增聚光灯子菜单（笔触/框选 + 半径）、路径收集与松手校验、胶囊蒙版压暗、路径命中与整体拖动；涂抹半径复用马赛克预设与圆形光标，框选聚光灯保持八手柄，笔触仅整体拖动。
- 原生聚光灯子菜单按工具栏拖动实时重排，选中元素时只为支持样式参数的标记打开子菜单。

- 验证：resources/tools-floating.js 通过 node --check；图片标记源码 E2E image-annotation-transform 通过：聚光灯笔触沿路径形成清晰带、带外继续压暗，框选聚光灯清晰区保持纯白；归档 .artifacts/runs/2026-11-23T06-58-09-031Z-e2e。
- 验证：同一 E2E 覆盖矩形拖动、八向缩放、橡皮擦与聚光灯叠加、文字选中拖动与 Delete 删除。
- 验证：截图原生模块用 MinGW-w64 g++ 11.2.0 重编译成功，node 可加载并返回 4 个导出；补丁源码包含聚光灯笔触字段、子菜单、路径蒙版与命中分支。
- 验证：新增聚光灯子菜单绘制与命中函数，编译通过；未在真实覆盖层中操作笔触子菜单。
- 验证：build:tools 与设置插件构建通过，工具插件 dist 已包含 icons/interconnect-transfer.png（2187 字节）。
- 验证：关闭预览后 sync-portable-preview 同步 2142 个程序文件并保留 250 个资料与插件文件，版本 1.5.9，回退副本 .artifacts/backups/preview-sync/update-1795417358433；verify-portable-preview 通过（2141 个程序文件、365 个内置插件文件、11842 个媒体依赖）。
- 验证：预览中检出 icons/interconnect-transfer.png、tools-floating.js 的聚光灯笔触逻辑与更新后的截图模块；回收旧预览程序载荷约 1394MB。
- 验证：check-docs 与 maintain:check 通过。

## 2026-11-23 · 图片标记中选中的非笔触标记支持 Delete/Backspace 删除并可撤销

记录：[annotation-delete-key](../../docs/history/entries/2026-11-23-06-annotation-delete-key.json)；版本：未发布。

- 选中标记后按 Delete 或 Backspace 删除当前标记：删除前写入整份历史快照，删除后退出选中态并重绘，可用撤销恢复。
- 拖动或缩放进行中不响应删除键，避免手势中的索引失效；没有选中项时删除键不改变画布。
- 快捷键守卫改为按文字输入框是否可见判断：文字提交后输入框隐藏，即使残留焦点，Delete 与工具快捷键仍作用于画布；输入中则保留原生编辑键。
- 图片标记源码 E2E 增加删除断言：选中文字后按 Delete 数量减一、选中框隐藏，再次按 Delete 不变，撤销恢复数量。
- 仓库教程与应用内教程补充“选中标记后按 Delete 或 Backspace 删除，可撤销”。

- 验证：resources/tools-floating.js 通过 node --check。
- 验证：image-annotation-transform 源码 E2E 通过：文字拖动后按 Delete，标记数从 count 减到 count-1、选中框隐藏；无选中时再次 Delete 数量不变；撤销恢复为 count；归档 .artifacts/runs/2026-11-23T06-20-56-080Z-e2e。
- 验证：同一 E2E 仍覆盖矩形拖动、手柄缩放、橡皮擦与聚光灯叠加、文字选中拖动，均通过。
- 验证：check-docs 与 maintain:check 通过，generated 索引已刷新。
- 验证：设置插件重新构建；sync-portable-preview 同步 2142 个程序文件并保留 249 个资料与插件文件，版本 1.5.9，回退副本 .artifacts/backups/preview-sync/update-1795414992263；verify-portable-preview 通过（2141 个程序文件、364 个内置插件文件、11842 个媒体依赖），预览中检出删除逻辑与新教程文案；回收旧预览程序载荷约 1394MB。

## 2026-11-23 · 修复图片标记文本框选中与文字输入的竞态，以及橡皮擦路径打穿后续聚光灯/马赛克遮罩的问题

记录：[text-race-eraser-spotlight](../../docs/history/entries/2026-11-23-05-text-race-eraser-spotlight.json)；版本：未发布。

- 图片标记的指针按下顺序改为“已有标记命中 > 文字输入 > 新建标记”：文字工具点中已有文本框时先选中并可拖动，不再同时弹出新的输入框；点击空白才按文字工具新建输入框。
- 重绘顺序改为先在马赛克与聚光灯效果落到原图，再合成标记层；橡皮擦只在标记层内按历史顺序擦除，不会擦掉之后才创建的压暗或马赛克遮罩，旧擦除路径不再出现在聚光灯中。
- 新增回归断言：橡皮擦擦除后叠加聚光灯，擦除路径与相邻压暗区域亮度一致；文字工具点击已提交文本框保持输入框隐藏、只显示选中框，并可拖动选中框。
- 同步更新仓库教程与应用内教程：文本框先选中后新建、橡皮擦只作用于标记层。

- 验证：resources/tools-floating.js 通过 node --check。
- 验证：image-annotation-transform 源码 E2E 通过：画笔与橡皮擦后创建聚光灯，擦除路径像素小于 160 且与相邻压暗区域差值小于 8，清晰区域保持纯白；文字工具点击已提交文本框后输入框隐藏、选中框可拖动且标记数不变；归档 .artifacts/runs/2026-11-23T05-58-45-200Z-e2e。
- 验证：image-annotation-interactions 源码 E2E 通过：原“取消文字输入”步骤改在文本框外点击，其余箭头、马赛克、文字与复制断言不变；归档 .artifacts/runs/2026-11-23T06-00-01-463Z-e2e。
- 验证：同步更新 usage-guide 与应用内教程文案，`check-docs` 通过。
- 验证：typecheck:setting 与设置插件 build 通过；sync-portable-preview 同步 2142 个程序文件并保留 247 个资料与插件文件，版本 1.5.9，回退副本 .artifacts/backups/preview-sync/update-1795413846549；verify-portable-preview 通过（2141 个程序文件、364 个内置插件文件、11842 个媒体依赖），预览中检出本轮文字/橡皮擦修复与新教程文案。
- 验证：project-maintenance prepare/check 与 check-docs 均通过；回收旧预览程序载荷约 1395MB，保留最近一次程序回退及各轮 preservation.json 审计收据。
- 验证：首次同步因免安装预览仍在运行被拒绝，未替换任何文件；用户关闭预览后重新同步并核验通过。

## 2026-11-23 · 图片标记的非笔触标记支持选中拖动与手柄缩放，截图聚光灯/框选马赛克可拖动缩放，并恢复未选中工具的选择态

记录：[annotation-transform-select-state](../../docs/history/entries/2026-11-23-04-annotation-transform-select-state.json)；版本：未发布。

- 图片标记为非笔触标记（矩形、椭圆、箭头、马赛克、文字、序号圆圈、聚光灯）增加命中测试：轮廓类只认线条，区域类允许整块命中；按下已命中标记优先进入整体拖动，空白处才新建，减少拖动与放置互相抢占。
- 新增独立选中浮层 #annotation-selection，显示虚框与圆形手柄；矩形、椭圆、聚光灯、框选马赛克和序号提供八向缩放，箭头提供起止端点，文字与涂抹马赛克仅整体拖动，浮层不进入导出画布。
- 图片标记的撤销/重做改为整份历史快照（深度 50），覆盖新增、拖动、缩放与清空；新放置的非笔触标记自动选中，便于立即拖动或缩放。
- 截图原生模块移除马赛克整体跳过命中、按工具禁用聚光灯/序号/荧光笔命中的分支；框选马赛克与聚光灯提供八向手柄，涂抹马赛克/画笔/荧光笔只整体拖动，文字只平移。
- 确认选区后不再强制切换到“拖拽”工具：默认未选中任何绘制工具，处于可拖动、缩放元素和选区的选择态；再次点击当前工具按钮回到该状态。
- 为消除竞争，聚光灯/马赛克工具激活时其内部点击仍用于新建（只认边框）；选择态或其他工具下可整块点选区域标记。选中元素时只为支持样式参数的标记打开子菜单。
- 新增源码 E2E image-annotation-transform 覆盖图片标记的命中、拖动、撤销和手柄缩放，并加入 annotations 回归分组。

- 验证：resources/tools-floating.js 通过 node --check；图片标记源码 E2E image-annotation-interactions.spec.ts 通过（首次运行既有冷启动 flake，复跑通过，归档 .artifacts/runs/2026-11-23T04-28-43-781Z-e2e）。
- 验证：新增图片标记源码 E2E image-annotation-transform.spec.ts 通过：矩形绘制后边线拖动不新增标记，撤销恢复原位，右中手柄放大后边线随之移动；归档 .artifacts/runs/2026-11-23T04-46-13-294Z-e2e。
- 验证：截图原生模块用 MinGW-w64 g++ 11.2.0 与 Electron 42.1.0 头文件重编译成功，node 可加载并返回 startRegionCapture/primeScreenshotFrame/startRegionCaptureWithPrimedFrame/abortLongCapture；二进制 resources/lib/win/tabdo_screenshot.node 已更新。
- 验证：源码覆盖层人工操作：确认选区后工具栏无高亮，处于选择态；矩形工具绘制后可在边线拖动并显示八个圆形手柄；再次点击矩形按钮回到选择态。证据 .artifacts/native/step3-smaller.png、step4-rect-drawn.png、step5-rect-dragged.png。
- 验证：ps1 坐标换算只能精确驱动部分按钮，聚光灯/框选马赛克的拖动缩放未在覆盖层自动化中完成，列为待人工复核项。
- 验证：corepack pnpm build 通过：typecheck、build:call-ai、build:setting、build:tools 与 electron-vite build 均完成，out/ 与设置插件 dist 更新。
- 验证：project-maintenance prepare 生成 3 个索引文件，check 为 0；check-docs 通过：38 个文件、261 个本地链接、42 个功能码/16 个分类/32 个普通入口、16 章 76 步、无错误。
- 验证：sync-portable-preview 同步 2142 个程序文件并保留 238 个资料与插件文件，版本 1.5.9，回退副本 .artifacts/backups/preview-sync/update-1795409674582；verify-portable-preview 通过（2141 个程序文件、364 个内置插件文件、11842 个媒体依赖），预览中检出 annotation-selection 与新教程文案。
- 验证：回收旧预览程序载荷约 1395MB，仅保留最近一次程序回退及各轮 preservation.json 审计收据；清理本轮临时驱动脚本与失败截图，保留 3 张人工复核截图。

## 2026-11-23 · 修复图片标记橡皮擦残留水印、目录迁移后仍显示旧目录与旧日志目录，并调整设置侧栏顺序

记录：[eraser-migration-sidebar](../../docs/history/entries/2026-11-23-03-eraser-migration-sidebar.json)；版本：未发布。

- 橡皮擦改在独立透明标记层上使用 destination-out 擦除，再合成回原图；擦除路径改为加宽圆头折线，半径覆盖荧光笔四倍线宽并留抗锯齿余量，消除边界半透明轮廓、扇贝缺口和虚线残影。
- 迁移成功后，工作进程向重启宿主注入一次性位置 TABDO_DATA_LOCATION_ROOT；启动解析优先使用该位置，首帧设置页、userData/sessionData 与 main.log 立即落到新目录。
- 迁移同时写入锚点位置记录和独立稳定记录 %APPDATA%/TabDo/.data-location.json；锚点记录被移动或清理后回退稳定记录，显式 TABDO_DATA_ROOT 环境保持隔离。失败时不注入一次性位置。
- 宿主启动首行日志记录实际数据与缓存目录、日志目录，迁移后可直接核对。
- 设置侧栏顺序调整：互联服务紧跟呼叫AI，我的数据移到关于之前。
- 数据目录单测补充一次性位置优先与失效报错场景；设置迁移 E2E 增加重启后日志目录断言；图片标记 E2E 增加整段擦除带像素检查与截图。

- 验证：resources/tools-floating.js 与 resources/data-location-worker.cjs 通过 node --check；typecheck:node、typecheck:setting 与变更文件 ESLint 通过。
- 验证：dataLocation 单测 11 项通过；新增一次性位置优先、稳定记录回退与失效目录明确报错。
- 验证：图片标记源码 E2E 通过：荧光笔笔触 12 像素绘制后用橡皮擦整段擦除，擦除带 360×60 区域全部为纯白且画布不透明，截图 eraser-without-watermark.png 人工复核无水印或虚线残影；归档 .artifacts/runs/2026-11-23T03-11-33-300Z-e2e。首次运行出现既有冷启动 .plugin-host 未及时挂载，复跑通过。
- 验证：设置源码 E2E 通过：迁移重启后 userData、sessionData 与 getLogsPath 均指向新目录；general-settings.png 人工核对呼叫AI→互联服务、我的数据→关于的顺序；最终归档 .artifacts/runs/2026-11-23T03-24-18-483Z-e2e。
- 验证：迁移成功路径由一次性位置保证首次启动使用新目录，稳定记录保证后续手动启动在锚点记录缺失时仍能恢复；真实安装版迁移、旧锚点记录缺失与删除原目录后的行为仍需在免安装预览中复核。
- 验证：pnpm build 通过：类型检查、设置插件、工具插件与 electron-vite 主/预加载/渲染器均产出。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 230 个资料与插件文件，逐文件核验 2142 个程序文件，版本 1.5.9；回滚副本 .artifacts/backups/preview-sync/update-1795404370678。
- 验证：node scripts/verify-portable-preview.cjs 通过：2141 个程序文件、364 个内置插件文件、11842 个媒体依赖。
- 验证：预览 app.asar.unpacked/resources/tools-floating.js 检出 destination-out 与扇贝注释，app.asar 检出 TABDO_DATA_LOCATION_ROOT，确认同步程序包含本轮修复。
- 验证：清理上一轮回退载荷 update-1795403752502，释放约 1395MB；保留本轮回退与全部 preservation 审计收据。

## 2026-11-23 · 修复互联传输正常进行时仍弹出防火墙等待提示，并让 KDE Connect 等非 TabDo 接收端也按接收时间落盘

记录：[interconnect-transfer-followup](../../docs/history/entries/2026-11-23-02-interconnect-transfer-followup.json)；版本：未发布。

- 发送文件时，接收方连入载荷端口后立即取消防火墙等待提示；提示计时器回调也会检查接收方是否已连入，避免传输已开始仍误报。
- kdeconnect.share.request 不再声明 creationTime 与 lastModified。KDE Connect 等接收端不会据此还原原文件日期，而是按自身接收时间落盘；TabDo 接收端继续强制使用当前时间。
- 设置规范与工具清单同步说明发送端不再声明原文件时间，以及防火墙提示只在接收方尚未连入时出现。

- 验证：pnpm typecheck:node 通过。
- 验证：源码 Electron E2E tests/e2e/interconnect.spec.ts 通过：新增断言确认 share.request 不含 lastModified 与 creationTime，其余配对、多设备选择、双向传输与面板操作继续通过；归档 .artifacts/runs/2026-11-23T02-46-37-577Z-e2e。
- 验证：防火墙提示时序未纳入自动化：接收方连入后取消计时器、回调内再次检查 accepted，需在免安装预览中观察大文件传输时不再弹出该通知。
- 验证：pnpm build 通过：类型检查、设置插件、工具插件与 electron-vite 主/预加载/渲染器均产出。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 230 个资料与插件文件，逐文件核验 2142 个程序文件，版本 1.5.9；回滚副本 .artifacts/backups/preview-sync/update-1795402107108。
- 验证：node scripts/verify-portable-preview.cjs 通过：2141 个程序文件、364 个内置插件文件、11842 个媒体依赖。
- 验证：清理上一轮回退载荷 update-1795400463694，释放约 1395MB，保留本轮回退与全部 preservation 审计收据；预览 data/legacy、程序与插件不变。

## 2026-11-23 · 优化互联传输的接收时间、目标设备选择、首次连接稳定性、托盘入口与任务面板操作，并把发送与接收记录从设置页移出

记录：[interconnect-transfer-polish](../../docs/history/entries/2026-11-23-01-interconnect-transfer-polish.json)；版本：未发布。

- 接收文件统一使用接收时间作为修改时间，不再沿用发送方通过 lastModified 声明的原文件时间；落点仍按默认文件夹去重避让。
- 文件与图片入口在存在多台已配对且可接收文件的在线设备时弹出目标设备选择窗口；默认设备排在最前并标记，单台设备保持直接发送。选择窗口复用互联传输的图标、任务栏身份与预加载契约。
- 发送前在限定时间内等待链路就绪；首次等待接收方连接超过 6 秒时提示检查 Windows 防火墙，等待上限由 30 秒延长到 60 秒。载荷服务改为等 TLS 套接字写完再结束任务，避免对端收到截断文件。
- 链路层修复两处首次传输不稳定因素：write 返回 false 只代表背压，不再误判为协议包发送失败；双方同时互连时按设备 ID 约定保留同一条链路，避免反复互踢。
- 托盘右键菜单新增“互联传输”，直接打开宿主级传输面板；通过窗口管理器注册回调，避免托盘模块直接依赖互联服务。
- 互联传输面板支持失败的发件任务“重新发起”和已完成文件的“打开位置”；存在失败任务时不自动关闭，手动打开的面板不随任务完成自动关闭。
- 设置页“文件传输”只保留默认接收文件夹与说明，删除发送/接收记录列表及相关样式与格式化函数。
- 新增设备选择窗口、任务重发与文件定位的内部 IPC 与 preload 方法，路径、设备在线状态和文件存在性仍由主进程校验。

- 验证：pnpm typecheck:node 通过；pnpm typecheck:setting（vue-tsc）通过。
- 验证：互联链路、协议与证书单测 3 个文件 15 项通过。
- 验证：源码 Electron E2E tests/e2e/interconnect.spec.ts 通过：覆盖两个真实 TLS 对端、多设备选择窗口点击、发送完成后的“打开位置”、构造 2001 年 lastModified 后确认接收 mtime 为当前时间，以及设置页不再出现传输记录；最终归档 .artifacts/runs/2026-11-23T02-18-53-223Z-e2e。
- 验证：已人工查看 interconnect-progress-done.png：完成态显示方向徽标、设备、文件名、满进度条与“打开位置”，无横向溢出；interconnect-settings.png 与 interconnect-settings-transfer.png 核对文件传输卡片只保留默认接收文件夹和说明。
- 验证：面板截图中的 0 B/s、0% 属于下载载荷前的中间状态，另以完成态截图确认最终样式。
- 验证：pnpm build 通过：类型检查、CallAI 运行时、设置插件、工具插件与 electron-vite 主/预加载/渲染器均产出。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 228 个资料与插件文件，逐文件核验 2142 个程序文件，版本 1.5.9；回滚副本 .artifacts/backups/preview-sync/update-1795400463694。
- 验证：node scripts/verify-portable-preview.cjs 通过：2141 个程序文件、364 个内置插件文件、11842 个媒体依赖。
- 验证：按空间规范清理 14 份更早的纯程序回退载荷，释放约 8369MB；保留最近一次程序回退 update-1795400463694 与全部 preservation 审计收据，预览 data/legacy、程序与插件不变。
- 验证：在预览 resources/app.asar 中检出“选择接收设备”“打开位置”“重新发起”，确认同步程序包含本轮面板与设备选择实现。

## 2026-11-22 · 将 KDE Connect 的剪贴板同步与文件传输能力接入 TabDo 宿主服务，新增“互联服务”设置页与“互联传输”匹配指令

记录：[interconnect-service](../../docs/history/entries/2026-11-22-09-interconnect-service.json)；版本：未发布。

- 新增宿主级互联服务 src/main/core/interconnect：按 KDE Connect 协议版本 8 实现 UDP 1716 发现、TCP 1716–1764 链路、连接发起方作为 TLS 服务端的反向握手、配对与设备信任持久化。只声明剪贴板与文件共享能力，不加载音乐、通知、遥控、短信或 SFTP 插件，不启动桌面守护进程。
- 首次启用时生成 EC 自签名证书，CN 为 32 位设备 ID，私钥与证书保存在资料根 interconnect/；证书重建会清空旧信任。已配对设备保存证书与指纹，后续连接核对 CN 与指纹。
- 剪贴板同步支持文本和图片：本机复制后同步到已配对在线设备，收到远端文本写入宿主剪贴板并登记历史；远端写入期间抑制回声。链路建立时发送 clipboard.connect，设置页提供一次主动同步。
- 文件传输支持发送与接收：接收落盘到可更改的默认文件夹并按同名自动避让，发送与接收通过独立 TLS 载荷连接串行完成；新增独立“互联传输”进度窗与设置页任务列表，显示文件级进度、速度与失败原因。
- 设置侧栏新增“互联服务”页，包含服务开关、设备名称、本机 ID 与证书指纹、默认接收文件夹、自动同步、自动接受配对、设备刷新、配对/取消配对/接受/拒绝、默认设备与最近传输任务。服务默认关闭，由用户主动启用。
- 新增功能码 interconnect-transfer“互联传输”，接收文件、图片、文本匹配与普通入口：文件和图片走文件传输，文本匹配把选中文本登记到剪贴板后主动同步；触发时先广播刷新设备列表，优先使用默认设备或首个已配对在线设备。
- 新增原创“节点与双向箭头”128×128 PNG 图标与 SVG 源文件，更新图标来源清单、工具清单、设置规范和第三方来源说明。
- 新增内部 IPC 与 preload 接口：互联状态读写、保存配置、刷新设备、配对、接受配对、主动同步、选择/打开接收文件夹与状态订阅；状态广播遍历 WebContents，覆盖嵌入与独立设置正文。
- 补充证书、协议、工具函数与反向 TLS 链路单测，以及使用真实 TLS 对端完成配对、剪贴板、双向文件传输和进度窗校验的源码 Electron E2E。

- 验证：tsconfig.node、设置在 internal-plugins/setting/tsconfig.web 下的 vue-tsc 检查通过。
- 验证：完整单测 143 个文件、960 项通过，归档 .artifacts/runs/2026-11-22T13-00-03-320Z-unit；新增证书 3 项、协议与工具 10 项、链路 2 项。
- 验证：修正证书 PEM 在 DER 长度恰好整除 64 时产生空行、导致部分 TLS 栈报“illegal padding”的问题；证书与链路单测连续 5 轮通过。
- 验证：源码 Electron E2E 同批通过 interconnect 与 tools-catalog：真实 TLS 对端完成连接、配对接受、剪贴板同步、服务发送文件、手机发送文件落盘、进度窗与设置页任务列表；归档 .artifacts/runs/2026-11-22T12-58-47-359Z-e2e。进度窗补充功能图标与 Windows 任务栏身份后单独复跑通过，归档 .artifacts/runs/2026-11-22T13-07-36-457Z-e2e。补充“互联传输”文本匹配入口的真实调用与主动刷新后再次通过，归档 .artifacts/runs/2026-11-22T13-14-39-965Z-e2e。
- 验证：已人工查看 interconnect-progress.png 与 interconnect-settings.png：进度窗显示方向、设备、文件名与进度条；设置页设备行、默认设备、同步、取消配对按钮对齐，窄宽度无横向溢出。
- 验证：node scripts/check-docs.mjs 通过：38 个文档、261 个本地链接、42 个功能码、16 个分类、32 个普通文字指令、16 章 76 步。
- 验证：工具清单计数与新增分类同步为 42 个功能码、16 个分类、32 个普通文字指令；tools-catalog E2E 增加 32 条计数与“互联服务”分组断言并通过。
- 验证：连续复跑时出现测试夹具启动失败（主窗口 .plugin-host 未及时挂载、设置开发服务器冷启动）与一次 Vitest worker 异常退出；预热源码服务后最终单测 960 项、E2E 2 项均通过，失败证据保留在 .artifacts/runs/2026-11-22T12-35-44-678Z-e2e、12-32-51-498Z-e2e 与 12-57-13-929Z-unit。
- 验证：完整构建通过：CallAI 运行时、设置插件、工具插件与 electron-vite 主/预加载/渲染器均产出；预加载 Python 资源准备与 presentation 构建无错误。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 data/legacy 224 个文件，核验 2142 个程序文件，版本 1.5.9；最终回滚副本与收据位于 .artifacts/backups/preview-sync/update-1795352971969（前四次 update-1795351192693、update-1795351535094、update-1795351912855、update-1795352559791）。
- 验证：node scripts/verify-portable-preview.cjs 通过：2141 个程序文件、364 个内置插件文件、11842 个媒体依赖；预览内已包含 InterconnectSetting 构建产物、interconnect.png/svg 与 interconnect-progress-preload.cjs。

## 2026-11-22 · 修复四个既有失败 E2E：性能菜单配置、演示音频范围和工具颜色与撤销竞态

记录：[e2e-four-existing-failures](../../docs/history/entries/2026-11-22-08-e2e-four-existing-failures.json)；版本：未发布。

- performance-budget 的根因是 1.5.8 起文字网站默认只启用 Bing，二级菜单在只有一项时不会创建；同时外部桌面焦点切换会让宿主在菜单出现前隐藏。测试在隔离配置中补齐两个启用网站，菜单测量前抑制失焦隐藏并把宿主带回前台，保持原计时和资源断言不变。
- presentation-recorder 取消系统音频与麦克风启用、麦克风选择、音频轨和音频伴随文件断言；保留窗口来源、相机、按键、光标轨迹、暂停恢复、编辑器交接和资源回收。编辑器标题栏按当前独立窗口规范断言没有临时常驻开关，并通过显式关闭验证会话回收。
- presentation-synchronization 取消系统音频、麦克风、WASAPI 脉冲和三路音频对齐，保留真实 WGC 屏幕与相机时间码、物理键鼠事件及暂停恢复映射。测试名称同步去掉双音频描述。
- tools-expanded 修正矩形工具颜色断言：各标记工具独立记忆颜色，矩形未改色时使用默认红色；补充切回画笔后仍为蓝色的校验。手动无效名称校验前等待撤销重新检查落地，避免迟到的列表刷新覆盖输入。
- 同步 tests/regressions/README.md 的 TX-63 与新增 TX-166，说明菜单双网站前提、失焦抑制和演示音频范围调整。
- 本轮只改测试与回归说明，FileRenamer 的临时诊断日志已全部移除，没有遗留产品代码差异。

- 验证：四个修改文件通过 eslint。
- 验证：performance-budget、presentation-recorder、presentation-synchronization、tools-expanded 同批源码 Electron E2E 4 项全部通过，归档 .artifacts/runs/2026-11-22T10-47-57-248Z-e2e。
- 验证：performance-budget 记录 registrations 全为 1、cachedViews 为 0，菜单/面板计时为真实同机对照；presentation-synchronization 的屏幕与相机时间码在 5 个采样点完全一致；presentation-recorder 的 systemAudioPath 与 microphonePath 均为 null。
- 验证：本轮未修改产品行为，不需要重建或同步免安装预览。

## 2026-11-22 · 发布并核验 TabDo 1.5.9

记录：[release-1.5.9](../../docs/history/entries/2026-11-22-07-release-1.5.9.json)；版本：1.5.9。

- 整合唤醒服务、窗口置顶与高亮边框、File Locksmith 文件占用、子组件窗口位置与尺寸记忆、独立窗口首帧、录屏待选状态、快捷键精简和托盘多尺寸 ICO。
- 更新 package.json、README 与 changelog.md 到 1.5.9，补正使用指南和应用内教程中置顶样式面板的折叠时机，并在 README 文件整理分类补充“文件占用”。
- 修复悬浮图片贴合：非可调整原生窗口在非整数 DPI 下会忽略 setSize，改用 setBounds 一次提交位置与尺寸。
- 稳定源码 E2E：悬浮中转不再额外启动设置窗口；指令固定用例为设置页冷启动保留 30 秒；便签尺寸断言按 Windows 非整数 DPI 的 1–3px 不可见边框留出误差。

- 验证：pnpm typecheck、pnpm typecheck:setting 通过；本机未安装全局 pnpm，构建与检查通过 .artifacts/shims 下的 corepack pnpm 执行。
- 验证：完整单测 140 个文件、945 项通过，归档 .artifacts/runs/2026-11-22T09-30-12-953Z-unit。
- 验证：全量源码 Electron E2E 归档 .artifacts/runs/2026-11-22T08-18-32-196Z-e2e：57 项通过、1 项跳过、8 项失败；随后逐项复跑并归档 .artifacts/runs/2026-11-22T08-50-26-103Z-e2e。
- 验证：受本轮改动影响的 all-commands-pinning、clipboard-interactions、file-locksmith、floating-relay、tools-polish 复跑全部通过，归档 .artifacts/runs/2026-11-22T09-23-25-036Z-e2e。
- 验证：用 1.5.8 提交 acac664b 的独立 worktree 复跑同一组 8 项，确认 performance-budget、presentation-recorder、presentation-synchronization、tools-expanded 在发布前即失败；对比后定位并修复 floating-relay、all-commands-pinning、tools-polish 与 clipboard-interactions 受本轮影响的失败。
- 验证：presentation-recorder 复跑到编辑器后因缺少音频轨失败；presentation-synchronization 的 DIAGNOSTIC_TONE 返回 correlation=0、sample=-1，本机音频回环不可用。两项依赖真实音频设备，保留人工验收。
- 验证：tools-expanded 在 1.5.8 基线即失败（本轮停在同一用例的既有颜色断言），performance-budget 在基线同样等待 quick-menu 超时；均非本轮引入，保留后续单独处理。
- 验证：pnpm build 通过；pnpm preview:sync 同步 1.5.9，保留 224 个既有资料与插件文件，核验 2141 个程序文件。收据 .artifacts/backups/preview-sync/update-1795339944490/preservation.json。pnpm test:preview:resources 核验 2140 个程序文件、360 个内置插件文件和 11842 个媒体依赖。
- 验证：查看 tools-image-float.png：悬浮图片窗口为 600×240 原图比例，画面无纵向拉伸或透明留白，右上角复制与关闭按钮完整可见。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 通过（38 个文档、261 个本地链接、41 个功能、16 章教程、76 个步骤）。
- 验证：自动化辅助验证完成后删除 1.5.8 基线 worktree，未改动正式依赖与用户资料。
- 验证：空间收尾：删除根目录临时 HTML 分享包（约 3MB），清理更早一次预览回退载荷（约 1.4GB），保留最新完整回退 update-1795339944490 与全部 preservation.json 收据。
- 验证：通过提交及推送 hooks，原子推送 main 和 v1.5.9，提交 e67231ee6d3b033cdf0f3a26659d0a73a2d75618，远端 main 与标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/45008535985 的 build 和 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.9 非草稿、非预发布，并已成为最新正式版；发行 id 454343513。
- 验证：四个正式附件的大小与 GitHub SHA-256 一致；latest.yml 的版本 1.5.9、安装程序文件名、大小和 SHA-512 核验通过。ZIP 内应用版本为 1.5.9，包含置顶边框脚本、托盘 ICO、文件占用脚本、设置与系统插件页面、npm、npx、Python 运行时、pip.pyz 及必要许可。收据 .artifacts/releases/1.5.9/download-verification.json 与 artifact-content-verification.json。
- 验证：核验完成后回收本轮发行下载与解包副本（约 691MB），保留两份核验收据。

## 2026-11-22 · Windows 托盘改用多尺寸 ICO 并按系统小图标尺寸读取对应帧，改善小尺寸图标边缘模糊

记录：[tray-icon-crispness](../../docs/history/entries/2026-11-22-06-tray-icon-crispness.json)；版本：未发布。

- 新增 resources/icons/tray.ico，包含 16/20/24/32/40/48 六种 PNG 帧；Windows 托盘不再把 512px PNG 交给运行时缩放。
- 16px 与 20px 帧按小尺寸单独加粗轮廓、放宽滚轮并去掉顶部连线与滚轮高光等过细细节；24px 及以上帧保持现有品牌图形。
- windowManager.createTray 在 Windows 分支改用 tray.ico：Electron 通过 GetHICON(SM_CXSMICON) 从 ICO 读取与当前 DPI 匹配的帧；Linux 继续使用原 windows-icon.png，macOS 模板图标不变。
- 新增 tests/main/windowManagerTrayIcon.test.ts 并纳入 branding 回归组，校验 Windows 选择 ICO、其他平台保留 PNG；同步更新回归说明中的品牌图标条目。

- 验证：开始前查看 Git 状态并保留既有未提交内容；已阅读维护流程、改动索引、Bug 台账、设置与工具规范及现有品牌图标记录。
- 验证：确认根因：Electron 的 Tray 在 Windows 调用 nativeImage.GetHICON(GetSystemMetrics(SM_CXSMICON))；非 ICO 的 NativeImage 直接按原图创建 HICON，512px PNG 由系统缩放，导致托盘小图标发虚。ICO 路径会调用 ReadICOFromPath 按请求尺寸读取帧。
- 验证：资产核验：tray.ico 共 6 帧；PowerShell LoadImage 分别请求 16/20/24/32/40/48 像素，GetIconInfo 返回的位图尺寸逐项一致，说明 PNG 压缩帧可用且按尺寸命中。
- 验证：目视对照：生成旧 ICO 20px 帧与新 tray.ico 20px 帧的 12 倍对照图，新帧轮廓更均匀、滚轮可辨识；当前桌面为 1920x1080、125% 缩放，对应托盘 20px 帧。
- 验证：源码预览实测：启动隔离源码预览后打开任务栏“显示隐藏的图标”面板，TabDo 鼠标图标清晰、轮廓与滚轮可辨；截图保存 .artifacts/work/tray-icon/tray-overflow-zoom.png。预览进程随后全部结束。
- 验证：pnpm typecheck:node 通过；新增单测 2 项与既有 windowManagerMacActivation 7 项共 9 项通过。
- 验证：pnpm test:e2e tests/e2e/plugin-cleanup-tray.spec.ts 通过 1 项，使用源码 Electron 与隔离数据，未为 E2E 打包；归档 .artifacts/runs/2026-11-22T07-40-55-644Z-e2e。
- 验证：pnpm build 完成类型检查、设置与工具构建及 electron-vite build；构建产物将 tray.ico 解析为相对 resources 目录的运行时路径。pnpm preview:sync 更新免安装预览，识别 2141 个程序文件并保留 224 个既有资料/插件文件，回退批次 update-1795334259782。
- 验证：pnpm test:preview:resources 通过 2140 个程序文件、360 个内置插件文件、11842 个媒体依赖；预览内 app.asar.unpacked/resources/icons/tray.ico 与源文件 SHA-256 一致，app.asar 内包含该路径引用。未启动预览写入新资料。
- 验证：空间收尾：保留最新回退 update-1795334259782 与各批次 preservation.json 收据，清理更早批次的程序载荷和本轮已消费的渲染脚本/日志，释放约 1.39 GiB；仅保留对照图 compare-20.png 与实际托盘截图 tray-overflow-zoom.png。

## 2026-11-22 · 精简快捷键页并支持取消录制，移除裁剪放大视图，呼叫AI改为居中，文件占用成功提示左对齐

记录：[shortcuts-crop-callai-cleanup](../../docs/history/entries/2026-11-22-05-shortcuts-crop-callai-cleanup.json)；版本：未发布。

- 图片裁剪移除圆形局部放大视图及其样式，保留自由比例框内重新框选、松开结束拖动和空拖入不误报的修复。
- 呼叫AI在直接分离与手动分离两条创建路径都固定为当前显示器居中打开，不再传入触发光标，保留独立尺寸记忆。
- 文件占用成功空态改为左对齐：绿勾与“没有进程占用这些文件”同行，说明文字缩进到标题文字开头。
- 快捷键页移除指令别名页签、映射表格、编辑弹窗和“自定义别名”右键入口，删除对应子组件与类型。
- 快捷键页移除八项旧内置快捷键条目及 updateBuiltinShortcuts 写入接口；宿主继续读取历史 builtinAppShortcutsEnabled 值，已有行为不突变。
- “设置页呼出快捷键”“窗口置顶”“全屏时暂停快捷键”按此顺序排列并统一卡片间距；全屏暂停说明改为暂停所有快捷键。
- HotkeyInput 在录制等待状态再次点击即可取消录制，并新增 stopHotkeyRecording 宿主接口立即清理临时组合键；先接管键盘监听再请求宿主，避免取消后残留前台监听。
- 同步更新使用教程、设置规范、呼叫AI说明、媒体工具说明、回归说明与 Bug 台账。

- 验证：typecheck:node 与 typecheck:setting 通过。
- 验证：改动的源码与 E2E 文件 ESLint 通过；src/main/api/plugin/internal.ts 既有 no-control-regex 报错未由本轮引入。
- 验证：完整单测 139 个文件、943 项通过，归档 .artifacts/runs/2026-11-22T06-50-33-327Z-unit。
- 验证：受影响 E2E 6 项全部通过：call-ai 两项、file-locksmith、host-services、media-batch、settings-cleanup，归档 .artifacts/runs/2026-11-22T06-52-21-984Z-e2e。
- 验证：视觉核对：快捷键页只剩三个页签，三项设置顺序与间距一致且说明为暂停所有快捷键；文件占用成功空态绿勾位于文本行首并与说明对齐；裁剪拖动不再出现圆形放大层。
- 验证：call-ai 专项断言窗口在所属显示器工作区水平、垂直居中，误差小于 8px；settings-cleanup 断言别名和旧内置条目不存在，并通过历史配置继续验证分离快捷键。
- 验证：pnpm build 完成 typecheck、设置与工具构建及 electron-vite build；按用户要求去掉全屏暂停说明中的双引号后重建设置页并再次同步免安装预览，保留 224 个既有资料与插件文件，核验 2140 个程序文件，版本 1.5.8，最新回退批次 update-1795331217116；test:preview:resources 通过 2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。
- 验证：docs:check、pnpm maintain 与 maintain:check 通过；清理本轮前两次预览回退 update-1795326416138 与 update-1795330636142 的程序载荷约 2.72 GiB，保留各自审计收据与最新回退 update-1795331217116。

## 2026-11-22 · 明确 E2E 验证范围：日常只运行受影响的测试，未获许可或无 push 需求时禁止运行全量 E2E

记录：[e2e-scope-rule](../../docs/history/entries/2026-11-22-04-e2e-scope-rule.json)；版本：未发布。

- AGENTS.md 的 Electron E2E 规范新增首条约束：未获得用户明确许可、且当前没有 push、云端构建或 Release 需求时，禁止运行全量 E2E，只运行与本次改动相关的单测和受影响 E2E 文件。
- 开发指南的验证说明同步区分日常改动与发行候选：日常只跑相关测试，推送前才执行完整单测与受影响的源码 E2E。
- 维护流程第 4 步改为按改动范围运行测试，并明确全量 pnpm test / pnpm test:e2e 仅在用户明确要求或推送前执行。

- 验证：docs:check 通过，链接、锚点、工具与教程计数无变化。
- 验证：pnpm maintain 与 maintain:check 通过。
- 验证：本轮只修改仓库规范与维护文档，未改代码、构建产物或随应用分发的教程，无需重建或同步免安装预览。

## 2026-11-22 · 优化区域录制待选状态与录屏窗口高度，修复图片裁剪拖动并增加边沿放大视图，调整置顶样式面板的自动收起时机

记录：[recorder-crop-and-pin-panel](../../docs/history/entries/2026-11-22-03-recorder-crop-and-pin-panel.json)；版本：未发布。

- 区域录制打开时不再预置或恢复 800×600 选区：选择框与宽高输入保持隐藏，工具栏居中在屏幕底部，“开始录制”禁用并显示待选提示；用户拖动后才生成选区并启用确认。
- 录屏子组件首帧高度由 440px 调整为 380px，并在挂载和切换全屏/窗口/区域模式后按头部、参数区实际内容与底部操作栏测量 setExpendHeight，窗口页自动收紧，去除下方留白。
- 图片裁剪在自由/原图比例铺满画面时，框内拖动改为重新框选；指针已在窗口外松开时立即结束拖动，pointerdown 阻止原生图片拖拽，空拖入不再误报“未找到支持的媒体文件”。
- 裁剪框选和四角调整期间在指针处显示圆形局部放大视图，带十字定位线，松开或取消后关闭。
- 通用设置“置顶样式与快捷键”默认收起；点击页面其他设置项不再收起，只在离开通用设置页或滚动到面板完全离开可视区域时折叠，返回本页保持收起。
- 同步更新使用教程、媒体工具说明、设置规范、录屏开发规范、回归说明与 Bug 台账。

- 验证：typecheck:node 与 typecheck:setting 通过。
- 验证：改动的源码与 E2E 文件 ESLint 通过，无新增错误。
- 验证：完整单测 139 个文件、943 项通过，归档 .artifacts/runs/2026-11-22T05-27-45-681Z-unit。
- 验证：tools-recorder-web 源码 E2E 通过：断言全屏页正文高度在 300–420px，切换到窗口录制后继续缩小 40px 以上，并完成真实窗口录制与清理，归档 .artifacts/runs/2026-11-22T05-32-24-662Z-e2e。
- 验证：media-batch 与 recorder-overlay 源码 E2E 通过：自由比例框内重画、放大视图出现与松开关闭、真实裁剪输出、区域待选状态与 420×260 选区录制均正常，归档 .artifacts/runs/2026-11-22T05-33-41-709Z-e2e。
- 验证：host-services 源码 E2E 通过：点击置顶面板外部保持展开，滚动出可视区域自动收起，切换快捷键页后返回仍收起，宿主置顶与边框流程正常，归档 .artifacts/runs/2026-11-22T05-28-33-058Z-e2e。
- 验证：全量 E2E 共 66 项，本轮运行到第 38 项后停止以控制会话时长；期间出现的 clipboard-interactions、floating-pointer、overlay-surfaces 便签选项等失败经单独复跑已通过，归档 .artifacts/runs/2026-11-22T06-03-37-751Z-e2e。floating-relay 与 performance-budget 两次复跑仍失败，分别停在主窗口“临时常驻”按钮缺失和悬浮菜单未出现，均位于本轮未改动的悬浮中转、标题栏与性能模块，属工作区其他未提交改动范围，本轮未处理。
- 验证：视觉核对：录屏截图无右侧底部空白，区域待选截图为无选区且“开始录制”呈禁用外观，裁剪拖动截图中放大视图位于指针处，置顶面板展开截图布局正常。
- 验证：docs:check 通过：38 个文档、261 个本地链接、16 章 76 步，0 错误；pnpm maintain 与 maintain:check 通过。
- 验证：pnpm build 完成 typecheck、设置与工具构建及 electron-vite build；同步免安装预览保留 221 个既有资料与插件文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795326416138；test:preview:resources 通过 2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。
- 验证：清理旧预览回退 update-1795321390543 与 update-1795325922533 的程序载荷约 2.72 GiB，保留各自 preservation.json 审计收据与最新回退 update-1795326416138。

## 2026-11-22 · 从超级面板打开窗口改用面板触发光标，修复内嵌与独立子组件尺寸记忆，并让呼叫AI直接以记住尺寸打开独立窗口

记录：[window-cursor-and-size-memory](../../docs/history/entries/2026-11-22-02-window-cursor-and-size-memory.json)；版本：未发布。

- 超级面板在显示和预装载时记录触发光标，并随启动负载传给主进程；子组件与插件独立窗口首次显示前优先使用该点定位，选择指令后移动指针不再改变打开位置。全局快捷键等其他入口继续使用实时指针。
- 内嵌正文与独立窗口统一按插件名称加功能代码记忆宽度和正文高度；用户拖动主窗口或独立窗口边缘结束后防抖写入，下次打开先按历史尺寸布局。此前所有内置工具共用 system 一个尺寸键，不同子组件会互相覆盖。
- 使用历史尺寸恢复的会话忽略插件挂载时按内容请求的高度，避免录屏等页面的默认高度覆盖用户选择；用户再次拖动边缘后解除保护并更新尺寸。
- 呼叫AI改为宿主直接按独立窗口启动，与设置相同；不再先在内嵌主窗口展开再分离，消除默认大窗口后切换为记住尺寸的闪烁。超级面板和快捷键入口不再为该功能亮出搜索界面，独立窗口创建失败时回退到主窗口模式。
- 独立窗口在等待会话和页面加载前快照本次启动参数，不再在页面加载完成时读取可能被后续启动覆盖的全局参数；修复呼叫AI直接分离时收到设置页功能码而显示空白的问题。
- 同步工具开发规范、插件规范、回归说明 TX-165 与 Bug 台账；补充窗口尺寸记忆单测和尺寸键断言。

- 验证：tsc --noEmit -p tsconfig.node.json 与 tsconfig.web.json 通过。
- 验证：windowSizeMemory、pluginRuntimeNamespace、pluginWindowConfig 与 detachedWindowUpgrade 单测通过；完整单测 139 个文件、943 项通过，归档 .artifacts/runs/2026-11-22T04-16-25-576Z-unit。
- 验证：call-ai、plugin-host-regressions 与 tools-catalog 源码 Electron 专项同时通过：呼叫AI直接独立启动并收到正确功能码，自动分离、手动分离、内嵌工具正文和任务栏图标保持正常，归档 .artifacts/runs/2026-11-22T04-14-39-491Z-e2e。
- 验证：相关源码与用例 ESLint 通过；detachedWindowManager 既有 prettier 警告和 call-ai 用例既有未改调用未改动。
- 验证：docs:check 通过：38 个文档、261 个本地链接、41 个功能、15 个分类、16 章 76 步。
- 验证：生产构建与预览同步通过：保留既有 214 个资料与插件文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795321390543；资源核验通过 2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。
- 验证：人工检查归档截图 call-ai-first-reply.png：呼叫AI独立窗口按默认 650×440 显示，首条消息与回复正常，无空白正文。
- 验证：清理旧预览回退 update-1795316954655 的程序载荷（app、new-resources、previous-resources）约 1.36 GiB，保留其 preservation.json 审计收据与最新回退 update-1795321390543。

## 2026-11-22 · 优化工具子组件与呼叫AI独立窗口的首帧打开逻辑，消除搜索横条和占位标题栏闪烁，并提前并行加载正文

记录：[subcomponent-window-first-frame](../../docs/history/entries/2026-11-22-01-subcomponent-window-first-frame.json)；版本：未发布。

- 分离窗口改为始终隐藏创建，不再沿用 Electron 默认 show=true；标题栏初始化完成后再首次显示，避免先亮出未初始化的搜索条和占位名称。
- 独立标题栏默认隐藏子输入框并清空占位插件名，只在 init-titlebar 初始化事件到达后按宿主状态回填；未显式调用 setSubInput 的插件手动分离后不再凭空出现搜索条。
- 新正文会话在创建窗口前即开始加载插件页面，与标题栏并行；等待标题栏完成且正文首次加载完成后再显示窗口，加载失败或超时使用兜底显示，避免会话长期隐藏。
- 来源窗口在目标独立窗口完成可见交接后再隐藏，覆盖自动分离、手动分离、呼叫AI特权窗口与第三方插件窗口，避免切换过程出现桌面空白间隙。
- 补充 window-detached 可见交接单测，并同步工具开发规范、插件规范和回归说明 TX-164。

- 验证：tsc --noEmit -p tsconfig.node.json 与 tsconfig.web.json 通过。
- 验证：相关源文件与 E2E 用例 ESLint 通过，无新增错误；detachedWindowManager 既有 prettier 警告未改动。
- 验证：完整单测 138 个文件、939 项通过，归档 .artifacts/runs/2026-11-22T03-02-20-803Z-unit。
- 验证：plugin-host-regressions 源码 Electron 专项通过：自动分离、手动分离和第三方插件分离后正文可见，工具搜索占位保留，未调用 setSubInput 的插件标题栏无搜索条且名称为 Host Fixture；直接截取分离标题栏确认无占位名称，归档 .artifacts/runs/2026-11-22T03-07-48-566Z-e2e。
- 验证：call-ai 源码 Electron 两个专项通过，呼叫AI特权窗口首条消息与大流程正常，归档 .artifacts/runs/2026-11-22T03-04-10-754Z-e2e。
- 验证：temporary-residency-switch 源码 Electron 专项通过：常驻工具在其他子组件打开、退出与再次进入后保留原页面和内容，归档 .artifacts/runs/2026-11-22T03-15-56-852Z-e2e。
- 验证：docs:check 通过：38 个文档、261 个本地链接，指令与教程计数一致。
- 验证：electron-vite build 成功后同步免安装预览：保留既有 214 个资料与插件文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795316954655；资源核验通过 2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。
- 验证：清理旧预览回退 update-1795103596568 的程序载荷（app、new-resources、previous-resources）约 1.36 GiB，保留其 preservation.json 审计收据与最新回退 update-1795316954655。

## 2026-11-19 · 让内嵌子组件显示时主窗口可拖动调整大小，并让子组件独立窗口使用自身图标身份

记录：[embedded-window-resize-and-tool-icon](../../docs/history/entries/2026-11-19-08-embedded-window-resize-and-tool-icon.json)；版本：未发布。

- 主窗口新增工具正文可调整模式：显示工具正文时开放边缘缩放，插件视图随窗口宽高重排；返回搜索、刷新或分离正文时恢复标准宽度和固定尺寸。
- 工具调用 setExpendHeight 或宿主调整高度时，保留用户已拖出的宽度，不再强制回到 800。
- 内置子组件分离窗口的标题栏图标改为功能自身图标，与原生窗口图标及 TabDo.Tool.<featureCode> 任务栏身份保持一致，不再显示“工具”插件总图标。
- 工具开发规范补充内嵌子组件缩放规则，以及“分类只用于搜索归类、不得改变窗口标题/图标/任务栏身份”的约束；同步使用指南与应用内教程。
- tools-catalog 源码 E2E 增加主窗口工具模式可调整与分离窗口标题栏功能图标断言。

- 验证：tsc --noEmit -p tsconfig.node.json 与相关文件 ESLint --quiet 通过。
- 验证：完整单测 138 个文件、937 项通过，归档 .artifacts/runs/2026-11-19T13-14-18-530Z-unit。
- 验证：tools-catalog 源码 Electron 专项通过：剪贴板等内嵌正文显示时主窗口 isResizable=true 且可扩宽，所有可见子组件保留功能任务栏图标，分离窗口标题栏图片为功能图标 data URL；归档 .artifacts/runs/2026-11-19T13-14-59-123Z-e2e。
- 验证：重新构建设置插件与 Electron 生产资源后同步免安装预览：保留既有 208 个文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795094180709；资源核验通过 2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。

## 2026-11-19 · 规范子组件与插件窗口的打开位置和大小，并移除全局插件默认高度入口

记录：[window-placement-and-size](../../docs/history/entries/2026-11-19-07-window-placement-and-size.json)；版本：未发布。

- 新增 plugin.json 窗口配置约定：position（cursor/fixed）、resizable、width、height；功能级配置覆盖插件级默认值，缺省为跟随光标且可调整。
- 分离窗口在首次显示前按配置定位：跟随光标时贴近触发位置并在空间不足时翻到左侧或上方，固定窗口在当前显示器居中；不可调整窗口同时禁用标题栏最大化。
- 便签、悬浮图片、图片标记和悬浮中转改为跟随触发光标打开；新便签与上一张重叠时错开。演示编辑器首次显示跟随光标，录屏控制条与截图保持原有固定位置。
- 通用设置“行为”新增“记住子组件窗口大小”，默认开启，仅对可调整窗口生效；内置工具与插件按功能声明默认宽高，关闭记忆后始终使用开发者默认尺寸。
- 移除“行为”中的“插件默认高度”及其内部写入接口；应用不再用全局高度覆盖清单默认值。历史 windowDefaultHeight 数据保留但不应用。
- 内置 system 插件为呼叫AI、剪贴板、识别、重命名、扫码、本地搜索、录屏、批量媒体、网页快开、悬浮与便签等可见功能登记窗口配置；设置插件在插件级声明跟随光标。
- 同步工具开发规范、插件规范、设置规范、悬浮内容规范、使用指南和应用内教程。

- 验证：node typecheck、web vue-tsc 与 internal-plugins/setting vue-tsc 均退出 0。
- 验证：新增 tests/main/pluginWindowConfig.test.ts 覆盖配置归一化、功能级覆盖与光标/居中定位；完整单测 138 个文件、937 项通过，归档 .artifacts/runs/2026-11-19T12-19-54-982Z-unit。
- 验证：settings-cleanup 源码 Electron 专项通过：确认“插件默认高度”已移除、“记住子组件窗口大小”及说明可见，目录迁移与重启保留资料通过；归档 .artifacts/runs/2026-11-19T12-21-08-280Z-e2e。
- 验证：人工检查 terminal-and-behavior-settings.png：行为组仅保留新的窗口大小开关和剪贴板保留天数，开关与标题对齐，说明单行显示，无溢出。
- 验证：floating-pointer 专项首次运行已走通真实鼠标拖动、贴靠收起与解除；解除贴靠后的非整数 DPI 宽度精确断言已改为与相邻检查一致的 2px 舍入容差。后续重跑未稳定命中的原因是测试期间用户正在操作鼠标，原生输入被人工输入抢占，经用户确认不属于代码问题，无需复验。
- 验证：node scripts/check-docs.mjs 通过：38 个文档、261 个本地链接、41 个功能、15 个分类、16 章 76 步。
- 验证：node scripts/project-maintenance.cjs prepare 与 check 均退出 0。
- 验证：重新构建设置插件、工具插件与 Electron 生产资源后，node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview：保留既有 208 个文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795092505049；node scripts/verify-portable-preview.cjs 通过：2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。

## 2026-11-19 · 精简通用设置说明与入口，并让置顶样式面板在点击外部时自动收起

记录：[general-settings-cleanup](../../docs/history/entries/2026-11-19-06-general-settings-cleanup.json)；版本：未发布。

- “打开终端应用”说明改为“触发⌈打开终端⌋指令时使用的终端”，与内置指令名称一致。
- “置顶样式与快捷键”面板支持点击面板外部自动收起；点击标题仍可手动展开或收起，面板内部操作不受影响。
- “置顶时播放声音”说明删去“不再弹出 TabDo 通知”，改为“固定窗口时播放系统提示音”。
- 置顶“快捷键”说明改为“当前窗口置顶的触发快捷键”。
- 移除“行为”中的工具窗口位置，以及“开发者”中的开发者工具位置和内部 API 授权插件入口；宿主继续按既有持久化值或默认值运行，不清空历史数据。
- 同步设置开发规范、使用指南和应用内教程；更新 settings-cleanup 与 host-services 源码 E2E 断言，并修正该用例既有的固定项数量、快捷键输入选择器和设置页冷启动等待。

- 验证：internal-plugins/setting tsconfig.web.json 的 vue-tsc 类型检查通过，修改文件 ESLint 与 Prettier 检查通过。
- 验证：完整单测 137 个文件、930 项通过，归档 .artifacts/runs/2026-11-19T08-01-30-351Z-unit。
- 验证：host-services 源码 Electron 专项通过：置顶面板展开/手动收起后点击面板外部自动收起，提示音与快捷键说明文字可见，原生边框与快捷键流程不受影响。归档 .artifacts/runs/2026-11-19T08-00-46-083Z-e2e。
- 验证：settings-cleanup 源码 Electron 专项通过：内部 API 授权插件、工具窗口位置、开发者工具位置均不存在，终端说明更新，开发者组仅保留关闭 GPU 加速，目录迁移与重启资料保留通过。归档 .artifacts/runs/2026-11-19T07-59-35-754Z-e2e。
- 验证：人工检查 always-on-top-settings.png 与 terminal-and-behavior-settings.png：提示音、快捷键说明换行正常，终端说明与行为分组无溢出，开发者组默认闭合。
- 验证：node scripts/check-docs.mjs、node scripts/project-maintenance.cjs prepare 与 check 通过。
- 验证：重新构建设置插件并 node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 182 个文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795075372494；node scripts/verify-portable-preview.cjs 通过：2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。已清理更旧的预览回退载荷。

## 2026-11-19 · 修正高亮边框按不可见窗口边框定位导致左右和底部偏移的问题

记录：[always-on-top-border-dwm-frame](../../docs/history/entries/2026-11-19-05-always-on-top-border-dwm-frame.json)；版本：未发布。

- 原生边框辅助进程的 GetTargetRect 统一使用 DwmGetWindowAttribute(DWMWA_EXTENDED_FRAME_BOUNDS) 获取窗口可见帧边界，排除左右和底部约 7–8px 的不可见缩放边框；DWM 调用失败时回退 GetWindowRect。
- host-services 源码 E2E 的目标矩形同步改用 DWM 可见边界，确保几何断言检查的是用户实际看到的窗口边缘，而不是包含不可见边框的窗口矩形。
- 同步工具开发规范和 Bug 台账；仅替换随包资源脚本并重新同步免安装预览，无需重新编译主程序。

- 验证：真实记事本窗口对比：GetWindowRect 为 691,205,1534,976，DWM 可见边界为 698,205,1527,969，左右各差 7px、底部差 7px、顶部一致，与用户截图中的偏移量吻合。
- 验证：host-services 源码 Electron 专项通过：以 DWM 目标边界为准，原生边框窗口等待 2.5 秒后仍可见，物理边界偏差不超过 2px，取消置顶后销毁。归档 .artifacts/runs/2026-11-19T06-56-16-827Z-e2e。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 182 个文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795071471097；node scripts/verify-portable-preview.cjs 通过：2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。已清理更旧的预览回退载荷。
- 验证：node scripts/check-docs.mjs、node scripts/project-maintenance.cjs prepare 与 check 通过。

## 2026-11-19 · 将置顶高亮边框改为原生辅助进程事件驱动绘制，并新增边框开关

记录：[always-on-top-native-border](../../docs/history/entries/2026-11-19-04-always-on-top-native-border.json)；版本：未发布。

- 新增随包的 resources/always-on-top-border.ps1：通过 Add-Type 编译原生辅助类，使用 SetWinEventHook 监听目标窗口位置、最小化、销毁和前台事件，使用 UpdateLayeredWindow 分层层窗口绘制圆角边框；移动和缩放由事件同步驱动，不再轮询，消除拖动拖尾。
- 辅助进程按物理像素定位，普通窗口使用 GetWindowRect 贴合左右可见边缘，最大化窗口使用 DWM 可见边界；按目标窗口 DPI 换算边框粗细，支持多显示器与不同缩放比例。
- 重写 alwaysOnTopBorder.ts：按需启动单个辅助进程，通过 stdin 发送 pin/style/unpin/quit；最后一个窗口取消置顶时立即退出进程并释放分层窗口，宿主异常退出由 stdin EOF 触发自清理。
- 新增 alwaysOnTopBorderEnabled 配置与“显示高亮边框”开关：关闭后仍可置顶并播放提示音，只是不绘制边框；重新开启时为仍置顶的窗口补画边框。提示音改由宿主 shell.beep 播放，与边框解耦。
- 同步设置页、preload/类型声明、工具开发规范、设置规范、使用指南、应用内教程、Bug 台账、回归说明和本轮维护记录；重新构建并同步免安装预览。

- 验证：node tsconfig.node 与 internal-plugins/setting/tsconfig.web.json 类型检查通过。
- 验证：完整单测 137 个文件、930 项通过，归档 .artifacts/runs/2026-11-19T06-13-41-568Z-unit；新增边框开关默认值、关闭释放辅助进程和持久化断言。
- 验证：host-services 源码 Electron 专项通过：设置页出现“显示高亮边框”开关，关闭后外观子项隐藏、重新开启恢复；直接固定宿主主窗口，等待 2.5 秒后通过 Win32 枚举原生边框窗口，确认可见且物理边界相对目标窗口偏差不超过 2px，取消置顶后边框窗口销毁。归档 .artifacts/runs/2026-11-19T06-19-07-047Z-e2e。
- 验证：独立验证原生辅助脚本：记事本窗口置顶后边框窗口可见，目标 rect 400,300,1300,1000 时边框 rect 为 396,296,1304,1004；屏幕截图确认绿色圆角边框实际绘制。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 180 个文件，核验 2140 个程序文件，版本 1.5.8，回退批次 update-1795069251539；确认 app.asar.unpacked/resources/always-on-top-border.ps1 物理存在且 19843 字节、保留 UTF-8 BOM。node scripts/verify-portable-preview.cjs 通过：2139 个程序文件、360 个内置插件文件、11842 个媒体依赖。已清理更旧的预览回退载荷。
- 验证：node scripts/check-docs.mjs、node scripts/project-maintenance.cjs prepare 与 check 通过。

## 2026-11-19 · 修复置顶边框只显示片刻以及左右边缘不贴合实际窗口的问题

记录：[always-on-top-border-persistence](../../docs/history/entries/2026-11-19-03-always-on-top-border-persistence.json)；版本：未发布。

- 修复覆盖层隐藏原因：追踪进程输出扁平的 x/y/width/height，覆盖层却按 snapshot.rect 判断有效矩形，首帧后 rect 恒为空，边框随即被隐藏。现在把扁平字段转换为内部矩形，边框在整个置顶期间持续可见。
- 追踪进程启动时声明 Per-Monitor V2 DPI 感知（失败时回退系统 DPI 感知），确保 GetWindowRect 返回物理像素，再由 Electron 转换为 DIP，避免缩放屏幕上左右错位。
- 普通窗口改用 GetWindowRect 贴合左右可见边缘，避免 DWM 可见边界在标准窗口上左右各内缩约 7px；最大化窗口仍回退到 DWM 可见边界，防止不可见缩放边框落到屏幕外。
- host-services 源码 E2E 直接固定宿主主窗口，等待 2.5 秒后断言覆盖层仍可见，并校验覆盖层相对窗口边界偏差不超过 3 DIP；截图前统一释放覆盖层，避免顶层透明窗口影响页面截图。
- 同步工具开发规范、Bug 台账与回归说明，并重新构建、同步和核验免安装预览。

- 验证：node tsconfig.node 类型检查通过；alwaysOnTopService 单测 7 项通过；完整单测 137 个文件、929 项通过，归档 .artifacts/runs/2026-11-19T05-44-55-363Z-unit。
- 验证：host-services 源码 Electron 专项通过：覆盖层固定主窗口后等待 2.5 秒仍可见，坐标与窗口边界偏差不超过 3 DIP；快捷键注册、连续置顶切换、覆盖层登记与释放继续通过。归档 .artifacts/runs/2026-11-19T05-38-59-985Z-e2e。
- 验证：用真实记事本窗口核对了可见边缘与 GetWindowRect/DWM 边界的差异：可见左边缘约 690px，与 GetWindowRect 的 691px 一致，DWM 为 698px，确认普通窗口应使用 GetWindowRect。
- 验证：node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 180 个文件，核验 2139 个程序文件，版本 1.5.8，回退批次 update-1795066796942；node scripts/verify-portable-preview.cjs 通过：2138 个程序文件、360 个内置插件文件、11842 个媒体依赖。已清理更旧的预览回退载荷，保留最新完整回退及各轮 preservation.json 审计收据。
- 验证：node scripts/check-docs.mjs、node scripts/project-maintenance.cjs prepare 与 check 通过。

## 2026-11-19 · 窗口置顶改为可启用总开关，并为置顶窗口增加可配置的外置高亮边框与置顶提示音

记录：[always-on-top-border](../../docs/history/entries/2026-11-19-02-always-on-top-border.json)；版本：未发布。

- 新增 alwaysOnTopBorder 宿主模块：为每个置顶窗口创建透明、点击穿透、置顶的覆盖层，并通过按需启动的 PowerShell 追踪进程同步窗口位置、最小化和关闭状态；边框画在目标窗口外侧，支持系统强调色或自定义颜色、不透明度、粗细与圆角，跟踪进程随取消置顶立即回收。
- 重写 alwaysOnTopService：通用设置 alwaysOnTopEnabled 成为唯一总开关，默认快捷键改为 Shift+T 并支持在快捷键页修改；外观配置与快捷键统一写入 settings-general 的 alwaysOnTop* 字段，注册失败时恢复原组合并回告设置页。取消置顶不再弹出 TabDo 通知，固定窗口时按开关播放系统提示音。
- 通用设置“基础”在“唤醒”之后新增窗口置顶总开关（仅 Windows 显示）；启用后才显示可折叠的边框颜色模式、自定义颜色、不透明度、粗细、圆角、置顶声音和快捷键引导，点击“前往快捷键设置”跳转到快捷键页。
- 快捷键页移除固定 Win+Ctrl+T 的内置项，新增窗口置顶专用卡片，使用 HotkeyInput 修改组合键并显示启用状态；内置快捷键默认值表格不再包含 alwaysOnTop。
- 同步宿主 IPC、preload、设置页类型声明、应用内教程、使用指南、工具开发规范、设置规范、回归说明与本轮维护记录。

- 验证：node tsconfig.node 类型检查通过；internal-plugins/setting/tsconfig.web.json 的 vue-tsc 检查通过。
- 验证：完整单测 137 个文件、929 项通过，归档 .artifacts/runs/2026-11-19T04-54-17-278Z-unit；alwaysOnTopService 7 项覆盖默认 Shift+T、注册占用、关闭注销、快捷键重注册与回退、外观持久化和非法值回退。
- 验证：host-services 源码 Electron 专项通过：设置页“基础”出现窗口置顶总开关，启用后显示并折叠/展开外观子项；快捷键注册、真实前台窗口连续置顶切换、覆盖层登记与释放均通过。归档 .artifacts/runs/2026-11-19T05-04-00-281Z-e2e；截图 always-on-top-settings.png 与 host-services-settings.png 已人工检查，滑块、开关、快捷键行无横向溢出。
- 验证：E2E 曾捕获透明覆盖层页面，确认圆角高亮边框实际绘制；随后将边框改为绘制在目标窗口外侧，避免覆盖层遮挡被置顶窗口的渲染区域。追踪进程额外检查宿主 PID，宿主异常退出后自动结束。
- 验证：源码 Electron、设置插件与 system 插件构建完成；node scripts/sync-portable-preview.cjs 同步到 .local/portable-preview，保留既有 180 个文件，核验 2139 个程序文件，版本 1.5.8，回退批次 update-1795064689622；node scripts/verify-portable-preview.cjs 通过：2138 个程序文件、360 个内置插件文件、11842 个媒体依赖。随后清理更旧的预览回退载荷，保留最新完整回退及各轮 preservation.json 审计收据。

## 2026-11-19 · 收窄唤醒托盘二级菜单留白，并修复文件占用对多层文件夹查询失败与性能问题

记录：[awake-menu-and-folder-locks](../../docs/history/entries/2026-11-19-01-awake-menu-and-folder-locks.json)；版本：未发布。

- 唤醒托盘二级菜单改用普通菜单项和文字 ✓ 表示启用状态，持续时间子项同样不再使用原生 checkbox/radio，避免 Windows 菜单为勾选列预留左侧空白。
- 文件占用不再把文件夹路径直接交给 Restart Manager；文件夹使用 .NET 目录枚举递归展开子目录并跳过重解析点，最多检查 20000 个文件。
- 文件夹内文件按 1024 个一批注册查询；批次遇到拒绝访问时二分拆批定位单个受保护文件，记录有限错误后继续其他批次。直接文件仍逐项查询以保留文件映射。
- 查询结果新增已检查文件数和截断状态；有错误时不再显示绿色的“没有进程占用”成功空态，改为提示部分项目无法检查并保留可读项目的结果。
- 前端显示的 E2E 使用隔离快捷键，避免与用户正在运行的预览实例争用 Win+Ctrl+T；生产快捷键不变。
- 同步 Bug 台账、回归分组、工具清单和模块文档。

- 验证：node tsconfig.node、tsconfig.web 与设置在 internal-plugins/setting/tsconfig.web 下的 vue-tsc 检查通过。
- 验证：system 工具插件与 Electron 主程序重新构建通过。
- 验证：完整单测 137 个文件、925 项通过，归档 .artifacts/runs/2026-11-19T02-02-59-692Z-unit。
- 验证：file-locksmith 源码 Electron 专项通过：同时传入直接文件和包含该文件的两层子文件夹，列出 PowerShell 占用进程、无错误提示，结束进程后回到空态；截图已人工检查，归档 .artifacts/runs/2026-11-19T02-01-02-670Z-e2e。
- 验证：host-services 源码 Electron 专项通过：唤醒二级菜单不含 checkbox/radio，启用后显示“启用唤醒 ✓”；前端显示使用 E2E 隔离快捷键完成连续置顶切换，归档 .artifacts/runs/2026-11-19T02-00-39-190Z-e2e。
- 验证：PowerShell 辅助脚本手工验证：递归文件夹能发现锁进程；2000 个嵌套文件查询返回 scannedFiles=2000，含进程启动约 1.28 秒。
- 验证：node scripts/sync-portable-preview.cjs 最终同步到 .local/portable-preview，保留既有 data/legacy 179 个文件，核验 2139 个程序文件；收据 .artifacts/backups/preview-sync/update-1795054195490/preservation.json。node scripts/verify-portable-preview.cjs 通过：2138 个程序文件、359 个内置插件文件、11842 个媒体依赖。
- 验证：清理更旧的预览回退载荷 update-1795014938900 与 update-1795053828310，保留各自 preservation.json 及最新完整回退 update-1795054195490。
- 验证：文件占用前台扫描超时放宽为 120 秒，用户关闭工具时仍通过会话信号立即取消并结束辅助进程。

## 2026-11-18 · 将 PowerToys 的唤醒、前端显示和 File Locksmith 分别接入宿主服务与文件占用工具

记录：[power-toys-host-services](../../docs/history/entries/2026-11-18-01-power-toys-host-services.json)；版本：未发布。

- 新增宿主级唤醒服务，使用 Electron powerSaveBlocker 保持系统或屏幕唤醒；通用设置“基础”提供开关，托盘右键“唤醒”一级菜单悬停展开启用、保持屏幕点亮和持续时间二级设置。唤醒状态持久化到 settings-general，开启时自动打开托盘图标，关闭托盘图标时同时关闭唤醒。
- 新增宿主级“前端显示”服务，在“快捷键 → 内置快捷键”提供默认关闭的开关；Windows 使用全局 Win+Ctrl+T 切换当前前台窗口置顶，注册失败时保留原设置并回告设置页，不注入窗口标题栏菜单。
- 新增 file-locksmith“文件占用”子组件，接收 1–20 个文件或文件夹匹配；通过独立 PowerShell 辅助进程调用 Restart Manager 列出占用进程，二次确认后结束选中进程，完成后自动重新检查。未采用资源管理器右键菜单集成。
- 同步工具清单、功能分组、首帧高度、插件路由、宿主视图白名单、任务栏图标、来源清单、本地教程、设置说明和维护记录。
- 补充唤醒/前端显示单测、File Locksmith 真实文件锁 E2E 与宿主服务 E2E，并登记 host-services、file-locksmith 回归分组。

- 验证：node tsconfig.node、tsconfig.web 与设置在 internal-plugins/setting/tsconfig.web 下的 vue-tsc 检查通过。
- 验证：node_modules/.bin/vite build internal-plugins/system --config internal-plugins/system/vite.config.mjs 通过，产物包含 file-locksmith.cjs、file-locksmith.ps1、preload.js 与 128×128 PNG 图标。
- 验证：完整单测 137 个文件、925 项通过，归档 .artifacts/runs/2026-11-18T15-20-25-692Z-unit；新增 awakeService 4 项与 alwaysOnTopService 3 项。
- 验证：源码 Electron tools-catalog 通过，覆盖文件占用空态正文、任务栏图标与原页面释放，归档 .artifacts/runs/2026-11-18T15-01-39-360Z-e2e。
- 验证：源码 Electron file-locksmith 与 host-services 在清理未使用 IPC 后复跑通过；真实文件锁被列出，二次确认结束后进程退出并回到“没有进程占用”空态；唤醒托盘二级菜单、托盘图标联动及前端显示真实置顶/取消置顶均通过。归档 .artifacts/runs/2026-11-18T15-15-01-196Z-e2e；截图 file-locksmith-result.png、file-locksmith-empty.png、host-services-settings.png 已人工检查。
- 验证：首次专项归档分别为 .artifacts/runs/2026-11-18T15-04-39-816Z-e2e 与 .artifacts/runs/2026-11-18T15-05-31-060Z-e2e。
- 验证：node scripts/check-docs.mjs 通过：41 个功能码、15 个分类、31 个普通文字指令，16 章教程、76 步，链接与锚点无错误。
- 验证：已人工查看 File Locksmith 结果/空态截图与设置基础分组截图，确认没有明显横向溢出，唤醒描述与开关对齐。
- 验证：node scripts/sync-portable-preview.cjs 最终同步到 .local/portable-preview，保留既有 data/legacy 176 个文件，核验 2139 个程序文件，版本 1.5.8；收据 .artifacts/backups/preview-sync/update-1795014938900/preservation.json。node scripts/verify-portable-preview.cjs 通过：2138 个程序文件、359 个内置插件文件、11842 个媒体依赖。
- 验证：node scripts/project-maintenance.cjs prepare 与 check 通过。
- 验证：清理三份更旧的预览程序回退载荷（update-1794829824863、update-1794833828739、update-1795014497924），保留各自 preservation.json 审计收据及最新完整回退 update-1795014938900。

## 2026-11-16 · 发布并核验 TabDo 1.5.8

记录：[release-1.5.8](../../docs/history/entries/2026-11-16-03-release-1.5.8.json)；版本：1.5.8。

- 整合截图工具栏文字识别入口、文字识别结果页整理、便签跨边缘拖动修复与透明便签修复。
- 整合“按图搜索”更名，以及文字网站和识图引擎初始默认只勾选 Bing。
- 更新 package.json、README 与更新说明，对照源码审校截图说明、工具清单、开发规范、应用内和仓库教程。
- 稳定源码 E2E：键盘撤销/重做后等待 200 毫秒再点击工具栏，避免首个点击被吞；便签右边缘断言等待收展动画完成后再读取最终几何。

- 验证：pnpm typecheck:node、typecheck:web 与 typecheck:setting 通过；本机未安装全局 pnpm，构建与检查通过 corepack pnpm 执行。
- 验证：完整单测 135 个文件、918 项通过，归档 .artifacts/runs/2026-11-16T12-29-57-582Z-unit。
- 验证：源码 Electron 的截图、内置提供商、网页快开和便签四项 E2E 通过，归档 .artifacts/runs/2026-11-16T12-52-47-663Z-e2e。查看 native-screenshot-toolbar.png 确认聚光灯压暗、序号圆圈、荧光笔和新增文字识别图标；查看 ocr-coordinate-selection.png 确认识别页无更换图片和逐行坐标栏，复制结果按钮为中性常态；查看 web-quick-open-light.png 确认只有 Bing 勾选且按钮为“按图搜索”。
- 验证：首轮 E2E 受前台 Edge 全屏视频遮挡，截图像素断言失效；关闭视频后重跑。另发现键盘撤销/重做后的工具栏点击偶发被吞、便签右边缘读到收展动画中间帧，补充等待后两项均通过，未降低产品断言。
- 验证：pnpm build 通过；pnpm preview:sync 同步 1.5.8，保留 176 个现有资料文件，核验 2139 个程序文件。收据 .artifacts/backups/preview-sync/update-1794833828739/preservation.json。pnpm test:preview:resources 核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 与 git diff --check 通过（38 个文档、260 个本地链接、40 个功能、16 章教程、74 个步骤）。
- 验证：pnpm lint 仍报告 CallAiSetting.vue 等本轮未修改文件的既有规则错误与警告，未纳入本次发布范围。
- 验证：通过提交及推送 hooks，原子推送 main 和 v1.5.8，提交 5b74b70cb55e2757cce9de530a7fe2abb7f3a300，远端标签指向同一提交。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/43871938229 的 build 和 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.8 非草稿、非预发布，并已成为最新正式版。
- 验证：四个正式附件的大小与 GitHub SHA-256 一致；latest.yml 的版本、安装程序文件名、大小和 SHA-512 核验通过。ZIP 内应用版本为 1.5.8，插件清单只含“按图搜索”，包含截图原生模块、设置与系统插件页面、npm、npx、Python 运行时、pip.pyz 及必要许可。收据 .artifacts/releases/1.5.8/download-verification.json。
- 验证：核验完成后回收本轮发行下载与解包副本，保留核验收据。

## 2026-11-16 · 按图搜索更名，并将文字网站和识图引擎的初始默认统一为 Bing

记录：[web-quick-open-defaults](../../docs/history/entries/2026-11-16-02-web-quick-open-defaults.json)；版本：未发布。

- 匹配指令“以图搜图”更名为“按图搜索”，同步网站配置界面的图片搜索按钮、插件清单、图标来源和当前文档/教程。
- 初始安装时文字网站只勾选 Bing，百度与 Google 保留为可手动启用的条目；识图引擎只勾选 Bing 识图，Google Lens 默认不勾选。
- 已有配置继续保留用户显式勾选或清空的选择；仅缺少配置字段时使用新的 Bing 默认值。

- 验证：webQuickOpen 单测 5 项通过，新增初始默认只选中 Bing 网站和 Bing 识图引擎的用例。
- 验证：完整单测 918 项通过，归档 .artifacts/runs/2026-11-16T11-55-43-688Z-unit。
- 验证：源码 Electron web quick open 专项通过，归档 .artifacts/runs/2026-11-16T11-48-35-668Z-e2e；验证初始文字网站仅 Bing 勾选、识图引擎仅 Bing 勾选、文本菜单与图片搜索链路正常。
- 验证：pnpm build、pnpm preview:sync 与 pnpm test:preview:resources 通过；版本 1.5.7，保留 175 个现有资料文件，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖。收据 .artifacts/backups/preview-sync/update-1794829824863/preservation.json。
- 验证：核对免安装预览的插件清单和 WebQuickOpen 构建资源均只包含“按图搜索”，不再包含“以图搜图”。
- 验证：node scripts/check-docs.mjs、project-maintenance prepare/check 与 git diff --check 通过；回收上一份 1.46 GB 预览回退，保留最新回退与测试证据。

## 2026-11-16 · 截图工具栏新增文字识别入口，并整理文字识别结果区

记录：[screenshot-ocr-and-recognition-ui](../../docs/history/entries/2026-11-16-01-screenshot-ocr-and-recognition-ui.json)；版本：未发布。

- 原生截图工具栏在长截图前新增“文字识别”图标：按当前选区（含已确认标注）编码 PNG 后关闭覆盖层，回传 ocr 标记，由宿主直接打开文字识别子组件；该路径不写入剪贴板。
- 截图补丁脚本新增 TB_Ocr 枚举、图标数组、提示、点击裁剪和结果字段，并兼容新版 binutils 的导出符号格式。
- 文字识别页移除原始图片说明、图上选文说明、新图片提示、翻译方向说明、更换图片按钮和“文字坐标与逐行结果”折叠栏。
- 复制结果与复制译文恢复常态，所有按钮在悬停和按下时使用主题强调色；图上选中文字卡片出现后自动滚动到结果区视觉中心。
- 修复共享图标清单回归：文字识别图标不再写入 actions，避免悬浮内容页查找不存在的 #ocr 按钮后中断初始化，导致便签透明。
- 修复收起便签跨边缘拖动：释放时重新判定最终贴靠，拖到另一边缘后继续收起，不再停留在展开态并卡在边缘。
- 同步截图说明、工具开发规范、应用内教程和仓库教程。

- 验证：135 个单测文件、916 项测试通过，归档 .artifacts/runs/2026-11-16T10-29-22-368Z-unit。
- 验证：源码 Electron 同时运行 builtin-providers 与 native screenshot 专项 2 项通过，归档 .artifacts/runs/2026-11-16T10-31-12-483Z-e2e；覆盖识别页移除的文本与入口、复制按钮常态/悬停色、选中卡片居中，以及截图工具栏文字识别关闭覆盖层、交付 data URL 且不写入剪贴板。
- 验证：查看 ocr-coordinate-selection.png 和 ocr-translation-result.png，确认原始图片栏无多余说明、选中卡片居中、复制结果按钮常态为中性色且悬停按钮显示强调色；查看 native-screenshot-toolbar.png 确认新增图标可见。
- 验证：长截图连续性首轮读取超长剪贴板位图得到 0×0，改为直接解码原生返回的 base64 长图后通过；工具栏悬停点击偶发未切换，复跑通过，未降低产品断言。
- 验证：node scripts/check-docs.mjs 通过（38 个文档、260 个本地链接、40 个功能、16 章教程）；project-maintenance prepare/check 通过；tsc 与 vue-tsc 通过。
- 验证：重建 .local/portable-preview：本地 pnpm build 通过，使用 electron-builder --dir 产出未打包程序树；最后的 winCodeSign 解压因当前用户无符号链接权限失败，但程序树、app.asar 与内置插件已完整生成并用作预览基线。
- 验证：pnpm preview:sync 通过：程序文件 2139 项，data/legacy 原有文件 0 项，版本 1.5.7。pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖。
- 验证：使用独立临时数据根启动打包成品，主进程和子进程正常运行，随后结束并清理；.local/portable-preview 的 data/legacy 仍为空。
- 验证：首次手动启动预览出现旧版更新迁移提示；原因是重建基线缺少 resources/app-update.yml。补充与 electron-builder publish 配置一致的 app-update.yml 后，预览按便携版检查更新，不再弹出迁移提示。
- 验证：针对便签透明问题复现打包预览：页面抛出 Cannot set properties of null (setting 'innerHTML')，body 缺少 data-kind。移除共享 actions 中的 ocr 后再次打开便签，data-kind 为 text，纸张背景为 rgb(243, 240, 189)，标题栏和正文恢复。
- 验证：源码 Electron 便签专项通过，归档 .artifacts/runs/2026-11-16T11-21-03-229Z-e2e；剪贴板专项通过，归档 .artifacts/runs/2026-11-16T11-21-38-672Z-e2e。tools-polish 首次在剪贴板标签可见性处超时，未复现为便签问题。
- 验证：floating-pointer 真实系统鼠标 E2E 通过，归档 .artifacts/runs/2026-11-16T11-32-49-239Z-e2e；新增左侧收起色签拖到右边缘后 data-edge=right、data-dock=collapsed、宽度不超过 22 且完全位于工作区内的断言。
- 验证：floatingPointer 单测 14 项通过；新增收起色签拖离左边缘后在右侧释放、最终收起为右侧色签的用例。
- 验证：第二次 preview:sync 保留 174 个现有资料文件，验证 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖。
- 验证：便签跨边缘拖动修复后重新构建主进程并执行 preview:sync，保留 174 个现有资料文件，验证通过；收据 .artifacts/backups/preview-sync/update-1794828849532/preservation.json。
- 验证：回收本轮下载并解压的 MinGW 工具链、固定提交源码副本、打包暂存 dist 和更旧预览回退，共约 5.09 GB；保留预览、最新程序回退、构建日志与测试证据。

## 2026-11-14 · 发布并核验 TabDo 1.5.7

记录：[release-1.5.7](../../docs/history/entries/2026-11-14-02-release-1.5.7.json)；版本：1.5.7。

- 发布呼叫AI的已有 Python 脚本入口、依赖检查、产物回执及网页资料来源列表。
- 对照源码审校 README、开发指南、呼叫AI规范、应用内和仓库教程及当轮记录，并更新版本和更新说明。

- 验证：pnpm test --maxWorkers=2 完整单测 135 个文件共 915 项通过。归档 .artifacts/runs/2026-11-14T06-02-59-341Z-unit。
- 验证：pnpm typecheck、pnpm typecheck:setting 和 pnpm build 通过。
- 验证：呼叫AI及本地教程源码 Electron 3 项通过。查看插件截图，脚本产物链接和回复末尾的网页来源均完整可见。归档 .artifacts/runs/2026-11-14T06-04-09-087Z-e2e。
- 验证：免安装预览 1.5.7 已同步，6834 个现有资料文件逐文件核验一致，程序及依赖资源核验通过。收据 .artifacts/backups/preview-sync/update-1794636429663/preservation.json。
- 验证：发布前 pnpm maintain、pnpm maintain:check、pnpm docs:check 和差异检查通过。
- 验证：通过提交及推送 hooks，原子推送 main 和 v1.5.7，远端标签解析为 e8e672188ed8574836056306710ad5fc16e1ab24。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/43565181989 的 build 和 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.7 为最新正式版。
- 验证：四个正式附件的大小与 GitHub SHA-256 一致。latest.yml 的版本、安装程序文件名、大小和 SHA-512 核验通过。ZIP 内应用版本为 1.5.7，并核对本轮呼叫AI改动、主程序、预加载、内置插件、npm、npx、pip 与必要许可。收据 .artifacts/releases/1.5.7/download-verification.json。
- 验证：回收程序暂存和旧程序回退 29913 个文件、1376656161 字节，清理发行下载、解包副本及临时核验材料共 30 个文件、1036922623 字节。保留最新程序回退、资料及发行核验收据。预览清理审计 .artifacts/cleanup-2026-11-14/release-1.5.7-preview.json。

## 2026-11-14 · 呼叫AI使用网页资料时在回复末尾列出来源

记录：[call-ai-web-sources](../../docs/history/entries/2026-11-14-01-call-ai-web-sources.json)；版本：未发布。

- 网页搜索开启时，通过内部指令让模型把实际使用的搜索、抓取和搜索 MCP 来源列在最终回复末尾，按网址去重，使用可点击的网页标题链接。
- 同步呼叫AI规范、应用内教程和仓库教程。

- 验证：呼叫AI相关单测 20 项通过，归档 .artifacts/runs/2026-11-14T05-52-55-176Z-unit。本地构建通过。
- 验证：首轮网页来源断言通过，后续长回复窄窗口场景遇到开发页重载并未通过，归档 .artifacts/runs/2026-11-14T05-50-58-711Z-e2e。呼叫AI及本地教程完整复跑 3 项通过，归档 .artifacts/runs/2026-11-14T05-53-09-328Z-e2e。
- 验证：查看插件 WebContentsView 截图 call-ai-web-sources.png，来源标题和网页链接显示在正文末尾。教程专项复跑通过并查看 tutorial-call-ai-web-sources.png，新增来源说明完整可见，归档 .artifacts/runs/2026-11-14T05-55-15-285Z-e2e。
- 验证：免安装预览 1.5.6 已同步，6834 个现有资料文件逐文件核验一致。pnpm test:preview:resources 通过，覆盖 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖。收据 .artifacts/backups/preview-sync/update-1794635608956/preservation.json。
- 验证：清理已消费程序暂存与旧程序回退，共 29913 个文件、1376650894 字节。保留最新程序回退、核验收据及测试证据。清理审计 .artifacts/cleanup-2026-11-14/call-ai-web-sources-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-13 · 呼叫AI直接运行已有 Python 脚本并返回产物回执

记录：[call-ai-python-script-and-receipts](../../docs/history/entries/2026-11-13-11-call-ai-python-script-and-receipts.json)；版本：未发布。

- run_code 接受已有 Python 脚本路径和参数，在同一内置解释器中检查声明的依赖并加载额外库，沿用安装授权、命令超时与会话回收。
- 明确结果目录、工作目录及环境变量，返回进程输出、已登记文件名、绝对路径、字节数和未登记路径。
- 已有脚本可能在同一路径改变，请求批准模式逐次确认。内联代码保留按完整参数复用批准的入口。

- 验证：呼叫AI相关单测 4 个文件共 29 项通过，归档 .artifacts/runs/2026-11-13T13-54-18-364Z-unit。类型检查、本地构建和 call-ai 回归分组清单通过。
- 验证：源码 Electron 初次发现测试局部变量重名，修复后更新旧纯文本断言为 JSON 回执，并用空格分隔正文中的中文文件名以匹配现有链接规则。最终 2 项通过，归档 .artifacts/runs/2026-11-13T13-58-10-573Z-e2e。
- 验证：直接查看插件 WebContentsView 截图 call-ai-python-approval.png 和 call-ai-python-receipt.png。审批按钮、中文和带引号的参数可见，长路径可横向滚动，实际结果链接在正文原位，未生成项无链接。
- 验证：免安装预览 1.5.6 已同步，6834 个现有资料文件逐文件核验一致。收据 .artifacts/backups/preview-sync/update-1794578377098/preservation.json。pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体依赖文件。
- 验证：清理已消费程序暂存及旧程序回退，共 29913 个文件、1376650511 字节。保留最新程序回退、全部保留收据及测试归档。审计 .artifacts/cleanup-2026-11-13/call-ai-python-script-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-13 · 分析呼叫AI生成动画时的重复推理和工具试错

记录：[call-ai-agent-token-analysis](../../docs/history/entries/2026-11-13-10-call-ai-agent-token-analysis.json)；版本：未发布。

- 对照用户提供的动画任务思考记录，核对呼叫AI的工具参数、Python 执行方式、额外库、产物登记、回复渲染和模型用量传递。
- 提出明确代码交付与运行验证边界、复用同一 Python 启动方式、返回产物收据及按需选用回复图示的建议。本轮为分析，未修改产品行为。

- 验证：静态核对当前源码及呼叫AI文档。未运行附件中的代码，未执行产品测试，未同步免安装预览。

## 2026-11-13 · 发布并核验 TabDo 1.5.6

记录：[release-1.5.6](../../docs/history/entries/2026-11-13-09-release-1.5.6.json)；版本：1.5.6。

- 整合呼叫AI的首轮代理连接、模型超时续跑、额外库管理和剪贴板截图路径。
- 整合剪贴板上栏拖动、中转按钮状态与截图和图片文件多选。
- 核对 README、模块规范、两份本地教程、更新说明及维护记录。

- 验证：pnpm run test --maxWorkers=2 通过，135 个文件共 915 项。归档 .artifacts/runs/2026-11-13T12-56-41-882Z-unit。
- 验证：pnpm typecheck、pnpm typecheck:setting 和 pnpm build 通过。
- 验证：呼叫AI两项和剪贴板一项源码 Electron 回归通过，归档 .artifacts/runs/2026-11-13T12-54-06-695Z-e2e。同次运行发现本地教程仍按旧的 15 章断言。对齐现有 16 章及末尾导航并等待宿主和设置就绪后，教程回归通过，归档 .artifacts/runs/2026-11-13T12-57-36-546Z-e2e。查看教程中的剪贴板章节截图，拖动窗口及图片批量操作说明完整。
- 验证：对照源码复核发布范围、两份教程及用户可见说明。pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。
- 验证：本地免安装预览 1.5.6 同步及资源核验通过。同步前后 6834 个资料文件一致。收据 .artifacts/backups/preview-sync/update-1794574708443/preservation.json。
- 验证：通过提交及推送 hooks，原子推送 main 和 v1.5.6。远端标签解析为 1e5207e026ccc89aec131355b2a3ab9960f29241。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/43430393624 的 build 和 publish 均成功。https://github.com/DwenChen/TabDo/releases/tag/v1.5.6 为最新正式版。
- 验证：四个正式附件的大小与 GitHub SHA-256 一致。latest.yml 的版本、安装程序文件名、大小和 SHA-512 核验通过。ZIP 内应用版本为 1.5.6，核对主程序、预加载、宿主页面、内置插件、呼叫AI运行时、npm、npx、pip 与许可文件。收据 .artifacts/releases/1.5.6/download-verification.json。
- 验证：回收已消费预览暂存和旧程序回退 29913 个文件、1376645346 字节，并清理本轮发行下载及解包副本 5 个文件、735189478 字节。保留最近一次程序回退、全部资料收据及发行核验记录。

## 2026-11-13 · 修复剪贴板上栏拖动、中转图标和图片多选

记录：[clipboard-titlebar-and-image-selection](../../docs/history/entries/2026-11-13-08-clipboard-titlebar-and-image-selection.json)；版本：未发布。

- 按功能码限制剪贴板上栏输入框宽度，右侧空白可拖动窗口。
- 悬浮中转图标保持中性色，多选计数与复制、粘贴共用强调色，保留转交状态。
- 截图和纯图片文件组可一起选择、批量复制及拖出，使用各自文件路径。

- 验证：相关单测 4 个文件共 31 项通过，归档 .artifacts/runs/2026-11-13T12-33-33-100Z-unit。pnpm typecheck 通过。
- 验证：源码 Electron 回归通过，归档 .artifacts/runs/2026-11-13T12-36-28-152Z-e2e。原生鼠标从搜索框右侧空白拖动窗体，验证输入、图标颜色、混合图片勾选、两张图悬浮、原生拖放及系统文件剪贴板的双路径。前三轮在主窗口或设置正文就绪前超时，改为定位实际主宿主并等待设置正文。
- 验证：首版截图显示了中性色图标与灰色计数。按反馈恢复与复制、粘贴一致的计数颜色。最终端到端归档 .artifacts/runs/2026-11-13T12-40-14-971Z-e2e，核对 clipboard-header.png 和 clipboard-mixed-images.png。搜索框右侧留白，两条图片均选中，中转图标为中性色，三个数量角标共用主题色。
- 验证：pnpm build 与角标调整后的 pnpm build:tools 通过。
- 验证：最终免安装预览同步后 6834 个资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794573780812/preservation.json。pnpm test:preview:resources 核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：两次同步的已消费暂存及旧回退共清理 59826 个文件、2753282431 字节。保留最终同步的程序回退、两份资料核验收据与测试归档。审计 .artifacts/cleanup-2026-11-13/clipboard-titlebar-and-image-selection-preview.json 和 .artifacts/cleanup-2026-11-13/clipboard-titlebar-and-image-selection-badge-preview.json。

## 2026-11-13 · 呼叫AI为匹配的剪贴板截图添加文件路径

记录：[call-ai-clipboard-image-path](../../docs/history/entries/2026-11-13-07-call-ai-clipboard-image-path.json)；版本：未发布。

- 剪贴板截图本身没有文件路径。图片匹配后在呼叫AI当前会话目录保存截图原始字节，并显示可打开和悬停查看路径的待发送附件。
- 复用现有文件附件提交链，提供商请求携带图片路径，视觉模型还会收到内联图片。退出会话后清理截图副本。

- 验证：相关单测 4 个文件共 34 项通过，归档 .artifacts/runs/2026-11-13T12-08-47-365Z-unit。包含格式错误不写文件及关闭时拒绝迟到附件并清理。
- 验证：pnpm typecheck:node、pnpm typecheck:setting、pnpm build 和 pnpm docs:check 通过。
- 验证：首轮源码 Electron 在网页检索后等待发送控件超时，归档 .artifacts/runs/2026-11-13T12-07-04-122Z-e2e。第二轮已通过截图附件悬停、磁盘字节及实际模型载荷断言，旧重试断言因同时匹配图片和网页链接失败，已收窄至目标网页链接。归档 .artifacts/runs/2026-11-13T12-09-19-833Z-e2e。
- 验证：最终源码 Electron 两个用例通过，归档 .artifacts/runs/2026-11-13T12-10-42-216Z-e2e。验证关闭聊天后截图文件被清理。
- 验证：检查插件 WebContentsView 截图 call-ai-clipboard-image-path.png。附件位于输入框上方，文件图标、移除按钮和换行显示的完整路径均清楚可见。
- 验证：免安装预览 1.5.5 同步后 6830 个资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794571969254/preservation.json。pnpm test:preview:resources 核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理本轮程序暂存和旧程序回退，共 29913 个文件、1376641157 字节。保留最新回退、核验收据及测试归档。审计 .artifacts/cleanup-2026-11-13/call-ai-clipboard-image-path-preview.json。

## 2026-11-13 · 呼叫AI首轮模型请求沿用宿主代理

记录：[call-ai-first-model-connection](../../docs/history/entries/2026-11-13-06-call-ai-first-model-connection.json)；版本：未发布。

- 本地预览日志记录 12 次 OpenAI Chat 超时，均在 10541 至 10639 毫秒时失败，且没有 HTTP 响应头或模型事件。耗时符合 Node fetch 默认建连时限。原模型传输绕过 Electron 代理配置。
- 呼叫AI的三个模型协议复用 Electron 的网络栈和当前代理配置。启动时先登记已保存的代理，再进入设置初始化的异步步骤。请求等待代理生效后发送，保留流式空闲、停止和完成标记处理。

- 验证：相关单测 7 个文件共 44 项通过，归档 .artifacts/runs/2026-11-13T10-01-53-219Z-unit。核对 call-ai 回归分组。
- 验证：源码 Electron 两个用例通过，归档 .artifacts/runs/2026-11-13T10-00-44-853Z-e2e。新窗口打开不预发模型请求，发送首条消息后代理仅收到一次流式请求。现有端到端回归同时通过。
- 验证：检查从插件 WebContentsView 直接捕获的 call-ai-first-reply.png。首条提示和完整回复均可见，回复完成后输入框可见。
- 验证：pnpm typecheck、pnpm build、pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。
- 验证：免安装预览 1.5.5 同步完成，6824 个原有资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794564233157/preservation.json。pnpm test:preview:resources 核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理已消费的程序暂存与旧程序回退，共 29913 个文件、1376628816 字节。保留最新回退、核验收据、测试归档和既有工具链及历史下载。审计 .artifacts/cleanup-2026-11-13/call-ai-first-model-connection-preview.json。

## 2026-11-13 · 呼叫AI查看和选择清理额外库，并诊断模型超时

记录：[call-ai-library-management-and-timeout-diagnostics](../../docs/history/entries/2026-11-13-05-call-ai-library-management-and-timeout-diagnostics.json)；版本：未发布。

- 在运行时与额外库下按 Node.js 和 Python 展示库名与版本，支持勾选清理与按运行时全清，并沿用原生确认。
- 使用 npm 卸载直接依赖；按 pip 安装记录清理所选发行包，保留共用文件。
- 修复收到完成帧后仍等待网关关闭连接的问题。区分本地空闲超时、上游 HTTP 超时及传输中断，失败日志记录响应阶段和时长。

- 验证：在现有免安装预览使用用户授权的已保存 deepseek-flash 配置发送固定连通性文本，约 20 秒内观察到完整 OK 回复。桌面操作随后被用户停止。
- 验证：现有预览与默认安装日志缺少可归因的超时记录。该次请求证明当时模型可用，历史间歇性超时的具体来源仍待复现。
- 验证：相关单测 7 个文件共 61 项通过，归档 .artifacts/runs/2026-11-13T09-10-15-340Z-unit。覆盖三种协议的未关闭响应体和 Python 清理的共享、脚本、逗号及越界路径。
- 验证：pnpm typecheck、pnpm typecheck:setting、pnpm build、pnpm docs:check 和 call-ai 回归分组清单通过。
- 验证：首轮源码 Electron 已通过包列表、取消、实跑 npm 卸载和全清断言，后续长正文回归等待超时，归档 .artifacts/runs/2026-11-13T09-11-44-026Z-e2e。随后两次完整复跑通过，归档 .artifacts/runs/2026-11-13T09-16-00-325Z-e2e 和 .artifacts/runs/2026-11-13T09-19-35-704Z-e2e。
- 验证：检查最终归档直接捕获的 call-ai-library-selection.png 与 call-ai-model-timeout.png。两个运行时分组分明，库名和版本未截断，选中数量和两种清理操作可见；本地空闲超时来源及续跑提示在原正文下方完整显示。
- 验证：本地免安装预览 1.5.5 已同步，6823 个已有资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794561282051/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理已消费程序暂存与旧程序回退，共 29913 个文件、1376624989 字节。保留最新回退、核验收据和测试归档。审计 .artifacts/cleanup-2026-11-13/call-ai-library-management-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-13 · 呼叫AI保留超时前进度并独立等待长工具

记录：[call-ai-timeout-recovery](../../docs/history/entries/2026-11-13-04-call-ai-timeout-recovery.json)；版本：未发布。

- 原实现只提交成功轮次的上下文，模型超时会丢失已完成的工具步骤。模型超时后保留本窗口的任务、完整工具调用及结果和已收到的回复正文。
- 模型请求从固定 120 秒总时限改为连续 120 秒无流事件时中止。脚本默认 120 秒，可明确指定 1 至 900 秒。MCP 工具支持进度续期。
- 聊天区分别显示等待模型和执行工具，超时提示引导同窗继续。同步呼叫AI规范及两份教程。

- 验证：呼叫AI和提供商协议相关单测 6 个文件共 54 项通过，归档 .artifacts/runs/2026-11-13T08-14-00-230Z-unit。回归分组 call-ai 的单测与 E2E 列表已核对。
- 验证：最终源码 Electron 回归通过，归档 .artifacts/runs/2026-11-13T08-19-03-224Z-e2e。验证长工具等待、模型本地空闲超时、同窗续跑上下文和持续流事件刷新计时。前两轮分别修正了续跑断言匹配过早的工具调用及悬停提示和尾段排版之间的竞态。
- 验证：查看最终归档中的 call-ai-tool-wait.png 与 call-ai-model-timeout.png。执行状态在当前任务下方、停止按钮可见；超时后原正文留在提示上方，输入框恢复可编辑，续跑文案完整可见。
- 验证：pnpm typecheck、pnpm build 和 pnpm docs:check 通过。
- 验证：免安装预览已同步为本地 1.5.5，259 个现有资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794558020091/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理本轮已消费的程序暂存及旧程序回退，共 29913 个文件、1376616028 字节。保留最新回退、资料核验收据及测试归档。清理审计 .artifacts/cleanup-2026-11-13/call-ai-timeout-recovery-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-13 · 发布并核验 TabDo 1.5.5

记录：[release-1.5.5](../../docs/history/entries/2026-11-13-03-release-1.5.5.json)；版本：1.5.5。

- 发布呼叫AI正文产物链接和附件粘贴修复。
- 审校 README、开发与发布规范、呼叫AI规范、两份教程及更新说明，更新版本号与用户可见说明。

- 验证：pnpm test --maxWorkers=2 通过，135 个文件共 906 项。归档 .artifacts/runs/2026-11-13T06-00-14-334Z-unit。
- 验证：pnpm typecheck、pnpm typecheck:setting 和 pnpm build 通过，日志位于 .artifacts/releases/1.5.5/。
- 验证：源码 Electron 呼叫AI回归通过，归档 .artifacts/runs/2026-11-13T06-05-18-832Z-e2e。首次运行的截图粘贴夹具受宿主文件剪贴板影响，改为独立设置文件剪贴板替身并使用完整 PNG 后通过。
- 验证：查看源码截图。绝对路径原位显示为文件链接，首次引用附有定位图标。输入框同时显示粘贴文件和截图，原文字保留。
- 验证：pnpm preview:sync 与 pnpm test:preview:resources 通过。免安装预览已更新至 1.5.5，核对 2138 个程序文件、353 个内置文件和 11842 个运行依赖。同步前后 259 个现有资料文件一致，包含配置和已安装插件。收据 .artifacts/backups/preview-sync/update-1794549918142/preservation.json。
- 验证：发布前通过 pnpm maintain、pnpm maintain:check、pnpm docs:check、改动源码格式检查和 Git 差异检查。保留 hooks，原子推送 main 和 v1.5.5，远端标签解析为 827eb4ba02ba83349aee2211ac028331bce5b417。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/43377235241 的 build 和 publish 均通过。https://github.com/DwenChen/TabDo/releases/tag/v1.5.5 已发布为最新正式版。
- 验证：重试下载后，四个正式附件的大小与 GitHub SHA-256 均一致。latest.yml 中版本、安装程序名称、大小及 SHA-512 核对通过。ZIP 内应用版本为 1.5.5，设置、工具入口、图标、Node.js、npm、npx、Python、pip 和许可文件均存在。收据 .artifacts/releases/1.5.5/download-verification.json。
- 验证：回收已消费的预览暂存和被替代的回退载荷，共 29913 个文件、1376610393 字节。保留最新程序回退与全部资料收据。
- 验证：回收 6 个发行下载、重复下载和解包副本，共 1123968217 字节。保留测试原件、在用工具链、既有资料和发行核验收据。清理收据位于 .artifacts/releases/1.5.5/。

## 2026-11-13 · 呼叫AI在原位置链接产物并支持粘贴附件

记录：[call-ai-artifact-path-and-paste](../../docs/history/entries/2026-11-13-02-call-ai-artifact-path-and-paste.json)；版本：未发布。

- 将正文直接输出的已登记产物绝对路径替换为原位链接，并让模型先交付产物再说明内容。
- 右键粘贴与键盘粘贴接入待发送附件，沿用路径去重和附件数量限制，并支持剪贴板截图和普通文本。

- 验证：相关单测 4 个文件共 27 项通过，归档 .artifacts/runs/2026-11-13T05-46-04-213Z-unit。call-ai 回归分组与双份教程一致性已核对。
- 验证：最终源码 Electron 回归通过，归档 .artifacts/runs/2026-11-13T05-46-46-991Z-e2e。验证已登记绝对路径的原位链接与重复引用、文件打开与定位、真实右键事件走附件分支、Ctrl+V、附件去重、图片粘贴事件和系统文本粘贴。早期用例修正了 native 模块的单测替身和测试剪贴板参数后复验通过。
- 验证：查看插件截图 call-ai-artifact-path.png 和 call-ai-paste-attachments.png。文件链接位于交付说明和内容标题之间，完整路径不占正文，重复引用只保留链接。输入框保留原文字，文件与截图都显示为可移除附件。
- 验证：pnpm build、pnpm docs:check 和 git diff --check 通过。
- 验证：已同步本地免安装预览 1.5.4，259 个现有资料文件前后一致。资料保留收据 .artifacts/backups/preview-sync/update-1794548827276/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理本轮程序暂存和被替代的回退载荷，共 29913 个文件、1376607434 字节。保留最新程序回退、全部资料保留收据和既有独有证据。审计 .artifacts/cleanup-2026-11-13/call-ai-artifact-path-and-paste-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-13 · 呼叫AI将生成文件集成到对应回复正文

记录：[call-ai-artifacts-in-reply](../../docs/history/entries/2026-11-13-01-call-ai-artifacts-in-reply.json)；版本：未发布。

- 产物发布后进入承载后续正文的助手条目，正文中的文件名和明确的产物链接就地提供打开及定位操作。
- 未在正文找到匹配的产物保留在同一条回复末尾，文件打开和定位继续使用会话登记标识。
- 同步呼叫AI规范和两份教程，新增 TX-149 回归覆盖。

- 验证：call-ai 回归分组已核对。相关单测 4 个文件共 27 项通过，归档 .artifacts/runs/2026-11-13T04-34-32-832Z-unit。
- 验证：最终 pnpm test:e2e tests/e2e/call-ai.spec.ts --workers=1 通过，归档 .artifacts/runs/2026-11-13T04-38-13-158Z-e2e。覆盖粗体和普通文件名、Markdown 链接、批量及脚本产物、键盘打开和文件夹定位。中间一次复跑因批量截图依赖滚动位置失败，改为显式滚动并等待目标进入可见区后通过。
- 验证：查看源码插件截图 call-ai-reply-artifacts.png 和 call-ai-guide.png。正文里的两个产物及相邻定位图标与原列表对齐，其余三个产物在同一条回复末尾，应用内教程第 5 步完整可见。
- 验证：pnpm build、pnpm docs:check 和改动源码 Prettier 检查通过。
- 验证：免安装预览已同步至本地 1.5.4。首次同步的工具调用在替换前超时，后台重跑成功，255 个现有资料文件前后一致。收据 .artifacts/backups/preview-sync/update-1794544975910/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个媒体运行依赖文件。
- 验证：清理两次同步的纯程序暂存及被替代的回退载荷，共 57719 个文件、2598261229 字节。保留本次回退、历次资料保留收据、既有测试证据、工具链和下载参考材料。审计 .artifacts/cleanup-2026-11-13/call-ai-artifacts-in-reply-preview.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-12 · 发布并核验 TabDo 1.5.4

记录：[release-1.5.4](../../docs/history/entries/2026-11-12-04-release-1.5.4.json)；版本：1.5.4。

- 交付呼叫AI正文排版与设置、文件搜索右键与拖放、演示变焦倍速和光标等优化。
- 对照候选源码审校 README、开发与发布规范、仓库教程、应用内教程及更新说明。两份教程同步注明两个倍速滑块的范围与默认值。
- 沿用 1.5.3 的版本标签触发流程。完整单元回归在本地运行，云端保留文档、维护和类型检查以及 Windows 打包。

- 验证：pnpm test --maxWorkers=2 通过，135 个文件共 906 项。归档 .artifacts/runs/2026-11-12T03-57-43-997Z-unit。
- 验证：pnpm typecheck 与 pnpm typecheck:setting 通过，日志位于 .artifacts/releases/1.5.4/。
- 验证：5 项源码 Electron E2E 通过，覆盖呼叫AI、文件搜索、录制前控制条、演示光标、变焦片段倍速与 MP4 导出。归档 .artifacts/runs/2026-11-12T03-59-04-910Z-e2e。
- 验证：查看该归档中的呼叫AI图示、公式、代码与窄窗口底部截图，正文尾段可见。文件搜索深浅主题菜单底色不透明，悬停与键盘焦点可区分。摄像头关闭态保留深浅主题底色。演示编辑器深色窄窗口和浅色窗口中的两条倍速滑块均显示 0.25×，录制光标在 1× 与 5× 截图中清楚可见。
- 验证：pnpm build、pnpm preview:sync 与 pnpm test:preview:resources 通过。免安装预览已更新到 1.5.4，核对 2138 个程序文件、353 个内置文件与 11842 个运行依赖文件。同步前后 255 个资料文件一致，包含配置和已安装插件。资料保留收据位于 .artifacts/backups/preview-sync/update-1794456233494/preservation.json。
- 验证：回收已消费的预览暂存和旧程序回退，共 29913 个文件、1376606402 字节。保留最新程序回退和全部资料保留收据。另回收已归档且内容相同的 29 个测试副本、1776022 字节。清理收据位于 .artifacts/releases/1.5.4/。
- 验证：发布前通过 pnpm maintain、pnpm maintain:check、pnpm docs:check 和 Git 差异检查。保留 hooks，原子推送 main 与 v1.5.4，远端标签解析为 bbca4a795c8fdbf7e519facbf48fbf5e6d55d877。
- 验证：云端 https://github.com/DwenChen/TabDo/actions/runs/43152955934 的 build 与 publish 均通过，作业步骤确认没有单元回归。Windows 打包的 npm、npx 和 pip 版本命令为成功条件。https://github.com/DwenChen/TabDo/releases/tag/v1.5.4 已发布为最新正式版。
- 验证：下载并核对四个正式附件的大小和 GitHub SHA-256。latest.yml 中版本、安装程序名称、大小及 SHA-512 与附件一致。ZIP 内核对应用 1.5.4、设置及内置工具入口、图标、呼叫AI运行时与许可。收据为 .artifacts/releases/1.5.4/download-verification.json。
- 验证：回收 5 个发行下载与解包副本，共 735162106 字节，保留验证与清理收据。剩余 .artifacts 主要为测试原件约 2720 MiB、备份与收据约 1539 MiB、在用工具链约 1213 MiB、既有下载约 570 MiB 和上游参考约 181 MiB。

## 2026-11-12 · 文件搜索支持拖出文件，右键菜单项恢复强调色

记录：[file-search-drag-hover](../../docs/history/entries/2026-11-12-03-file-search-drag-hover.json)；版本：未发布。

- 文件搜索结果复用宿主原生文件拖放入口。拖动普通行传递该项，拖动已勾选行传递全部勾选项。
- 右键菜单的鼠标悬停与键盘焦点使用主题浅强调底色，保留不透明弹层。

- 验证：源码 Electron 文件搜索专项通过，使用真实指针手势核对单项、多选和未勾选行经宿主拖放接口传递的文件路径，并回归右键、键盘及实际文件剪贴板。归档 .artifacts/runs/2026-11-12T03-28-08-239Z-e2e。
- 验证：打开 file-search-menu-light.png 和 file-search-menu-dark.png，确认悬停项有主题色背景，文字清晰且弹层不透出正文；方向键焦点也有强调底色。核对 file-search-results.png 中结果行和批量复制反馈。
- 验证：pnpm docs:check、回归分组清单和差异检查通过。
- 验证：pnpm build、pnpm preview:sync 与 pnpm test:preview:resources 通过。255 个既有资料、配置和插件文件前后一致，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。收据 .artifacts/backups/preview-sync/update-1794454252409/preservation.json。
- 验证：清理已消费的程序暂存和被替代的程序回退，共 29913 个文件、1376606401 字节。保留最新程序回退与历次保留收据。审计 .artifacts/cleanup-2026-11-12/file-search-drag-hover-program-cleanup.json。
- 验证：同步收尾执行 pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check。

## 2026-11-12 · 演示变焦片段的两个倍速滑块最低档调至 0.25×

记录：[presentation-zoom-quarter-speed](../../docs/history/entries/2026-11-12-02-presentation-zoom-quarter-speed.json)；版本：未发布。

- 统一下限从 0.5× 改为 0.25×，用于视频倍速、镜头动画倍速及项目值校验。默认 1×、最高 4×、步进 0.25×。

- 验证：25 项演示时间轴和视觉效果单测通过，覆盖 0.25× 项目值与成片时间换算。归档 .artifacts/runs/2026-11-12T02-52-23-058Z-unit。
- 验证：源码 Electron 专项验证两个滑块到达最低档、保存、撤销重做、实际 0.25× 视频播放及 MP4 音视频时长。归档 .artifacts/runs/2026-11-12T02-52-25-108Z-e2e。
- 验证：打开 zoom-rates-light.png 和 zoom-rates-dark-narrow.png，确认两项均显示 0.25×，最左档位的手柄、标题和数值在正常与深色窄窗口中均可见。
- 验证：教程、回归分组清单和差异检查通过。
- 验证：pnpm build、pnpm preview:sync 和 pnpm test:preview:resources 通过，255 个原有资料、配置与插件文件前后一致。核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。收据 .artifacts/backups/preview-sync/update-1794452092633/preservation.json。
- 验证：清理已消费的程序暂存和被替代的程序回退，共 29913 个文件、1376602269 字节。保留最新程序回退及历次资料收据。审计 .artifacts/cleanup-2026-11-12/presentation-zoom-quarter-speed-program-cleanup.json。
- 验证：同步收尾执行 pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check。

## 2026-11-12 · 演示变焦片段可独立设置视频倍速和镜头动画倍速

记录：[presentation-zoom-rates](../../docs/history/entries/2026-11-12-01-presentation-zoom-rates.json)；版本：未发布。

- 变焦侧栏复用共享滑块，两个倍速均为 0.5–4×，步进 0.25×，默认及重置为 1×。
- 视频倍速作用于变焦覆盖区间，与录屏片段倍速相乘。预览进度、视频、声音、字幕和导出共享成片时间映射，保留剪辑时间轴坐标。
- 镜头动画倍速调整二维与三维变焦的进入和退出，沿用相邻镜头连接。项目保存、片段复制和撤销重做沿现有编辑模型运行。

- 验证：25 项演示时间轴和视觉效果单测通过，归档 .artifacts/runs/2026-11-12T02-26-59-717Z-unit。
- 验证：源码 Electron 专项通过，验证两项默认值、分别保存、连续撤销重做、单个录屏片段内实际 2× 播放、成片进度时长和 MP4 音视频时长。调整测试的导入入口、自动保存等待、滑块值读取和原始视频选择器后复跑通过。归档 .artifacts/runs/2026-11-12T02-34-56-686Z-e2e。
- 验证：实际检查插件可见区截图 zoom-rates-light.png 和 zoom-rates-dark-narrow.png。两个滑块的标题、数值、轨道和手柄都可见，使用侧栏原有滚动布局。
- 验证：pnpm docs:check、回归分组清单及差异检查通过。
- 验证：全量单测首轮 904 项通过，图片格式及大型预览归档两项在并行运行时超时。相关两个文件降低并发复跑全部 30 项通过。归档 .artifacts/runs/2026-11-12T02-31-32-607Z-unit 和 .artifacts/runs/2026-11-12T02-38-30-900Z-unit。
- 验证：pnpm build、pnpm preview:sync 和 pnpm test:preview:resources 通过。254 个原有资料、配置与插件文件前后一致，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。收据 .artifacts/backups/preview-sync/update-1794451228613/preservation.json。
- 验证：清理本轮已消费的程序暂存和被替代的程序回退，共 29913 个文件、1376612660 字节。保留最新程序回退与历次资料保留收据。审计 .artifacts/cleanup-2026-11-12/presentation-zoom-rates-program-cleanup.json。
- 验证：同步收尾执行 pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check。

## 2026-11-11 · 微调高倍率光标，撤销调速轨道，补齐摄像头悬浮预览关闭态底色

记录：[presentation-preview-polish](../../docs/history/entries/2026-11-11-07-presentation-preview-polish.json)；版本：未发布。

- 录制光标随镜头小幅增大，实际倍率每增加 1×，屏幕尺寸增加基准尺寸的 6%，5× 时约比完全补偿时大 24%。
- 撤销上一轮调速按钮、轨道、预览和导出时间映射以及项目字段，恢复原有分割与片段倍速行为，移除调速轨教程。
- 摄像头菜单的悬浮预览关闭态在指针移开后继续使用浅灰主题底色，深色主题使用对应底色。

- 验证：23 项演示时间轴和视觉效果单测通过。归档 .artifacts/runs/2026-11-11T15-22-17-882Z-unit。
- 验证：源码 presentation-controls 专项通过。打开 floating-preview-disabled.png 和 floating-preview-disabled-dark.png，确认指针离开时浅色菜单有浅灰底，深色菜单有可辨认的深灰底，状态文字保持居中。归档 .artifacts/runs/2026-11-11T15-23-18-939Z-e2e。
- 验证：源码 presentation-cursor-zoom 专项通过。使用 1×、5× 实际预览的灰底像素确认光标略微增大，检查变焦撤销重做及原有工具栏。打开 cursor-1x.png 和 cursor-5x.png，光标热点都位于灰色区域中央。归档 .artifacts/runs/2026-11-11T15-25-27-517Z-e2e。
- 验证：首轮源码专项分别遇到悬停提示等待和预览画布初始化超时。后续修正测试的画布等待及文字光标测量阈值，两个专项分别复跑通过。
- 验证：教程校验、回归分组清单和差异检查通过。
- 验证：pnpm build 通过。等免安装预览退出后执行 pnpm preview:sync，248 个原有资料、配置与插件文件前后一致。收据 .artifacts/backups/preview-sync/update-1794410887580/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。
- 验证：清理本轮已消费的程序暂存和被替代的程序回退，共 29913 个文件、1376601961 字节。保留最新程序回退和历次资料保留收据。审计 .artifacts/cleanup-2026-11-11/presentation-preview-polish-program-cleanup.json。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check、pnpm docs:check 与 git diff --check。

## 2026-11-11 · 演示编辑器新增顶层调速曲线并补偿高倍率录制光标尺寸

记录：[presentation-speed-curve](../../docs/history/entries/2026-11-11-06-presentation-speed-curve.json)；版本：未发布。

- 播放工具栏在自动添加变焦和分割之间加入调速。顶层轨道从 1× 开始，支持纵向调整控制点、横向选择区间并设置 0.5–4× 固定倍速，选区两端自动平滑衔接。
- 调速曲线保存到项目并纳入撤销和重做。预览媒体按瞬时倍速播放。导出使用统一时间映射采样视频、画面效果和音频，保留片段的编辑位置。
- 按实际镜头倍率补偿录制光标和点击效果的图形尺寸，保留画面中的热点位置。

- 验证：pnpm typecheck、pnpm docs:check、回归分组清单和差异检查通过。
- 验证：pnpm test 通过，135 个文件、906 项。归档 .artifacts/runs/2026-11-11T14-53-37-737Z-unit。
- 验证：源码 Electron 专项通过。验证调速轨置顶、点拖动、区间 2×、单次撤销和重做、项目自动保存、媒体实际以 2× 播放及 MP4 音视频时长。归档 .artifacts/runs/2026-11-11T14-53-33-613Z-e2e。
- 验证：打开实际插件可见区截图 cursor-1x.png、cursor-5x.png、speed-curve-selection.png 和 speed-curve.png。5× 时色块明显放大，文字光标热点仍在同一位置且高度接近 1×；调速位于录屏轨上方，区间表单和高亮可辨认，应用后平台两侧平滑衔接。早期专项修正了自动保存等待、媒体定位断言和截图目标。
- 验证：pnpm build 与 pnpm preview:sync 通过。已有配置、资料与插件共 232 个文件前后一致。收据 .artifacts/backups/preview-sync/update-1794408998593/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。
- 验证：清理本轮已消费的程序暂存和上一次纯程序回退，共 29913 个文件、1376598703 字节。保留本轮程序回退和历史资料保留收据。审计 .artifacts/cleanup-2026-11-11/presentation-speed-curve-preview-program-cleanup.json。
- 验证：源码专项复跑通过，追加窄窗向下拖至低于 0.6×。打开 speed-curve-narrow.png 和 speed-curve-narrow-dark.png，确认较窄窗口中曲线、控制点、高亮及倍速输入均可见，深色主题的调速区域未被裁切。归档 .artifacts/runs/2026-11-11T15-02-42-128Z-e2e。
- 验证：交付收尾执行 pnpm maintain、pnpm maintain:check、pnpm docs:check 与 git diff --check。

## 2026-11-11 · 呼叫AI即时排版完整 Markdown 块，修复长回复后段公式未渲染

记录：[call-ai-streaming-math](../../docs/history/entries/2026-11-11-05-call-ai-streaming-math.json)；版本：未发布。

- 移除整条回复共用的公式预算。KaTeX 输出更紧凑的 MathML，重复公式共用计算结果，页面分帧添加公式。无效或过大的单个公式保留源码。
- 生成期间合并增量，在同一 Worker 中复用已经排版且语义不变的 Markdown 前缀。正文追加已完成的段落、公式和代码块，未定型的末块仍显示原文。
- 保留长回复滚动和末尾可见性验证，覆盖结束前排版、末尾公式、代码节点复用和单式失败。
- 密集公式回复跳过离屏段落布局，减少窗口缩放重排。框线类公式保留 KaTeX HTML 外观。

- 验证：本地 Worker 夹具两批生成 600 个重复公式，再追加末尾公式。首批已有 320 个排版位置，未闭合 Python 块仍保留在末块。重复公式只生成一份 MathML。
- 验证：pnpm test 通过，135 个文件共 904 项。归档 .artifacts/runs/2026-11-11T09-47-10-754Z-unit。
- 验证：源码 Electron 首轮确认 603 个有效公式全部显示，但缩到窄窗后翻页操作超时。加入密集回复离屏布局后，重新执行呼叫AI回归通过。归档 .artifacts/runs/2026-11-11T09-49-46-086Z-e2e。
- 验证：在最后一批送达前断言已有 320 个公式、完整代码块及未闭合围栏原文；追加后验证代码节点复用、末尾有效式和错误式独立处理。普通与 520px 窄窗口均验证翻到末尾。
- 验证：打开当轮 call-ai-long-formula-tail.png 和 call-ai-bottom-narrow.png 检查。行内式、带框的独立式及表格式可见，末段和输入框未被裁切。
- 验证：pnpm typecheck、pnpm build:tools、pnpm docs:check、回归分组清单和差异检查通过。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 与 git diff --check 通过。
- 验证：确认旧预览退出后执行 pnpm preview:sync，免安装预览已更新。203 个现有资料文件前后一致，配置与插件均保留。收据 .artifacts/backups/preview-sync/update-1794391149882/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件及 11842 个运行依赖文件。
- 验证：清理本轮程序暂存及已被替代的旧程序回退，共 29913 个文件、1376611572 字节。保留最近一次回退和历次保留收据。审计 .artifacts/cleanup-2026-11-11/streaming-math-preview-program-cleanup.json。
- 验证：同步后 pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-11 · 呼叫AI合并正文中的 SVG、代码和 HTML，修复翻页空白与搜索菜单透底

记录：[call-ai-inline-svg-and-file-menu](../../docs/history/entries/2026-11-11-04-call-ai-inline-svg-and-file-menu.json)；版本：未发布。

- 移除交互图表工具、执行 Worker 和原提示词。SVG 图示及静态 HTML 按顺序显示在同一条正文内，SVG 可通过原生对话框导出。
- 对话只在正文区滚动，修复空排版替换可见正文，避免流式文本的尾部空白制造空白页。
- 文件搜索右键菜单改用不透明的主题弹层底色。把界面及影响界面的功能改动的视觉检查写入开发规范。

- 验证：pnpm test 通过，135 个文件共 904 项，归档 .artifacts/runs/2026-11-11T09-09-31-460Z-unit。
- 验证：呼叫AI和文件搜索的最终源码 Electron 回归均通过，归档 .artifacts/runs/2026-11-11T09-14-15-990Z-e2e。验证混合回复顺序、SVG 文件实写、静态 HTML 清洗、长回复和纯 HTML 回复的末段可见，以及深浅菜单背景和焦点文字。
- 验证：实际打开当轮截图查看。call-ai-inline-reply.png 中图示、箭头和代码相邻；call-ai-bottom.png 与 call-ai-bottom-narrow.png 中末段和输入框可见；file-search-menu-light.png 与 file-search-menu-dark.png 中实色菜单遮住下方文件行，焦点项可读。
- 验证：首次运行遇到原生菜单用例选中了尚未完成排版的旧节点，深色用例也未切换到工具页媒体主题。调整等待和主题测试夹具后复验通过。实际检查深色截图后，保持焦点文字使用主题正文色。
- 验证：pnpm build 和 pnpm docs:check 通过。成品主进程包含 SVG 导出路由，移除交互图表工具及旧导出路由。
- 验证：pnpm preview:sync 已更新免安装预览（1.5.3）。200 个现有资料文件前后一致，保留配置及已安装插件。收据 .artifacts/backups/preview-sync/update-1794388576206/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。
- 验证：清理本轮已消费暂存和已替代的纯程序回退，共 29914 个文件、1376218280 字节。保留最新回退、历次收据、独有测试证据、原工具链和参考资料。审计 .artifacts/cleanup-2026-11-11/inline-svg-menu-preview-program-cleanup.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-11 · 修复呼叫AI长回复收尾时卡顿和无法翻页

记录：[call-ai-long-reply-scroll](../../docs/history/entries/2026-11-11-03-call-ai-long-reply-scroll.json)；版本：未发布。

- 回复流式期间显示原文，单条回复结束后由可终止的 Worker 排版 Markdown、代码和公式。限制排版输入和生成标记体积，失败或超限保留完整正文。
- 滚动跟随按帧合并，用户向上阅读时保留位置。对话正文可聚焦并使用翻页键。
- 剪贴板和呼叫AI共用原有 Highlight.js 供应商代码，通过模块导入。

- 验证：对合成回复测量 KaTeX 扩张，约 3.8 万字符的 600 个公式单独生成约 308 万字符标记。
- 验证：pnpm test 通过，135 个测试文件共 904 项。归档 .artifacts/runs/2026-11-11T08-34-22-781Z-unit。
- 验证：呼叫AI和内置剪贴板源码 Electron 两项回归通过。含 600 个公式的长回复在完成后保留此前阅读位置，能用 PageDown 与 Ctrl+End 移动，仍可输入消息。归档 .artifacts/runs/2026-11-11T08-33-59-943Z-e2e。
- 验证：pnpm typecheck、pnpm build:tools、pnpm docs:check、回归清单与差异检查通过。
- 验证：构建产物的呼叫AI入口引用本地 Markdown Worker，剪贴板高亮继续使用同一供应商模块。
- 验证：pnpm preview:sync 已更新免安装预览（1.5.3）。199 个现有资料文件逐项一致，配置和插件保留。收据 .artifacts/backups/preview-sync/update-1794386274530/preservation.json。
- 验证：pnpm test:preview:resources 通过，核验 2138 个程序文件、353 个内置插件文件和 11842 个运行依赖文件。
- 验证：回收本轮程序暂存和已替代的旧程序回退，共 29912 个文件、1376193291 字节。保留最近一份回退、历次收据和独有测试证据。既有工具链、下载与参考资料不属于本轮暂存。审计 .artifacts/cleanup-2026-11-11/call-ai-scroll-preview-program-cleanup.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-11 · 呼叫AI渲染公式与交互演示，文件搜索支持右键和批量复制

记录：[call-ai-demos-file-search-actions](../../docs/history/entries/2026-11-11-02-call-ai-demos-file-search-actions.json)；版本：未发布。

- 使用 KaTeX 解析聊天行内及块级公式，保留美元价格和代码内容；围栏代码按语言高亮并可直接复制。
- 新增 show_demo。折线图和柱状图支持图例、数值查看及 PNG 导出，SVG 可绘制框架、流程和原理图。演示控件通过隔离 Worker 更新文本或图表。
- 文件搜索结果菜单可打开、定位、复制文件或复制路径；底部可多选并一次复制到系统文件剪贴板。同步仓库教程和应用内教程。

- 验证：pnpm test：135 个测试文件，904 项通过，归档 .artifacts/runs/2026-11-11T07-54-04-112Z-unit。
- 验证：pnpm typecheck 通过。
- 验证：呼叫AI源码 Electron 回归通过（.artifacts/runs/2026-11-11T08-00-45-513Z-e2e）。验证 TeX、代码复制、可调折线、SVG 原理图和实际写入 PNG。
- 验证：首次回归发现二进制类型被通用 IPC 克隆器转换为普通对象；改为经 IPC 传递有界 PNG 字符串后复验导出。
- 验证：文件搜索回归初次在查询防抖结束前操作了旧结果；已调整用例等待新查询。在和构建并行的一次冷启动中，宿主在初始等待内未列出内置插件，另行复验。
- 验证：pnpm build、pnpm build:tools、pnpm docs:check 和回归清单检查通过。
- 验证：文件搜索独立源码 Electron 回归通过（.artifacts/runs/2026-11-11T08-09-26-652Z-e2e）。验证菜单、实际文本和文件剪贴板、两项批量复制；打开和定位使用系统调用替身。
- 验证：文件搜索独立用例复用宿主聚焦并等待首次源码加载；已有工具综合用例在独立文件搜索覆盖后未再重跑。
- 验证：pnpm preview:sync 已更新 .local/portable-preview（1.5.3）；200 个原有资料文件逐项一致，保留配置与插件。收据 .artifacts/backups/preview-sync/update-1794384589041/preservation.json。
- 验证：pnpm test:preview:resources 通过：2138 个程序文件、354 个内置插件资源、11842 个运行依赖文件。
- 验证：清理本轮已消费的暂存和被替代的旧程序回退，共 29951 个文件、1382734413 字节；保留最新 previous-resources、保留收据及独有测试证据。既有工具链、下载和参考资料不属于本轮暂存。审计 .artifacts/cleanup-2026-11-11/ai-demo-finder-preview-program-cleanup.json。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。

## 2026-11-11 · 精简呼叫AI运行能力并优化设置、附件和失败恢复

记录：[call-ai-settings-chat-and-bocha](../../docs/history/entries/2026-11-11-01-call-ai-settings-chat-and-bocha.json)；版本：未发布。

- 移除内置 context-mode 的运行接入、依赖和包资源。保留原生工具与用户手动引用的第三方 MCP。
- 网页搜索增加博查，复用固定 HTTPS 端点请求入口并分别加密保存两家密钥。全局规则按条目维护，旧文本作为一条保留。取消设置保存后残留的成功状态栏。
- 匹配文件与拖放共用附件准备，视觉模型接收受限图片字节，文件夹仅传递路径。附件、网页链接与产物使用强调色和完整地址提示。 根据用户反馈去除下划线，保留强调色、图标和完整地址提示。
- 移除聊天欢迎页说明，模型失败显示在本轮助手条目并提供用户提示词回填。失败轮次不进入下一轮模型上下文。

- 验证：pnpm test 通过，135 个文件共 904 项，归档 .artifacts/runs/2026-11-10T16-02-01-206Z-unit。
- 验证：最终 pnpm test:e2e tests/e2e/call-ai.spec.ts 通过，归档 .artifacts/runs/2026-11-10T16-02-41-605Z-e2e。覆盖规则条目、密钥切换、保存提示、失败回填、匹配图片内联、目录拖放和无下划线链接。
- 验证：初次 E2E 暴露规则取消模板表达式解析、测试定位重名及失败流事件交付时序问题，均在最终 E2E 复验通过。
- 验证：pnpm build 通过，构建日志 .artifacts/diagnostics/2026-11-10-call-ai-settings-chat-and-bocha/build-final.log。
- 验证：pnpm build:tools 重编译去下划线后的样式，日志 .artifacts/diagnostics/2026-11-10-call-ai-settings-chat-and-bocha/build-tools-links.log。
- 验证：pnpm preview:sync 更新 .local/portable-preview，保留收据确认 194 个资料文件一致。pnpm test:preview:resources 通过，核验 2138 个程序文件、352 个内置文件和 11842 个运行依赖文件。当前 ASAR 与展开目录均已移除 context-mode。收据 .artifacts/backups/preview-sync/update-1794326621871/preservation.json。
- 验证：回收本轮已消费的程序暂存和上一轮纯程序回退，共 29951 个文件、1382726860 字节。保留最新 previous-resources 及历次保留收据。审计 .artifacts/cleanup-2026-11-11/call-ai-preview-program-cleanup.json。同步前 .artifacts 约 6256 MiB，保留既有测试原件约 2699 MiB、在用工具链 1213 MiB、既有下载 570 MiB 和上游参考 181 MiB。
- 验证：pnpm docs:check、pnpm test:regressions call-ai --list、pnpm maintain、pnpm maintain:check 与 git diff --check 通过。

## 2026-11-10 · 修复呼叫AI的 context-mode 执行和中文粗体

记录：[call-ai-context-markdown-fix](../../docs/history/entries/2026-11-10-13-call-ai-context-markdown-fix.json)；版本：未发布。

- 为内置 context-mode 2.1.6 指定项目适配器，并将 Windows 自带 PowerShell 目录加入其隔离 PATH。
- 资料目录位于 Git 工作树时，MCP 使用专属系统临时工作目录，断开连接后回收。索引与 HOME 仍归会话。
- 呼叫AI正文允许紧接汉字、内容以书名号等开头标点起始的粗体。继续由 Marked 处理代码片段与普通 Markdown。
- 加强既有源码 Electron 回归，检查 MCP 真正的返回值和渲染后的 DOM。

- 验证：最终 pnpm test 通过，135 个文件共 902 项。归档 .artifacts/runs/2026-11-10T14-49-20-897Z-unit。
- 验证：pnpm test:e2e tests/e2e/call-ai.spec.ts 通过。检查 PowerShell 真正返回的 MCP 结果、普通与 Git 工作树下的执行目录、临时目录回收、粗体 DOM 及行内代码原文。归档 .artifacts/runs/2026-11-10T14-48-30-915Z-e2e。pnpm test:regressions call-ai --list 确认归组。
- 验证：pnpm build 通过，最终构建日志 .artifacts/diagnostics/2026-11-10-call-ai-context-markdown-fix/build-final.log。
- 验证：pnpm preview:sync 同步完成，保留收据确认同步前后 166 个资料文件一致。pnpm test:preview:resources 通过，核验 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。保留收据 .artifacts/backups/preview-sync/update-1794322252703/preservation.json。
- 验证：回收已消费的程序暂存和上一轮纯程序回退，共 29990 个文件、1389266767 字节，保留本轮 previous-resources 与所有收据。删除两轮验证中的 16 个相同测试副本，共 711628 字节。分类复核 .artifacts 约 6252 MiB，保留既有测试原件 2697 MiB、备份与收据 1544 MiB、在用工具链 1213 MiB、既有下载 570 MiB 和上游参考 181 MiB。

## 2026-11-10 · 诊断呼叫AI内置 context-mode 启动参数和中文粗体边界

记录：[call-ai-context-markdown-diagnosis](../../docs/history/entries/2026-11-10-12-call-ai-context-markdown-diagnosis.json)；版本：1.5.3。

- 只读检查安装版主日志、当前会话临时目录与内置 MCP 进程的启动参数，并保留脱敏的日志摘录及独立复现结果。
- 确认 context-mode 2.1.6 在工具调用时需要适配器标识。补齐适配器后，Windows PowerShell 目录仍需位于会话 PATH。
- 确认中文正文紧贴以书名号开头的粗体标记时，Marked 按 CommonMark 分隔符规则保留星号。开头星号前加入空格即可得到粗体。

- 验证：用安装版的 Job Object 启动器、Node 和 context-mode 做隔离 MCP 对照。原参数下握手和工具发现成功，执行返回 Project source --agent is missing。指定适配器后 Python 可执行，PowerShell 报 No powershell runtime on PATH。补齐 PowerShell 目录后两种语言均通过。
- 验证：使用 Marked 17.0.1 和应用相同的选项复现原句。原句只产生文本段，加入空格后生成 strong 标签。
- 验证：回收独立复现的临时目录，只在忽略的诊断目录保留 4343 字节证据。分类复核 .artifacts 约 6251 MiB，保留既有测试原件、备份、工具链和在用资料。本轮无需重建或同步免安装预览。

## 2026-11-10 · 发布 TabDo 1.5.3 并将单元回归移至推送前

记录：[release-1.5.3](../../docs/history/entries/2026-11-10-11-release-1.5.3.json)；版本：1.5.3。

- 交付独立窗口、便签任务栏和呼叫AI控件优化，同步 README、开发与发布规范、两份教程及更新说明。
- 发布工作流保留维护与文档校验、类型检查和成品打包。完整单元回归在推送前于本地执行并归档。

- 验证：发布候选完整单测通过，135 个文件共 902 项。归档 .artifacts/runs/2026-11-10T13-41-01-695Z-unit。
- 验证：pnpm typecheck:setting 和 pnpm build 通过，含主进程及宿主页面类型检查。构建日志位于 .artifacts/releases/1.5.3/。
- 验证：5 项受影响的源码 Electron 回归通过，覆盖呼叫AI、演示编辑器、设置页、临时常驻切换和便签任务栏。归档 .artifacts/runs/2026-11-10T13-41-38-504Z-e2e，清除 17 个相同副本，共 1398909 字节。
- 验证：免安装预览已同步至 1.5.3，资料保留收据确认 166 个文件在同步前后内容一致。pnpm test:preview:resources 通过，核对 2138 个程序文件、352 个内置文件与 11881 个运行依赖文件。日志在 .artifacts/releases/1.5.3/，收据在 .artifacts/backups/preview-sync/update-1794318215535/。
- 验证：对照候选源码审校 README、开发与发布规范、两份教程、更新说明及维护记录。pnpm maintain、pnpm maintain:check、pnpm docs:check 与差异检查通过。提交 16744751122da97e4703c2a7e04a9acedf398b68 通过 hooks 原子推送 main 和 v1.5.3。
- 验证：云端运行 https://github.com/DwenChen/TabDo/actions/runs/42828132559 的 build 和 publish 均成功，作业清单确认云端未运行单元回归。打包日志确认成品 npm、npx 与 pip 检查通过。正式版 https://github.com/DwenChen/TabDo/releases/tag/v1.5.3 为最新，标签指向候选提交。
- 验证：四个正式附件均已下载并核对大小和 GitHub SHA-256。latest.yml 的版本、安装程序名、大小与 SHA-512 一致。ZIP 中核对应用 1.5.3、设置与工具入口、图标及随附运行时和许可。收据 .artifacts/releases/1.5.3/download-verification.json。
- 验证：清理已消费的预览暂存及旧程序回退共 29990 文件、1389263690 字节，保留本轮 previous-resources 和全部收据。回收发行下载及核验解包副本共 5 文件、737402284 字节。收尾复核 .artifacts 约 6251 MiB，主要为测试原件 2696 MiB、备份与收据 1544 MiB、在用工具链 1213 MiB、既有下载 570 MiB 和上游参考 181 MiB。

## 2026-11-10 · 调整独立窗口保留策略、便签任务栏与呼叫AI控件

记录：[privileged-windows-and-call-ai-controls](../../docs/history/entries/2026-11-10-10-privileged-windows.json)；版本：1.5.3。

- TabDo 设置始终从独立窗口打开，演示编辑器与呼叫AI聊天也按独立窗口策略保留会话，关闭时沿原生命周期回收。
- 移除特权页面的临时常驻与开发者工具入口，其他分离窗口启用临时常驻时隐藏开发者工具按钮。
- 便签首次显示前隐藏任务栏入口并保留专属原生图标。
- 呼叫AI的模型菜单仅列已配置模型，无模型时显示不可选的配置提示。权限盾牌改为更宽、更圆的轮廓。

- 验证：pnpm test 通过，135 个文件共 902 项。归档 .artifacts/runs/2026-11-10T13-07-52-860Z-unit。
- 验证：9 项不同的源码 Electron 用例最终通过。设置、普通临时常驻、控制条冷启动与任务栏见 .artifacts/runs/2026-11-10T13-07-49-581Z-e2e。更新沿用旧窗口策略的断言后，呼叫AI、托盘、演示编辑器及导入见 .artifacts/runs/2026-11-10T13-12-53-001Z-e2e。
- 验证：本地版测试最初在设置切为独立窗口后未就绪时注入匹配夹具。先恢复主窗口，写入测试插件后重载渲染器以初始化索引，最终通过，归档 .artifacts/runs/2026-11-10T13-19-46-399Z-e2e。
- 验证：pnpm build、设置教程的 pnpm build:setting、pnpm docs:check、pnpm maintain 和 pnpm maintain:check 通过。
- 验证：pnpm preview:sync 已同步本地免安装预览，保留收据确认 data 与 legacy 前后均为空。pnpm test:preview:resources 通过，核对 2138 个程序文件、352 个内置插件文件与 11881 个运行依赖文件。收据与日志位于 .artifacts/backups/preview-sync/update-1794316304208/。
- 验证：分类复核 .artifacts 中的测试归档、备份、下载、工具链与上游资料。回收本轮已消费暂存和更早的纯程序回退共 29990 个文件、1389263690 字节，保留本轮 previous-resources、全部收据、既有资料备份及测试原件。最后一轮 E2E 的两个重复输出已回收，共 130904 字节。

## 2026-11-10 · 补齐 Windows 发布包的呼叫AI内置 npm 和 npx

记录：[release-1.5.2](../../docs/history/entries/2026-11-10-09-release-1.5.2.json)；版本：1.5.2。

- Windows afterPack 显式发布官方 Node 的 npm 目录，从最终程序资源运行 npm、npx 和 pip 版本命令。
- 修正 1.5.1 成品验证发现的缺项并继续发布 1.5.2。

- 验证：从 1.5.1 正式 ZIP 提取 51 个运行时文件，确认 npm 缺失，运行修正的 afterPack 后实际执行 npm、npx 与 pip 通过。日志 .artifacts/releases/1.5.2/afterpack.log。
- 验证：pnpm build、pnpm preview:sync、pnpm test:preview:resources 通过。程序已更新到 1.5.2，核对 2138 个程序文件、352 个内置文件及 11881 个运行依赖文件。
- 验证：已确认本地预览 data 与 legacy 保持首次启动的空目录状态。资料备份仍为 .artifacts/backups/portable-profile/2026-11-10T10-13-39-601Z-e05ac45e。
- 验证：源码提交 5e92736562ea15c63f706bbea1e50750fc65c0fa 通过 hooks 原子推送 main 和 v1.5.2。云端运行 https://github.com/DwenChen/TabDo/actions/runs/42802512094 完成，135 文件 902 项单测通过，构建时 npm、npx 和 pip 实测通过。正式版 https://github.com/DwenChen/TabDo/releases/tag/v1.5.2 已核对为最新正式版，标签及目标提交相符。
- 验证：四个发布文件逐项核对大小与 GitHub SHA-256。更新清单版本、文件名、大小及安装包 SHA-512 一致。ZIP 解包核对内置运行时、许可、设置页面和工具图标，实际运行 npm 11.19.1、npx 11.19.1 和 pip 26.3。ZIP 下载超时后续传完成，收据 .artifacts/releases/1.5.2/download-verification.json。
- 验证：核验后回收本轮预览暂存及已替换的纯程序回退 29990 文件、1389262506 字节，保留 update-1794307535565/previous-resources 与全部收据。已回收 1.5.1 的下载副本和复现夹具、1.5.2 下载及临时验证脚本，日志和清理收据保留于 .artifacts/releases/1.5.2/。
- 验证：收尾复核 .artifacts 约 6331 MiB，主要为测试归档 2718 MiB、备份与收据 1579 MiB、现用工具链 1228 MiB、既有下载 571 MiB 和上游参考 185 MiB。预览回退只留本轮程序副本，重置前的 2277 个资料文件独立保留。

## 2026-11-10 · 修正干净检出的进程隔离测试并继续发布呼叫AI

记录：[release-1.5.1](../../docs/history/entries/2026-11-10-08-release-1.5.1.json)；版本：1.5.1。

- 云端 1.5.0 的两项 Job Object 单测在构建前访问尚未准备的内置 Node。改用测试运行器的 Node，并在子进程就绪后验证取消。
- 保留未发布的 v1.5.0 标签与失败记录，正式发布候选顺延为 1.5.1。

- 验证：1.5.0 构建 42797906870 完成依赖、文档和类型检查，云端 900 项单测通过，2 项进程隔离测试因程序路径不存在失败，发布跳过。原始日志 .artifacts/releases/1.5.0/cloud-build-attempt-1.log。
- 验证：修正后呼叫AI运行时与默认固定专项 8 项单测通过，归档 .artifacts/runs/2026-11-10T10-22-49-747Z-unit。应用行为已由 1.5.0 同轮的 4 项源码 E2E 覆盖。
- 验证：1.5.1 本地生产构建和预览同步通过。预览 data 与 legacy 已处于空目录状态，本次同步保留该状态。同步收据 .artifacts/backups/preview-sync/update-1794306240687/preservation.json。
- 验证：合并调用到时中止后，独立执行 pnpm test:preview:resources 通过，核对 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。
- 验证：云端 42799565340 的构建与发布成功，135 文件 902 项单测通过。标签和 Release 对应 3692005eda2639127aa5b527ed56ef8a84933a8b。四个产物 SHA-256 和更新清单的安装包 SHA-512 一致。
- 验证：深入检查正式 ZIP 发现内置 Node 缺少 npm 和 npx 的入口及依赖。保留正式版和验证收据，使用 1.5.2 补齐打包规则。

## 2026-11-10 · 首次启动默认固定呼叫AI并交付 TabDo 1.5.0

记录：[release-1.5.0](../../docs/history/entries/2026-11-10-07-release-1.5.0.json)；版本：1.5.0。

- 在超级面板原有六个默认固定项后加入呼叫AI，数据库已有固定项时沿用用户选择。
- 同步 README、设置规范、仓库和应用内教程及发行说明。1.5.0 收录呼叫AI和待发布的演示编辑器修正。
- 预览同步与重置共用进程退出检查，明确拒绝查询失败。

- 验证：本地全量单测 135 文件 902 项通过。首次运行仅大型 ASAR 夹具超出 5 秒，调整此用例时限后复跑通过，归档 .artifacts/runs/2026-11-10T10-06-13-433Z-unit。
- 验证：默认固定、呼叫AI、演示编辑边界和工具目录四项源码 E2E 通过，归档 .artifacts/runs/2026-11-10T10-07-19-938Z-e2e。已清理 16 个重复输出，共 1461181 字节。
- 验证：pnpm typecheck、pnpm typecheck:setting、pnpm build、pnpm maintain、pnpm maintain:check、pnpm docs:check 与差异检查通过。
- 验证：CIM 查询报错时首轮同步仍继续，误启动的重试与首轮切换冲突并退出。首轮 1.5.0 同步成功，校验 2139 个程序文件，2277 个资料文件保留。独立验证通过 2138 个程序文件、352 个内置文件及 11881 个运行依赖文件。保留收据 .artifacts/backups/preview-sync/update-1794305282780/preservation.json。
- 验证：按用户授权在同步和资源核验后重置预览资料。备份 .artifacts/backups/portable-profile/2026-11-10T10-13-39-601Z-e05ac45e 含 2277 个逐文件核验的原文件，预览 data 与 legacy 已清空供首次启动。
- 验证：验证修正后受限 CIM 查询明确返回失败，正常查询确认预览已退出。预览资源、依赖与维护重置专项记录在 .artifacts/releases/1.5.0/。

## 2026-11-10 · 在呼叫AI设置中查看 MCP 工具和 Skill 描述，精简运行时检查反馈

记录：[call-ai-settings-details](../../docs/history/entries/2026-11-10-06-call-ai-settings-details.json)；版本：1.5.1。

- 已配置 MCP 可按需连接并分页读取工具名称及说明，结束后释放连接、所属进程与临时目录。
- 展开已安装 Skill 时读取 SKILL.md 的 YAML 描述，兼容旧安装。
- 运行时更新与清理额外库使用带悬停提示的图标，检查后在按钮旁显示绿勾，反馈文字靠行末。

- 验证：pnpm typecheck、pnpm typecheck:setting、pnpm build、pnpm docs:check 与回归分组入口检查通过。
- 验证：呼叫AI四个单测文件共 25 项通过，归档 .artifacts/runs/2026-11-10T09-44-13-428Z-unit。
- 验证：首次源码 E2E 因测试局部变量重名无法加载。修正后，设置断言通过，整套测试在依赖系统剪贴板的聊天粘贴断言处失败。复跑时模拟可粘贴状态，保留真实右键与菜单处理，完整回归通过。最终归档 .artifacts/runs/2026-11-10T09-44-35-315Z-e2e。
- 验证：端到端检查覆盖停用 MCP 的显式连接、工具分页、查询进程回收、Skill 的多行描述与旧安装回退、运行时图标提示和检查行对齐。
- 验证：已清理 8 个完成自动归档的 Playwright 重复文件，共 357603 字节，保留运行归档与清理收据。
- 验证：首次同步发现免安装预览仍在运行，脚本在替换前停止。用户退出后，pnpm preview:sync 通过，更新本地免安装预览 1.4.1，核对 2139 个程序文件，data 与 legacy 共 2253 个文件逐一保持一致。保留收据 .artifacts/backups/preview-sync/update-1794304122474/preservation.json。
- 验证：pnpm test:preview:resources 独立核验通过，覆盖 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。同步和核验日志位于 .artifacts/call-ai-settings-details/。
- 验证：核验后回收本轮程序暂存与旧的纯程序回退，共 29990 个文件、1389252497 字节。保留本轮程序回退 722381362 字节和全部保留收据，清理收据 .artifacts/call-ai-settings-details/preview-cleanup.json。
- 验证：收尾复核 .artifacts 约 6146 MiB，主要为测试归档 2716 MiB、备份与收据 1397 MiB、现用工具链 1228 MiB、既有下载 571 MiB 和上游参考 185 MiB。预览回退目录只保留本轮程序副本。

## 2026-11-10 · 精简呼叫AI权限与网页控件，记住权限选择并支持类似命令审批

记录：[call-ai-permission-controls](../../docs/history/entries/2026-11-10-05-call-ai-permission-controls.json)；版本：1.5.1。

- 权限选择收起时以居中的盾牌图标显示，完全权限用红色提示，展开保留模式名称。网页搜索和产物定位改为带悬停说明的图标。
- 首次打开使用请求批准，确认过的权限模式保存在本机。确认或保存期间暂停发起任务，新窗口加载上次选择。
- 内置脚本和 context-mode 命令可允许类似命令，只在当前窗口内匹配相同执行工具与完整参数。关闭窗口立即清除批准。
- 同步仓库教程、应用内教程、设置规范、更新说明和 TX-136 回归分组。

- 验证：四个呼叫AI单测文件共 25 项通过，覆盖默认权限、取消完全权限和确认后跨窗口恢复。归档 .artifacts/runs/2026-11-10T07-23-36-421Z-unit。
- 验证：源码 Electron 首轮功能回归通过，归档 .artifacts/runs/2026-11-10T07-23-43-027Z-e2e。去箭头后首轮居中检查测出盾牌竖向偏移，调整垂直对齐后通过。失败与最终归档分别为 .artifacts/runs/2026-11-10T07-27-15-986Z-e2e 与 .artifacts/runs/2026-11-10T07-28-13-769Z-e2e。
- 验证：最终源码回归验证无箭头、盾牌横纵居中、展开模式文字、红色全权限、新窗口恢复、图标提示、同窗跨轮复用批准、参数变化重新审批及关闭撤销。窄窗口截图直接捕获插件正文。
- 验证：pnpm typecheck、pnpm test:regressions call-ai --list、pnpm docs:check、pnpm maintain、pnpm maintain:check、pnpm build 与最后的 pnpm build:tools 通过。
- 验证：首次 pnpm preview:sync 发现免安装预览仍在运行，替换前退出。运行保护日志 .artifacts/call-ai-permission-controls/preview-sync-running.log。
- 验证：清理两份已自动归档的 Playwright 副本，共 16 个文件、715322 字节，保留成功与失败证据及清理收据。
- 验证：预览退出后重新执行 pnpm preview:sync，通过并更新本地免安装预览 1.4.1。核对 2139 个程序文件，data 与 legacy 共 2254 个文件在同步前后一致。保留收据 .artifacts/backups/preview-sync/update-1794295957921/preservation.json。
- 验证：pnpm test:preview:resources 独立核验通过，覆盖 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。同步与核验日志位于 .artifacts/call-ai-permission-controls/。
- 验证：清理程序暂存和旧的纯程序回退，共 29990 个文件、1389247382 字节。保留本轮程序回退（722378373 字节）、全部保留收据和原始测试归档。清理收据 .artifacts/call-ai-permission-controls/preview-cleanup.json。
- 验证：同步收尾后空间复核约 5.92 GiB，主要为测试归档 2.62 GiB、备份与收据 1.33 GiB、现用工具链 1.18 GiB、既有下载 0.56 GiB 和上游参考 0.18 GiB。

## 2026-11-10 · 将呼叫AI模型和权限选择集中到聊天输入框

记录：[call-ai-composer-settings](../../docs/history/entries/2026-11-10-04-call-ai-composer-settings.json)；版本：1.5.1。

- 移除聊天顶部的重复工具栏，将模型和权限下拉移入输入框。
- 模型选择收起时显示模型名，展开后显示提供商、完整模型名和已有说明。窄窗口内工具按钮可换行。
- 同步仓库教程、应用内教程、更新说明和 TX-136 回归分组。

- 验证：源码 Electron 在 520 与 650 像素宽度下验证模型和权限位于输入框内、顶部栏移除、工具按钮未溢出，并验证收起模型简名、展开说明、主题强调色、切换模型及权限。截图直接捕获插件正文，归档 .artifacts/runs/2026-11-10T06-57-47-223Z-e2e。
- 验证：源码开发服务的 Vue 旧版 HTML 嵌套校验提示了原生可定制下拉的子元素。当前 Electron 中展开、键盘关闭及选中结果均通过回归。
- 验证：pnpm build:setting 与 pnpm build:tools 通过。最终免安装预览 1.4.1 已包含网页 API 修复和输入框调整。同步核对 2139 个程序文件，data 与 legacy 共 2256 个文件通过保留校验。收据 .artifacts/backups/preview-sync/update-1794294057000/preservation.json。
- 验证：pnpm test:preview:resources 独立核验通过，覆盖 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。构建、同步及核验日志位于 .artifacts/call-ai-composer-settings/。
- 验证：清理两次同步的程序暂存、旧纯程序回退和已归档的布局截图副本，共 59988 个文件、2778862276 字节。保留最近一次程序回退（722377476 字节）、全部保留收据及原始测试归档。清理收据位于 .artifacts/call-ai-composer-settings/。
- 验证：清理后 .artifacts 约 5.92 GiB，主要保留原始测试归档 2.62 GiB、备份和审计收据 1.33 GiB、现用工具链 1.18 GiB、既有下载 0.56 GiB 和上游参考 0.18 GiB。

## 2026-11-10 · 修复 DeepSeek 网页工具被代理虚拟 IP 误拦

记录：[call-ai-deepseek-virtual-ip](../../docs/history/entries/2026-11-10-03-call-ai-deepseek-virtual-ip.json)；版本：1.5.1。

- 当前聊天已开启网页搜索，仍显示目标解析为内网或保留地址。本机系统解析返回 198.18.0.0/15 地址，通用网页防护在请求前拒绝了固定官方工具接口。
- 将 DeepSeek Search、Fetch 和 Brave Search 纳入统一的固定端点登记。共用入口使用系统 DNS、验证 HTTPS 证书并拒绝重定向，只有登记的 API 请求可附带凭据。通用网页保留连接时和重定向的公网校验。
- 记录新增搜索 API 的接入规则。TX-136 覆盖代理虚拟地址、固定端点的凭据边界以及同一会话关闭搜索后重新开启。

- 验证：用本机系统 DNS、启用证书校验且不带 API 密钥探测两个 DeepSeek 官方端点，均完成 TLS 并返回 HTTP 401。执行最终源码入口进行无密钥探测，两个 DeepSeek 端点返回鉴权错误，Brave 返回 HTTP 422。
- 验证：四个呼叫AI单测文件共 24 项通过，最终归档 .artifacts/runs/2026-11-10T06-53-29-644Z-unit。
- 验证：源码 Electron 验证同一会话关闭后重新开启搜索并使用两个 DeepSeek 端点，通过归档 .artifacts/runs/2026-11-10T06-52-45-734Z-e2e。
- 验证：pnpm typecheck、pnpm test:regressions call-ai --list、pnpm maintain、pnpm maintain:check、pnpm docs:check 和 git diff --check 通过。
- 验证：pnpm build 与共用入口调整后的 pnpm exec electron-vite build 通过。免安装预览 1.4.1 已同步，核对 2139 个程序文件，data 与 legacy 共 2256 个文件通过保留校验。收据 .artifacts/backups/preview-sync/update-1794293665446/preservation.json。
- 验证：pnpm test:preview:resources 独立核验通过，覆盖 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。构建、同步及核验日志位于 .artifacts/call-ai-deepseek-virtual-ip/。
- 验证：两次源码回归清理已归档的 Playwright 副本共 14 个文件、688626 字节。保留原始自动归档及清理收据。

## 2026-11-10 · 合并呼叫AI连续思考，添加产物链接并接通图片匹配

记录：[call-ai-results-and-image-match](../../docs/history/entries/2026-11-10-02-call-ai-results-and-image-match.json)；版本：1.5.1。

- 模型工具往返未产生新内容时复用同一思考条目，保留各轮间隔和展开状态。
- 原生文件工具和成功生成已声明文件的脚本发布会话内产物链接。点击文件名用默认软件打开，也可在文件夹中选中文件。
- 为呼叫AI登记 img 匹配并将选中图片带入附件区。用户点击发送后才提交，沿用视觉能力和大小限制。
- 同步仓库教程、应用内教程、指令清单、更新说明、Bug 台账和 TX-136 回归分组。

- 验证：四个呼叫AI单测文件共 24 项通过，覆盖图片能力、格式和大小校验。最终归档 .artifacts/runs/2026-11-10T06-28-22-178Z-unit。
- 验证：源码 Electron 回归通过，验证连续思考合并与保留展开状态、产物名称与系统打开和定位路由、脚本生成文件、未登记路径拒绝、超级面板图片匹配及点击发送后的模型入参。最终归档 .artifacts/runs/2026-11-10T06-28-28-472Z-e2e。
- 验证：pnpm typecheck、pnpm test:regressions call-ai --list、pnpm docs:check、pnpm maintain 和 pnpm maintain:check 通过。
- 验证：pnpm build 通过。免安装预览 1.4.1 已同步，核对 2139 个程序文件，data 与 legacy 共 2254 个文件通过保留校验。保留收据 .artifacts/backups/preview-sync/update-1794292244203/preservation.json。
- 验证：pnpm test:preview:resources 独立核验通过，覆盖 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。构建、同步及核验日志位于 .artifacts/call-ai-results-and-image-match/。
- 验证：清理本轮程序暂存、上一次纯程序回退及已归档的 Playwright 副本，共 29997 个文件、1389579259 字节。保留本轮唯一程序回退（722372301 字节）、全部保留收据及原始测试归档。清理收据位于 .artifacts/call-ai-results-and-image-match/。
- 验证：清理后 .artifacts 约 5.92 GiB，保留原始测试归档 2.62 GiB、备份和审计收据 1.33 GiB、现用工具链 1.18 GiB、既有下载 0.56 GiB 和上游参考 0.18 GiB。

## 2026-11-10 · 修复呼叫AI网页工具错误处理与授权，统一聊天交互

记录：[call-ai-web-and-chat](../../docs/history/entries/2026-11-10-01-call-ai-web-and-chat.json)；版本：1.5.1。

- 核对 DeepSeek 官方 Search 和 Fetch 端点。搜索只请求摘要，读取正文走 Fetch，格式异常返回可归因的工具错误。模型生成非法工具参数时保持工具调用配对并拒绝执行，允许模型修正。
- 开启网页搜索即授权本轮内置网页工具。关闭时在两种权限模式下都不注册检索与抓取，第三方 MCP 仍需显式引用并遵循当前审批模式。
- 移除单次任务 40 次模型往返计数，保留停止、超时和会话清理。
- 为模型和权限下拉使用圆角主题面板。审批按钮与代码块分区，用户消息右侧显示，选中文本可右键复制，输入框可右键粘贴。
- 同步仓库和应用内教程、更新说明、Bug 台账和 TX-136 回归分组。

- 验证：四个呼叫AI相关单测文件共 24 项通过，归档 .artifacts/runs/2026-11-09T16-34-40-581Z-unit。
- 验证：源码 Electron 首轮未通过强调色断言，原因是夹具只发送广播，没有按设置页流程先保存颜色。修正夹具后通过，归档 .artifacts/runs/2026-11-09T16-34-48-311Z-e2e 和 .artifacts/runs/2026-11-09T16-36-49-223Z-e2e。
- 验证：通过的源码回归使用模型和 HTTPS 响应替身，验证非法工具参数和非法搜索响应后的恢复、超过 40 次工具往返、完全权限下关闭开关时无请求，以及强调色、圆角菜单、气泡位置、审批间距和原生右键操作路由。
- 验证：pnpm typecheck、pnpm test:regressions call-ai --list、pnpm maintain、pnpm maintain:check 和 pnpm docs:check 通过。
- 验证：本地 pnpm build 通过，日志 .artifacts/call-ai-web-and-chat/build.log。免安装预览 1.4.1 已同步，核对 2139 个程序文件，data 与 legacy 共 2249 个文件一致。保留收据 .artifacts/backups/preview-sync/update-1794242339884/preservation.json。
- 验证：独立资源核验通过 2138 个程序文件、352 个内置文件和 11881 个运行依赖文件。
- 验证：清理已消费的程序暂存、上一次纯程序回退和已归档的 Playwright 副本，共 29996 个文件、1389582775 字节。保留本次唯一预览程序回退（722368954 字节）、全部保留收据及原始测试归档，清理收据见 .artifacts/call-ai-web-and-chat/。
- 验证：空间复核中 .artifacts 子目录合计约 5.92 GiB，主要为测试归档 2.62 GiB、备份及审计收据 1.33 GiB、工具链 1.18 GiB、既有下载 0.56 GiB、上游参考 0.18 GiB。保留原始证据、持久资料、现用工具链和其他任务资料。

## 2026-11-09 · 紧凑呼叫AI工具栏并按聊天开关接入 DeepSeek 网页搜索与抓取

记录：[call-ai-web-controls](../../docs/history/entries/2026-11-09-03-call-ai-web-controls.json)；版本：1.5.1。

- 按截图移除键盘提示和独占底行的结果目录入口，将附件、引用、结果目录与发送放在同一行并使用带可访问名称的图标。
- Skill 和 MCP 管理区都使用水平与垂直居中的“添加”，设置强调色改用通用设置的主题变量。根据截图反馈，补齐实际按钮与菜单按钮的垂直对齐。
- 网页搜索默认关闭，主进程只接受本轮显式布尔授权。关闭时同时禁用内置 URL 索引和第三方 MCP 引用，现有通用代码执行继续遵循所选权限模式。
- 官方 DeepSeek 提供商复用当前密钥调用 Search 和 Fetch 的固定 POST 端点，兼容网关和其他提供商使用原有通用抓取及可选 Brave Search。
- 同步仓库与应用内教程、开发规范、更新说明、Bug 台账和 TX-136 回归分组。

- 验证：呼叫AI四个单测文件共 23 项通过，归档 .artifacts/runs/2026-11-09T15-16-10-937Z-unit。
- 验证：首轮源码 Electron 回归通过，但当时只验证了水平居中。用户指出 Skill 标签偏上后统一对齐，重新以文字和按钮边界校验两轴中心，源码 Electron 回归通过。归档 .artifacts/runs/2026-11-09T15-16-20-098Z-e2e 与 .artifacts/runs/2026-11-09T15-23-42-148Z-e2e，后者包含修正后的设置正文截图。
- 验证：本地 pnpm build 与居中修正后的 pnpm build:setting 通过。构建日志 .artifacts/call-ai-web-controls-build.log 和 .artifacts/call-ai-web-controls-setting-centering-build.log。
- 验证：两次固定免安装预览同步各比对 2139 个程序文件，data 与 legacy 共 2247 个文件保持一致。首次收据 .artifacts/backups/preview-sync/update-1794237528185/preservation.json，最终居中修正收据 .artifacts/backups/preview-sync/update-1794237875564/preservation.json。
- 验证：最终预览独立核验通过 2138 个程序资源、352 个内置文件和 11881 个运行依赖文件。
- 验证：核对工作区边界、Git 跟踪和链接后，清理两轮已消费程序暂存、旧程序回退和已归档测试副本，共 59987 个文件、2778768782 字节。保留最新程序回退、审计收据和原始测试归档。清单与结果见 .artifacts/cleanup-2026-11-09-call-ai-web-controls/。

## 2026-11-09 · 呼叫AI批量文件审批、附件拖放与公网网页工具

记录：[call-ai-workflow](../../docs/history/entries/2026-11-09-02-call-ai-workflow.json)；版本：1.5.1。

- 通过 Electron 已知目录解析真实桌面。新建文本文件走主进程原生文件 API，批量预检并一次审批，展示绝对路径和实际 UTF-8 字节数。冲突保留原文件，批次失败回收本次已创建文件。
- 对话支持选择和拖入附件。普通文件按路径读取，具备图片输入能力的模型接收受限图片内容；仅保留最近一轮图片字节。
- 新增 HTTPS 网页读取与可选 Brave Search。公网校验绑定连接时的 IPv4 DNS，限制重定向、总时长和响应大小。搜索密钥使用系统加密存储。
- 修复分离标题栏图标、Markdown 列表缩进和设置操作对齐。移除重复标题及添加按钮下箭头，设置控件跟随 Windows 系统强调色。
- 更新呼叫AI开发规范、教程、更新说明与 TX-136 回归分组。

- 验证：相关 6 个单测文件共 29 项通过，归档 .artifacts/runs/2026-11-09T14-42-25-813Z-unit；pnpm docs:check 通过。
- 验证：最终源码 Electron 回归验证一次批准创建五个中文空文件、附件选择与拖放、图片输入、Markdown 列表、专属标题栏图标、设置按钮对齐及系统强调色。截图与日志归档 .artifacts/runs/2026-11-09T14-45-27-152Z-e2e。
- 验证：生产编译发现格式化后内联附件事件语法不兼容，提取为具名处理器后 pnpm build 通过。构建日志 .artifacts/call-ai-workflow-build-final.log。
- 验证：退出固定免安装预览后同步本地资源，程序比对 2139 个文件，data 与 legacy 共 2240 个文件保留。收据 .artifacts/backups/preview-sync/update-1794235506433/preservation.json。长时会话中的 CIM 查询发出提示，另通过 context-mode 确认切换前固定预览无运行进程。
- 验证：独立资源核验通过 2138 个程序资源、352 个内置文件和 11881 个运行依赖文件。
- 验证：确认目标位于工作区且无重解析点或 Git 跟踪后，清理已消费暂存、旧程序回退和已归档的测试副本，共 29997 个文件、1389545689 字节。保留最新程序回退及全部审计和原始测试证据，清单与收据位于 .artifacts/cleanup-2026-11-09-call-ai-workflow/。
- 验证：清理后资源核验、pnpm docs:check 与 git diff --check 通过。

## 2026-11-09 · 缩小呼叫AI首次窗口并独立管理 Skill 和 MCP

记录：[call-ai-settings](../../docs/history/entries/2026-11-09-01-call-ai-settings.json)；版本：1.5.1。

- 根据用户截图缩小首次窗口，移除红框文本，保留模型、权限、引用和结果目录入口。呼叫AI使用独立的分离窗口尺寸记录。
- 设置侧栏新增“呼叫AI”。规则和手填路径在编辑结束后逐项保存，列表开关和已确认的操作立即生效。全局规则和运行时默认折叠，产物清理入口精简为“一键清理”。
- 默认产物父目录和新会话子目录使用 Call_AI，保留自定义路径和旧产物。清理兼容当前默认位置内已登记的旧格式子目录。
- Skill 从 ZIP 安装，限制文件项数和解包体积，保留相对资源及已有 Skill。MCP 支持启停、编辑、移除配置、mcpServers JSON 和 npm 包安装。
- 对话增加受当前权限模式控制的 Skill ZIP 安装、npm MCP 安装和 MCP 配置工具，更新已打开窗口的引用列表。系统提示仅提供目录及能力标识、名称和状态，外部 MCP 按轮加载和释放。
- 同步 README、更新说明、开发规范、仓库与应用内教程，沿用 call-ai 回归分组。

- 验证：呼叫AI、分离窗口升级、生命周期、临时常驻及命名空间单测共 6 个文件 37 项通过，归档 .artifacts/runs/2026-11-09T13-54-50-066Z-unit。
- 验证：首次 Electron 回归发现正文的旧固定高度覆盖宿主初始尺寸，移除后回归通过，归档 .artifacts/runs/2026-11-09T13-45-10-883Z-e2e。
- 验证：复核直接正文截图后调整 MCP 弹窗居中，尺寸断言和完整回归通过。窗口、设置列表、MCP 弹窗及对话截图见 .artifacts/runs/2026-11-09T13-49-44-830Z-e2e。
- 验证：pnpm docs:check、pnpm build 和最终 pnpm build:setting 通过。构建日志见 .artifacts/call-ai-settings-build.log 和 .artifacts/call-ai-settings-final-build.log。
- 验证：中间预览同步在程序切换后、收据写入前达到 MCP 调用时限，独立资源核验通过后改用长时会话同步最终程序。
- 验证：固定免安装预览已同步，程序比对 2139 个文件，data 与 legacy 共 207 个文件保留。收据 .artifacts/backups/preview-sync/update-1794232458660/preservation.json。长时会话中的 CIM 查询发出提示，另通过 context-mode 在切换前确认固定预览无运行进程。
- 验证：独立资源核验通过 2138 个程序资源、352 个内置文件与 11881 个运行依赖文件。
- 验证：核对工作区边界、Git 跟踪和链接后，清理已消费暂存、旧程序回退及已归档的测试副本，共 47749 个文件、2610024316 字节。保留最新程序回退及全部审计和原始测试归档。清单和收据位于 .artifacts/cleanup-2026-11-09-call-ai/。
- 验证：清理后 pnpm test:preview:resources、pnpm docs:check 与 git diff --check 通过。

## 2026-11-08 · 新增一次性呼叫AI子组件，集成提供商、Node/Python、context-mode与手动Skill/MCP

记录：[call-ai](../../docs/history/entries/2026-11-08-09-call-ai.json)；版本：1.5.1。

- 保留开始时演示编辑器等已有未提交改动，默认使用context-mode阅读维护流程与模块规范。
- 采用pi agent core 1.5.0和宿主提供商协议适配器；聊天只在当前内存会话中存在，没有历史、记忆和进化。
- 按用户新增要求集成实际context-mode 2.1.6进程，仅暴露执行、批量、索引、搜索与统计，索引和HOME属于本次会话。
- 新增请求批准/完全权限、Markdown受限渲染、审批与提问卡片、手动斜线引用；普通、选文、文件、窗口入口统一路由。
- 内置官方便携Node/Python，新增包与预置程序分目录，设置提供状态、更新和额外库清理。
- 设置集成全局规则、Skill安装与MCP配置、默认产物位置及原生二次确认清理，仅清理本工具登记的当前默认目录产物。
- 用户明确要求打开即临时常驻，宿主对call-ai实施该例外；关闭或取消常驻撤销能力，Windows Job Object回收命令及后代，产物保留。

- 验证：主进程类型检查通过。新增5项单测通过，归档.artifacts/runs/2026-11-08T14-41-40-911Z-unit。
- 验证：首次命令取消单测发现非零退出码覆盖取消原因，修正后通过；两次失败归档保留。
- 验证：初次源码专项发现首次复制预置工具造成状态等待和输出目录防护误把整盘判定保护目录，分别改为直接使用只读预置程序与精确根目录校验。
- 验证：完整pnpm test --maxWorkers=2通过133个文件885项，归档.artifacts/runs/2026-11-08T15-01-05-834Z-unit。
- 验证：源码Electron扩展专项最终通过，归档.artifacts/runs/2026-11-08T15-10-21-368Z-e2e：实际Node/Python版本检查、真实context-mode执行、审批、自由提问、手动Skill和stdio MCP、Python结果文件、长命令PID结束、完全权限、普通/文本/文件/窗口入口与重入、关闭临时目录清空、重开空聊天，以及二次确认取消/删除并保留其他文件。直接插件正文截图保存在该归档。
- 验证：精简框架打包为74532字节，pi依赖仅供构建使用，保留所有实际打入依赖的原始许可；最终程序不加载pi提供商。早期ESM导出不兼容的失败记录保留；初次分离遇焦点切换已用宿主保护链修正，冷启动等待按完整正文就绪处理。
- 验证：相邻tools-catalog在.artifacts/runs/2026-11-08T15-04-38-206Z-e2e中通过；同次呼叫AI失败已在后续独立专项修正并通过。
- 验证：9项工具边界单测通过，归档.artifacts/runs/2026-11-08T14-56-53-547Z-unit，覆盖清理目录边界、链接拒绝、额外环境隔离、根进程结束后的后代清理、取消、默认目录、内置MCP身份、原生确认和活动会话互斥。
- 验证：pnpm docs:check通过40功能码、15分类、31普通指令和16章教程；最终源码类型检查及本地构建完成后再同步固定预览。
- 验证：最终pnpm build通过，日志.artifacts/call-ai-build-final.log；相关宿主生命周期4文件17项通过，归档.artifacts/runs/2026-11-08T15-12-24-317Z-unit。
- 验证：首次preview:sync在替换前因逐文件glob过长失败，原预览与资料未动；登记BUG-PREVIEW-LARGE-RUNTIME-GLOB和TX-135，改为目录树展开，900条长路径实际归档及相邻14项单测通过，归档.artifacts/runs/2026-11-08T15-17-52-776Z-unit。
- 验证：已校验失败暂存无回退载荷、无链接且未跟踪，删除本轮失败stage的17683文件1200838059字节；收据.artifacts/cleanup-2026-11-08-call-ai/failed-stage.json，失败日志及原始测试归档保留。
- 验证：空间分类盘点.artifacts/cleanup-2026-11-08-call-ai/before.json：历史测试证据约2682MiB、工具链1213MiB、备份1200MiB、下载570MiB、上游181MiB属于既有资料或独有证据保留；本轮内置运行时约126MiB为实际程序资源，保留。
- 验证：preview:sync最终成功，2139个程序文件通过同步核对，143个原有资料文件逐文件保留；收据.artifacts/backups/preview-sync/update-1794151121846/preservation.json。固定入口PreviewPortable.cmd，预览.local/portable-preview/，未重置配置或已安装插件。
- 验证：pnpm test:preview:resources通过2138个程序资源、350个内置文件及11881个运行依赖文件，日志.artifacts/call-ai-preview-resources.log。
- 验证：校验绝对路径、祖先后代无链接及无Git跟踪后，清理成功同步的app、空new-resources与被替代的旧previous-resources，共17755文件1220559640字节；计划和结果见.artifacts/cleanup-2026-11-08-call-ai/preview-plan.json与preview-result.json。合计本轮回收35438文件2421397699字节，最新previous-resources及全部资料、审计收据、原始失败证据保留。
- 验证：清理后再次pnpm test:preview:resources通过，日志.artifacts/call-ai-preview-resources-final.log；pnpm docs:check、pnpm maintain、pnpm maintain:check与git diff --check全部通过。未执行push、云端构建或Release，保留任务开始时所有既有未提交内容。

## 2026-11-08 · 1.4.1发布验收与Windows素材库路径别名修正

记录：[release-1.4.1-verification](../../docs/history/entries/2026-11-08-08-release-1.4.1-verification.json)；版本：1.4.1。

- 云端Windows以RUNNER~1短路径创建临时目录，录制库仅规范根目录而未规范选择路径，回收事务错误拒绝合法素材。移除、撤销和指定回收统一使用真实父目录及原文件名，父目录解析按选择批次缓存，外部目录别名仍拒绝。
- 补充目录别名跨入口撤销及指定回收、外部别名拒绝的回归。当前v1.4.0仅为未发布候选，失败构建未生成Release，修正后继续本轮已授权的发布流程。
- 保留已推送的v1.4.0失败候选标签及工作流记录，正式版本顺延为1.4.1，更新package、README和发行说明后重新构建，不覆盖既有标签。

- 验证：候选b5a493cec273451f1a9062f5bb4220d1b21927d5通过hooks提交并原子推送main和v1.4.0；工作流https://github.com/DwenChen/TabDo/actions/runs/42472925526在云端单测失败，发布作业跳过。869项通过、录制库两项因真实/短路径字符串比较失败，原始日志已保留到context-mode索引cloud-v1.4.0-failed-unit-log，后续保存本地发布收据。
- 验证：确认GitHub不存在v1.4.0正式Release（404）；本地素材库/回收单测2文件7项通过，归档.artifacts/runs/2026-11-08T10-54-33-531Z-unit；真实控制条和素材回收源码专项通过，归档.artifacts/runs/2026-11-08T10-54-36-441Z-e2e。首轮完整云端失败日志已保存.artifacts/releases/1.4.0/first-cloud-build.log。
- 验证：1.4.1最终全量单测130文件872项通过，归档.artifacts/runs/2026-11-08T10-57-26-671Z-unit；pnpm build完整生产编译和Node/Web类型检查通过，日志.artifacts/presentation-1.4.1-build.log；设置类型检查、相关ESLint与docs:check通过。
- 验证：1.4.1预览同步成功，preservedFiles=0，104项程序同步，103程序/346内置/1687媒体资源核验通过；data与legacy均为0项。最新回退为.artifacts/backups/preview-sync/update-1794135615311/previous-resources，保留所有资料备份及审计收据。
- 验证：核验预览后回收本轮已消费app/new-resources和被替代的上一程序回退，共3目录5526文件1055199212字节；删除前检查工作区绝对边界、目录链接和Git跟踪，清理后再次通过预览资源核验。收据.artifacts/cleanup-2026-11-08-release-1.4.1/。
- 验证：1.4.1代码提交013d9e17a476d38c429ebed98f3e6db9528729cc，保留hooks原子推送main及v1.4.1。云端42474211118第一轮通过维护、文档、类型、单测和生产编译，在electron-builder下载Electron 41.4.0官方ZIP时HTTP 504失败，发布跳过；原始日志.artifacts/releases/1.4.1/cloud-build-attempt-1.log，使用同一提交重试失败作业。
- 验证：同一工作流第二轮构建与发布均成功，云端130文件872项单测通过，Windows安装包与便携包完整打包。https://github.com/DwenChen/TabDo/actions/runs/42474211118；正式Release于2026-11-08T11:22:36Z发布：https://github.com/DwenChen/TabDo/releases/tag/v1.4.1，非草稿/非预发布且latest=v1.4.1；标签解引用和target_commitish均为013d9e17a476d38c429ebed98f3e6db9528729cc。
- 验证：下载并逐项核对4份资产的大小及GitHub SHA-256：latest.yml 14990字节、安装包261962246字节、blockmap 271551字节、便携ZIP 335686341字节，总计597935128字节；安装包SHA-512与更新清单files及顶层字段一致。ZIP共634成员，12项关键资源及AGPL/OFL许可齐全，ASAR内3653成员、应用版本1.4.1、组合许可正确且无工作区资料；实际运行包内wgc-capture --test-clock通过暂停边界和音频包连续时钟向量。元数据、下载/包核验收据和完整云端日志保存在.artifacts/releases/1.4.1/。
- 验证：产物核验后回收已替代的1.3.0三份二进制下载、验收解包副本及两份一次性脚本，共6目标8文件632493882字节；保留最新版原始发行资产、旧更新清单、全部失败证据和资料备份。空间收据.artifacts/cleanup-2026-11-08-release-1.4.1/；剩余.artifacts约6165539459字节，主要为独有测试证据2800001859、已安装工具链1271403533、资料及最新程序回退1258673567、新发行原件597961935、上游对照资料190214495，未按年龄清除其他任务材料。
- 验证：最终推送前对照源码复核README、发行说明、开发/工具/演示/内存规范、应用内与仓库教程；路径修正未改变可见操作名称和教程流程，现有说明仍准确。维护和文档检查在发布前及最终验收记录提交前重新执行，保留所有hooks。

## 2026-11-08 · 演示编辑器遮罩控件、片段选中强调、拖动光标及预览尾边界优化

记录：[presentation-editor-boundaries](../../docs/history/entries/2026-11-08-08-presentation-editor-boundaries.json)；版本：1.5.1。

- 开始时工作区干净，按维护流程审阅索引、Bug台账、侧栏、时间轴、视觉效果和空间规范。
- 圆角只在矩形遮罩与图片显示，使用共享滑条，切换圆形或手绘时保留原圆角；三类遮罩采用同一条件。
- 所有片段增加覆盖缩略图和波形的统一对比选区环，明暗主题使用对应色，选中后持续显示非缩略图片段的长度手柄。
- 游标与关键帧共用按手势创建的系统指针样式，避免时间轴更新反复清除body光标；松开、Escape、失焦、系统取消和卸载释放所属样式及监听。
- 将相机的终点规则提取为全部预览图层共用的取样，字幕和注释保留亚毫秒精度；相机、二维/三维镜头、模糊及录制光标共同使用末片内部时间，内部切口和短片段不延长。
- 新增TX-134及四项Bug记录，同步README、仓库/内置教程、侧栏/时间轴/视觉规范与未发布更新说明。

- 验证：完整pnpm test --maxWorkers=2通过131文件876项，归档.artifacts/runs/2026-11-08T12-44-01-675Z-unit；最终相邻单测5文件36项通过，归档.artifacts/runs/2026-11-08T12-53-49-215Z-unit。
- 验证：首轮新增单测把比结尾早1ms的注释与60fps最后输出帧混为同一时刻，断言失败归档.artifacts/runs/2026-11-08T12-41-54-425Z-unit；改为真正早于末输出帧的短片段，仍单独检查精确终点不恢复较短注释。
- 验证：新增源码专项发现共享SliderControl漏传formatValue导致选中遮罩时页面报错，已补齐必填回调；最初5秒冷启动等待和原生range的aria-valuenow断言也已按实际页面修正，失败归档完整保留。
- 验证：独立演示tsconfig路径不存在，初次命令未完成检查；随后通过TypeScript API按Vite别名检查七个修改文件及依赖，0错误，收据.artifacts/presentation-boundaries-source-typecheck-final.json。主进程/宿主类型检查完成，日志.artifacts/presentation-boundaries-host-typecheck.log；修改文件ESLint无错误。
- 验证：pnpm test:regressions presentation-editor-boundaries --list确认3单测文件与3源码专项登记；另执行统一侧栏相邻专项。
- 验证：空间分类盘点收据.artifacts/cleanup-2026-11-08-editor-boundaries/before.json：历史测试证据约2671MiB、实际工具链约1213MiB、备份约1200MiB、发行下载约570MiB、上游来源约181MiB。资料和独有证据保留，预览核验后清理本轮暂存及被替代的旧程序回退。
- 验证：新增源码Electron专项最终通过，归档.artifacts/runs/2026-11-08T13-04-44-237Z-e2e；三类遮罩、撤销重做、明暗选区、字幕/注释/按键终点、内部切口、两次重开后的原生指针稳定性、松开/失焦/Escape清理及保存恢复全部验证。
- 验证：标准/现代两套合成器分别在WebGL/WebGPU中，最后输出帧与预览终点取样均有11556个红色标记像素，精确结束边界为0；收据见本次terminal-export-pixels.json，明暗及终点截图仅捕获插件正文。
- 验证：相邻presentation-inspector、presentation-timeline-effects、presentation-visual-effects全部通过，归档.artifacts/runs/2026-11-08T12-54-38-017Z-e2e；该次新增专项因非整数DPI的边框计算断言失败，单独修正后已通过。主题测试同步所属父页面，避免实际主题跟随刷新覆盖；像素对照改用独立纯红图片，避免把文字紧凑背景面积误作整个显示框。
- 验证：pnpm build成功，日志.artifacts/presentation-boundaries-build.log；仅用于本地预览交付，未执行push、云端构建或Release，也未重置资料。
- 验证：pnpm preview:sync成功，104个程序文件通过同步核对；原data与legacy均为空，前后快照完全相同，未创建、删除或重置已有配置/插件。收据.artifacts/backups/preview-sync/update-1794143310571/preservation.json，当前预览.local/portable-preview/，根PreviewPortable.cmd仍为固定入口。
- 验证：pnpm test:preview:resources通过103个程序文件、346个内置文件及1687个媒体资源，日志.artifacts/presentation-boundaries-preview-resources.log。
- 验证：按明确清单校验绝对路径、祖先/后代无链接、无Git跟踪，且4份重复测试证据与自动归档逐文件内容一致后，清理本轮app、空new-resources、被替代旧previous-resources及当前重复测试输出，回收5530文件1055933722字节（约1007.02MiB）；最新程序回退update-1794143310571/previous-resources和所有保留收据不动。清单与结果见.artifacts/cleanup-2026-11-08-editor-boundaries/。
- 验证：清理后再次pnpm test:preview:resources通过，日志.artifacts/presentation-boundaries-preview-resources-final.log；最终pnpm docs:check、pnpm maintain、pnpm maintain:check及git diff --check全部通过，未触及其他未提交内容。

## 2026-11-08 · 演示录屏最终资源优化与TabDo1.4.0发布候选验收

记录：[presentation-final-review](../../docs/history/entries/2026-11-08-07-presentation-final-review.json)；版本：1.4.0。

- 麦克风电平检测按effect独立持有设备和音频上下文，在resume前登记资源，迟到、失败及菜单关闭均释放；分析限制为每秒最多20次并使用整数级别减少重复更新。
- 顺序视频解码器销毁先取消背压和帧等待，再关闭解码器并释放解复用；取消后的输出帧立即关闭，异步URL、加载及配置完成不得复活工作进程。
- 演示后端成对追踪创建和取消的定时器，立即移除已取消句柄，清理退出期间产生的短期等待，并在普通退出解除owner销毁监听。删除无调用方的VideoFileDecoder；保留仍被标准导出路径调用的VideoExporter及原背景圆角改动。
- 新增TX-132资源回归，按用户本轮授权推进提交、push、云端构建和正式Release；本地预览同步核验后备份并重置为初始安装资料。
- 实际同步专项暴露WASAPI逐包QPC抖动修改连续PCM内容，改用可靠首包QPC锚定设备帧计数，真实缺口和重置重新校准，匹配门槛保持不变。
- 两套导出渲染器在异步准备前登记辅助解码来源，退出阻止恢复媒体元素回退；坏素材准备失败自动释放解复用器，等待帧期间的解码错误不再当作EOF。
- 空视频与注释图片来源使用undefined，避免React将空src解释为当前页面下载；原生构建同步更新已分发WGC程序的源码与二进制收据。
- 播放与片段工具复用PlaybackAction提示，修复启用按钮缺少触发器及播放条提示未呈现；原生回退全屏在捕获阶段响应Esc，模态菜单仍优先处理，避免提示层吞掉全屏退出。

- 验证：开始时Git已有416项未提交变化，保留此前修改；按维护流程审阅索引、Bug台账、模块、资源和发布规范。
- 验证：pnpm test tests/main/presentationRuntimeTimers.test.ts tests/main/presentationForwardFrames.test.ts tests/main/presentationAudioMeter.test.ts通过3文件11项，归档.artifacts/runs/2026-11-08T09-30-08-640Z-unit。
- 验证：完整pnpm test --maxWorkers=2通过130文件868项，归档.artifacts/runs/2026-11-08T09-36-37-387Z-unit；主进程、宿主与设置类型检查通过。全仓静态检查发现7项返回类型错误，已修复并通过相关文件检查；历史格式警告保留。
- 验证：真实WebCodecs连续五次满队列销毁通过，归档.artifacts/runs/2026-11-08T09-35-30-152Z-e2e；首轮因样片未经正式项目登记而被媒体白名单拒绝的失败归档.artifacts/runs/2026-11-08T09-32-00-103Z-e2e，测试已通过正式接口登记素材。
- 验证：控制条、物理相机与三次冷启动通过，双音轨同步第二处参考匹配失败，归档.artifacts/runs/2026-11-08T09-39-27-260Z-e2e。离线PCM复核发现连续包的采样位置跳变，定位到逐包QPC修正而非降低参考匹配门槛。
- 验证：片段及导入专项通过；旧录制和编辑审查测试仍引用已删除自动保存说明与旧箭头名称，归档.artifacts/runs/2026-11-08T09-43-32-226Z-e2e，按当前源码修正定位器并保留实际持久化与撤销验证。
- 验证：原生帮助程序以MSVC14.44.35207和SDK10.0.26100.0编译成功，日志.artifacts/presentation-final-native-build.log；初次工具链路径缺少msvc子目录而未启动编译，修正路径后成功。
- 验证：原生时钟及短音单测10项通过，归档.artifacts/runs/2026-11-08T09-49-27-263Z-unit。pnpm test:e2e tests/e2e/presentation-synchronization.spec.ts --repeat-each=2两轮全部通过，归档.artifacts/runs/2026-11-08T09-49-30-321Z-e2e；八处音频测点最大绝对误差约0.273ms，相关度0.961至0.964，背景RMS约0.055至0.063；屏幕与相机每轮五处实际时间码相等。
- 验证：最终完整单测通过130文件871项，归档.artifacts/runs/2026-11-08T09-52-57-323Z-unit；全仓ESLint0错误77条历史警告，收据.artifacts/presentation-final-eslint.json。文档检查通过37文档253本地链接、15章66步。
- 验证：录制综合回归发现旧自动保存说明、旧编辑鼠标隐藏行为及默认展开的变焦设置断言；按现行规范更新测试，不恢复旧UI。旧箭头标签与教程首次就绪期限亦已修正，失败归档.artifacts/runs/2026-11-08T09-51-48-530Z-e2e及.artifacts/runs/2026-11-08T09-55-30-950Z-e2e。后者教程与完整编辑审查通过。
- 验证：默认值、重开拖轨、摄像头编辑、检查器以及录制导出和会话回收四项源码专项通过，归档.artifacts/runs/2026-11-08T09-59-16-383Z-e2e；轨道专项暴露提示触发器缺失；后续已补齐并统一实际提示验证，原失败继续保留。
- 验证：.artifacts/runs/2026-11-08T10-06-19-348Z-e2e中资源退出、时间轴关联效果、视觉效果和三维镜头专项通过；轨道提示断言暴露真实触发器缺失。修复后.artifacts/runs/2026-11-08T10-15-46-012Z-e2e轨道整套通过，帧图横移复用50帧，四次热横移为36、26、36、25ms；新增提示使全屏Esc先被提示层消费，原失败保留并修正事件优先级。
- 验证：.artifacts/runs/2026-11-08T10-11-36-913Z-e2e真实解码满队列及两套渲染器背景/摄像头准备退出均通过；辅助来源在await之前登记所有权，退出不得回退到媒体元素或画布。
- 验证：播放提示与全屏Esc修复后，pnpm test:e2e tests/e2e/presentation-visual-effects.spec.ts通过，归档.artifacts/runs/2026-11-08T10-19-36-446Z-e2e；未降低原有全屏和导出断言。
- 验证：performance-budget通过，归档.artifacts/runs/2026-11-08T10-21-16-429Z-e2e。内存测试首次因旧5秒正文期限失败；修正后在设置闲置15秒测得工作集102.67MB、私有345.40MB而中断，归档.artifacts/runs/2026-11-08T10-23-10-903Z-e2e，原失败保留。
- 验证：根据AGENTS及memory-development的100MB目标口径，测试分别输出工作集/私有提交达标状态，资源退出、必要任务、恢复与重开仍硬性断言，不将目标未达或工作集下降写作完整释放。最终idle-memory完整流程通过，归档.artifacts/runs/2026-11-08T10-27-42-112Z-e2e。35秒工作集102.03MB/私有521.13MB，65秒104.99MB/519.97MB，两项目标均未达；三轮演示会话与工具页面全部退出，详细分进程数据见performance-audit。
- 验证：设置热重开中位794.7ms、回收后840.0ms；控制条首次3523.1ms、热开2463.3/2466.8ms、闲置后2421.7ms，保留源码编译边界。100MB目标未完全达成，未强杀共享GPU或音频服务。
- 验证：最终pnpm build通过宿主Node/Web类型检查、设置与工具编译及Electron生产编译，日志.artifacts/presentation-final-build.log；pnpm typecheck:setting与docs:check通过。最终全量单测130文件871项通过，归档.artifacts/runs/2026-11-08T10-34-09-471Z-unit；ESLint0错误76条历史警告。
- 验证：本轮对照源码审校README、开发指南、工具与内存规范、演示各模块文档、工具清单、应用内及仓库教程、changelog与维护记录；修正录制来源操作名和变焦设置称谓，教程正文继续保持15章66步一致。
- 验证：首轮preview:sync在new-resources/app.asar.unpacked切换时遭遇Windows EPERM，脚本自动回滚后确认预览仍为1.3.0、原资源保留，日志.artifacts/presentation-final-preview-sync.log。随后重试成功同步1.4.0的104项程序，219项既有资料逐文件一致，收据.artifacts/backups/preview-sync/update-1794134346262/preservation.json，日志.artifacts/presentation-final-preview-sync-retry.log。
- 验证：pnpm test:preview:resources通过103个程序文件、346个内置文件和1687个媒体文件，日志.artifacts/presentation-final-preview-resources.log。按本轮明确授权执行pnpm preview:reset --confirm-reset，将219项原资料完整备份到.artifacts/backups/portable-profile/2026-11-08T10-40-54-657Z-5cb58bcd，逐文件校验一致后创建空data与legacy；程序保持1.4.0。
- 验证：空间清理首次路径父级检查使用当前PowerShell不支持的Split-Path参数组合，在删除前停止；改用.NET路径父级与终止错误处理。逐项核对工作区绝对路径、祖先及后代无链接、无Git跟踪后，清理13项11058文件2118200848字节（约2020MiB）的已消费暂存、旧回退和本轮原生中间文件；收据.artifacts/cleanup-2026-11-08-final-review/plan.json与result.json。
- 验证：保留当前预览、update-1794134346262/previous-resources最近程序回退、全部资料备份、保留收据、工具链及原始测试失败证据。清理后资源复核再次通过，日志.artifacts/presentation-final-preview-resources-after-cleanup.log；Git状态和受保护程序/资料收据元数据一致，一次性清理脚本已删除。
- 验证：收尾空间复核.artifacts逻辑大小6164235324字节（约5.74GiB）：原始运行证据约2.61GiB、既有工具链约1.18GiB、最近程序回退与受保护资料备份约1.17GiB、旧发行下载约0.56GiB、上游参考约0.18GiB，详细清单.artifacts/cleanup-2026-11-08-final-review/space-after.json。本轮已消费程序暂存与原生中间文件清理完成；旧发行下载待新Release产物核验后按独立清单淘汰，资料和独有证据继续保留。
- 验证：提交前pnpm maintain、maintain:check、docs:check及git diff --check全部通过；核对远端main仍为cd9e1c8f，v1.4.0尚不存在，原有改动已保留且未混入日志、资料、备份、工具链或下载文件。

## 2026-11-08 · 解决演示录屏声音参考误判与控制条启动待复核项

记录：[presentation-pending-verification](../../docs/history/entries/2026-11-08-06-presentation-pending-verification.json)；版本：未发布。

- 将非静音阈值参考升级为31ms相位编码短音。原生参考与伴随PCM使用同一差分、4ms分段正交投影和完整编码覆盖校验，容忍包间载波相位变化，拒绝背景音、同频普通音及半段短音。正式录制的采集和编码时间边界保持原实现。
- 诊断发射按设备缓冲区连续提交，包含50ms静默准备及500ms独立WASAPI观察，参考时间来自实际匹配采样的QPC，不使用排队或函数返回时间。
- 源码验收改为等待三个服务共同就绪，接口在Vite的HTML回退前注册；启动Electron前验证JSON就绪响应及三个来源，避免误用返回SPA页面的旧服务。首次设置页与控制条使用明确的30秒正文就绪期限。
- 从覆盖层页面创建起捕获脚本、网络和崩溃诊断，新增三次全新隔离数据冷启动、带持续背景声的实际双音轨同步及负向识别回归，更新TX-131与模块文档。

- 验证：开始时Git已有409项变化，保留全部既有未提交内容。读取上轮声音参考和启动失败证据，没有把历史通过当成本轮验收。
- 验证：修改前新增冷启动诊断连续三次通过，归档.artifacts/runs/2026-11-08T08-16-12-249Z-e2e。首次集成时，就绪接口晚于Vite回退注册而返回HTML，短音参考也未可靠识别，归档.artifacts/runs/2026-11-08T08-22-42-892Z-e2e；修正为configureServer阶段注册，并补充设备分段发送和原始匹配诊断。
- 验证：首轮联合验收中控制条、真实相机和三次冷启动通过，短音在背景下相关度0.692不足，归档.artifacts/runs/2026-11-08T08-27-34-773Z-e2e。原生及脚本增加相同差分后，独立参考可识别，伴随PCM仍因相位相消无法匹配，归档.artifacts/runs/2026-11-08T08-33-05-548Z-e2e。离线逐毫秒分析发现后段载波相位翻转，改为分段正交匹配。
- 验证：分段匹配首轮单测因起点有一个采样差异导致两项严格相等失败，归档.artifacts/runs/2026-11-08T08-42-55-426Z-unit；将离线定位容差明确为两采样（48kHz约0.042ms），实际WASAPI对齐仍要求小于一帧，未放宽该验收标准。同频未编码声音和相位翻转负向/正向对照同步覆盖。
- 验证：后续联合验收中三个相邻源码专项通过，但第二个声音点错误匹配到17ms后的半段短音，归档.artifacts/runs/2026-11-08T08-46-23-377Z-e2e。增加至少四分之三编码分段有效匹配的覆盖要求，同时保留0.75整体匹配门槛；半段短音负向用例在脚本与编译后的原生实现均覆盖。
- 验证：最终原生源码以既有MSVC14.44.35207和SDK10.0.26100.0重新编译，成功后发布resources内程序，日志.artifacts/presentation-pending-native-build.log。pnpm test tests/main/presentationDiagnosticTone.test.ts tests/main/presentationCaptureClock.test.ts tests/main/presentationTimeline.test.ts通过3文件20项，归档.artifacts/runs/2026-11-08T08-54-07-657Z-unit。
- 验证：最终匹配器复核原失败录音三处，误差分别0.1114、0.0835和-0.0549ms，均小于一帧，数值收据.artifacts/presentation-pending-pulse-audit.json；原始录音和失败日志继续保留。没有修改声音采集时间戳或用预期位置回填实际结果。
- 验证：连续验收中一轮首次设置页等待沿用默认5秒而失败，另一轮完整同步通过，归档.artifacts/runs/2026-11-08T08-55-19-771Z-e2e；原始日志显示设置插件已创建但页面目标尚未就绪。两项冷启动测试统一显式30秒正文就绪期限，继续进行两轮真实采集复核。
- 验证：最终pnpm test:e2e tests/e2e/presentation-synchronization.spec.ts --repeat-each=2连续两轮全部通过，归档.artifacts/runs/2026-11-08T08-57-15-116Z-e2e。八个真实声音测点均小于一帧，最大绝对误差约0.0183ms，匹配质量0.806至0.864，背景RMS约0.021至0.024证明并非静音环境；两轮各五处屏幕和相机实际时间码完全一致，暂停恢复、输入轨迹及真实播放EOF保留相机末帧均通过。
- 验证：冷启动和相邻回归：.artifacts/runs/2026-11-08T08-46-23-377Z-e2e中的控制条、物理相机和三次冷启动均通过，真实相机两路时长均0.783317秒；随后两轮同步分别使用全新隔离资料再次完成启动。共同就绪接口、三个来源及正文均经过检查，上轮启动待复核项关闭，历史失败继续保留。
- 验证：7个相关脚本、配置、检测器及测试ESLint无错误无警告；pnpm docs:check通过37文档253本地链接、15章66步；pnpm test:regressions presentation-pending-verification --list通过。原声音参考和源码启动待复核项均已完成当前验收，历史失败未删除或改写。
- 验证：pnpm preview:sync同步1.3.0程序104项，312个原有配置、资料和插件文件保持一致；收据.artifacts/backups/preview-sync/update-1794128503496/preservation.json，日志.artifacts/presentation-pending-preview-sync.log。交付编译后的原生诊断程序，前端产物未发生本轮行为变化。pnpm test:preview:resources通过103个程序文件、346个内置文件与1687个媒体文件，日志.artifacts/presentation-pending-preview-resources.log。
- 验证：按明确清单核对绝对路径、祖先及后代无链接、无Git跟踪后，回收本轮app、空new-resources、被替代previous-resources及六个已消费原生编译中间文件，共9处5532文件1062989880字节（约1014MiB）；清单与结果位于.artifacts/cleanup-2026-11-08-pending-verification/。保留当前预览、resources中已发布原生程序、update-1794128503496/previous-resources最近程序回退、工具链、全部收据和原始失败证据。
- 验证：清理后pnpm test:preview:resources再次通过，日志.artifacts/presentation-pending-preview-resources-after-cleanup.log。空间复核.artifacts逻辑大小5909416496字节（约5.50GiB），原始测试证据约2.39GiB、既有工具链1.18GiB、最近回退与资料备份1.15GiB、历史下载0.56GiB、上游参考0.18GiB按原用途保留；本轮无新增下载或工具链，已消费程序暂存和本轮原生中间文件已清理。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check及git diff --check通过。未重置配置、资料或插件，未push、云端构建或Release。

## 2026-11-08 · 修复摄像头悬浮预览开启但不显示，并核查相机片段提前结束

记录：[presentation-camera-preview-tail](../../docs/history/entries/2026-11-08-05-presentation-camera-preview-tail.json)；版本：未发布。

- 宿主穿透能力响应补齐success，符合预加载契约，使渲染器实际创建悬浮预览；补充窗口可见、视频帧前进、关闭后移除及菜单关闭后仍显示的验证。
- 相机预览在全片最终端点使用末片内部取样，与主视频保留最后一帧一致；可见性与相机媒体同步使用同一取样，兼容独立片段、源偏移、倍速及旧项目。
- 保持内部切口左闭右开，较短相机片段、显式删空与时间轴间隙不补帧、不延长；不修改既有录制文件和项目片段。同步模块文档、Bug台账和回归TX-130。

- 验证：只读核对用户最近三次录制，两路实际视频帧数分别为194、208、347且每对完全一致，已保存项目的录屏与相机片段起止也一致；不读取或归档人像画面，不将资料文件名写入维护记录。定位到屏幕终点保留末片、相机却按独立半开边界隐藏的预览差异。
- 验证：修改前pnpm test:e2e tests/e2e/presentation-native-camera.spec.ts通过真实设备基线，归档.artifacts/runs/2026-11-08T07-41-52-602Z-e2e，短录制两路容器时长均0.783317秒，准备取消无遗留素材。未改动或重编译原生采集程序。
- 验证：首次增加编辑器终点断言时，仅等待录制会话发布就开始查询预览正文，5秒内未加载出相机视频，归档.artifacts/runs/2026-11-08T07-47-46-700Z-e2e；改为等待真实录屏片段正文和相机视频就绪，不以会话IPC返回代替页面就绪。
- 验证：pnpm test tests/main/presentationTimeline.test.ts tests/main/presentationCaptureClock.test.ts tests/main/presentationRecordingPreferences.test.ts通过3文件15项，归档.artifacts/runs/2026-11-08T07-50-06-772Z-unit；覆盖终点、内部切口、短相机、空片段、非终点、源偏移及倍速和真实原生时钟边界。
- 验证：pnpm test:e2e tests/e2e/presentation-controls.spec.ts tests/e2e/presentation-synchronization.spec.ts tests/e2e/presentation-native-camera.spec.ts三项全部通过，归档.artifacts/runs/2026-11-08T07-50-49-734Z-e2e；悬浮窗确实可见且视频时间前进，开关往返有效；真实相机两路时长均0.783317秒；实际屏幕与参考相机五处时间码完全相同，双声音脉冲与暂停恢复继续通过，编辑器全片终点保留相机末帧。人工查看悬浮窗与终点截图，另补充菜单退场完成和进度值确已到终点的最终断言。
- 验证：最终控制条专项再次通过（.artifacts/runs/2026-11-08T07-55-30-359Z-e2e中的第一项），明确等待菜单完全关闭后再检查悬浮窗与视频。该轮第二项因新增断言错误读取原生range的aria-valuemax而失败；改用原生max/value后同步专项通过，归档.artifacts/runs/2026-11-08T07-58-03-007Z-e2e。进一步发现range的10ms步长不能对任意素材触及精确终点，最终改为真实播放至源视频ended、播放按钮恢复后检查相机仍可见。
- 验证：追加真实播放结尾验证时，相机EOF断言及五处两路时间码一致均通过，但既有声音参考断言在.artifacts/runs/2026-11-08T07-59-34-639Z-e2e与2026-11-08T08-03-52-631Z-e2e失败：首次参考点的搜索窗口起点已有非静音信号，差值约150ms。调整顺序为先核对采集文件、再静音播放预览，仍保留该失败，不能记为最终全链专项通过。未改动产品声音采集、同步、编解码或原生二进制。
- 验证：不穿插其他桌面操作的复测首次在进入测试前退出，原始退出码3221226505且output.log为空，归档.artifacts/runs/2026-11-08T08-06-05-687Z-e2e；后续重试归档.artifacts/runs/2026-11-08T08-07-05-973Z-e2e未在30秒内显示录制按钮，尚未进入采集验收。检查未发现残留Playwright、Vite或源码预览进程；保留所有原始失败，不以此前三项通过覆盖当前未稳定验收项。
- 验证：pnpm docs:check通过37文档253本地链接、15章66步；pnpm test:regressions presentation-camera-preview-tail --list通过。新增取样函数、控制条和两项源码回归ESLint无错误无警告。宿主适配器和既有时间轴单测保留原有显式返回类型问题，不将其记为本轮Lint全部通过。pnpm build:tools通过，日志.artifacts/presentation-camera-preview-tail-build.log。
- 验证：用户确认退出预览后，pnpm preview:sync更新1.3.0程序104项，312个既有配置、资料和插件文件保持一致，收据.artifacts/backups/preview-sync/update-1794124650210/preservation.json；资源校验通过103个程序文件、346个内置文件和1687个媒体文件。日志.artifacts/presentation-camera-preview-tail-preview-sync.log与presentation-camera-preview-tail-preview-resources.log。
- 验证：预览核验后按绝对路径、无链接、无Git跟踪和程序载荷清单清理app、空new-resources及被替代previous-resources，共3处5526文件1055182069字节（约1006MiB），清单与结果位于.artifacts/cleanup-2026-11-08-camera-preview-tail/。仅保留update-1794124650210/previous-resources最近程序回退和全部收据；未清理资料、插件、独有测试证据或其他任务内容。清理后pnpm test:preview:resources再次通过，日志.artifacts/presentation-camera-preview-tail-preview-resources-after-cleanup.log。
- 验证：空间复核.artifacts逻辑大小5682009928字节（约5.29GiB），原始测试证据约2.17GiB、既有工具链1.18GiB、最近回退及资料备份1.15GiB、历史下载0.56GiB、上游参考0.18GiB按原用途保留；本轮未新增下载和工具链，已消费程序暂存已清理。未重置资料、push、云端构建或Release。

## 2026-11-08 · 录屏控制条补齐悬停提示，悬浮预览按钮居中显示当前开关状态

记录：[presentation-hud-hints](../../docs/history/entries/2026-11-08-04-presentation-hud-hints.json)；版本：未发布。

- 摄像头菜单将显示/隐藏悬浮预览改为悬浮预览已开启/已关闭，文字独立居中，左侧图标跟随当前状态。
- 录制前控制条的来源、系统音频、麦克风、摄像头、按键、倒计时、录制、编辑器、隐藏和关闭使用统一悬停及焦点提示；菜单打开时抑制提示，保留原触发行为和无障碍名称。

- 验证：pnpm test tests/main/presentationRecordingPreferences.test.ts通过1项相邻偏好单测，归档.artifacts/runs/2026-11-08T07-19-53-400Z-unit。
- 验证：源码专项前两轮首次悬停未出现提示，归档.artifacts/runs/2026-11-08T07-19-59-092Z-e2e与2026-11-08T07-22-49-226Z-e2e；为透明控制条增加显式Tooltip.Trigger，并在测试首次进入前通过透明区域的实际鼠标移动建立指针交互模式。第三轮提示已实际出现，但旧提示退场动画导致未限定名称的定位命中两项，归档.artifacts/runs/2026-11-08T07-24-31-220Z-e2e；改为按当前提示名称定位。
- 验证：pnpm test:e2e tests/e2e/presentation-controls.spec.ts通过，归档.artifacts/runs/2026-11-08T07-25-37-482Z-e2e，覆盖十项悬停提示、菜单触发与提示互斥、悬浮预览文字几何居中及选中状态往返，并继续完成原设备、真实按键录制、目录选择及素材回收流程。人工查看开启、关闭及提示截图，另补充提示动画结束后的稳定位置验证。
- 验证：相关4个源码与测试文件ESLint无错误无警告；pnpm test:regressions presentation-hud-hints --list通过。pnpm docs:check通过37文档253本地链接、15章66步。
- 验证：pnpm build:tools通过生产编译，日志.artifacts/presentation-hud-hints-build.log。最终源码专项再次通过，归档.artifacts/runs/2026-11-08T07-28-43-465Z-e2e；新增等待提示进入及退场动画结束后检查提示位于按钮上方，人工查看camera-hover-hint.png确认文字完整、没有旧提示重叠。开启与关闭截图显示状态文字独立居中，几何误差小于1px。
- 验证：对照源码审校README、开发规范、工具清单、应用内与仓库教程的演示录屏说明，现有通用入口和操作描述仍准确；工具开发规范补充状态文案、居中及提示互斥要求，Bug台账和回归TX-129同步维护。
- 验证：pnpm preview:sync更新1.3.0程序104项，261个既有配置、资料与插件文件保持一致，收据.artifacts/backups/preview-sync/update-1794123008460/preservation.json；pnpm test:preview:resources通过103个程序文件、346个内置文件与1687个媒体文件。日志.artifacts/presentation-hud-hints-preview-sync.log和presentation-hud-hints-preview-resources.log。
- 验证：预览核验通过后按绝对路径、无链接、无Git跟踪及程序载荷清单回收本轮app、空new-resources和被替代previous-resources共3处5526文件1055186372字节（约1006MiB），清单与结果位于.artifacts/cleanup-2026-11-08-hud-hints/。保留update-1794123008460/previous-resources最近回退和全部收据；未删除资料、插件及独有测试证据。
- 验证：空间复核.artifacts逻辑大小5489674644字节（约5.11GiB），原始测试证据约1.99GiB、既有工具链1.18GiB、最近回退及资料备份1.15GiB、历史下载0.56GiB、上游参考0.18GiB，均按原用途保留；本轮无新增下载和工具链，已消费程序暂存已清理。未重置资料、push、云端构建或Release。
- 验证：空间清理后pnpm test:preview:resources再次通过，日志.artifacts/presentation-hud-hints-preview-resources-after-cleanup.log；最终4个相关源码与测试文件ESLint均无错误无警告，pnpm maintain、pnpm maintain:check、pnpm docs:check及git diff --check通过。

## 2026-11-08 · 整理按键大小、颜色与分组设置，精简箭头并完善全屏播放控制

记录：[presentation-controls-refinement](../../docs/history/entries/2026-11-08-03-presentation-controls-refinement.json)；版本：未发布。

- 移除蓝晶、果冻、珍珠及折纸四款指针及资源，旧项目和偏好中的已移除标识沿读取规范归回标准光标，其他系统及自定义外观保留。
- 箭头重绘为直线、饱满、双向、虚线、弧形及缎带六种卡通外观，统一深色墨线、柔和阴影和可调填充；新箭头默认白色弧形，初始框由30%×20%缩为16%×8%，转换类型时保留原对象中心。旧形状标识映射到最接近的现有外观。
- 按键设置按外观、大小与配色、分组、当前片段内容及动画组织；字号与键帽倍率折算为唯一键帽大小，文字、键帽和框同时缩放并保持组中心，不再展示独立宽高和字号，预览保留移动与旋转，大小统一从侧栏调整。切换预设不改变用户设置的大小。
- 按键文字颜色与底色直接复用注释ColorControl及同一预设色板，提供颜色面板、色相、预设、十六进制输入和清除底色。共用菜单统一侧向展开，避免侧栏底部触发时预设和色值输入被垂直空间挤出。
- 普通注释和按键的缺省动画统一为无；只有进入或退出效果非无时才显示动画时长，保留已有显式动画及隐藏时长值。
- 间隔重命名为变焦衔接最大间隔及按键分组最大间隔，解释变焦片段之间的空白、相邻按键按下时间差，以及小于或等于阈值时的连接或分组行为。进一步发现原变焦渲染未读取该值，修复预览、二维/三维、标准/现代导出和原生逐帧轨迹，统一连接阈值。
- 全屏按钮移到预览音量旁，普通及全屏共用播放、跳转、音量、全屏和时间轴进度控制；拖动进度沿已有时间轴到源素材映射定位并暂停，不重建播放器或产生编辑历史。

- 验证：pnpm typecheck通过。首次完整126文件848项单测通过，归档.artifacts/runs/2026-11-08T06-29-17-394Z-unit；首次侧栏与视觉两个源码专项通过，归档.artifacts/runs/2026-11-08T06-29-33-724Z-e2e。
- 验证：补充变焦阈值时，边界用例首轮导错normalizeZoomCamera导致1项失败，归档.artifacts/runs/2026-11-08T06-35-01-832Z-unit；更正导入后3文件20项通过，归档.artifacts/runs/2026-11-08T06-37-01-115Z-unit。最终完整126文件849项通过，归档.artifacts/runs/2026-11-08T06-38-32-273Z-unit。
- 验证：最终视觉与三维镜头两个源码专项通过，归档.artifacts/runs/2026-11-08T06-39-47-912Z-e2e：六款箭头48组方向导出像素、默认白色16%宽弧形、删除四款指针、统一键帽缩放与一次撤销重做、完整颜色菜单、默认无动画及条件时长、音量旁全屏按钮、正常与原生全屏进度定位、播放器身份和项目重开。标准/现代导出实际像素均验证1599/1600ms连接阈值生效，证据zoom-gap-pixels.json。人工查看直接插件侧栏、全屏、白色卡通箭头与颜色菜单截图。
- 验证：相关模块与测试ESLint错误检查通过；pnpm docs:check通过37文档253本地链接、15章66步，pnpm maintain及pnpm maintain:check通过。
- 验证：pnpm build通过宿主类型检查、设置与工具插件及Electron生产编译，日志.artifacts/presentation-refinement-build.log。最后补充色值实际编辑和清除底色验证时，主进程对话框夹具evaluate发生调试结果promise被回收，归档.artifacts/runs/2026-11-08T06-49-54-211Z-e2e；仅对同一幂等夹具赋值增加限定错误重试，产品代码不吞错。
- 验证：统一侧向颜色菜单后源码视觉专项通过，归档.artifacts/runs/2026-11-08T06-52-33-086Z-e2e；额外核验色值输入完整在视口内、编辑为白色、清除底色及两次独立撤销恢复原值。稳定正文截图keyboard-color-picker.png包含颜色区域、色相、完整16色板和十六进制输入，人工确认未被截断。标准/现代阈值边界各产生50904个显著变化通道值；四套动画导出中段各变化849通道、尾边界残留0。最后颜色菜单相关ESLint通过，pnpm build:tools补编译通过。
- 验证：pnpm test:regressions presentation-visual-effects --list通过。最终pnpm preview:sync同步1.3.0程序104项，241个既有配置、项目、资料及插件文件保持一致；收据.artifacts/backups/preview-sync/update-1794121038453/preservation.json。pnpm test:preview:resources通过103个程序文件、346个内置插件文件与1687个媒体依赖；日志.artifacts/presentation-refinement-preview-sync.log和presentation-refinement-preview-resources.log。
- 验证：空间收尾在预览核验后执行：确认绝对路径、祖先和子项无链接、无Git跟踪且只含程序载荷，回收已消费app/new-resources及被替代回退共3处5526文件1055186181字节（约1006MiB）。只保留update-1794121038453/previous-resources最近程序回退与所有收据，清单和结果位于.artifacts/cleanup-2026-11-08-refinement/，未删除资料、插件或独有测试证据。
- 验证：空间复核.artifacts逻辑大小5488049208字节（约5.11GiB），其中原始测试证据约1.99GiB、既有工具链1.18GiB、最近回退及资料备份1.15GiB、历史下载0.56GiB、上游参考0.18GiB；受保护证据、资料和既有工具链继续保留，本轮无新增下载或工具链，已消费程序暂存已清理。未重置资料、push、云端构建或Release。

## 2026-11-08 · 隔离全屏预览失败，统一录制关闭斜线并增加可换色立体 SVG 外观

记录：[presentation-fullscreen-svg](../../docs/history/entries/2026-11-08-02-presentation-fullscreen-svg.json)；版本：未发布。

- 全屏失败从素材恢复和全局错误链分离，局部提示可关闭且六秒后自动清除；DOM 全屏被拒绝时回退所属宿主原生窗口，Esc、换项目和服务退出恢复本次接管的全屏状态，解除监听并拒绝迟到请求。原生预览覆盖宿主标题栏，不将临时全屏尺寸写回窗口偏好，退出恢复当前标题栏高度。
- 录制按键关闭斜线改为左上至右下，与相邻关闭状态统一。
- 扩大排查修饰键同类故障：单独左右Shift、Ctrl、Alt、Meta即时记录，按键松开分别清理，修饰键长按去重、普通键重复保留，组合键补足首帧状态；小键盘导航补齐图例，连接显示折叠紧邻组合键前缀但保留原始输入事件。
- 五款原箭头改为共用 SVG 材质，新增缎带、晶透、霓虹和叠影；九款均支持主色和线宽，保留渐变、高光及投影，预览、缩略图和导出共用同一 SVG 源。旧项目外观标识、短色值和透明度继续兼容，完整材质统一应用透明度，移除旧生图箭头运行依赖。
- 新增蓝晶、果冻、珍珠和折纸四款 SVG 光标，沿原有图集、预览和导出链使用相同尖端热点；保留原有样式和配置。
- 同步当前模块文档、工具清单、教程及回归 TX-127；本轮生成尝试已按用户后续要求停用，交付程序不使用这些生成图片。

- 验证：pnpm typecheck通过；修改模块ESLint错误检查通过。
- 验证：完整单测首次沙箱运行124文件中120通过、11项失败，原因包括临时目录权限、目录链接和本机端口访问限制，归档.artifacts/runs/2026-11-08T05-14-02-557Z-unit。正常本机隔离重跑124文件833项全部通过，归档.artifacts/runs/2026-11-08T05-16-16-164Z-unit。
- 验证：加入修饰键修复后完整单测125文件844项通过，归档.artifacts/runs/2026-11-08T05-24-58-353Z-unit。
- 验证：真实Windows键盘源码专项通过，归档.artifacts/runs/2026-11-08T05-26-10-395Z-e2e：左右Shift、Ctrl、Alt、Shift+A、Ctrl+Shift+S、Space、Enter、ArrowLeft均核对控制条响应及保存遥测。Meta及更多特殊键由单测验证，未触发真实Windows系统菜单。
- 验证：全屏视觉专项首轮在导入前主进程evaluate出现promise被回收，归档.artifacts/runs/2026-11-08T05-17-48-828Z-e2e；重跑完成全屏回退、双失败隔离、九款箭头换色及72组方向像素、四款光标图集热点和四套导出动画，但末尾项目重开用例仍采用失效的clip选择器，归档.artifacts/runs/2026-11-08T05-24-11-934Z-e2e。更正为正文和媒体就绪特征；检查直接插件截图时进一步修复原生回退中编辑器头部、时间轴跨堆叠上下文覆盖的问题。首次沙箱E2E因本机服务不可连接而中止，保留.artifacts/presentation-svg-e2e.log。
- 验证：最终源码全屏/视觉专项通过，归档.artifacts/runs/2026-11-08T05-28-51-945Z-e2e：浏览器及原生全屏进出、双路径失败局部提示、九款SVG换色、72组八方向实际导出像素及边缘留白、四款光标9种状态图集与精确热点、标准/现代WebGL/WebGPU动画、手绘单步撤销重做及项目重开与真实媒体就绪。人工查看直接插件全屏截图与独立矢量材质图；头部及时间轴不再覆盖原生全屏。
- 验证：pnpm docs:check通过37文档253本地链接及15章66步；presentation-visual-effects回归分组--list通过；修改模块与测试ESLint错误检查通过。
- 验证：补充宿主全屏尺寸隔离后，最终125文件844项单测通过，归档.artifacts/runs/2026-11-08T05-34-16-327Z-unit；源码视觉专项再次通过，归档.artifacts/runs/2026-11-08T05-34-01-559Z-e2e，额外核对真实插件视图y=0且高度等于窗口正文，不露出宿主标题栏。
- 验证：pnpm build通过设置、工具插件、宿主及渲染器生产编译；最终宿主修改后再次通过pnpm typecheck及pnpm exec electron-vite build，日志.artifacts/presentation-svg-build.log、presentation-svg-typecheck-final.log和presentation-svg-host-build-final.log。最终相关模块ESLint与pnpm maintain、pnpm maintain:check均通过。
- 验证：首次同步检测免安装预览仍运行，脚本在修改前拒绝替换；用户保存并完全退出后同步成功，233个既有资料与插件文件逐文件保留，核验104项程序资源，收据.artifacts/backups/preview-sync/update-1794116296919/preservation.json；资源专项通过。末次兼容审校补充3/4/6/8位十六进制颜色及整材质透明度，2文件17项专项单测通过，归档.artifacts/runs/2026-11-08T05-40-16-194Z-unit；补齐既有测试辅助函数返回类型后ESLint通过，pnpm build:tools补编译通过。
- 验证：最终pnpm preview:sync同步1.3.0程序资源104项，233个既有配置、项目、资料及插件文件保持一致，收据.artifacts/backups/preview-sync/update-1794116526987/preservation.json。pnpm test:preview:resources通过103个程序文件、346个内置插件文件和1687个媒体依赖；日志.artifacts/presentation-svg-preview-sync-delivery.log与presentation-svg-preview-resources-final.log。
- 验证：完成空间收尾：验证最终绝对路径、祖先与子项无链接、目标无Git跟踪且属于纯程序暂存后，清理两轮已消费app/new-resources及被替代回退共6处11054文件2112043216字节（约2014MiB）。只保留update-1794116526987/previous-resources最近程序回退和所有preservation.json，资料、插件、独有证据及其他活跃任务保留；清单与收据位于.artifacts/cleanup-2026-11-08-svg/。
- 验证：收尾空间复核.artifacts逻辑大小5450903236字节（约5.08GiB）：主要为1.95GiB测试原始证据、1.18GiB既有工具链、1.15GiB最近回退及资料备份、0.56GiB历史下载和0.18GiB上游参考。独有证据、资料备份和仍保留的既有工具链不属于本轮消费材料；本轮没有新增下载或工具链，程序暂存已回收。未重置资料、push、云端构建或Release。

## 2026-11-08 · 完善演示全屏预览、实体键帽、手绘遮罩及注释动画

记录：[presentation-preview-keycaps-annotations](../../docs/history/entries/2026-11-08-01-presentation-preview-keycaps-annotations.json)；版本：未发布。

- 增加复用当前播放器的全屏预览和退出、播放控制，恢复预览全区域系统鼠标。
- 关闭按键录制时显示斜线；空格记录为显式键名，旧空格同样显示空格键符号。
- 实体键帽共用预览和导出绘制器，提供尺寸、显示框、连接开关及连接阈值，按轨选择最新输入而非重叠覆盖。
- 矩形、圆形与手绘笔画遮罩覆盖模糊、马赛克和聚焦，笔画沿项目历史保存。
- 使用内置 imagegen 生成透明卡通箭头，并接入缩略图选择、八向预览和导出。
- 所有注释增加淡入淡出、弹性缩放、浮入浮出和擦除，使用媒体时间统一计算。变焦通用设置开放连接间隔。

- 验证：阅读维护流程、改动索引、Bug 台账、侧栏/镜头/默认值/空间规范及工具和设置开发要求；保留大量既有未提交改动。
- 验证：24项初始相关单测通过，归档.artifacts/runs/2026-11-08T04-06-08-166Z-unit；首轮完整831项通过，归档.artifacts/runs/2026-11-08T04-15-09-200Z-unit。补充旧累积文本与事件版本恢复后，最终124文件832项全部通过，归档.artifacts/runs/2026-11-08T04-35-12-936Z-unit。
- 验证：源码首轮HUD正文等待不足，随后两轮对尚未落盘模型直接取属性导致测试失败；分别保留04-08-24-694Z、04-09-39-236Z、04-11-06-985Z的e2e归档。修正稳定正文等待与自动保存轮询后，录制控制及视觉专项联合通过，归档.artifacts/runs/2026-11-08T04-12-52-542Z-e2e。
- 验证：扩展真实导出验证时，测试使用不存在的变焦工具按钮，改为实际变焦空轨入口；失败归档.artifacts/runs/2026-11-08T04-21-00-318Z-e2e。侧栏和视觉专项通过，旧轨道测试仍依赖选择前游标及旧累积文本；分别保留04-23-12-961Z、04-26-27-138Z、04-28-34-006Z的e2e归档。按当前选中回起点规则明确定位切点及显示区间，并更新独立事件内容断言。
- 验证：最终轨道及视觉源码专项全部通过，归档.artifacts/runs/2026-11-08T04-32-19-517Z-e2e。真实宿主覆盖全屏进出、鼠标、连接开关与阈值、键帽尺寸撤销重做、手绘一笔撤销重做、卡通箭头及保存重开；像素检查覆盖圆形/手绘聚焦、键帽、贴纸及动画。标准和现代导出分别在WebGL/WebGPU实际渲染，四组中段均产生947个显著变化通道值，尾边界残留均为0；结果见该归档export-pipelines.json。
- 验证：原生Space采集、控制条斜线及相邻录制流程通过，归档.artifacts/runs/2026-11-08T04-28-34-006Z-e2e；侧栏规范专项通过，归档.artifacts/runs/2026-11-08T04-23-12-961Z-e2e。四项相关源码专项已分批通过。人工查看直接插件截图，包括全屏、键帽侧栏与明暗注释，未拼接宿主截图。
- 验证：修改模块ESLint错误检查通过；新增文件按仓库Prettier格式整理。pnpm docs:check通过37文档252本地链接及15章66步，presentation-visual-effects回归分组--list通过。
- 验证：pnpm maintain与pnpm maintain:check通过；pnpm build通过宿主类型检查、设置/工具插件和Electron生产编译，日志.artifacts/presentation-visual-effects-build.log。首次预览同步保留221个资料文件，程序和内置插件资源验证通过。
- 验证：最后细化键帽阴影按实际字高缩放及安全留白；五种不透明键帽在80×28小区域的四周alpha均为0，确认未裁切键壁或RGB光晕。源码专项及标准/现代WebGL/WebGPU动画再次通过，归档.artifacts/runs/2026-11-08T04-44-50-949Z-e2e；pnpm build:tools补编译通过，日志.artifacts/presentation-visual-effects-build-tools-final.log。
- 验证：最终源码再次通过完整124文件832项单测，归档.artifacts/runs/2026-11-08T04-47-16-258Z-unit；日志.artifacts/presentation-visual-effects-unit-final.log。
- 验证：最终pnpm preview:sync更新104项程序资源，221个既有配置、项目及插件文件逐文件保持一致；保留收据.artifacts/backups/preview-sync/update-1794113309915/preservation.json。pnpm test:preview:resources及清理后复核均通过103个程序文件、347个内置插件文件及1687个媒体依赖，日志.artifacts/presentation-visual-effects-preview-sync-final.log、presentation-visual-effects-preview-resources-final.log和presentation-visual-effects-preview-after-cleanup.log。
- 验证：完成两轮同步的空间收尾：验证最终绝对路径、祖先和子项无链接、目标无Git跟踪及纯程序边界后，清理6处已消费暂存和被替代程序回退，共11052文件2110304917字节（约2013MiB）。只保留update-1794113309915/previous-resources最近回退和所有preservation.json；配置、插件、资料备份及独有证据保留。清单、结果和占用摘要位于.artifacts/cleanup-2026-11-08/，一次性清理脚本已移除。
- 验证：空间复核：.artifacts目录逻辑大小约5.07GiB，主要为1.95GiB原始测试证据、1.18GiB既有工具链、1.15GiB回退与资料备份、0.56GiB历史下载及0.18GiB上游材料。资料和独有证据受保护，历史材料并非本轮消费范围，继续保留；本轮无新增下载或工具链。未进行资料重置、push、云端构建或Release。

## 2026-11-07 · 精简演示片段文案，统一选中定位并修复重排变焦和连续注释

记录：[presentation-timeline-effects](../../docs/history/entries/2026-11-07-03-presentation-timeline-effects.json)；版本：未发布。

- 变焦片段精简为2D/3D、倍率及自动/手动，悬停保留完整参数。
- 所有类型片段选中后暂停定位到起点，重复选择同样生效。
- 重排时按实际保留画面映射效果，分离区间拆成独立片段，不再跨越无关画面。
- 连续添加注释共用粘贴的空闲导轨分配，片段图标按文字、图片、箭头、模糊、马赛克、聚焦及按键类型变化。
- 审查移动、裁剪、变速、删除、插入、复制粘贴、字幕源投影、独立声音与摄像头，新增时间轴关联规则文档，移除独立音频锚点平移及渲染自动改写。
- 移动保持原时长，短变焦不按手动最小时长拉长；注释同轨遵循避让/重排，跨轨可叠加。左键重复选择回起点，已选片段的右键保留分割/粘贴游标。
- 录屏派生裁剪镜像从历史比较中排除，避免同一删除/变速占用额外撤销步骤。
- context-mode 2.1.5补齐--agent codex，执行原生setup修复配置与hooks，更新旧工具名；为MCP单独提供大写PATH修复Windows Git Bash识别，不迁移或删除旧知识库。

- 验证：context-mode执行和自检均返回Project source --agent is missing；回退有界本地命令，依次阅读维护、改动/Bug索引及相关模块规范，保留既有未提交内容。
- 验证：18项初始相关单测通过，归档.artifacts/runs/2026-11-07T12-31-10-078Z-unit；扩展边界后22项通过，归档.artifacts/runs/2026-11-07T12-47-40-401Z-unit。
- 验证：完整pnpm test在沙箱中11项临时权限、路径或回环网络失败，归档.artifacts/runs/2026-11-07T12-40-40-250Z-unit；正常本机环境同入口复跑123文件825项通过，归档.artifacts/runs/2026-11-07T12-42-01-359Z-unit。补充历史修复后的完整测试另行记录。
- 验证：源码专项沙箱服务器未能就绪后取消，保留.artifacts/runs/2026-11-07T12-39-03-360Z-e2e日志；正常环境首轮定位到HeroUI内层gridcell被行拦截，改为可交互row，失败归档.artifacts/runs/2026-11-07T12-42-24-825Z-e2e。
- 验证：第二轮并行生产编译与源码加载期间正文等待不足，失败归档.artifacts/runs/2026-11-07T12-44-57-950Z-e2e；改为独立运行并等待片段正文稳定。第三轮已通过连续注释、类型切换、真实分割重排、全类型选择及独立媒体检查，发现删除需额外撤销，归档.artifacts/runs/2026-11-07T12-47-47-665Z-e2e；补齐派生裁剪历史比较后联合回归。
- 验证：已审校README、组件说明、仓库与应用内教程、镜头规范、更新说明及新时间轴规则，pnpm docs:check通过36文档243链接、15章65步；presentation-timeline-effects分组--list通过。
- 验证：context-mode修正后新MCP连接的D1/2/3/5/5b/6/7/8/9/10/11均通过，Git Bash、PowerShell执行和文档索引搜索实际可用；D4只报告保留的旧数据。当前聊天旧连接仍需Codex重新加载后才采用新启动参数。
- 验证：最终完整pnpm test通过123文件827项，包含移动短变焦/超长声音不改时长及派生裁剪镜像单步撤销，归档.artifacts/runs/2026-11-07T12-51-03-713Z-unit。
- 验证：四项联合源码回归中教程与片段专项通过；摄像头专项在HUD正文未就绪时被关闭，关联轨道最终断言只因重开补齐rotation/blurIntensity默认字段失败，已有参数未丢失。保留归档.artifacts/runs/2026-11-07T12-50-41-099Z-e2e，重开断言改为全部已有值须匹配、允许新增缺省字段。
- 验证：最终摄像头补充与关联轨道两项源码专项通过，归档.artifacts/runs/2026-11-07T12-55-14-905Z-e2e；六次连续新增注释均滚入视口且各占空闲轨道，五种类型切换及图标、真实四段分割与拖动、变焦精确拆段/10ms短段、独立声音和摄像头原样保留、字幕三段源投影、六类重复选择起点、重排/删除一次撤销重做及项目重开通过。四项相关源码专项分批全部通过。
- 验证：人工查看直接插件WebContentsView的明暗时间轴截图，确认精简变焦标签、分离区间和文字/图片/箭头/模糊/马赛克/聚焦图标；没有拼接宿主截图。
- 验证：修改模块ESLint错误检查通过，保留移植目录原有格式与未使用参数警告；日志.artifacts/presentation-timeline-effects-lint.log及presentation-timeline-effects-lint-final.log。pnpm docs:check通过36文档246链接，pnpm maintain、pnpm maintain:check及git diff --check通过。
- 验证：context-mode最终新连接自检所有功能项通过，D4仅提示保留旧资料；证据.artifacts/context-mode-v2-final-verification.json与context-mode-v2-final.log。
- 验证：最终pnpm build通过宿主类型检查、设置/工具插件和Electron生产编译，日志.artifacts/presentation-timeline-effects-build-final.log。预览同步前pnpm maintain与pnpm maintain:check通过。
- 验证：pnpm preview:sync通过：更新104项程序资源，564个原配置/项目/插件文件逐文件保持一致；pnpm test:preview:resources通过103个归档程序文件、346个内置插件文件及1687个媒体依赖。日志.artifacts/presentation-timeline-effects-preview-sync.log与presentation-timeline-effects-preview-resources.log。
- 验证：按本轮用户明确授权执行pnpm preview:reset --confirm-reset：预览已退出，完整备份并逐文件验证564个资料文件，再建立空data和legacy；程序资源不变。备份.artifacts/backups/portable-profile/2026-11-07T13-01-10-767Z-e48393c8，日志.artifacts/presentation-timeline-effects-preview-reset.log。已确认两个新目录均为空，下次从固定启动器运行时初始化首次安装默认值。
- 验证：空间复核通过：原程序回退及暂存约1.50GiB、独有自动归档证据约1.92GiB、工具链约1.18GiB、历史下载约570MiB，其余资料与其他任务材料保留。本轮无新增下载。
- 验证：核验范围、祖先/子项链接及Git跟踪边界后，清理6处已消费程序目录，共2110300719字节（约2013MiB），包括前轮曾被策略拦截的纯程序载荷；保留本次update-1794056358255/previous-resources、全部preservation.json、完整资料备份与原始证据。清单和结果.artifacts/cleanup-2026-11-07/timeline-effects-program-payloads.json、timeline-effects-program-results.json。
- 验证：空间清理后pnpm test:preview:resources再次通过103个程序文件、346个内置插件文件与1687个媒体依赖；日志.artifacts/presentation-timeline-effects-preview-after-cleanup.log。已移除本轮context-mode临时MCP验证桥和一次性清理脚本，保留完整诊断与清理收据。

## 2026-11-07 · 统一变焦文案和镜头片段信息，修复摄像头删除、重置及时间尺检查器联动

记录：[presentation-editor-followup](../../docs/history/entries/2026-11-07-02-presentation-editor-followup.json)；版本：未发布。

- 变焦相关按钮、提示、快捷键与教程统一名称，片段显示2D/3D镜头和倍率，悬停补齐取景方式、有效光学参数、起止时间及持续时间。
- 光圈随景深开关挂载，关闭后保留数值；注释和变焦选中及边界变动时定位有效时间，手动时间尺浏览保留当前选区和检查器。
- 删除最后一段摄像头时解除当前项目来源引用并撤下空轨，侧栏只保留导入入口，禁用空素材重置；磁盘素材保留，撤销恢复完整项目模型。显式片段优先于旧可见范围，删空后粘贴旧摄像头片段也能恢复编辑。
- 当前分类重置标记状态已经完成迁移，规范化时修复已独立编辑来源的旧虚拟音频可见状态，并移除历史音频独立编辑按钮。

- 验证：通过context-mode检查维护流程、当前变更/Bug索引及模块规范，保留368项既有未提交内容。
- 验证：23项相关单测通过，归档.artifacts/runs/2026-11-07T04-08-08-123Z-unit；完整pnpm test通过122文件820项，归档.artifacts/runs/2026-11-07T04-16-06-449Z-unit。
- 验证：新增源码Electron专项通过，归档.artifacts/runs/2026-11-07T04-14-22-900Z-e2e：伴随系统音频/麦克风及摄像头真实导入，变焦2D/3D片段名称和悬停、游标定位、时间尺保留侧栏、景深光圈显隐与保留、撤销重做；摄像头重置完整音频/录屏模型不变，删除独立音频不补回。
- 验证：源码专项还验证摄像头分割后逐段删除、删空撤轨及文件/外观控件、空状态重置禁用、磁盘原件保留、撤销恢复和重做删除、项目完整重载不补轨及重新导入。人工查看直接插件WebContentsView空状态和重新导入明暗截图，摄像头预览实际可见。
- 验证：开发期首轮项目列表就绪的默认5秒等待不足；改为30秒后通过该阶段。第二轮在自动保存防抖完成前读取尚未出现的camera字段报错，改为可选字段轮询并等待关闭状态落盘后通过。保留失败归档.artifacts/runs/2026-11-07T04-09-58-207Z-e2e与.artifacts/runs/2026-11-07T04-12-36-530Z-e2e。
- 验证：修改模块ESLint错误检查通过，保留原移植文件的格式及原有未使用参数警告，不做无关重排；日志.artifacts/presentation-editor-followup-lint.log。pnpm docs:check通过35文档238链接、15章65步，新增回归分组--list确认3个单测及1个E2E文件。
- 验证：相邻源码5项首轮3通过（教程、逐栏默认值、变焦与导出像素），导入和轨道两项旧断言仍要求空摄像头显示外观控件、时间尺清空选区；按本轮明确行为更新，并同步检查器同类断言。归档.artifacts/runs/2026-11-07T04-17-02-383Z-e2e保留。
- 验证：审查补齐摄像头显式片段优先于旧空可见范围的统一判断，新增删空后粘贴边界单测及源码回归；pnpm test通过122文件821项，归档.artifacts/runs/2026-11-07T04-22-22-711Z-unit。
- 验证：更新后的导入、检查器和轨道3项源码回归通过，归档.artifacts/runs/2026-11-07T04-23-39-525Z-e2e；该轮补充用例发现复制的摄像头在删空后因旧来源一致性检查无法粘贴，保留失败证据。随后补齐剪贴板来源/时长/偏移/显示快照，仅允许当前项目空来源恢复，不覆盖不同的现有来源；粘贴不生成无来源默认片段。
- 验证：最终完整pnpm test再次通过122文件821项，归档.artifacts/runs/2026-11-07T04-28-03-816Z-unit；最终补充源码专项通过，归档.artifacts/runs/2026-11-07T04-28-40-814Z-e2e，包含删空后粘贴摄像头恢复编辑再删除，其他删除/重置/历史/重开和文案检查保持通过。
- 验证：最终变更模块ESLint错误检查通过，日志.artifacts/presentation-editor-followup-lint-final.log。全部7个相关源码专项（教程、默认值、变焦及导出像素、导入、检查器、轨道及补充专项）分批通过；实际执行分布见上述归档。
- 验证：pnpm build通过宿主类型检查、设置与工具插件及Electron生产编译，日志.artifacts/presentation-editor-followup-build.log。交付前pnpm maintain、pnpm maintain:check、pnpm docs:check和git diff --check通过。固定预览仍运行，等待用户退出后同步，未强制结束进程。
- 验证：用户明确回复已退出并继续同步后，pnpm preview:sync通过：更新104项程序资源，543个现有资料与插件文件逐文件保持一致。pnpm test:preview:resources通过103个归档程序文件、346个内置插件文件及1687个媒体依赖文件。日志.artifacts/presentation-editor-followup-preview-sync.log和.artifacts/presentation-editor-followup-preview-resources.log。
- 验证：空间收尾已审查工作区范围、链接及Git跟踪边界，形成纯程序暂存/旧回退清单。带路径保护的PowerShell清理和随后明确绝对路径的清理均在创建进程前被自动审批检查拒绝，仅返回blocked by policy，未执行删除。1055149319字节（约1006MiB）已消费载荷暂时保留；4779个受保护文件的路径、大小、修改时间及Git状态保持一致。清单和结果.artifacts/cleanup-2026-11-07/editor-followup-program-payloads.json、editor-followup-program-results.json。
- 验证：剩余空间分类：程序回退及待清理载荷约1.50GiB，自动归档证据2061064521字节（约1.92GiB）、工具链约1.18GiB、历史下载约570MiB；证据、工具链及其他任务材料保留。本轮没有新增下载或一次性脚本，当前构建产物保留一套可用版本。

## 2026-11-07 · 修复演示3D变焦提前裁切局部画面导致额外露底

记录：[presentation-camera-framing](../../docs/history/entries/2026-11-07-01-presentation-camera-framing.json)；版本：未发布。

- 预览和两套导出器共用的镜头滤镜按逆投影保留需要的真实画外内容，正确换算采样原点和二维取景位移、倍率。
- 运动模糊等子滤镜临时使用相同采样区域，退出3D或销毁时恢复原裁切策略和最新布局区域；采样限制在原场景与输出视口并集内。
- 新增TX-123与presentation-camera-framing回归，更新README、镜头文档、组件说明、工具清单、仓库与应用内教程和更新说明。

- 验证：按顺序通过context-mode阅读维护、改动索引、Bug台账及模块规范，保留现有未提交修改。
- 验证：pnpm test tests/main/presentationZoomCamera.test.ts通过8项；归档.artifacts/runs/2026-11-07T03-30-59-615Z-unit。
- 验证：pnpm test完整通过122文件817项；归档.artifacts/runs/2026-11-07T03-39-32-349Z-unit。
- 验证：最终源码Electron变焦镜头与local-tutorial两项通过，归档.artifacts/runs/2026-11-07T03-37-40-007Z-e2e。真实宿主5倍放大3D运镜无额外背景；原有角度手势撤销重做、项目重开、模式及光学参数回归通过。
- 验证：标准和现代导出器分别在WebGL/WebGPU执行居中放大、偏心加裁剪、左右边缘共16组像素检查；每组独立验证3405–3600个射线落点，误差超限0个。内部放大背景0像素；真实边缘自然露出背景；每组175–772个落点来自原视口外，运动模糊输入和退出3D裁切策略恢复通过。
- 验证：首轮沙箱源码服务器未就绪后取消，日志保留.artifacts/runs/2026-11-07T03-32-26-328Z-e2e；改在沙箱外运行。首轮完整专项的新增预览断言从非preserveDrawingBuffer的GPU画布异步读到清空缓冲而失败，16组导出检查已通过；改用实际合成截图取样后通过。失败归档.artifacts/runs/2026-11-07T03-35-23-398Z-e2e。
- 验证：人工查看实际插件1.41倍及5倍取景截图与导出证据，深度放大保持全幅录屏；没有拼接宿主截图。
- 验证：镜头实现、新增几何模块和两份测试的ESLint检查通过；pnpm docs:check通过35文档238链接、15章65步，pnpm test:regressions presentation-camera-framing --list确认1个单测文件和1个E2E文件。
- 验证：构建前空间分类：已有程序回退553677642字节；自动测试归档约1.82GiB、工具链约1.18GiB、历史下载约570MiB，独有证据、工具链及其他任务材料保留。
- 验证：pnpm build通过，包含宿主类型检查、设置与工具插件、Electron生产编译；日志.artifacts/presentation-camera-framing-build.log。
- 验证：交付前pnpm maintain、pnpm maintain:check、pnpm docs:check和git diff --check通过。检测固定预览仍运行后等待用户退出，收到本轮明确继续同步指示后执行既有同步脚本。
- 验证：pnpm preview:sync通过，更新104项程序资源，543个现有资料与插件文件逐文件保持一致；pnpm test:preview:resources通过，核对103个归档程序文件、346个内置插件文件和1687个媒体依赖文件。日志.artifacts/presentation-camera-framing-preview-sync.log和.artifacts/presentation-camera-framing-preview-resources.log。
- 验证：核验后清理本次app、空new-resources及已替代的上次previous-resources，回收1055135479字节（约1006MiB）逻辑程序载荷；保留本次previous-resources和全部preservation.json。清单与收据.artifacts/cleanup-2026-11-07/camera-framing-program-payloads.json、camera-framing-program-results.json；4779个受保护文件的路径、大小、修改时间及Git状态保持一致，未新增下载或一次性脚本。
- 验证：清理后再次通过pnpm test:preview:resources、pnpm maintain、pnpm maintain:check、pnpm docs:check及git diff --check；资源复核日志.artifacts/presentation-camera-framing-preview-resources-final.log。

## 2026-11-06 · 建立项目空间管理规范，将产物保留及清理纳入每轮开发和预览交付收尾

记录：[workspace-storage-policy-2026-11-06](../../docs/history/entries/2026-11-06-02-workspace-storage-policy.json)；版本：未发布。

- 响应用户要求新增docs/workspace-storage.md，规范目录分类、每轮责任、预览回退保留、下载及工具链缓存、测试证据、保护边界、安全删除和验收。
- 将每轮已消费暂存回收、预览成功核验后保留最近一次程序回退及全部审计收据写入AGENTS、维护流程、Agent指南、开发指南和脚本说明，并在文档目录增加入口。
- 设置单轮可重建材料净增长500MiB与.artifacts总量5GiB的人工复核阈值；阈值不授权删除资料、独有证据或其他活跃任务。纯文档任务不为交付而重建或同步预览。
- 明确当前maintain仅整理及更新索引，preview:sync与资源核验也不会自动淘汰历史副本；要求执行者同轮完成空间收尾，不将规范描述为已实现的自动清理功能。

- 验证：通过context-mode审阅当前维护流程、Agent/开发指南、文档目录、脚本实现及文档校验范围，保留用户已有改动，仅增补空间管理相关条款。
- 验证：规范复用本轮已实际验证的清理边界：不触及当前预览及持久资料，不自动删除原始测试证据，按清单校验路径和链接，常规清理不重复哈希整个资料树。
- 验证：pnpm docs:check通过：34份文档、232项本地链接、15章65步教程，无链接或内容一致性错误；人工审阅规范与当前脚本职责，未将人工收尾写成已有自动清理能力。
- 验证：pnpm maintain与pnpm maintain:check通过，仅更新生成改动索引；git diff --check通过。仅修改仓库规范，不运行单测/E2E，不构建或同步预览。

## 2026-11-06 · 安全清理开发积累的程序暂存、旧回退载荷及下载缓存，保留当前资料和测试原始证据

记录：[safe-workspace-cleanup-2026-11-06](../../docs/history/entries/2026-11-06-01-safe-workspace-cleanup.json)；版本：未发布。

- 按当前用户要求盘点并清理本地项目开发产物；保留全部既有源码及未提交改动，不调整业务实现、不修改Git历史、不执行远端操作。
- 仅按明确清单清理预览同步的程序暂存和过期回退载荷、旧发行程序副本、旧版本下载及可重建开发缓存；保留最近一次预览回退资源和全部preservation.json。
- 历史记录中已清理的程序备份路径只代表当时事实，不再作为现存恢复点；本轮保留update-1793892596347/previous-resources共553678061字节及对应保留收据。
- 保留.local下当前免安装程序、配置、数据库、浏览器资料、剪贴板、收藏、插件和源码预览资料；保留原始测试归档、核验日志、当前1.3.0发行下载、开发依赖、已安装原生工具链、来源与许可。
- 删除前逐项验证工作区绝对路径边界、祖先及子项目录链接和Git跟踪状态；记录受保护文件路径、大小、修改时间，避免重复进行全目录哈希校验。

- 验证：按要求使用context-mode盘点分析，依次审阅维护流程、改动索引、Bug台账、Agent指南和开发文档；工作区已有大量未提交改动，全部保留。
- 验证：完整扫描333953个实际文件，逻辑大小47910496893字节（47.91GB、44.62GiB），跳过依赖目录链接，未出现扫描错误；其中.artifacts/backups为38615985874字节。
- 验证：清理前pnpm test:preview:resources通过：103项程序资源、346项内置插件文件和1687项媒体依赖。未启动、重置或同步预览，避免为清理重新产生程序副本。
- 验证：原生PowerShell按131个明确目标完成删除，共207592个文件、39669559558字节（39.67GB、36.95GiB逻辑大小）；相当于初始逻辑大小的82.8%，不等同于实测磁盘可用空间增量。计划、逐项目标日志和结果位于.artifacts/cleanup-2026-11-06/plan.json、deletions.json和verification.json。
- 验证：分类逻辑大小：预览暂存及旧回退37612058491字节、旧发行程序副本961200663字节、旧版本下载610799967字节、已安装工具链下载缓存479380683字节、可重建开发缓存6119754字节。未清理用途不明确的工作副本、历史源码、资料目录或原始验证证据。
- 验证：删除后15865个受保护文件的路径、大小和修改时间全部一致，131个目标全部不存在；原始测试归档772次运行、9209个文件以及.local下2725个实际文件继续保留。后续仅更新本轮维护记录与生成改动索引，不进行整树哈希或完整资料备份。
- 验证：清理后pnpm test:preview:resources再次通过，仍为103项程序资源、346项内置插件文件、1687项媒体依赖；当前预览和媒体运行依赖可继续使用。
- 验证：pnpm docs:check通过（33份文档、222项本地链接、15章65步教程），pnpm maintain及pnpm maintain:check通过，git diff --check通过；仅刷新1份生成索引。未修改业务代码，本轮未运行单测/E2E或启动手动预览。

## 2026-11-06 · 将演示缩放升级为连续倍率与2D/3D变焦镜头

记录：[presentation-zoom-camera](../../docs/history/entries/2026-11-06-01-presentation-zoom-camera.json)；版本：未发布。

- 缩放侧栏升级为变焦，倍率改为1–5×、步进0.01的连续滑条；轨道同步显示真实倍率，旧六档项目保持原映射。
- 新增2D/3D镜头切换、可拖动角度板与六种预设、水平与俯仰角度、18–200mm焦距、f/1.4–f/22光圈、景深、独立对焦点和屏幕反光；切回2D保留3D参数。
- 预览及两套导出器共用WebGL/WebGPU透视和光学滤镜，随原变焦进出场及连接窗口混合；结束效果及实例销毁立即释放滤镜。
- 参数沿现有项目、复制分割及完整历史链保存；重置恢复2D和1.5×，保留区间、取景焦点及其他片段。手动取景框改为按连续倍率钳制。
- 同步README、演示组件说明、设置/UI/默认值规范、工具清单、仓库与应用内教程及更新说明；新增变焦模块文档和TX-122回归。

- 验证：通过context-mode盘点维护流程、改动和Bug台账、模块规范；保留355项既有工作区改动。
- 验证：新增5项镜头单测通过，覆盖旧六档、连续倍率与JSON保存、非法输入、时间过渡及重置；首次测试误以为原变焦在0ms尚无进场权重，改为真实进场前时刻。失败归档 .artifacts/runs/2026-11-06T08-45-11-778Z-unit。
- 验证：pnpm test完整通过：122文件814项，归档 .artifacts/runs/2026-11-06T09-23-27-543Z-unit。沙箱内首轮有临时目录EPERM及库路径隔离失败，改在沙箱外完整复跑；保留失败归档 .artifacts/runs/2026-11-06T09-17-59-619Z-unit。
- 验证：变焦源码专项通过，归档 .artifacts/runs/2026-11-06T09-35-56-136Z-e2e：真实宿主导入、1.41倍滑条与轨道标签、角度拖动单步撤销重做、光学开关、2D/3D切换保留参数、完整卸载后项目重开及重置历史。两套导出器分别在WebGL/WebGPU上核对透视、景深及焦距的真实像素变化。
- 验证：开发期源码专项分别发现保存防抖等待不足、WebGPU资源命名与顶点布局、WebGL跨阶段精度不一致，均修正后复跑；失败证据保留在当日自动归档。一次沙箱源码服务器启动未完成即取消；独立GPU诊断测试已消费并移除，证据仍保留。
- 验证：人工查看实际插件可见区域明暗截图，确认透视画面、角度板、统一侧栏层级和主题表面；没有拼接宿主截图。
- 验证：对本轮新模块及主要修改模块强制取消移植目录忽略后运行ESLint错误检查，通过；保留原有推断返回值风格，专项关闭explicit-function-return-type。修正测试finally抛错写法；日志 .artifacts/zoom-camera-lint.log。
- 验证：pnpm docs:check通过：35份文档238个本地链接、15章65步；pnpm test:regressions presentation-editing --list通过，14个单测文件、12个E2E文件。
- 验证：最终相邻6项源码回归通过：local-tutorial、presentation-defaults/fragments/import/inspector/review，归档 .artifacts/runs/2026-11-06T11-16-40-300Z-e2e。该批变焦专项新增资源断言误读不存在的destroyed字段而失败；按已安装Pixi的resources/groups销毁状态修正断言后，最终变焦专项独立通过，归档 .artifacts/runs/2026-11-06T11-26-19-578Z-e2e。
- 验证：最终变焦专项对两套导出器分别在WebGL/WebGPU验证角度、景深、焦距、光圈、对焦点及反光逐项改变实际像素，并核对导出实例销毁后镜头资源解绑；人工查看倍率/模式及明暗角度截图。重试期间一次测试进程原生退出、一次复用服务提前消失导致HUD入口未出现，均保留失败归档，重新启动独立源码服务后通过。
- 验证：pnpm build通过，包含宿主类型检查、设置与工具插件、Electron生产编译；日志 .artifacts/zoom-camera-build.log。交付前pnpm maintain、pnpm maintain:check和git diff --check通过。
- 验证：空间分类盘点：原有程序回退约528MiB，测试归档约1.82GiB、工具链约1.18GiB、历史下载约570MiB；独有证据、工具链和来源不明的其他任务材料保留。
- 验证：pnpm preview:sync通过：1.3.0预览更新104项程序资源，530个现有配置、项目及插件文件逐文件保持一致；pnpm test:preview:resources通过，核验103个归档程序文件、346个内置插件文件及1687个媒体依赖文件。日志 .artifacts/zoom-camera-preview-sync.log 与 .artifacts/zoom-camera-preview-resources.log。
- 验证：预览核验后清理本次app暂存、空new-resources及旧纯程序回退，共1055135898字节（约1006MiB），逐项验证范围、链接与Git跟踪边界；保留本次 previous-resources 和全部 preservation.json。清单和结果 .artifacts/cleanup-2026-11-06/zoom-camera-program-payloads.json、zoom-camera-program-results.json。

## 2026-11-05 · 修复演示新项目外观串用、分类重置及重开整轨拖动

记录：[presentation-project-defaults](../../docs/history/entries/2026-11-05-11-presentation-project-defaults.json)；版本：未发布。

- 新素材与新录制建立完整出厂编辑模型，应用级偏好与项目外观分开；旧项目参数继续恢复。
- 分类重置共用出厂默认值，补齐缩放通用参数；摄像头保留源时长与剪辑并恢复显示，按键完整恢复简约外观；独立音频补充重置，裁剪重置退出框选。
- 轨道名称改用指针捕获并在完成、取消、失焦和卸载时清理，键盘上下移动继续保留。
- 新增默认值与重置范围清单及源码回归，同步现行教程和设置规范。

- 验证：通过context-mode阅读维护流程、改动索引、Bug台账、工具/设置及演示侧栏规范，保留工作区既有未提交内容。
- 验证：pnpm test：121个文件809项通过；证据 .artifacts/runs/2026-11-05T15-23-34-916Z-unit。新增6项默认模型隔离、分类边界、素材同步保留及按键默认外观回归。
- 验证：presentation-defaults源码专项通过：真实鼠标首次拖轨、完整页面重载、项目重开、Esc取消、保存与撤销重做；场景/光标/摄像头/字幕/缩放逐栏重置核对实际项目文件，裁剪取消/完成/一次撤销重做，以及旧偏好写入后新录制不继承。证据 .artifacts/runs/2026-11-05T15-27-04-445Z-e2e。
- 验证：presentation-tracks、presentation-import、local-tutorial同批通过，覆盖独立声音重置、摄像头与录屏排序、导出及教程升级后资料保留；该批4项全部通过。
- 验证：presentation-inspector、presentation-review源码专项通过，验证明暗侧栏、连续历史和相邻编辑；证据 .artifacts/runs/2026-11-05T15-21-59-574Z-e2e。该批另3项失败，修正测试/独立复跑情况见下条，不以整批通过记录。
- 验证：初轮单测把留白误设为50，按源码默认20修正；初轮拖轨断言误用row-keystroke而真实ID为row-annotation-0，已修正。完整重载最初等待所有load资源超时，改为DOMContentLoaded后等待正文稳定。批量验证中default受并行构建/格式化触发的页面重载干扰，import一次丢失摄像头预览；未改产品源码的独立批复跑通过。tracks新增断言误读aria-valuenow，原生range使用value，修正后通过。保留失败证据 .artifacts/runs/2026-11-05T15-15-22-175Z-unit、2026-11-05T15-10-14-489Z-e2e、2026-11-05T15-16-16-481Z-e2e、2026-11-05T15-21-59-574Z-e2e。
- 验证：人工审阅实际插件可见区域的缩放重置和侧栏截图，正文层级、固定标题与重置入口保持共享样式。
- 验证：强制检查本轮13个移植编辑文件的ESLint错误；保留移植代码的推断返回值风格，仅在该命令关闭explicit-function-return-type，实际检查通过。常规入口会忽略整个移植目录，未将忽略误报为检查通过。
- 验证：pnpm build通过，包含主程序类型检查、设置与工具插件、Electron生产编译；日志 .artifacts/presentation-defaults-build.log。
- 验证：pnpm test:regressions presentation-editing --list通过：13个单测文件、11个E2E文件；同步TX-121与两项Bug台账。
- 验证：对照源码人工审校README、演示组件README、设置/UI规范、仓库与应用内教程及更新说明；新增默认值与重置清单。pnpm docs:check通过，33份文档222个本地链接、15章65步教程无错误。
- 验证：交付前pnpm maintain、pnpm maintain:check及git diff --check通过；保留既有ItemGlass.module.css换行提示。
- 验证：第一次preview:sync因预览正在运行按脚本规则停止，未修改程序或资料；用户明确退出后重新同步通过。
- 验证：pnpm preview:sync通过：1.3.0免安装预览替换104项程序资源，518个既有配置、项目与插件文件逐文件保持一致；回退程序 .artifacts/backups/preview-sync/update-1793892596347/previous-resources。
- 验证：pnpm test:preview:resources通过；同步与资源核验日志分别为 .artifacts/presentation-defaults-preview-sync-final.log 和 .artifacts/presentation-defaults-preview-resources.log。收尾再次执行维护、文档与差异检查。

## 2026-11-05 · 统一演示编辑侧栏层级、折叠和滚动条，精简场景与摄像头设置

记录：[presentation-inspector-ui](../../docs/history/entries/2026-11-05-10-presentation-inspector-ui.json)；版本：未发布。

- 编辑侧栏集中定义标题14px、小节13px、选项12px、描述11px；正文使用主题前景色，描述使用浅灰；辅助留白开关按要求使用浅灰。
- 所有检查器共用细滚动条与稳定滚动槽；高级与缩放通用设置复用折叠布局，默认收起，子项与标题之间保留固定留白，开关对齐选项标题行。
- 场景将录屏圆角置于阴影前，联动各边留白移至移除背景前；解除联动仍保留内边距标题并显示四边滑条；移除场景高级和重复裁剪入口。
- 摄像头移除顶部说明、整体缩放和高级中的位置/边距入口；圆角和阴影移入普通设置，素材标题改为当前摄像头视频文件；宽高比例和预览拖动继续保留。
- 规范和教程随当前界面同步更新，并验证相关设置进入保存、预览、撤销及重做链。

- 验证：通过context-mode读取维护流程、最新改动、Bug台账、工具与设置规范，核对并保留338项既有工作区改动。
- 验证：pnpm test：120个文件、803项通过；证据 .artifacts/runs/2026-11-05T14-13-49-623Z-unit。
- 验证：源码E2E五专项（presentation-inspector/import/review/tracks/fragments）5项通过，覆盖字号、滚动条、折叠、选项精简，以及相邻导轨、注释、复制粘贴、保存、连续撤销重做；证据 .artifacts/runs/2026-11-05T14-12-24-766Z-e2e。
- 验证：新增场景裁切后重置不影响裁切的断言，独立复跑presentation-inspector通过；证据 .artifacts/runs/2026-11-05T14-23-25-525Z-e2e。
- 验证：local-tutorial源码专项通过，实际离线教程、重启和配置/插件保留均通过；同批inspector在进入编辑器前HUD页提前关闭，独立复跑通过；保留失败证据 .artifacts/runs/2026-11-05T14-18-56-010Z-e2e。
- 验证：首次inspector断言测量到了switch交互节点而非可见轨道，改为测量data-slot=switch-control后通过；失败证据 .artifacts/runs/2026-11-05T14-09-53-680Z-e2e。
- 验证：人工审阅实际插件可见区域截图：按键、四边留白、摄像头明暗主题、高级与通用设置；实际标题/选项/描述字号14/13/12/11px，可见开关轨道与标题行对齐，折叠正文上留白12px。
- 验证：修改的编辑侧栏组件及专项eslint --quiet无错误；pnpm test:regressions presentation-editing --list通过，新增专项已纳入12个单测文件、10个E2E文件分组。
- 验证：对照当前源码审校README、工具清单、设置规范、仓库/应用内教程和更新说明；新增演示编辑侧栏UI规范，AGENTS及模块规范链接至强制规则；pnpm docs:check通过。
- 验证：pnpm build通过（含主程序类型检查、设置插件、工具插件及Electron生产编译）；构建日志 .artifacts/sidebar-ui-work/build.log。
- 验证：交付前pnpm maintain、pnpm maintain:check和git diff --check通过；既有ItemGlass.module.css换行提示未作无关格式化。
- 验证：pnpm preview:sync通过：1.3.0免安装预览同步104个程序资源，492个既有配置/项目/插件文件逐文件保持一致；旧程序资源保留在 .artifacts/backups/preview-sync/update-1793888771130/previous-resources。
- 验证：pnpm test:preview:resources通过：103个归档程序文件、346个内置插件文件及1687个媒体依赖文件匹配当前构建；收尾执行文档、维护索引与差异检查。

## 2026-11-05 · 优化演示编辑器多选与字号，统一片段复制粘贴删除并支持注释旋转

记录：[presentation-fragment-editing](../../docs/history/entries/2026-11-05-09-presentation-fragment-editing.json)；版本：未发布。

- 项目多选使用常见列表勾选图标，缩放通用设置按实际像素统一标签、说明及选项字号。
- 注释支持中心旋转手柄及角度滑块，旋转后的局部缩放保持对角点；移除箭头方向控件，旧项目方向继续兼容。
- 所有片段菜单提供复制、粘贴和删除片段，副本保留素材偏移、速度、样式、音量与字幕词时间；剪贴板仅属于当前项目会话。
- 摄像头侧栏移除整份视频的删除入口，沿片段菜单删除具体区间。
- 选中或移动注释边界时定位到有效预览时间，撤销重做同样更新，手动浏览不被强制锁定。
- 内部粘贴视频按插入时长保留后半段注释与缩放，跨插入点的效果拆成两段；副本及被切开的右半段分别继承声音设置。
- 根据追加反馈，删除文件设置的“所有项目及编辑改动始终自动保存。”说明；音频分类补中文标题，原始及自定义比例名称统一中文，内部native值保持兼容。

- 验证：通过context-mode核对维护规范、历史索引、Bug台账与演示模块，保留工作区已有未提交内容。
- 验证：新增片段单测与相邻历史/轨道单测21项通过，归档.artifacts/runs/2026-11-05T12-45-05-154Z-unit；首轮源码专项因测试把4×4矩阵作为六个分量断言而失败，归档.artifacts/runs/2026-11-05T12-47-23-281Z-e2e；修正后完整专项通过，归档.artifacts/runs/2026-11-05T12-49-33-233Z-e2e。
- 验证：扩展保存重开发现内部粘贴视频会因新右半段身份裁掉原注释；增加insertTimelineGap和跨插入点回归，相关22项单测通过，归档.artifacts/runs/2026-11-05T12-57-10-258Z-unit。首轮三专项失败归档.artifacts/runs/2026-11-05T12-53-29-730Z-e2e。
- 验证：后续源码回归纠正旧菜单名称和原复制即重复的测试假设、按CSS缩放值检查选中轮廓的断言、未重新选择的旋转手柄，以及打开当前项目未退回编辑器导致的重复项目按钮定位；失败证据保存在.artifacts/runs/2026-11-05T12-58-46-477Z-e2e和.artifacts/runs/2026-11-05T13-04-07-832Z-e2e。独立审修专项在前一归档中通过。
- 验证：全量120文件803项单测通过，归档.artifacts/runs/2026-11-05T13-04-32-042Z-unit；追加中文显示修复后相关4文件28项单测通过，归档.artifacts/runs/2026-11-05T13-09-18-145Z-unit。
- 验证：新增代码及相关交互文件强制ESLint错误检查通过；补充独立TypeScript诊断发现集成上游目录仍有16处既有/配置问题，涉及反馈服务缺失、旧云端组件属性和环境声明等，本轮新增旋转、剪贴板及回调链无剩余类型错误；未将该诊断描述为全目录类型检查通过。
- 验证：文档检查通过31文档207链接15章65步；presentation-editing分组含12个单测和9个源码专项。README、工具规范与目录、两份教程和更新说明按当前行为同步审校。
- 验证：最终片段交互、导入和完整轨道3个源码专项通过，归档.artifacts/runs/2026-11-05T13-08-57-825Z-e2e；覆盖六类复制/粘贴/删除及连续撤销重做、注释移动/旋转/缩放/取消、普通画布和现代GPU导出像素、视频内部插入保留注释和声音、保存重开、音频标题和原始比例中文及native值、文件说明移除、明暗字号截图、帧图缓存和退出释放。
- 验证：人工查看实际插件正文截图，通用设置完整可见、标签及选项字号一致；旋转后的编辑框及手柄围绕对象中心。最终强制ESLint错误检查通过。
- 验证：pnpm build完整通过Node/Web类型检查、设置教程、演示工具与宿主生产编译；日志.artifacts/editor-fragment-work/build.log。未执行electron-builder或build:unpack，E2E使用源码隔离实例。
- 验证：pnpm preview:sync通过，更新本地1.3.0程序资源，逐文件保留同步前全部485个data/legacy资料与插件文件；104项程序资源核验通过。pnpm test:preview:resources通过103项程序、346项内置插件及1687项媒体依赖；回退资源保存在.artifacts/backups/preview-sync/update-1793884515555/previous-resources。
- 验证：收尾再次执行pnpm docs:check、pnpm maintain、pnpm maintain:check和git diff --check；未执行push、云端构建、Release或资料重置。

## 2026-11-05 · 审修演示编辑历史、素材关联提示、项目归类与中文界面

记录：[presentation-editor-review](../../docs/history/entries/2026-11-05-08-presentation-editor-review.json)；版本：未发布。

- 按键侧栏更名并补右上角重置，缩放重置恢复当前模式/倍率与通用连接和运动效果，通用文字收紧字号；预览音量与时间之间去掉竖线。
- 箭头方向采用两行八向紧凑矩形选项，增加线形、实心、双向和虚线外观，预览与导出共用几何；移除所有注释页的快捷键与提示。
- 项目支持多选追加到文件夹，移除单项目分享；缺失素材提供项目关联说明、回收站恢复提示与独立删除，设置页不继承打开项目错误。
- 项目及附属文件事务回收，失败恢复原件；删除仍被引用的原始录制前列出项目影响并保存、释放当前媒体。
- 编辑历史跟踪完整持久模型，修复轨道排序、摄像头、声音与外观遗漏；单纯选区不入栈、不清空重做，拖动中间帧合并为一次操作。
- 核查中文翻译、共享控件、素材库、项目菜单、字幕和权限界面、系统文件选择器，外部英文故障在展示边界提供中文解释。
- 根据用户追加反馈，公共单选卡片统一明确主题色内轮廓，覆盖按键外观、箭头方向与外观等相邻选择。

- 验证：通过context-mode核对维护规范、最新改动与Bug索引及演示模块源码，保留工作区已有未提交内容。
- 验证：相关4文件43项单测通过，归档.artifacts/runs/2026-11-05T11-17-05-075Z-unit；新增审修5项单测通过，归档.artifacts/runs/2026-11-05T11-19-22-720Z-unit。初轮因读取引用的工具模块耦合宿主初始化而无法导入，归档.artifacts/runs/2026-11-05T11-19-07-294Z-unit；将清单读取改为独立文件解析。
- 验证：前三轮源码审修分别暴露测试将重做写为恢复、添加缩放未切换侧栏、以及5×显示倍率与内部等级6的测试假设错误；修正名称与断言，同时修复添加后切换检查器及重置使用DEFAULT_ZOOM_DEPTH。失败归档.artifacts/runs/2026-11-05T11-20-59-478Z-e2e、2026-11-05T11-23-33-571Z-e2e、2026-11-05T11-25-35-763Z-e2e。
- 验证：默认ESLint排除集成上游目录；强制检查发现原目录存在缺少显式返回类型的规则问题，后续强制检查单独禁用该上游风格规则，保留其他错误检查。
- 验证：全量119文件798项单测通过，归档.artifacts/runs/2026-11-05T11-33-03-994Z-unit；随后补充音频素材偏移和轨道字段到历史快照测试，并更新英文故障边界后，新增5项再次通过，归档.artifacts/runs/2026-11-05T11-40-44-241Z-unit。
- 验证：扩展源码专项已验证按键和缩放重置、选区切换后重做、轨道排序、一次滑条拖动只需一次撤销、摄像头分割连续恢复、箭头四种实际导出像素与明暗选中轮廓。后续失败来自新测试的Tag子格命中、调用renderAnnotations时误用参数次序、取消按钮匹配到隐藏关闭控件、Dropdown菜单的无障碍名称及项目模态关闭等待；依次修正测试定位与异步边界，失败证据归档.artifacts/runs/2026-11-05T11-28-01-296Z-e2e、2026-11-05T11-30-27-159Z-e2e、2026-11-05T11-32-37-084Z-e2e、2026-11-05T11-35-43-138Z-e2e、2026-11-05T11-38-29-179Z-e2e。
- 验证：人工查看实际插件正文截图，箭头方向两行紧凑排列，方向及实心外观均显示明确主题色内轮廓，播放音量与时间无竖线；单项目菜单无Share。pnpm docs:check通过31文档207链接15章65步，presentation-editing分组包含11个单测文件与8个源码专项。
- 验证：完整审修源码专项通过，归档.artifacts/runs/2026-11-05T11-40-33-847Z-e2e；验证按键/缩放重置、选区保持重做、滑条手势合并、摄像头分割、箭头四种实际导出与明暗选中轮廓、项目批量归类、关联录制删除及缺失项目独立回收。
- 验证：最终全量119文件798项单测通过，归档.artifacts/runs/2026-11-05T11-42-38-751Z-unit；导入、轨道与本地教程3个相邻源码专项通过，归档.artifacts/runs/2026-11-05T11-42-38-869Z-e2e，含帧图缓存、轨道交互与资源退出清理。
- 验证：英文故障兜底补充单词型异常Unsupported的中文化断言，审修5项单测通过，归档.artifacts/runs/2026-11-05T11-46-14-934Z-unit。
- 验证：pnpm build完整通过Node/Web类型检查、设置教程、演示工具及宿主生产编译；补充精确恢复路径说明后pnpm build:tools通过。仅生成程序资源，未执行electron-builder或build:unpack。
- 验证：收尾发现中英文混合故障在半角冒号或无冒号情况下可能保留技术原文，修复并补充断言；审修5项单测通过，归档.artifacts/runs/2026-11-05T11-54-47-362Z-unit；最终工具生产编译通过。
- 验证：pnpm preview:sync通过；同步前既有483个data/legacy文件逐文件保持一致，104项程序资源核验通过。pnpm test:preview:resources通过103项程序资源、346项内置插件资源及1687项媒体依赖。
- 验证：收尾pnpm docs:check、pnpm maintain、pnpm maintain:check及git diff --check通过。文档名称与界面动作再次核对，未进行push、云端构建、Release或资料重置。

## 2026-11-05 · 修复演示缩放落点并统一按键、音频和播放工具栏交互

记录：[presentation-editor-controls](../../docs/history/entries/2026-11-05-07-presentation-editor-controls.json)；版本：未发布。

- 缩放轨道按鼠标时间解析可用区间，临近下一缩放或录屏结尾自动缩短，预览和提交共用边界。
- 去掉工具栏手动缩放按钮，音量紧邻播放时间，图标提供中文悬停提示；保留自动识别与选区分割。
- 视频保留选中轮廓并移除已选中字样，录屏侧栏去掉裁剪画面按钮，声音只用滑条设置淡入淡出并自动保留素材偏移。
- 录制按键自动入轨，按键侧栏使用共享选择卡片与设置行，显示按键输入开关置于外观前；项目、撤销、预览和导出保留显示选择及编辑内容。
- 连接缩放和运动效果归入带分割线的通用设置。

- 验证：通过context-mode核对维护规范、历史索引、Bug台账和演示模块源码，保留工作区既有未提交内容。
- 验证：缩放落点及按键显示兼容单测12项通过，归档.artifacts/runs/2026-11-05T10-21-39-251Z-unit；扩展相关4文件43项单测通过，归档.artifacts/runs/2026-11-05T10-25-49-796Z-unit。
- 验证：源码专项首次因新增局部变量与原测试重名无法启动，归档.artifacts/runs/2026-11-05T10-21-51-250Z-e2e；复用原定位器后启动。第二轮尾部添加成功，但预览测试属性由像素反算产生浮点尾差，改为与提交相同的整数毫秒，归档.artifacts/runs/2026-11-05T10-22-12-154Z-e2e。
- 验证：后续源码专项发现普通span不消费Tooltip触发上下文，改用原生HeroUI触发器；禁用子Button又重复消费上下文和产生两个无障碍按钮，改为仅保留禁用触发器及图标。失败证据分别归档.artifacts/runs/2026-11-05T10-23-14-881Z-e2e、2026-11-05T10-24-32-274Z-e2e、2026-11-05T10-25-39-557Z-e2e。
- 验证：误用tsc检查Vue项目导致6个.vue声明错误，日志.artifacts/work/presentation-editor-typecheck.log；正式类型验证改用仓库pnpm build中的Node/Web检查。
- 验证：pnpm docs:check通过31文档207链接15章65步；presentation-timeline回归分组列出4个单测文件和2个源码专项。
- 验证：禁用提示仍被React Aria的禁用状态抑制，归档.artifacts/runs/2026-11-05T10-27-00-935Z-e2e；将禁用提示显隐明确绑定悬停与焦点。后续已通过全部提示、音量弹窗与按键切换，但旧间距断言误读Tag的gridcell包装，归档.artifacts/runs/2026-11-05T10-28-29-432Z-e2e；增加卡片内部布局与精确预览标签定位。
- 验证：完整源码轨道专项通过，归档.artifacts/runs/2026-11-05T10-30-17-141Z-e2e；验证鼠标尾部及下一缩放前的短空位、预览提交一致、占用区选择、四项实际悬停与音量弹窗、音频滑条与分割素材偏移、按键首次自动入轨、开关关闭保存重开及机械样式保留、既有排序与资源退出清理。人工查看插件正文缩放和按键侧栏截图。
- 验证：受影响新模块、侧栏及测试的强制ESLint错误检查退出0。
- 验证：最终导入、轨道与本地教程3个源码专项通过，归档.artifacts/runs/2026-11-05T10-32-00-400Z-e2e；补充真实按键叠加节点随开关撤下/恢复断言，以及项目加载期间禁止自动生成轨道。
- 验证：仓库正式pnpm typecheck的Node和Web检查退出0；pnpm maintain、pnpm maintain:check及git diff --check通过。悬停控件最后统一受控状态，避免禁用切换时在受控/非受控模式间跳转。
- 验证：统一悬停状态后源码轨道专项再次通过，归档.artifacts/runs/2026-11-05T10-34-36-162Z-e2e；真实按键叠加节点关闭为0、开启为1，片段、样式及关闭选择在保存重开后保留。
- 验证：pnpm build完整退出0，包含Node/Web类型检查、设置教程、演示工具与宿主生产编译，日志.artifacts/work/presentation-editor-controls-build.log；未执行electron-builder或build:unpack。最终pnpm docs:check与git diff --check通过。
- 验证：pnpm preview:sync退出0，104项程序资源通过核验，487个同步前既有data/legacy文件逐文件保持一致，配置、资料及已安装插件保留；程序回退副本.artifacts/backups/preview-sync/update-1793875051035/previous-resources。日志.artifacts/work/presentation-editor-controls-preview-sync.log。
- 验证：pnpm test:preview:resources退出0，日志.artifacts/work/presentation-editor-controls-preview-verify.log。

## 2026-11-05 · 完善演示时间轴落点与选中反馈，修复刻度点击穿透并优化视频帧渲染

记录：[presentation-timeline-feedback](../../docs/history/entries/2026-11-05-06-presentation-timeline-feedback.json)；版本：未发布。

- 整轨拖动按上方或下方显示插入线，隐藏名称旁的手柄；片段移动显示复用最终解析结果的目标框和插入线，完成或取消后清理。
- 录屏和摄像头选区在实际可见帧图上方显示主色与白色双轮廓及已选中标记，不再被图像盖住。
- 固定刻度栏接收鼠标定位事件，阻止滚动后点击穿透到下方片段；沿统一定位流程清除旧选区。
- 帧图使用固定源时间网格与二倍采样层级；横移复用已有块，两路素材独立解码，取消旧定位并逐帧发布，去除150ms整组延迟。
- 当前会话按素材引用共享解码器，每源最多128帧；最后一个使用者卸载立即取消任务、释放媒体和画布并清空缓存。
- 音频及其他片段悬停提供名称、毫秒起止时间与时长，保留独立素材偏移。

- 验证：通过context-mode核对当前维护记录、Bug台账、工具与内存规范和未提交源码，保留既有改动。
- 验证：首轮新增单测2失败，归档.artifacts/runs/2026-11-05T09-20-26-052Z-unit：缩放窗口首块可能移出更细网格，不应断言不可见块复用；取消测试的后续批量阶段仍保留人为阻塞。修正测试边界及测试阻塞撤销后，12项单测通过，归档.artifacts/runs/2026-11-05T09-23-02-597Z-unit。
- 验证：首轮源码专项的新交互与缓存断言通过，但项目回收仍进行时遇到5秒列表等待上限，归档.artifacts/runs/2026-11-05T09-23-06-529Z-e2e；按异步系统操作边界等待完成后发现项目主页覆盖编辑器仍保留摄像头解码器。
- 验证：第二轮在并行生产编译期间导入首屏未就绪，轨道专项资源断言发现还存在1解码器25帧，归档.artifacts/runs/2026-11-05T09-25-11-334Z-e2e；为缩略图接入编辑区前台状态，主页打开或主素材卸载立即取消并释放，后续源码与生产构建按顺序执行。
- 验证：最终完整轨道专项通过，归档.artifacts/runs/2026-11-05T09-30-08-211Z-e2e；验证真实整轨及片段落点、隐藏手柄、选中轮廓、滚动后固定刻度点击及音频完整标题，离开编辑后源、解码器和缓存均为0。
- 验证：同机源码暖缓存横移4次为70、52、55、53ms；2源2解码器、56帧缓存，前后累计解码均为56，没有新增解码。此前两轮为51–59ms；不推广为所有长视频和设备的固定延迟承诺。
- 验证：全量pnpm test通过118文件791项，归档.artifacts/runs/2026-11-05T09-30-18-413Z-unit；包含慢来源隔离、渐进发布、取消定位、128帧上限和最后引用释放。
- 验证：受影响时间轴模块与新增测试的强制ESLint错误检查退出0；pnpm docs:check通过31文档207链接15章65步，presentation-timeline分组列出4个单测和2个源码专项。
- 验证：人工查看实际片段落点截图，目标框与插入线位置一致，手柄隐藏且帧图未盖住落点提示。
- 验证：最终三项源码专项全部通过：本地教程、导入、轨道，归档.artifacts/runs/2026-11-05T09-33-10-849Z-e2e；本轮暖缓存横移为51、52、58、48ms，累计解码帧不变。整轨与片段松开后落点撤下；项目回收完成后实际源/解码器/缓存归零。
- 验证：最终补上编辑区失活时撤下图片节点，轨道专项再次通过，归档.artifacts/runs/2026-11-05T09-39-37-879Z-e2e；退出时图片节点为0且源、解码器和缓存均归零。本轮暖缓存横移52、55、54、100ms，中位数54.5ms，解码仍为56帧不增加。
- 验证：pnpm build完整退出0，包含Node/Web类型检查、设置页、工具和宿主生产编译，日志.artifacts/work/presentation-timeline-feedback-build-final.log；最终图片节点释放调整后另编译工具。未执行electron-builder或build:unpack。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check、git diff --check及受影响模块强制ESLint错误检查退出0。
- 验证：最终pnpm build:tools退出0，含编辑区失活后撤下图片节点的最终实现，日志.artifacts/work/presentation-timeline-feedback-tools-final.log。
- 验证：pnpm preview:sync退出0，104项程序资源通过核验，461个同步前既有data/legacy文件逐文件一致；回退副本.artifacts/backups/preview-sync/update-1793871748106/previous-resources。
- 验证：pnpm test:preview:resources退出0，核验103项程序、345项内置工具与1687项媒体运行资源通过。

## 2026-11-05 · 修复演示时间轴帧预览和滚动命中，支持轨道及片段拖动排序并增大轨道区

记录：[presentation-timeline-arrangement](../../docs/history/entries/2026-11-05-05-presentation-timeline-arrangement.json)；版本：未发布。

- 帧预览按当前可见窗口定位与采样，取消旧取帧请求，移除拖动库离屏内边距的重复偏移。
- 片段拖动按指针位移计算，限制命中范围到可见片段，摄像头轨道参与统一纵向布局。
- 轨道标题支持整轨拖放和上下键排列，顺序随项目保存重开，新素材清空旧顺序；字幕独立参与排列。
- 同轨片段跨越旧邻居移动，重叠落点采用插入排列并保留时长、源偏移及留白；移除录屏菜单向前和向后移动。
- 增加轨道区比例与最小高度，收紧外边距，保证双视频轨道与第三条普通轨道同时可见。
- 同步当前说明、两份教程、模块规范与TX-115回归条目；保留已有未提交内容。

- 验证：通过context-mode读取维护规范、当前改动索引、Bug台账和演示模块实现。
- 验证：presentation-editing单测9文件50项通过，归档.artifacts/runs/2026-11-05T08-28-36-429Z-unit。
- 验证：首轮源码轨道专项在项目回收阶段失败（列表仍有2项目），时间轴新断言已通过；保留归档.artifacts/runs/2026-11-05T08-25-47-288Z-e2e。未改动回收实现，下一轮完整专项通过。
- 验证：扩展源码轨道专项通过，归档.artifacts/runs/2026-11-05T08-28-26-131Z-e2e，覆盖两路帧图随缩放变化、第三轨可见、真实标题拖动、保存顺序、录屏片段换位、留白定位和明暗菜单。
- 验证：受影响新增模块与轨道测试的ESLint错误检查退出0。
- 验证：导入源码专项通过，补充摄像头拖动首次失败，归档.artifacts/runs/2026-11-05T08-31-13-664Z-e2e；进一步诊断归档.artifacts/runs/2026-11-05T08-35-03-465Z-e2e确认：鼠标移动541px，手工移动DOM触发拖动库布局补偿后事件仅余9px。删除拖动中的重复DOM位置更新，保留裁剪几何与最终插入校验，调试输出已移除。
- 验证：最终源码轨道专项通过，归档.artifacts/runs/2026-11-05T08-38-16-175Z-e2e；摄像头右段真实拖到首位、源偏移1000ms保持且自动保存通过。录屏真实换位、标题拖动/键盘/保存重开、滚动留白定位、缩放双视频帧图更新、第三轨可见及明暗菜单均通过。
- 验证：全量pnpm test通过117文件787项，归档.artifacts/runs/2026-11-05T08-38-26-778Z-unit。
- 验证：pnpm build完整退出0，包含Node/Web类型检查、设置和工具及宿主构建；日志.artifacts/work/presentation-timeline-arrangement-build.log。最终拖动修复后另执行工具生产编译；无electron-builder或build:unpack。
- 验证：pnpm docs:check通过31文档207链接15章65步；presentation-timeline分组列出3个单测及2个源码E2E文件。
- 验证：人工查看225%时间轴可见帧截图及双视频与第三轨布局，图像覆盖可见窗口；新增模块、片段与菜单模块及受影响测试的强制ESLint错误检查退出0。
- 验证：最终pnpm build:tools退出0，日志.artifacts/work/presentation-timeline-arrangement-tools-final.log；编译含最终移除重复拖动布局的实现。
- 验证：pnpm maintain、pnpm maintain:check、pnpm docs:check与git diff --check退出0。
- 验证：pnpm preview:sync退出0，104项程序文件核验通过，463个既有data/legacy文件逐文件一致；程序回退副本.artifacts/backups/preview-sync/update-1793868089951/previous-resources。
- 验证：pnpm test:preview:resources退出0，核验103项程序、345项内置工具及1687项媒体运行资源。

## 2026-11-05 · 修复演示录屏控制、摄像头轨道、时间轴比例与片段操作

记录：[presentation-timeline-interactions](../../docs/history/entries/2026-11-05-04-presentation-timeline-interactions.json)；版本：未发布。

- 取消控制条鼠标录制开关及状态入口，录制链明确配置mouse:true；按键仍由用户单独启用。摄像头关闭与麦克风使用相同纯文字危险软按钮。
- 新增时间轴比例滑杆、加减和适应全部；横向滚动条按可见时长显示滑块，支持点击、拖动与键盘。更改片段时保留用户比例，换素材重新适配。
- 改进明暗刻度与固定游标头，显示分:秒.毫秒，方向键微调1ms、Shift微调1秒；250ms刻度保留两位小数。
- 摄像头素材自动进入独立轨道，缺失区间按实际时长、偏移和旧可见范围补齐，保留明确删除的空轨；支持分割、移动、裁剪和右键删除，沿项目保存链持久化。
- 统一片段右键菜单与选区剪刀：只处理选中目标，游标在外或无选区时不操作；声音静音/恢复、删除，录屏复制/移动等集中到菜单，移除侧栏重复操作。
- 取消录屏切口24px人为内缩和所有录屏竖条，保持显示与媒体时间一致；分割保持独立声音倍率、右段素材偏移与外侧淡入淡出。
- 同步README、模块/设置说明、工具清单、应用内与仓库教程、更新说明、Bug台账及TX-114回归分组；保留既有未提交改动。

- 验证：通过context-mode读取维护流程、改动索引、Bug台账和相关模块，核对已有未提交改动并保留。
- 验证：首轮3文件27项相关单测通过，归档.artifacts/runs/2026-11-05T07-07-19-936Z-unit。
- 验证：首轮源码专项2通过1失败（控制条和导入通过），归档.artifacts/runs/2026-11-05T07-08-11-308Z-e2e；失败为自动保存完成前读取旧摄像头数据，补上明确保存等待。
- 验证：扩展专项首轮2失败，归档.artifacts/runs/2026-11-05T07-12-31-256Z-e2e：控制测试误用弹层“关闭麦克风”寻找工具栏实际“禁用麦克风”；轨道测试在上一轮项目加载完成前开始下一次导入。修正真实名称和加载完成等待，未降低产品断言。
- 验证：最终控制/轨道两项源码专项通过，归档.artifacts/runs/2026-11-05T07-15-37-653Z-e2e；覆盖统一关闭按钮、固定鼠标采集、真实物理输入与系统回收，摄像头与音频分割保存重开、选中录屏切口紧邻、225%比例保持、横向拖动/键盘和菜单。
- 验证：全量pnpm test通过117文件784项，归档.artifacts/runs/2026-11-05T07-18-19-676Z-unit。
- 验证：pnpm docs:check通过31文档、207链接、15章65步；presentation-editing分组列出9个单测和7个源码E2E文件。
- 验证：已人工查看摄像头关闭和明暗时间轴菜单截图；浅色截图碰到侧栏过渡，补上正文和透明度稳定等待。刻度审查发现250ms被显示为0.3秒，已改为0.25并加入单测。
- 验证：最后完整录制/轨道/本地教程源码专项运行中；本地教程已通过。新增模块的强制ESLint审查提示缺少显式返回类型，待补齐后复核。
- 验证：最后3项源码E2E全部通过：完整录制、轨道与本地教程；归档.artifacts/runs/2026-11-05T07-19-11-932Z-e2e。录制实际验证摄像头自动入轨、两路音频、共同录制交接、预览、实际MP4导出和会话回收；轨道验证右键音频删除后自动保存且不重建、毫秒游标键盘与稳定明暗菜单截图。
- 验证：新建模块补齐显式返回类型后，强制--no-ignore ESLint检查及相关测试文件检查退出0；最后改动仅类型与JSDoc，不改变已验收运行行为。
- 验证：pnpm build完整退出0：Node/Web类型检查、设置页检查与构建、演示桥接、工具及宿主生产编译；日志.artifacts/work/presentation-timeline-delivery-build.log。未运行electron-builder或build:unpack；既有pnpm迁移、PostCSS和大chunk提醒保留。
- 验证：最终人工审查稳定明暗菜单和摄像头关闭截图，刻度250ms正确显示0.25/0.75、游标0:01.000；菜单使用不透明底色，屏幕片段无端点竖条。git diff --check通过。
- 验证：首次pnpm preview:sync因免安装预览仍运行而在任何资源替换前停止；只读进程与窗口检查确认仅宿主在托盘。用户明确回复“已退出，继续同步”后继续，未强制结束或重置资料。
- 验证：pnpm preview:sync退出0：104项程序资源核对、451个同步前既有data/legacy文件逐文件一致；程序回退副本.artifacts/backups/preview-sync/update-1793863659586/previous-resources。
- 验证：pnpm test:preview:resources退出0：103项程序文件、345项内置工具文件和1687项媒体运行文件核验通过。配置、素材及已安装插件保留；未push、云端构建、release或数据重置。

## 2026-11-05 · 修正重命名状态图标居中，统一序号控件排布并缓解插入页拥挤

记录：[rename-visual-alignment](../../docs/history/entries/2026-11-05-03-rename-visual-alignment.json)；版本：未发布。

- 错误、完成、待改名与无变化状态使用SVG几何图形，行尾移除也使用居中SVG，避免字体基线偏移。
- 编号与插入页共用横向标签/控件的序号参数行，统一数值和下拉的字体、字重、箭头列与线条；移除重复外框，增加行距和中列宽度。
- 保留原有规则参数、编辑、冲突保护与事务行为，扩充既有源码E2E的中文序号、渲染对齐和真实窄窗口截图。

- 验证：通过context-mode核对维护规范、当前改动与Bug台账，保留工作区已有修改。
- 验证：pnpm test的2文件26项相关单测通过，归档.artifacts/runs/2026-11-05T06-02-54-767Z-unit。
- 验证：早期源码E2E发现数字组件把class透传到内部input而没有应用外框，已改为明确的外层控件容器；失败归档.artifacts/runs/2026-11-05T06-02-44-602Z-e2e。窄窗口夹具起初只调整宿主而未同步WebContentsView边界，已调用现有布局接口，未修改宿主产品逻辑；失败归档.artifacts/runs/2026-11-05T06-03-52-289Z-e2e。
- 验证：修正后源码E2E通过，归档.artifacts/runs/2026-11-05T06-05-15-192Z-e2e；最后将类型选中文字改为普通正文绘制后，再次专项1项通过，最终归档.artifacts/runs/2026-11-05T06-06-39-157Z-e2e。
- 验证：最终专项核对中文大写真实预览、数字/下拉字体一致和箭头列小于1px差、错误与移除SVG居中小于0.5px差、640px真实宿主及视图下行距至少9px且无内部滚动；同时保留80文件标签隔离、多行键入/系统粘贴、冲突阻止、实际执行/撤销和刷新稳定回归。
- 验证：已查看最终错误、中文序号、插入序号及此前同布局的窄窗口和深色截图；直接捕获稳定插件正文。受影响源码和测试ESLint通过，回归分组列出3个单测及2个E2E文件。
- 验证：审校工具规范、指令清单、README、两份教程与更新说明；本轮不改变操作名称或行为，教程继续准确。pnpm docs:check通过31文档、207链接和15章65步。
- 验证：最终pnpm build:tools通过，日志.artifacts/work/rename-visual-build-final.log；受影响的源码和测试ESLint、pnpm maintain、pnpm maintain:check及git diff --check退出0。
- 验证：首次pnpm preview:sync检测免安装预览仍运行，保护机制在替换资源前停止；用户确认从托盘正常退出后继续同步成功。
- 验证：pnpm preview:sync与pnpm test:preview:resources退出0，431个同步前已有data/legacy文件逐文件一致。同步核对104项程序文件；只读核对103项程序、345项内置资源与1687项媒体文件通过。回退资源.artifacts/backups/preview-sync/update-1793859228585/previous-resources。

## 2026-11-05 · 优化重命名标签隔离、多行手动编辑、表单布局和稳定预览

记录：[rename-interactions](../../docs/history/entries/2026-11-05-02-rename-interactions.json)；版本：未发布。

- 切换顶层标签自动使用当前功能，移除总启用框；规则清理仅保留可勾选叠加的大小写、文件名清洗和扩展名处理，旧删除字符配置不参与预览。
- 补充多行编辑框和应用入口，手动与智能名称独立保存；重算保留原列表节点，校验与执行仍有过期隔离和冲突防护。
- 修复查找方式裁切、复选框对齐与数字微调按钮，收紧插入页布局，清空列表使用垃圾桶图标。

- 验证：已通过context-mode核对维护规范、改动索引与Bug台账，保留工作区原有未提交修改。
- 验证：使用仓库指定pnpm9.15.9入口：3文件30项相关单测通过，归档.artifacts/runs/2026-11-05T05-37-51-070Z-unit。
- 验证：首轮源码E2E为1通过2失败，归档.artifacts/runs/2026-11-05T05-38-00-820Z-e2e：tools-lifecycle通过；tools-expanded在本轮未改动的图片标记颜色断言处提前失败，未到达重命名。专项滚动断言把1100 CSS px作为精确值，忽略本机DPI实际1100.363647 px；后续改为对照实际初始值，未放宽刷新位移要求。第二轮同类断言失败保留于.artifacts/runs/2026-11-05T05-39-43-745Z-e2e。
- 验证：最终重命名专项和本地教程2项源码E2E通过，归档.artifacts/runs/2026-11-05T05-40-53-170Z-e2e。80个真实临时文件覆盖标签隔离、清理叠加、键入换行、系统剪贴板CRLF与末尾换行、条数错误保护、冲突阻止、单击执行与撤销、刷新期间滚动节点和全部采样位置精确不变。
- 验证：已查看最终编号、替换、清洗、插入序号、手动和深色正文截图；查找方式完整显示，微调按钮跟随主题，清理勾选框在边框内对齐，插入序号含指定位置无需内部滚动。截图等待计算和校验结束及实际绘制，直接捕获插件WebContentsView。
- 验证：新增及受影响源码/测试ESLint通过；pnpm docs:check通过31文档、207链接和15章65步；rename-interactions回归分组列出3个单测和2个E2E文件。
- 验证：pnpm build退出0，包含Node/Web类型检查、设置页检查与构建、工具和宿主生产构建；日志.artifacts/work/rename-delivery-build.log。
- 验证：同步前pnpm maintain及pnpm maintain:check通过；首次pnpm preview:sync检测免安装预览仍在运行，按保护机制在替换资源前停止。用户从托盘退出后继续同步成功。
- 验证：最终pnpm preview:sync及pnpm test:preview:resources退出0：同步核对104项程序文件，425个已有data/legacy文件逐文件一致；只读资源核对103项程序、345项内置资源与1687项媒体文件通过。回退副本.artifacts/backups/preview-sync/update-1793857465336/previous-resources。

## 2026-11-05 · 统一Windows无指针演示录制的采集时钟，修复摄像头首尾错位和启动等待

记录：[presentation-common-capture-clock](../../docs/history/entries/2026-11-05-01-presentation-common-capture-clock.json)；版本：未发布。

- Windows画面使用WGC并继续禁用系统指针，摄像头改用MediaFrameReader的SystemRelativeTime，系统声音与选定麦克风使用WASAPI包QPC；各路共用一次UTC/QPC校准和明确起止/暂停区间。
- 并行准备设备及独立原生编码器，取得真实源帧后才提交40ms后的共同边界；相机不再由浏览器首包重新归零。音频按实际样本切片、填充真实缺口，视频按共同60Hz输出时间轴编码，不再用文件长度反推内容偏移。
- WGC回调复制到有界队列，编码线程独立处理；静态窗口保留最新源帧，在开始和恢复边界建立画面，不依赖窗口必须刷新。窗口改用真实CreateForWindow，屏幕与区域继续显示器捕获。
- 去掉开始时同步PowerShell显示器枚举和固定窗口激活等待；去掉控制条约300ms退场动画等待。设备准备阶段不写正式素材，取消仅清理本次文件；请求相机缺失时不能自动把部分素材作为同步成功。
- 从仓库C++源码重编译Windows x64原生程序，加入可复用本地MSVC/SDK构建入口和协议说明；更新模块README、工具清单、更新说明、Bug台账、TX-112和回归分组。

- 验证：通过context-mode核对维护流程、改动索引、Bug台账及相关模块，保留原工作区其他未提交内容。
- 验证：早期浏览器VideoFrame/WebCodecs方案在内容专项中出现2–3帧偏差，已移除；未以缩小文件长度或放宽一帧阈值交付。原生源时间码验证屏幕与独立相机编码器同帧，双音轨PCM相对第三路独立WASAPI参考约0.03ms误差。
- 验证：初版1秒冷启动目标未通过；分段日志显示音频约42ms、图形约172ms、硬件编码器准备约1.2s，控制条额外约300ms。当前回归分别约束冷启动小于2秒、共同起点后UI显示小于100ms；实际数据待最终运行写回。
- 验证：真实摄像头准备和短时正式录制已通过，屏幕/相机时长均0.76665s；准备取消没有遗留素材，归档仅保存数值，真实人像临时文件随隔离目录删除。
- 验证：控制项回归发现静态窗口不推送新帧导致空录制，已补共同起点和恢复快照，等待复测。
- 验证：暂停前最近一轮5项源码E2E：4通过、1失败，归档.artifacts/runs/2026-11-05T03-27-01-319Z-e2e。通过真实摄像头（画面/相机均0.76665s）、实际原始帧指针排除（阳性1247像素/录制0像素）、完整录制预览编辑导出及资源回收、内容时钟专项。该次无倒计时实际采集起点约1208.6ms，UI约1243.9ms（起点后35.3ms）；5个采样位置画面/相机时间码相同，双音轨相对独立PCM参考最大约0.039ms误差。
- 验证：失败项为静态窗口开始后没有新WGC帧而生成空录制。已补最新帧快照、开始/恢复区间首帧和不依赖下一帧的准备回执，并重新编译原生程序成功；此最后改动尚未执行E2E。
- 验证：用户明确要求安全暂时中断。只读检查本轮Electron、原生采集、光标及仓库Node进程均已退出；系统已静音，音量0.05保持。新增测试和构建入口已格式化，改动保留于工作区。
- 验证：暂停收尾pnpm maintain、pnpm maintain:check及git diff --check退出0；仅已有CSS的CRLF转换提示。恢复后仍须完成最后补丁的专项验证和正式交付。
- 验证：用户明确要求继续；从暂停记录恢复并核对Git状态、维护与模块文档，先复测已编译的静态窗口快照补丁。
- 验证：恢复后的最后静态窗口补丁复测：5项源码E2E全部通过，归档.artifacts/runs/2026-11-05T03-58-14-623Z-e2e。控制项覆盖静态窗口、键盘独立录制、目录选择及真实回收；指针阳性1247像素/原始帧0像素；真实相机/画面时长均0.783317s；完整录制预览编辑实际导出和退出回收通过。
- 验证：最后内容专项5处画面/独立相机编码时间码相同，暂停恢复与尾段无帧偏移；双音轨对第三路独立WASAPI参考最大约0.027ms、彼此0ms。实际采集起点1614.5ms，UI1661.4ms（共同起点后46.9ms），冷启动主要为硬件编码器准备。物理来源替换与实际设备检查分别记录，未将容器时长等同于传感器内容验收。
- 验证：7文件42项相关单测通过，归档.artifacts/runs/2026-11-05T03-59-03-897Z-unit；新增/更新专项测试和原生构建脚本ESLint通过。
- 验证：人工核对README、工具清单、模块及原生构建说明、两处教程、更新说明与回归说明；更正旧浏览器编码/首帧前置量说明，补齐TX-112。pnpm docs:check通过31文档、207链接和15章65步；presentation-editing分组列出8个单测与7个E2E文件。
- 验证：测试后系统静音为true、音量0.05保持；同步前只读核对免安装预览未运行。
- 验证：最终pnpm build退出0，包含Node/Web类型检查、设置页类型检查与构建、工具和宿主生产构建；日志.artifacts/work/presentation-common-clock-delivery-build.log。
- 验证：最终录制预览实际38个帧样本的光标/呈现媒体时间最大偏差为0ms，暂停后无新增GPU重绘；实际导出流程通过，证据在最终源码E2E归档。
- 验证：同步前pnpm maintain、pnpm maintain:check、pnpm docs:check及git diff --check通过；pnpm preview:sync与pnpm test:preview:resources退出0，程序资源104项核对、423个既有data/legacy文件逐文件一致。

## 2026-11-04 · 继续修复演示录制画面双指针、Windows源访问拒绝及关闭音频斜线

记录：[presentation-cursor-and-recycle](../../docs/history/entries/2026-11-04-03-presentation-cursor-and-recycle.json)；版本：未发布。

- Windows屏幕、窗口及区域录制统一使用现有WGC原生捕获，显式禁止系统指针合成；能力不足或启动失败时明确报错，避免回退到会烘焙系统指针的浏览器采集。
- 相机及选定麦克风并行预备并同步开始；按原生首帧前置量平移输入事件、相机和麦克风，按真实视频时长补齐/裁剪独立音轨；停止时等待全部素材和遥测发布后才打开编辑器。
- 取消使用每次录制独立的失效标记阻止迟到回调发布；清理生成录制的全部同名附属素材，涵盖原生系统/麦克风音轨及元数据。
- Windows源访问拒绝时将普通文件独占复制到当前用户临时目录继承新权限，检查尺寸和源修改时间，调用同一无提权系统回收流程；只有回收成功才移除原暂存，失败保留原件并回滚，不修改原文件权限或绕过回收保护。
- 系统音频图标使用与麦克风相同的左上至右下关闭斜线；同步模块说明、工具清单、更新说明、Bug台账及TX-111回归分组。

- 验证：使用context-mode核对维护流程、改动及Bug索引、相关模块和当前Git状态；保留前轮及其他任务未提交工作。
- 验证：预览日志确认0x80270021，Microsoft SDK定义为COPYENGINE_E_ACCESS_DENIED_SRC；当前用户拥有源目录及抽查文件且具有完整控制，不能据此归咎管理员权限或预览目录。只读抽帧确认用户原始WebM已包含系统指针，未删除用户故障素材。
- 验证：原浏览器cursor约束/整屏夹具尝试的阳性对照同为零，未作为成功证据。原生专项验证实际系统指针可见且位于捕获窗口内，DrawIconEx实际指针位图阳性1247像素，原始WGC MP4对应区域0像素；也验证生成原生录制及全部附属素材取消清理。通过归档：.artifacts/runs/2026-11-04T09-23-53-126Z-e2e（原生专项及完整录制两项通过，该次控制项启动竞争失败）。
- 验证：完整录屏源码E2E通过：真实键鼠、系统音频、选定麦克风、相机、暂停恢复、预览导出及会话释放；保留原严格时长误差断言。初次原生接入暴露音频51.733ms误差后实现音轨对齐修复，未放宽阈值。
- 验证：控制项等待首次设置正文稳定后再启动录制，解决源码隔离首次启动竞争；最终在与预览同工作区的隔离数据路径注入首次源拒绝后，实际PowerShell系统回收新权限副本成功，同时验证前置输入开关及项目目录选择。归档：.artifacts/runs/2026-11-04T09-35-33-118Z-e2e，1项通过。
- 验证：回收、素材事务、设置、时间线、光标行为和退出相关6文件39项单测通过；覆盖拒绝后成功/再次失败/文件占用不回退。归档：.artifacts/runs/2026-11-04T09-17-48-864Z-unit。
- 验证：pnpm build交付构建通过（含Node/Web类型检查）；最后产品源码变更已进入构建。
- 验证：新增及更新专项测试ESLint通过；pnpm docs:check通过31文档、207本地链接、15章65步；pnpm maintain、pnpm maintain:check和git diff --check通过。presentation-editing分组列出7个单测文件和5个E2E文件。

## 2026-11-04 · 修复演示录制前输入选择、键盘采集、项目目录与按键主题间距，核实光标重叠和素材删除

记录：[presentation-capture-controls](../../docs/history/entries/2026-11-04-02-presentation-capture-controls.json)；版本：未发布。

- 系统音频独立放在麦克风之前；关闭麦克风以无图标的醒目按钮展示。录制前显示鼠标和按键的独立选择，首帧开始前配置本次采集。
- 预览日志确认按键失败来自展开组件再次加载uiohook-napi时缺少node-gyp-build；改为复用宿主已加载输入单例，不停止全局监听。按键样本沿用实际鼠标位置。
- 项目目录增加真实选择、可写验证与偏好合并保存；新项目使用新目录，已有项目沿原路径保存，不迁移素材。按键样式名称使用独立布局并增加间距。
- 保留用户与其他任务现有未提交修改。光标捕获和删除原因继续通过隔离源码实例核实。
- Windows回收改为独立STA辅助进程调用不带提权标志的IFileOperation，并由进度守卫拒绝不可回收的永久删除；只完成当前选择事务，失败恢复完整素材包并显示系统原因。列表不再触发遗留包回收。
- 原始素材的UI删除登记完整必要任务，等待系统操作或回滚完成后再退出；纯按键事件不再进入光标滤波与自动缩放。预览画布仅在显示录制光标时隐藏悬停系统指针，保留标注手柄。

- 验证：修改前通过context-mode阅读维护流程、改动索引、Bug台账、工具/设置及演示模块文档并核对Git状态。
- 验证：首轮源码E2E：presentation-tracks通过；presentation-recorder因原自动保存说明的布局变化未匹配而失败，已恢复说明，失败归档.artifacts/runs/2026-11-04T07-56-01-302Z-e2e。
- 验证：新专项首轮因仅等待5秒、正文仍在加载而失败；已按组件真实冷启动增加正文就绪等待并补充页面错误记录，失败归档.artifacts/runs/2026-11-04T07-58-31-481Z-e2e。
- 验证：预览日志两次明确记录Cannot find module node-gyp-build；检查预览录制目录普通目录属性与继承权限正常，未改动用户文件。源码隔离临时素材正常回收；不能据此判定原先那次Windows拒绝的具体原因。
- 验证：Windows新回收专项首轮发现PowerShell 5.1以本地代码页读取无BOM脚本，已为脚本添加UTF-8 BOM；原件回滚生效。失败归档.artifacts/runs/2026-11-04T08-05-24-984Z-e2e；随后新接口成功回收及键盘独立录制通过.artifacts/runs/2026-11-04T08-11-09-812Z-e2e。
- 验证：一次测试启动器在任何用例执行前以3221226505退出，保留空输出归档.artifacts/runs/2026-11-04T08-08-12-257Z-e2e；随后残留服务只剩设置端口导致工具页面连接拒绝，结束后从完整源码服务重启通过。
- 验证：8文件41项单测通过.artifacts/runs/2026-11-04T08-17-48-347Z-unit，覆盖目录/设备偏好合并及失败后队列恢复、回收失败恢复、事务隔离和纯按键不推断缩放。新增纯按键回归首次失败，证明建议生成还有独立入口，已补齐该入口过滤并复测通过。
- 验证：5项源码E2E中教程、目录/输入/回收、导入和完整录制通过.artifacts/runs/2026-11-04T08-13-18-765Z-e2e。按键主题间距断言发现13px根字体下gap-3仅9.75px，改用gap-4确保大于10px后专项复测。
- 验证：pnpm typecheck:node、主服务与新增测试ESLint、pnpm docs:check通过；源码专项尚在收尾，构建及预览状态随后补记。
- 验证：最终目录/输入/回收及轨道专项2项通过.artifacts/runs/2026-11-04T08-17-53-819Z-e2e；键盘独立录制没有鼠标位置样本，启用录制光标时预览系统指针样式为none，五组主题间距均大于10 CSS像素。已直接查看插件可见区域截图和控制条截图。
- 验证：真实录制、导入、本地教程沿此前4项通过结果；后续仅改动纯按键建议过滤、主题间距及素材删除必要任务登记，已用对应单测和两项源码专项复测。未为最终生产交付重新打包运行E2E。
- 验证：pnpm docs:check通过31文件207链接及15章65步教程，主服务与新增测试ESLint通过，git diff --check通过；既有ItemGlass.module.css和suites.json行尾归一化提示保留。
- 验证：pnpm build通过宿主Node/Web类型检查、设置构建、演示与工具构建以及Electron生产编译；日志.artifacts/work/presentation-capture-controls-build.log。
- 验证：pnpm maintain与pnpm maintain:check通过，pnpm test:regressions presentation-editing --list确认6个单测文件和4个源码E2E文件。
- 验证：pnpm preview:sync成功更新1.3.0免安装预览并逐文件保留501个现有配置、资料和插件文件，核对104项程序资源；回滚资源.artifacts/backups/preview-sync/update-1793780579535/previous-resources，日志.artifacts/work/presentation-capture-controls-preview-sync.log。
- 验证：pnpm test:preview:resources通过103项程序、345项内置与1687项媒体资源核验，含新增无提权回收脚本及宿主输入桥接；日志.artifacts/work/presentation-capture-controls-preview-verify.log。

## 2026-11-04 · 修复打开其他子组件时常驻工具关闭或正文空白

记录：[temporary-residency-switch](../../docs/history/entries/2026-11-04-01-temporary-residency-switch.json)；版本：未发布。

- 独立工具窗口保存功能码并按路径及功能匹配；其他工具使用自己的页面，同功能无操作重入恢复原窗口。
- 正文WebContents独立保存重入状态，避免其他子组件退出后重进常驻工具时清空状态；Windows隐藏窗口重入先show。
- 补测发现独立窗口快速关闭后延迟聚焦仍读取被Electron清空的view.webContents，修正为捕获所属正文、关闭时取消计时器，隐藏/最小化及销毁后禁止抢焦点。
- 增加临时常驻切换源码E2E及回归组，同步工具规范、架构、Bug台账和更新说明；保留工作区原有未提交内容。

- 验证：修改前默认使用context-mode盘点，阅读维护、改动索引、Bug台账及工具、插件、内存和Agent规范。
- 验证：临时常驻专项源码E2E通过，归档.artifacts/runs/2026-11-04T07-10-11-961Z-e2e。
- 验证：三项联合源码E2E通过，归档.artifacts/runs/2026-11-04T07-11-30-858Z-e2e：常驻切换与正文内部筛选状态、隐藏/最小化及同功能恢复、独立入口、取消常驻不影响新工具，以及原插件单例和工具资源清理。
- 验证：沙箱内第一次源码服务器未就绪，手动取消后使用沙箱外隔离Electron验证；未据此宣称缺陷已复现。
- 验证：相关四文件17项单测通过，归档.artifacts/runs/2026-11-04T07-13-09-717Z-unit；pnpm build通过类型检查及生产构建，日志.artifacts/work/temporary-residency-build.log。
- 验证：代码检查首次指出新测试空fixture参数，改为具名fixture后ESLint通过；pnpm docs:check、pnpm maintain、pnpm maintain:check和git diff --check通过。
- 验证：真实正文补测中常驻专项和工具清理通过，但plugin-host相邻回归捕获独立窗口关闭后的100ms聚焦访问已释放正文，主进程失败退出；失败归档.artifacts/runs/2026-11-04T07-15-13-161Z-e2e保留，已修复待最终复测。
- 验证：首轮预览同步成功，保留493个现有配置、资料和插件文件，核验103项程序资源；补充延迟焦点修复后仍须再次同步。
- 验证：延迟焦点修复后最终三项源码联合E2E全部通过，归档.artifacts/runs/2026-11-04T07-17-39-617Z-e2e；包含真实剪贴板正文、内部筛选状态及独立窗口快速关闭，未放宽原断言。
- 验证：最终pnpm typecheck:node和宿主electron-vite build通过，日志.artifacts/work/temporary-residency-final-host-build.log；最终相关三文件ESLint通过。
- 验证：最终pnpm preview:sync成功，版本保持1.3.0，493个现有配置、资料和插件文件完整保留；核验103项程序资源，回滚资源.artifacts/backups/preview-sync/update-1793776764737/previous-resources。
- 验证：pnpm test:preview:resources通过102项程序、345项内置和1687项媒体资源核验；日志.artifacts/work/temporary-residency-preview.log及temporary-residency-preview-resources.log。已直接查看插件正文截图，真实记录在多次切换后仍可见。

## 2026-10-29 · 修复演示录制同步、启动延迟、双音轨初始化和轨道名称遮挡

记录：[presentation-synchronization](../../docs/history/entries/2026-10-29-03-presentation-synchronization.json)；版本：未发布。

- Windows屏幕与窗口统一使用Chromium捕获，摄像头与麦克风并行准备；无倒计时在设备就绪后立即启动。四路编码在同一任务启动、暂停、恢复与停止，冻结共同录制时长，停止暂停状态不再恢复后追加画面。
- 系统音频和麦克风不再混成单路，分别保存WebM伴随素材；宿主只对显式附属保存放行规定的音频文件名，解码验证并写入零起点元数据，不替换主视频、项目或光标。停止后等待完整素材发布再进入编辑。
- 首次加载自动建立可独立设置、淡入淡出、分割和删除的双音轨；伴随来源查询完成前不提前重复分离内嵌声音。已初始化的路径标记进入项目，迟到音轨补齐，已删除音轨不因重开自动重建。
- 视频提交帧时间驱动摄像头、音频和按键预览；校正阈值收紧至一帧，移除相机首帧人为前移，音频在跳转未完成时不反复重新跳转。预览与导出沿同一时间映射。
- 按用户补图将录屏、系统音频、麦克风名称放在左侧轨道栏，移除缩略图与波形上的重复名称，保留片段无障碍名称和提示。
- 按用户后续要求取消摄像头时间轴轨道、选择联动和分割删除检查器，保留录制、画中画侧栏、素材及旧项目时间映射。
- 同步README、演示模块说明、工具目录、仓库与应用内教程和更新说明，增加TX-108与受限音频保存回归。保留其他未提交工作。

- 验证：修改前使用context-mode阅读维护流程、改动与Bug索引及模块文档，确认并保留已有未提交内容。
- 验证：pnpm test --maxWorkers=2通过111文件766项，归档.artifacts/runs/2026-10-29T11-40-05-025Z-unit；新增保存路径单测及来源初始化单测随后通过，归档.artifacts/runs/2026-10-29T11-49-20-031Z-unit。
- 验证：源码E2E使用preview-main.cjs和隔离data/legacy。首轮录制通过；轨道用例两次因保留已取消摄像头分割断言而失败，已按新交互修正，保留原失败归档。
- 验证：补测两路真实MediaRecorder音频发现音频文件名未获宿主放行，导致完整会话发布失败；补齐受限路径、音频解码校验与零偏移元数据。原失败归档.artifacts/runs/2026-10-29T11-43-25-109Z-e2e保留。
- 验证：导入和轨道源码专项通过，归档.artifacts/runs/2026-10-29T11-40-57-810Z-e2e与11-48-58-091Z-e2e；验证首次双音轨、各自检查器、淡入淡出实际采样、分割、删除、重开不重复、摄像头轨道缺席及实际导出。
- 验证：完整多路录制复测通过.artifacts/runs/2026-10-29T11-51-12-717Z-e2e：无倒计时输入到录制状态436ms；四路编码启动/暂停/恢复/停止跨度0.6/0.4/0.3/2.7ms，视频与相机及双音轨容器时长差小于一帧，光标尾部差12ms，预览帧偏移0ms且暂停GPU绘制增量0。资源回收和实际导出通过。
- 验证：暂停GPU专项原先没有等待相机最终跳转并包含非预览视频，补充只等待当前预览的实际解码状态后保留相同的零绘制断言；未放宽渲染检查。
- 验证：pnpm build通过宿主及设置类型检查与生产构建；最终工具资源编译通过，日志.artifacts/work/presentation-sync-build.log与presentation-sync-final-tools.log。新增文件强制ESLint通过；独立上游严格TypeScript仍存在原有宿主扩展、鉴权与资源类型问题，不能视为全量上游严格检查通过。
- 验证：pnpm docs:check、pnpm maintain、pnpm maintain:check及git diff --check通过；pnpm test:regressions presentation-editing --list确认专项分组。最终包含原生按键事件的复测和预览交付结果在收尾补记。
- 验证：最终3项源码E2E同次全通过，归档.artifacts/runs/2026-10-29T11-53-27-204Z-e2e。包含原生系统按键写入遥测、两路真实MediaRecorder音频、摄像头、共同编码边界及实际导出。最终启动/暂停/恢复/停止跨度0.8/0.5/0.5/2.9ms，无倒计时输入到录制状态437ms，轨迹末尾差4ms，预览帧偏移0ms，暂停GPU绘制增量0。
- 验证：最终来源、设置及路径专项16项通过，归档.artifacts/runs/2026-10-29T11-54-02-261Z-unit；已人工查看直接插件截图，确认名称位于左栏且没有摄像头轨道。
- 验证：最终pnpm build再次通过，日志.artifacts/work/presentation-sync-final-build.log；来源路径改用稳定本地路径以避免重开端口变化重复初始化后，pnpm build:tools及文档、维护校验再次通过。
- 验证：第一次预览同步因用户正在运行免安装预览被同步器安全拒绝，未替换运行中文件；用户明确退出后再次执行pnpm preview:sync成功。保留357个现有配置、资料和插件文件，核验103项程序资源；回滚资源.artifacts/backups/preview-sync/update-1793275237783/previous-resources。
- 验证：pnpm test:preview:resources通过102项程序、345项内置与1687项媒体资源核验，日志.artifacts/work/presentation-sync-preview.log与presentation-sync-preview-resources.log。

## 2026-10-29 · 修复演示录制时长、素材删除、窗口视频及编辑器检查器与滚动交互

记录：[presentation-timeline-repairs](../../docs/history/entries/2026-10-29-02-presentation-timeline-repairs.json)；版本：未发布。

- 摄像头优先录制可补齐时长的WebM，冻结明确停止时刻，附属素材不改写主视频、光标遥测及项目路径；探测真实摄像头时长，默认片段按源长度和偏移显示。更换来源清空旧片段，外观偏好和预设不携带来源时长或片段。
- 原始录制删除改为将库内主文件、摄像头、音频及匹配元数据送到系统回收站，失败回滚；原先仅隐藏的文件重新列出供用户明确删除，不静默追删。删除当前项目先退役自动保存队列并释放来源，避免删除后重建。
- Windows应用窗口改走Chromium直接窗口捕获，避免原显示器裁剪路径漏掉视频窗口内容；屏幕录制仍使用现有原生路径。保留可编辑光标和摄像头异步交接。
- 系统声音和麦克风名称置于轨道条中央；点击原音轨或独立音轨在预览旁打开音频编辑，可调音量、响度归一化、素材起点及淡入淡出，并分割或删除独立音频。摄像头轨道联动打开摄像头设置，移除轨道下方提示。
- 录屏条增加文字标识；片段检查器移除显示原始音轨及片段静音入口，提供分割、复制、前后移动、裁剪、速度和删除；复制保留所属源音频设置。
- 按键显示固定在光标旁的独立侧栏入口，提供简约、苹果、黏土、机械键盘和RGB五种样式及文字/颜色/背景调节；保存、预览和导出共用装饰参数。
- 普通注释只对聚焦、模糊、图片和马赛克显示圆角；模糊和马赛克相邻，去掉数值控件的多余冒号，图片圆角同步Canvas导出。
- 时间轴增加底部横向滚动条，保留Shift+滚轮横移和Ctrl+滚轮缩放；纵向滚动时标尺及游标时间固定可见。异步预览尚未建立播放链时保留提前跳转，避免游标请求丢失。
- 同步README、设置和工具规范、目录、仓库/应用内教程及更新说明；新增TX-107及presentation-editing回归分组，保留工作区原有未提交内容。

- 验证：修改前使用context-mode读取维护流程、改动索引、Bug台账和演示模块文档，并检查Git状态。
- 验证：pnpm test --maxWorkers=2最终通过111文件765项，归档.artifacts/runs/2026-10-29T06-33-53-979Z-unit；来源时长不串入全局偏好新增回归也通过。
- 验证：录制、导入、轨道及本地教程4项源码E2E通过，归档.artifacts/runs/2026-10-29T06-21-24-929Z-e2e。使用preview-main.cjs与隔离data/legacy，未使用electron-builder或build:unpack。
- 验证：实际播放视频窗口、合成摄像头及暂停恢复录制复测通过，归档.artifacts/runs/2026-10-29T06-32-01-673Z-e2e中的recorder：采样帧非黑且画面变化、帧率大于15、摄像头加偏移与主视频差小于150ms，光标预览/导出与退出回收通过。
- 验证：同次tracks复测因预览播放链异步初始化前的跳转被丢弃而失败，原失败归档保留；补齐提前跳转保留和游标位置断言后最终通过，归档.artifacts/runs/2026-10-29T06-37-18-159Z-e2e。覆盖音频实际采样、短摄像头时长/分割/重开、RGB导出像素、图片圆角透明像素、场景效果、真实纵向滚轮及横移、删完项目等待自动保存后不重建和素材实际路径消失。
- 验证：pnpm build通过宿主Node/Web、设置类型检查及生产编译，日志.artifacts/work/presentation-repairs-build.log；新增两个检查器的强制ESLint通过。独立上游严格TypeScript检查仍有既有宿主扩展API、翻译Pick和资源声明问题，未视作全量上游严格检查通过。
- 验证：pnpm test:regressions presentation-editing --list确认回归命令；文档按当前行为人工审校，自动文档与维护检查及最终资源交付结果在收尾补记。
- 验证：最后播放链跳转修正后pnpm build:tools通过，日志.artifacts/work/presentation-repairs-final-tools.log。pnpm docs:check通过31文档、207链接、39功能/14分类/30普通入口、15章65步；pnpm maintain与pnpm maintain:check通过，git diff --check无错误。
- 验证：pnpm preview:sync成功，保留496个现有配置、资料和插件文件，核验103项程序文件；程序资源备份.artifacts/backups/preview-sync/update-1793256120881/previous-resources。pnpm test:preview:resources通过102项程序、345项内置和1687项媒体资源核验；日志.artifacts/work/presentation-repairs-preview-sync.log及presentation-repairs-preview-verify.log。

## 2026-10-29 · 撤销上一模型改动后重做演示录屏按键、独立素材轨道与场景注释

记录：[presentation-independent-tracks](../../docs/history/entries/2026-10-29-01-presentation-independent-tracks.json)；版本：未发布。

- 撤销上一模型对7个既有文件和新增标尺、未完成条目的改动，保留此前大量未提交内容；撤销前补丁存于.artifacts/work。
- 录制时在控制条开启“按键”，可显示和记录当前会话的物理按键；编辑器点击“添加录制按键”生成可移动、裁切和改字的片段。系统声音与麦克风点击“音频独立编辑”后可分别移动、裁切、分割、静音及设置素材起点和淡入淡出；摄像头素材直接显示为独立轨道，支持拖动、两端裁切、游标处分割和删除。时间轴提供自适应标尺与可键盘微调的时间游标。注释增加聚焦、马赛克和圆角，模糊仅调强度。

- 验证：新源码专项首次因读取早于自动保存而失败，补充轮询保存完成后通过，归档.artifacts/runs/2026-10-29T03-45-09-477Z-e2e；实际音频源起点和淡入淡出采样、注释像素、双音轨/人像分割、按键及项目重开通过。
- 验证：pnpm build:tools通过；专项类型检查仅报告资源声明与已有宿主扩展类型缺失，正在补齐检查配置。
- 验证：pnpm test --maxWorkers=2通过111文件763项，归档.artifacts/runs/2026-10-29T03-54-28-124Z-unit。
- 验证：导入、真实录制及新轨道3项源码E2E全部通过，归档.artifacts/runs/2026-10-29T03-50-23-032Z-e2e；后置维护因本轮Bug台账格式错误退出1，修正JSON后后续源码专项和维护归档均通过，不掩盖原退出结果。
- 验证：最终补充实际WebGL马赛克预览采样通过，归档.artifacts/runs/2026-10-29T03-58-06-941Z-e2e，直接截取插件可见区域；测试在同一项目连续重开时存在时序问题，改用独立效果项目并等待媒体就绪，未降低像素断言。
- 验证：新增5个模块强制ESLint通过（关闭上游格式差异规则）；pnpm docs:check通过31文档、207链接、39功能/14分类/30普通入口和15章65步。专项严格TypeScript只余两处原有getTabDoSettings/openTabDoShortcuts宿主API声明缺失，未视作全项目类型检查通过。
- 验证：最终源码专项通过，归档.artifacts/runs/2026-10-29T04-02-14-806Z-e2e；涵盖实际WebGL马赛克像素、重叠注释选中后拖动不轮换选区、双音轨和人像分割、按键编辑、重开、离屏音频采样与三种场景效果。
- 验证：pnpm build完整通过宿主Node/Web及设置类型检查、桥接和生产编译，日志.artifacts/work/presentation-tracks-build.log；最后注释拖动修正后pnpm build:tools通过，日志.artifacts/work/presentation-tracks-final-tools.log。未使用electron-builder或build:unpack执行E2E。
- 验证：首次preview:sync因免安装预览运行而按保护规则退出；用户正常退出后再次同步成功，保留438个现有配置、资料和插件文件，核验103项程序文件；备份.artifacts/backups/preview-sync/update-1793246688303/previous-resources。
- 验证：pnpm test:preview:resources通过102项程序、345项内置和1687项媒体资源核验；日志.artifacts/work/presentation-tracks-preview-sync.log与presentation-tracks-preview-verify.log。

## 2026-10-28 · 改进演示编辑器折叠设置、人像尺寸、原始音频和圆角裁剪

记录：[presentation-editing-controls](../../docs/history/entries/2026-10-28-08-presentation-editing-controls.json)；版本：未发布。

- 高级由右上角开关改为普通选项后的可展开标题，分分类记住当前会话展开状态；右上角统一当前分类重置，移除正文重复重置，人像重置保留素材及同步范围。
- 旧默认运动偏好首次升级为平滑，重置缩放直接恢复平滑；已有项目和保存的外观预设继续保留明确的效果参数。
- 人像增加整体比例缩放、保持宽高比例和独立宽高；手动尺寸保存显式模式，避免被旧裁剪比例自动匹配覆盖，预览和两套导出器一致。
- 系统声音和麦克风原始音轨默认显示，片段提供显示/隐藏入口；升级旧项目的默认隐藏标记，并通过版本保留新版主动隐藏选择，不改变混音和原始素材。
- 新增独立背景圆角，贯通偏好、项目、预设、预览和各导出链；最终画面统一圆角遮罩，原生像素导出同样读取遮罩结果，不支持该效果的静态快速路径转回帧渲染，所属中间画布结束即释放。
- 裁剪弹窗采用紧凑布局和底部操作区，支持八向手柄、整体移动、正反向重新框选、自由/原始和常用比例；取消恢复原范围。裁剪画布只在媒体帧变化时刷新，不使用暂停时的永久动画循环。
- 同步README、组件说明、设置规范、工具清单、仓库与应用内教程、更新说明、Bug台账和TX-105；扩展演示设置持久化及几何单测和真实源码交互回归。

- 验证：通过context-mode核对维护、改动及Bug索引与模块规范，检查Git状态，保留前轮及其他未提交修改。
- 验证：presentation-import最终扩展专项通过，归档.artifacts/runs/2026-10-28T08-37-26-093Z-e2e中的该项；真实伴随system/mic WAV自动显示、隐藏恢复、实际MP4包含音频且PCM能量大于静音阈值，人像独立宽高与整体缩放、右上角重置保留素材、独立圆角和输出角像素、八手柄/移动/比例/反向框选/取消恢复，以及项目重开和窗口尺寸通过。
- 验证：更新后的local-tutorial通过，归档.artifacts/runs/2026-10-28T08-34-40-761Z-e2e中的该项；所有源码专项均由scripts/preview-main.cjs、源码设置/工具服务和两处隔离资料根执行，不为E2E打包或读取真实预览资料。
- 验证：前轮裁剪手柄指针取点早于弹窗动画结束，改为等待动画与稳定正文并在可见手柄内取点；相邻录制测试的高级断言从checkbox更新为aria-expanded，并等待光标正文后点击，避免操作仍在离场的旧分类。另一次来源菜单未出现的瞬时失败保留证据，不据此改动录制捕获链。
- 验证：9项演示设置及裁剪几何单测、5项文档单测通过，归档.artifacts/runs/2026-10-28T08-36-14-293Z-unit；覆盖偏好升级、已有项目选择、原始音轨可见性版本、独立圆角、八向几何、移动边界和反向比例框选。
- 验证：新增或重写的高级、裁剪、几何和圆角输出模块强制ESLint通过，测试与教程源ESLint通过；47个已修改TypeScript文件语法盘点零错误。查看直接捕获的插件可见区域裁剪截图，确认紧凑布局、八手柄和双音轨，未拼接宿主画面。
- 验证：pnpm docs:check通过31份文档、207本地链接、39功能/14分类/30普通入口及15章65步，presentation-recorder分组确认11个单测文件与4个源码E2E文件。
- 验证：最终presentation-recorder专项通过，归档.artifacts/runs/2026-10-28T08-40-10-439Z-e2e；真实选择来源、录制、运动效果保存、实际导出、文件重开、底部高级展开及所属窗口/端口回收通过。与最终presentation-import和更新后的local-tutorial合计三项源码流程均通过，原始失败证据保留。
- 验证：最终pnpm test --maxWorkers=2通过110文件760项，归档.artifacts/runs/2026-10-28T08-42-18-480Z-unit；测试与教程源ESLint、格式检查及git diff --check通过。
- 验证：pnpm build完整通过宿主Node/Web与设置类型检查、桥接及全部生产编译，日志.artifacts/work/presentation-round2-build.log；保留已有pnpm配置、PostCSS、动态/静态混合导入和大chunk提示，未执行electron-builder或build:unpack。
- 验证：首次preview:sync因预览仍运行而按保护规则拒绝替换，用户明确确认退出后继续；成功更新固定免安装预览1.3.0，415个现有配置、资料和插件文件逐文件保留，103项程序文件核验，回退副本.artifacts/backups/preview-sync/update-1793177103519/previous-resources。日志.artifacts/work/presentation-round2-preview-sync.log。
- 验证：pnpm test:preview:resources通过102项程序、345项内置及1687项媒体运行资源核验，日志.artifacts/work/presentation-round2-preview-verify.log；未重置配置、资料或插件，未push、云端构建或发布Release。

## 2026-10-28 · 整理演示编辑器设置与高级选项，支持预览拖放摄像头

记录：[presentation-settings](../../docs/history/entries/2026-10-28-07-presentation-settings.json)；版本：未发布。

- 主页设置移除动态效果分类和通用中的快捷键入口，自动为新录制应用缩放归入通用；连接缩放归入选中缩放片段后的设置，缺省继续开启。
- 缩放页的动画改为普通选项运动效果，以平滑/专注二选一替代经典动画开关，缺省平滑；只调整缩放时长，不覆盖独立光标参数。读取旧经典开关时转为现行运动效果，保留已保存时长。
- 场景、光标、字幕及摄像头高级选项集中在普通内容下方，移除没有高级内容的缩放页开关。
- 摄像头预览接入直接指针拖放，保留抓取偏移，暂停当前帧后定位，按预览缩放换算并限制边界；取消或丢失捕获回滚，卸载释放捕获。移除九宫格，精确坐标保留在高级；人像画面圆角缺省100%并归入高级。
- 项目归一化不再强制套用整套运动预设，仅补缺失参数，保留已有连接选择、独立光标和人像参数；自由位置沿现有项目与导出链保存。
- 同步组件说明、README、设置规范、工具清单、仓库与应用内教程和更新说明；增加Bug台账、TX-104与演示设置持久化单测，纳入presentation-recorder分组。

- 验证：通过context-mode核对维护流程、改动与Bug索引及工具、设置文档，检查Git状态并保留全部已有未提交修改。
- 验证：最终pnpm test:e2e tests/e2e/presentation-import.spec.ts tests/e2e/presentation-recorder.spec.ts tests/e2e/local-tutorial.spec.ts三项通过，归档.artifacts/runs/2026-10-28T07-42-21-808Z-e2e；使用scripts/preview-main.cjs、源码工具/设置服务及两处隔离资料根，未为E2E打包。
- 验证：源码交互验证通用选项及删除入口、默认连接/平滑与专注保存、摄像头真实预览指针拖放、越界钳制/取消回滚、项目重开坐标保留、100%高级圆角，以及光标/字幕/场景普通内容顺序稳定且高级统一在下部。真实录制、运动效果落盘、导出、文件重开与退出回收通过。
- 验证：前几轮测试分别暴露HeroUI原生range使用value而非aria-valuenow、中文标签应为水平位置/垂直位置，以及页面离场动画尚未结束时读取了旧正文；修正测试为真实属性、精确标签和稳定正文后最终通过。失败证据保留于.artifacts/runs/2026-10-28T07-35-39-100Z-e2e、2026-10-28T07-37-21-330Z-e2e、2026-10-28T07-40-46-593Z-e2e。
- 验证：查看直接捕获的插件WebContents可见区域截图，确认拖动后人像实际位置、普通摄像头设置与移除九宫格，未拼接宿主画面。
- 验证：最终pnpm test --maxWorkers=2通过110文件755项，归档.artifacts/runs/2026-10-28T07-44-56-796Z-unit；新增四项覆盖缺省平滑/连接/100%圆角、专注与独立光标参数保留、旧经典开关退役，以及自由坐标/零圆角保存和导出参数及分辨率换算。
- 验证：新增拖放Hook通过强制ESLint及独立严格TypeScript检查，修改测试、Vitest别名与教程源ESLint通过；初次类型检查因未配置上游路径别名失败，改用.artifacts/work中的专项配置后通过。presentation-recorder回归分组确认11个单测文件和4个源码E2E文件。
- 验证：pnpm docs:check通过31份文档、207本地链接、39功能/14分类/30普通入口及15章65步；pnpm maintain与pnpm maintain:check通过。
- 验证：pnpm build完整通过宿主Node/Web及设置类型检查、演示桥接、设置/工具/宿主生产编译，日志.artifacts/work/presentation-settings-build.log；保留已有pnpm配置迁移、PostCSS、动态/静态重复导入及大chunk提示。未运行electron-builder或build:unpack。
- 验证：pnpm preview:sync成功同步固定免安装预览1.3.0，382个现有配置、资料和插件文件逐文件保留，103项程序文件核验；回退资源.artifacts/backups/preview-sync/update-1793173640773/previous-resources，日志.artifacts/work/presentation-settings-preview-sync.log。
- 验证：pnpm test:preview:resources通过102项程序、345项内置及1687项媒体运行资源核验，日志.artifacts/work/presentation-settings-preview-verify.log。未启动真实预览写入测试资料，未重置数据，未push、云端构建或发布Release。

## 2026-10-28 · 以安全闲置与重开体验联合优化内存，并固化开发规范

记录：[memory-experience-policy](../../docs/history/entries/2026-10-28-06-memory-experience-policy.json)；版本：未发布。

- 新增docs/memory-development.md作为内存与重开体验规范，AGENTS、开发指南、架构、工具、设置、插件和测试文档统一引用；明确无任务/无临时常驻闲置范围、两种内存口径、真实释放、任务与数据保护及重开基准。
- 完全闲置后解除AppsAPI与PluginLifecycleAPI两处启动输入，以及已持久化匹配内存副本；上次匹配改为按需读取，初始化不再提前装载历史图片。保留指令索引和用户持久资料。
- 启动准备与无页面操作纳入活动计数，结束才允许清除参数；数据库返回错误或抛异常时保留未保存的唯一匹配副本，诊断日志不再序列化完整启动或匹配正文。
- 闲置先释放宿主引用，Windows工作集低于100MB时跳过冷页回收；其他平台同样执行宿主引用清理。修复同步完成的回收器仍被控制器持有的问题。
- 扩展idle-memory联合专项：实际16MiB连续启动输入、已保存匹配恢复、设置热重开/回收后重开各三次及演示控制条初次/热/回收后重开；新增idle-input-state覆盖真实数据库容量错误及尚无页面的异步启动保护。

- 验证：通过context-mode核对维护流程、改动索引、Bug台账及工具、设置、插件、性能文档，检查Git状态并保留既有改动。
- 验证：idleMemoryReclaimer七项单测和Node类型检查通过，归档.artifacts/runs/2026-10-28T06-15-39-395Z-unit；包括低于预算仍解除引用但不启动辅助进程、同步完成释放和原有活动/退出保护。
- 验证：首次联合源码专项因16MiB匹配夹具超过现有1MiB数据库文档上限而在恢复断言失败，归档.artifacts/runs/2026-10-28T06-19-00-543Z-e2e。由此确认dbPut可返回错误而不抛异常，补上成功结果判定；匹配夹具遵守现有限制，大启动输入独立分配并核对释放，未放宽数据库上限。
- 验证：最终idle-memory源码专项通过，归档.artifacts/runs/2026-10-28T06-23-39-462Z-e2e。必要任务期间两处启动引用各16,777,238字符、匹配缓存349,550字符；35秒及65秒三处引用均归零，持久匹配恢复和隔离资料读写正常。
- 验证：最终同实例设置热重开三次789.021/801.085/777.483ms，中位数789.021ms；回收后732.307/806.221/748.402ms，中位数748.402ms，通过3000ms绝对及相对容差。演示控制条初次11,179.405ms包含Vite冷编译，热重开2395.838/2377.670ms，回收后2318.183ms；这些是阶段比较，不宣称相对旧版本的性能提升。
- 验证：本机源码全应用工作集：设置闲置15秒25.842MB，录屏和工具退出后35秒46.678MB、65秒53.142MB。对应私有提交536.916/551.547/550.715MB，仍未达到100MB；65秒Browser/GPU/Tab/网络/音频分别约189.927/254.652/75.166/17.977/12.993MB。新增大输入夹具和开关次数与前轮不同，不把两轮私有提交直接当成优化前后收益。
- 验证：五项源码安全回归通过，归档.artifacts/runs/2026-10-28T06-27-06-043Z-e2e：idle-input-state、clipboard-interactions、settings-window-stability、third-party-lifecycle、tools-lifecycle。覆盖真实数据库返回失败保留、启动等待12秒保护、完成后解除引用和匹配恢复，临时常驻隐藏、跨窗口拖放、第三方/Provider必要任务及设置重开。
- 验证：全量109文件751项单测通过，归档.artifacts/runs/2026-10-28T06-29-27-266Z-unit；修改范围ESLint通过，idle-memory回归组确认6个单测文件及5个源码E2E文件。
- 验证：pnpm run build完整通过Node/Web/设置类型检查及全部生产编译，日志.artifacts/work/memory-experience-build.log；保留已有pnpm配置迁移、PostCSS和大chunk提示。构建仅用于本地交付，E2E始终直接加载源码，未运行electron-builder或build:unpack。
- 验证：pnpm docs:check通过31份文档、207个本地链接、39功能/14分类/30普通入口及15章65步；pnpm maintain、pnpm maintain:check和git diff --check通过。
- 验证：pnpm preview:sync完成固定免安装预览更新：360个现有配置、资料与插件文件逐文件保留，103项程序文件核验，版本仍为1.3.0；回退副本.artifacts/backups/preview-sync/update-1793169184108/previous-resources。
- 验证：pnpm test:preview:resources通过102项程序、345项内置资源及1687项媒体运行资源核验；收尾再次通过pnpm maintain、pnpm maintain:check、pnpm docs:check与git diff --check。

## 2026-10-28 · 图片标记二级图标、独立参数记忆与文字字号修复

记录：[mosaic-option-icons](../../docs/history/entries/2026-10-28-05-mosaic-option-icons.json)；版本：未发布。

- 马赛克二级选项全部采用截图式图标：模式为涂抹轨迹/矩形，浓度为2×2/3×3/4×4棋盘格，笔刷大小为圆点；移除浓度文字及下拉框，保留title、aria-label和选中态。二级参数区附着浅灰竖线与主工具分隔，内部细线区分三组，窄窗口换行不孤立分隔线。
- 各标记工具在当前独立窗口分别保留颜色、笔触和字号，切换恢复自己的选择；马赛克模式、浓度和半径独立保留。取消普通工具共用penColor和笔触的状态，不新增持久配置，清空标记继续保留本次工具参数。
- 文字二级选项改为16/24/36像素的三枚不同大小A图标，隐藏无效的笔触圆点；编辑期间调整字号保留输入焦点和正文，同步输入框、图片缩放及最终画布文字。普通配色二级区域也加浅灰主次分隔。
- 同步工具/悬浮来源规范、应用内及仓库教程、更新说明、Bug台账和TX-102/103回归；复用既有源码交互专项验证图标、独立参数、字号及实际绘制/复制路径。

- 验证：使用context-mode对照维护流程、当前改动/Bug索引、工具与悬浮规范和原生DrawMosaicPopup，保留所有既有未提交改动。
- 验证：pnpm test:e2e tests/e2e/image-annotation-interactions.spec.ts tests/e2e/tools-polish.spec.ts tests/e2e/local-tutorial.spec.ts：最终3项通过，归档.artifacts/runs/2026-10-28T05-57-58-886Z-e2e。保持scripts/preview-main.cjs、源码设置/工具服务和两处隔离资料根，不读取正式或免安装预览资料。
- 验证：追加真实36px导出检查后专项1/1通过，归档.artifacts/runs/2026-10-28T06-00-09-554Z-e2e。先分别设置矩形、椭圆、箭头、画笔、荧光笔、序号、橡皮擦和文字，再逐一返回确认颜色及笔触/字号恢复；马赛克图标直接选浓度、默认/340px窄窗口、无可见参数文字/下拉框、浅灰竖线、连续涂抹、框选、撤销、透明文字、焦点、缩放和复制像素均通过。
- 验证：文字专项确认没有笔触圆点，三枚A按钮分别改变真实16/24/36px输入框，修改字号仍保留焦点和正文；50%缩放后18px输入对应原图36px，最终画布绿色字形实际高度大于28像素，避免只改变输入框而仍以24px导出。
- 验证：第一轮因非整数DPI将1px边框吸附为0.727273 CSS像素导致过严断言失败，归档.artifacts/runs/2026-10-28T05-48-45-242Z-e2e；改为验证可见细线和正确颜色。独立参数及字号修复后，旧tools-polish仍在文字工具点击已隐藏的笔触圆点而失败，归档.artifacts/runs/2026-10-28T05-55-58-262Z-e2e；按新交互先切序号再选笔触，保留原有绘制验证，最终通过。
- 验证：直接查看独立WebContents的默认/窄马赛克工具栏和independent-font-options截图，确认图标、浅色竖线、三档A字号及最终大字号字形；截图等待选中态短过渡及正文两帧完成，避免把过渡中的旧工具高亮当作最终显示。未拼接宿主截图。
- 验证：pnpm test tests/scripts/documentation.test.ts：5项通过，归档.artifacts/runs/2026-10-28T06-01-00-771Z-unit。修改JS按JSDoc脚本规则强制ESLint（关闭TS显式返回类型规则），测试与教程源ESLint、Prettier、node --check及git diff --check通过。pnpm docs:check保持30份文档、193本地链接、39功能/14分类/30入口和15章65步；README与工具清单当前描述仍准确。
- 验证：pnpm build:setting通过设置类型检查及生产编译，日志.artifacts/work/mosaic-option-icons-setting-build.log。工具画布为静态资源，由同步器直接复制；未修改其他生产编译源码，未为E2E打包或运行electron-builder。
- 验证：pnpm maintain及pnpm maintain:check通过；同步器第一次检测到预览仍运行而安全中止，用户随后明确确认已退出，再继续程序资源同步。
- 验证：用户确认退出后，pnpm preview:sync成功更新固定免安装预览1.3.0，359个已有配置、资料及插件文件逐项完整保留，103项程序文件核验；回退资源.artifacts/backups/preview-sync/update-1793167395397/previous-resources，日志.artifacts/work/mosaic-option-icons-preview-sync.log。
- 验证：pnpm test:preview:resources通过102项程序、345项内置及1687项媒体运行资源核验，日志.artifacts/work/mosaic-option-icons-preview-verify.log。未启动真实预览写入测试资料，未重置配置或插件，未push、云端构建或发布Release。最终pnpm maintain、pnpm maintain:check、pnpm docs:check与git diff --check通过。

## 2026-10-28 · 对齐截图的图片箭头、马赛克和透明文字输入交互

记录：[image-annotation-interactions](../../docs/history/entries/2026-10-28-04-image-annotation-interactions.json)；版本：未发布。

- 图片箭头沿用截图的渐宽箭身和内凹机翼几何，按用户本轮追加要求把箭尾收成单一尖点，去掉平切端面；保留短箭头长度钳制与连接抗锯齿重叠、颜色、笔触、撤销和导出。
- 马赛克增加笔刷/框选两种模式、轻中重三档浓度及小中大三档独立半径。统一按原图低分辨率采样，通过连续圆形/胶囊路径及矩形并集揭示，快速划动无离散落点空隙；浓度统一更新已有马赛克，笔刷半径属于各次历史。
- 马赛克笔落点显示白边深色虚线圆圈及中心准星，尺寸随图像缩放；框选期间显示参考边界，取消、离开、切换及退出撤下，两者不写入导出画布。仅保留一份低分辨率采样，浓度切换、清空和退出释放。
- 文字输入透明底，边框、正文及插入光标跟随所选颜色，按原图落点与缩放定位并随内容伸展。编辑期间改色保留焦点和正文；回车提交、Esc取消，输入法候选Enter/Esc不提交标记或关闭窗口。
- 同步开发/悬浮/覆盖层规范、来源说明、仓库及应用内教程和更新说明，透明文字预览按用户明确要求替代旧不透明规则；增加TX-101和源码交互专项，纳入annotations分组及Bug台账。

- 验证：通过context-mode依次核对维护、当前改动及Bug索引、工具和悬浮规范，对照固定截图源码的箭头多边形、MosaicBlitRect/蒙版/圆圈光标及透明文字边框；保留全部既有未提交改动。
- 验证：pnpm test:e2e tests/e2e/image-annotation-interactions.spec.ts tests/e2e/tools-polish.spec.ts tests/e2e/local-tutorial.spec.ts：3项通过，归档.artifacts/runs/2026-10-28T05-09-37-716Z-e2e。新增专项直接通过真实图片标记命令进入独立窗口，并使用scripts/preview-main.cjs、源码服务及两处隔离资料根。
- 验证：补充输入法Esc候选取消不得冒泡关闭窗口后，专项再次1/1通过，归档.artifacts/runs/2026-10-28T05-11-11-475Z-e2e。覆盖机翼箭头关键像素、快速笔刷无孔、半径圆圈、浓度色块变化、反向框选/空区域/指针取消、撤销重做、指示不入画布PNG、编辑改色保留焦点及正文、50%缩放定位及12px字号、透明底/边框/光标颜色、文字取消和复制像素一致、340px窄窗口参数不越界、关闭释放。
- 验证：首轮箭头测试把外侧抗锯齿边界当作机翼内部像素而失败，归档.artifacts/runs/2026-10-28T05-06-41-258Z-e2e保留；依据实际几何将采样移到机翼内部后通过，未改变箭头实现。原有tools-polish在首轮和最终轮均通过。
- 验证：直接查看独立WebContents当前可见区域的arrow-wing-style、mosaic-brush-cursor、transparent-colored-text-input截图，确认箭头、圆圈与真实覆盖、透明文字框及控件布局；没有拼接宿主截图。
- 验证：pnpm test tests/main/screenCaptureResult.test.ts tests/scripts/documentation.test.ts：2文件9项通过，归档.artifacts/runs/2026-10-28T05-11-48-182Z-unit；pnpm test:regressions annotations --list确认1单测文件及3个E2E文件。本轮未修改截图原生模块，不重编译或重复运行原生长截图专项。
- 验证：资源JavaScript通过node --check，并按仓库JSDoc脚本规则强制ESLint（关闭仅适用于TS语法的显式返回类型规则）；新增测试和教程源ESLint、资源及测试Prettier通过。pnpm docs:check通过30份文档、193个本地链接、39功能/14分类/30普通入口及15章65步。README与工具清单现有描述仍准确。
- 验证：pnpm build:setting通过设置类型检查及生产构建，日志.artifacts/work/image-annotation-interactions-setting-build.log；静态画布资源由同步器直接复制，未修改其他生产编译源码。同步器检测到免安装预览仍在运行，依照退出后替换资源规则未执行替换；待用户退出后继续，不清空资料。
- 验证：用户追加指出箭尾不够尖锐后，将图片箭身由平切四边形改成从单一顶点展开的三角形，保留截图机翼头和箭身渐宽。新增起点附近像素断言，专项1/1通过，归档.artifacts/runs/2026-10-28T05-14-22-380Z-e2e；直接查看arrow-wing-style截图确认尖尾，最终资源JS与测试ESLint通过。
- 验证：用户确认已退出预览后，pnpm preview:sync成功更新1.3.0：352个已有配置、资料与插件文件逐项完整保留，103项程序文件核验；回退资源.artifacts/backups/preview-sync/update-1793164558825/previous-resources，日志.artifacts/work/image-annotation-interactions-preview-sync.log。
- 验证：pnpm test:preview:resources通过102项程序、345项内置及1687项媒体运行资源核验，日志.artifacts/work/image-annotation-interactions-preview-verify.log。未启动预览写入测试数据，未重置资料，未push、云端构建或发布Release。收尾pnpm maintain、pnpm maintain:check、pnpm docs:check与git diff --check通过。

## 2026-10-28 · 统一图片标记与截图标记工具栏，新增序号圆圈和聚光灯

记录：[unified-annotations](../../docs/history/entries/2026-10-28-03-unified-annotations.json)；版本：未发布。

- 图片标记工具栏改为截图的白底、深灰细线图标、浅蓝选中态与32px按钮；九项标记的顺序和SVG共用annotation-tools.js，荧光笔和箭头图标重绘，图片橡皮擦、五档笔触和缩放保留。
- 截图补充独立颜色的半透明荧光笔，保留既有箭头；两个入口都加入单击递增的序号圆圈和多矩形聚光灯。序号属于撤销历史，撤销后分叉与清空正确续号；聚光灯按并集保留亮度，预览、复制和保存同源。
- 原生截图采用固定上游提交的可重现补丁，将新增类型接入输入、几何、命中、历史和PNG合成；聚光灯同时完整失效窗口显示区域，修复BeginPaint局部裁剪造成的预览残影，所有资源仍随单次工作进程释放。
- 同步README、更新说明、应用内与仓库教程、工具/悬浮开发规范及原生来源说明；新增annotations回归组和TX-100，更新Bug台账。

- 验证：使用context-mode核对维护流程、当前改动与Bug索引、工具及悬浮窗口规范，检查main分支和已有未提交改动并予以保留。未push、云端构建或发布Release。
- 验证：原生模块使用GCC11.2、Electron42.1.0头文件及node-addon-api6.1.0完成独立编译，固定上游提交8b221e72c4b5462ba2c9b490370cc10df72108cc；最终日志.artifacts/logs/native-screenshot-build.log。未为E2E执行electron-builder或build:unpack。
- 验证：pnpm test tests/main/screenCaptureResult.test.ts tests/scripts/documentation.test.ts：2文件9项通过，归档.artifacts/runs/2026-10-28T04-40-45-875Z-unit。
- 验证：pnpm test:e2e tests/e2e/tools-polish.spec.ts tests/e2e/tools-screenshot.spec.ts tests/e2e/local-tutorial.spec.ts：最终3项全部通过，归档.artifacts/runs/2026-10-28T04-40-56-873Z-e2e。使用scripts/preview-main.cjs、源码服务及两个隔离资料根，不访问正式或免安装预览资料。
- 验证：图片窗口验证9项标记、默认/340px窄窗口、颜色隔离、文字输入、序号递增/撤销/重做/分叉、反向聚光区域及重叠并集、空拖动、剪贴板与保存PNG逐像素一致、独立窗口关闭；教程由真实关于入口阅读，离线与升级配置插件保留通过。
- 验证：原生截图通过真实系统鼠标操作荧光笔、两枚序号及反向和重叠聚光区域，同时检查实际屏幕预览与最终复制PNG：区域外RGB107/108/110、区域内与重叠区244/247/251、荧光笔246/237/191。长截图数万像素连续色带及工作进程回收继续通过。
- 验证：早期两次原生测试因系统鼠标轮询先于移动处理而未可靠切换工具，失败归档04-31-58和04-33-27保留；加入鼠标到位等待后功能检查通过。随后直接查看截图发现局部预览残影，补全原生完整显示失效，并新增屏幕像素断言；最终源码专项通过。
- 验证：直接查看独立图片窗口默认/窄窗口截图和原生截图预览、导出PNG，确认线图标、序号及聚光区域；未拼接宿主截图。修改脚本和测试ESLint、资源JS语法检查、pnpm docs:check及git diff --check通过。
- 验证：pnpm build:setting通过设置页类型检查及生产构建，日志.artifacts/work/annotations-setting-build.log；共享静态画布资源和原生.node由同步器直接复制，本轮未修改宿主或内置工具的编译源码，沿用既有已编译产物。
- 验证：pnpm maintain、pnpm maintain:check通过后执行pnpm preview:sync，用户已确认自行退出预览。1.3.0程序资源更新成功，345个现有配置、资料与插件文件逐项保留，103项程序文件核验；回退资源.artifacts/backups/preview-sync/update-1793162677243/previous-resources，日志.artifacts/work/annotations-preview-sync.log。
- 验证：pnpm test:preview:resources通过：102项程序文件、345项内置文件及1687项媒体运行文件，包含物理展开的annotation-tools.js和更新的tabdo_screenshot.node；日志.artifacts/work/annotations-preview-verify.log。未启动真实免安装预览读写用户资料，未重置配置或插件。
- 验证：补充清空已有序号后回到1且撤销按钮禁用的真实画布断言，pnpm test:e2e tests/e2e/tools-polish.spec.ts再次1/1通过，归档.artifacts/runs/2026-10-28T04-46-03-155Z-e2e；该次仅补测试，不改变已同步程序资源。最终修改范围ESLint与格式检查通过，pnpm maintain、pnpm maintain:check、pnpm docs:check及git diff --check全部通过。

## 2026-10-28 · 继续排查演示录屏、设置及其他子组件退出后的内存，验证100MB闲时目标

记录：[idle-memory-budget](../../docs/history/entries/2026-10-28-02-idle-memory-budget.json)；版本：未发布。

- Windows新增事件驱动的闲置回收：全部窗口、工具页与任务结束后等待10秒，一次性归还本应用冷工作集；活动恢复撤销等待和所属辅助进程，不做周期性压缩。
- 媒体处理、快速录屏、演示运行时、内置提供商及原生截图/取色登记活动与最终收尾；隐藏必要任务页和临时常驻会话同样阻止回收，不改变保存、导出或全局剪贴板采集。
- 辅助进程就绪后重新检查活动与当前Electron进程清单，使用进程句柄和创建时间防止PID复用；15秒超时，完成后解除进程与监听引用，失败不会伪报成功。
- 扩展idle-memory回归，分别记录全应用工作集和私有提交量，覆盖设置三次开关、真实录屏、编辑器三次开关、三个日常工具、必要任务保护、35/65秒闲置及设置重开读写。
- 同步生命周期、设置和性能文档、未发布说明、Bug台账与TX-98回归分组。

- 验证：修改前通过context-mode检查维护规范、历史、模块文档和Git状态，已有未提交改动全部保留。
- 验证：本轮初始源码idle-memory通过，归档.artifacts/runs/2026-10-28T03-44-26-236Z-e2e；35秒闲置全部Electron进程工作集689.369MB，私有提交479.957MB，仅剩宿主一页。
- 验证：首轮策略源码idle-memory通过，归档.artifacts/runs/2026-10-28T03-47-12-178Z-e2e；35秒全应用工作集43.266MB，私有提交480.412MB，说明收益来自冷工作集归还，不能宣称分配提交量已低于100MB。
- 验证：扩展专项通过，归档.artifacts/runs/2026-10-28T03-49-43-969Z-e2e；设置三次开关后24.396MB，真实录屏和三个工具退出后35秒45.515MB；65秒及重开设置读写断言通过，必要任务未结束时没有回收。最终增加各宿主运行时活动门槛后正在复验。
- 验证：首次单测因PS1资产被Vite作为JS解析而失败，归档.artifacts/runs/2026-10-28T03-46-38-634Z-unit；改为与打包策略一致的物理资源路径，避免运行时依赖测试专用资产转换。
- 验证：全量109文件749项单测通过，归档.artifacts/runs/2026-10-28T03-53-18-986Z-unit。新增5项覆盖事件合并、重新活动、旧完成回调隔离、隐藏任务/原生进程阻止、就绪重检、PID参数和15秒超时。
- 验证：修改范围ESLint、Node类型检查及git diff --check通过；pnpm docs:check通过30份文档、193个本地链接、39功能/14分类/30普通入口和15章65步。pnpm test:regressions idle-memory --list确认6个单测文件与4个E2E文件。
- 验证：最终7项源码回归全部通过，归档.artifacts/runs/2026-10-28T03-53-54-368Z-e2e：idle-memory、native-shutdown、presentation-import、presentation-recorder、settings-window-stability、third-party-lifecycle、tools-lifecycle。包含真实录制/编辑/导出、第三方和Provider有限任务、旧页面回收与原生退出；E2E始终通过scripts/preview-main.cjs加载源码。
- 验证：最终测量：设置三次开关后15秒工作集24.605MB，录屏及其他工具退出后35秒46.248MB、65秒59.908MB；两个闲置阶段均只剩宿主一页。对应私有提交量537.043/490.811/489.505MB，未达到100MB提交量。重开设置正文和隔离数据库读写通过，工作集可按活动需求恢复。
- 验证：自审补充取消退出边界：before-quit可能被宿主阻止，改为will-quit才永久撤销策略；针对性5项单测及Node类型检查通过，归档.artifacts/runs/2026-10-28T03-58-07-065Z-unit。最终native-shutdown源码复验通过，归档.artifacts/runs/2026-10-28T04-01-00-064Z-e2e。
- 验证：pnpm run build完整通过Node/Web/设置类型检查及设置、工具、宿主和preload生产编译；日志.artifacts/work/idle-memory-budget-build.log。保留既有pnpm配置迁移、PostCSS及大chunk提示；未执行electron-builder、build:unpack或任何云端构建。
- 验证：pnpm maintain与pnpm maintain:check通过后，pnpm preview:sync完成固定免安装预览更新：329个现有配置、资料与插件文件逐文件保留，102项程序文件核验，版本仍为1.3.0；回退副本.artifacts/backups/preview-sync/update-1793160072719/previous-resources。
- 验证：pnpm test:preview:resources通过101项程序、345项内置资源及1687项媒体运行文件布局与字节核验，包含物理展开的reclaim-idle-memory.ps1；未为E2E使用编译成品。收尾pnpm maintain、pnpm maintain:check、pnpm docs:check和git diff --check均通过。

## 2026-10-28 · 优化演示录屏及日常工具退出后的闲时内存，重写本地教程与README

记录：[idle-memory-and-guides](../../docs/history/entries/2026-10-28-01-idle-memory-and-guides.json)；版本：未发布。

- 演示捕获辅助窗口改用独占租赁的内存Session；清理权限、连接及临时站点数据后复用，禁用HTTP缓存，避免每次开关增加原生分区；明确清空后端IPC、计时器、窗口和模块引用。
- 编辑器交给控制条前显式卸载React树，退出时等待必要任务结束后再卸载；页面自身pagehide提供幂等后备清理，使视频、音频与Pixi清理不再依赖iframe被移除。
- 宿主隐藏允许Chromium后台节流，退出插件清空子输入文本；可重建图标缓存请求停止30秒后释放，不影响全局剪贴板和持久资料。
- 本地教程重写为15章65步，以具体任务组织并拆出中转、演示录屏、快速录屏和视频处理；删除旧12张SVG及说明，入口统一为阅读本地教程。
- README独立介绍剪贴板、悬浮中转和便签；演示录屏明确自动运镜缩放、手动调整、声音人像、时间轴与无需另开剪辑工具的成片流程；同步门禁、模块规范及回归分组。

- 验证：开始前Git工作区干净；通过context-mode核对维护规范、当前源码及历史索引。
- 验证：新增专项单测12项通过：分区串行20次复用、并发隔离、等待与失败隔离，图标缓存延期/闲置/再提取，教程一致性门禁；归档.artifacts/runs/2026-10-28T02-31-55-905Z-unit。
- 验证：初步源码idle-memory和local-tutorial两项通过，归档.artifacts/runs/2026-10-28T02-31-16-859Z-e2e；覆盖真实录制、3次开关、3个日常工具、35秒闲置及15章阅读、离线、主题与重启资料保留。随后增加显式React卸载，完整回归仍在执行。
- 验证：未修改前同机测量归档.artifacts/runs/2026-10-28T02-20-42-154Z-e2e；比较时区分源码启动转译开销、GPU、网络与页面，不用主进程初启到闲置的下降冒充优化收益。两次后续GPU私有内存约154–204MiB，存在波动；网络进程从约46MiB降为17–18MiB。
- 验证：诊断Memory压力通知对GPU私有内存没有明确改善，未纳入产品或最终测量；没有强制GC、压缩工作集、结束GPU进程或关闭硬件加速。
- 验证：初次工具启动使用了运行时pnpm11且在沙箱触发依赖/缓存权限错误；随后使用已安装pnpm9.15.9及原生桌面执行。测试准备期间修正页面就绪、录制后编辑器定位和无关倒计时菜单动画；失败归档保留。
- 验证：最终全量单测108文件744项通过，归档.artifacts/runs/2026-10-28T02-44-05-539Z-unit；包含最后一个必要任务结束前禁止卸载、完成后先卸载后关后端的两项新增测试。
- 验证：完整源码回归4项通过：idle-memory、performance-budget、presentation-import、presentation-recorder，归档.artifacts/runs/2026-10-28T02-37-40-305Z-e2e。同轮clipboard-interactions在原生图片拖放接收处失败，单独重跑通过，归档.artifacts/runs/2026-10-28T02-43-15-789Z-e2e；未为该瞬态失败修改拖放实现。
- 验证：严格同条件对照：临时将本轮7个运行文件替换为HEAD原内容，测试后逐文件恢复最终源码，恢复收据.artifacts/work/idle-memory-control/restored.json。原代码归档.artifacts/runs/2026-10-28T02-46-40-369Z-e2e；最终实现归档.artifacts/runs/2026-10-28T02-49-22-247Z-e2e，两次均通过相同真实录制/三次开关/三个工具/35秒闲置，未同时运行构建或单测。
- 验证：同条件闲置总工作集685.1→658.6MiB，网络进程私有内存45.9→17.5MiB；捕获Session从3个变为复用1个，最终均只剩宿主1页。GPU私有内存190.1→192.3MiB，没有证明回到初启水平，不能将早期154MiB单次结果推广为稳定收益。
- 验证：最终local-tutorial随同idle-memory通过：15章65步、无旧配图、开篇直接讲面板、演示运镜独立章节、离线、搜索翻页、明暗可见区域及重启资料保留；归档.artifacts/runs/2026-10-28T02-49-22-247Z-e2e。
- 验证：pnpm run build完整通过宿主/渲染器与设置类型检查、演示桥接和全部生产构建；日志.artifacts/work/idle-memory-build.log。修改文件ESLint零错误零警告、文档门禁和差异检查通过；工具构建仍有既有大chunk和PostCSS提醒。
- 验证：pnpm maintain、pnpm maintain:check与pnpm docs:check通过；门禁核对30份文档、192项本地链接、39功能/14分类/30普通入口和15章65步。
- 验证：pnpm preview:sync完成固定免安装预览更新，319个既有配置、资料和插件文件逐文件保留，101项程序文件核对通过；回退资源.artifacts/backups/preview-sync/update-1793155998002/previous-resources。
- 验证：pnpm test:preview:resources通过100项程序、345项内置资源和1687项媒体运行文件布局校验；内置资源减少12项对应已删除教程SVG。未启动真实资料的预览实例，以免改变用户当前配置。

## 2026-10-27 · 完成 TabDo 1.3.0 推送、云端构建及正式发行核验

记录：[release-1.3.0](../../docs/history/entries/2026-10-27-08-release-1.3.0.json)；版本：1.3.0。

- 版本由1.2.2提升到兼容新增功能的1.3.0，更新说明拆分正式版本，保留历史发行记录。
- 对照当前源码审校README、开发与模块规范、工具清单、两份教程、第三方来源及组件说明；修正旧版本和仅本地交付的过期说明。
- 应用关于页补充本版组件源码与许可直达入口；保留原MIT版权、Recordly/OpenScreen的AGPLv3及完整对应源码。
- 沿用现有Windows x64发布工作流、安装身份与更新源，不覆盖既有发行，不重置用户资料。
- 供应商许可与原生源文件保留原始字节，对相关原文件声明Git空白属性，其他文件继续接受提交空白检查。
- 补核分发目录时发现DM Sans的完整OFL仅位于对应源码，补充随程序分发的LICENSE.DMSans.txt并修正随包第三方告知的相对链接。

- 验证：已核对Git状态并保留全部既有改动；fetch后main与origin/main一致，远端最新v1.2.2，v1.3.0尚不存在，Git hooks路径为.githooks。
- 验证：发布前已审校维护流程、项目定位、发布指南与工作流，确认仅手动触发一次Release TabDo工作流，由其创建标签与正式Release。
- 验证：前轮当前功能源码全量106文件738项单测、相关源码Electron E2E、完整构建及预览资源核验均通过，详细证据与人工边界保留在本日01至07条记录。
- 验证：本轮使用仓库规定的pnpm9.15.9重新全量单测，106文件738项通过，归档.artifacts/runs/2026-10-27T14-05-14-294Z-unit；此前默认pnpm11自动安装和沙箱Vitest缓存重命名受限的失败已保留，不计为通过。
- 验证：暂存源码、静态资源、测试与记录，检查无本机数据、日志和构建输出；492项新增文本未发现凭据模式，单文件均低于GitHub限制。文档30页、201项本地链接、39功能码、14分类、30普通入口和两份12章77步教程一致性检查通过。
- 验证：最终1.3.0的pnpm build通过，包含主进程、宿主渲染器和设置页类型检查及全部生产构建，日志.artifacts/work/presentation-release/build.log；关于页新增源码与许可按钮ESLint通过。
- 验证：源码presentation-import、settings-cleanup两项通过，归档.artifacts/runs/2026-10-27T14-08-55-954Z-e2e；同轮all-commands-pinning仍假设演示录屏未默认固定而失败，已修正隔离夹具并重跑，不修改生产固定逻辑。
- 验证：用户确认退出后pnpm preview:sync成功，1.3.0资源同步完成，336个已有资料和插件文件逐文件保留，101项程序文件核对通过；回退资源.artifacts/backups/preview-sync/update-1793110249095/previous-resources。
- 验证：all-commands-pinning修正隔离夹具后通过，归档.artifacts/runs/2026-10-27T14-11-44-260Z-e2e；只搜索不点击新来源即可固定、取消固定并保留原列表。该测试ESLint通过。
- 验证：pnpm test:preview:resources通过，100项程序、357项内置资源与1687项媒体运行文件布局完整。
- 验证：初始功能候选9204497f通过提交及推送hooks并已推送main，随后补齐字体随包许可；最终发行候选以工作流收据中的SHA为准。
- 验证：补充许可后build:tools通过。再次整目录同步因Windows重命名受限自动回退，确认原1.3.0程序资源恢复；随后在退出状态仅复制LICENSE.DMSans.txt和THIRD_PARTY.Recordly.md两个外部许可文件并核对内容，保留原告知副本，未操作资料目录。最终资源核验100项程序、358项内置资源与1687项媒体运行文件通过。
- 验证：最终候选a0bf1a0ced4c6cf8d3b2edb2785cf678c7b11136通过提交、推送hooks后已推送main；重新审校文档并通过docs:check和maintain:check，仅手动触发一次Release TabDo工作流。
- 验证：云端工作流https://github.com/DwenChen/TabDo/actions/runs/40520076310构建和发布作业均成功，运行SHA与候选一致；已下载verification归档核对106个测试文件、738项单测通过，退出码0。正式Release https://github.com/DwenChen/TabDo/releases/tag/v1.3.0已发布。
- 验证：确认Release非草稿、非预发行并为latest，v1.3.0标签指向a0bf1a0ced4c6cf8d3b2edb2785cf678c7b11136；四项正式资产全部下载并在流式下载中一次核对GitHub SHA-256，latest.yml的1.3.0版本、安装文件名、大小及SHA-512均匹配。收据.artifacts/work/presentation-release/release-verification.json。
- 验证：正式ZIP包含644项、应用ASAR含3650项，版本1.3.0、更新源DwenChen/TabDo正确，无本地data、legacy、测试、文档或临时工件。核对演示页面、桥接、预加载、四项Windows原生运行文件及manifest；MIT、AGPLv3、字体OFL及第三方告知与候选源码一致，应用包含源码与许可入口。12章77步187段教程及插图与候选一致。收据.artifacts/work/presentation-release/package-verification.json。
- 验证：预览仅将TabDo.exe从1.2.2替换为正式ZIP中的1.3.0，原exe备份.artifacts/backups/presentation-release-executable/1793111635113，未启动程序或修改资料。最终pnpm test:preview:resources通过100项程序、358项内置资源及1687项媒体运行文件，文件版本1.3.0；数据与插件沿用此前已核对保留的336项。

## 2026-10-27 · 改进自动缩放覆盖、摄像头设置说明与演示录屏默认固定

记录：[presentation-zoom-camera-defaults](../../docs/history/entries/2026-10-27-07-presentation-zoom-camera-defaults.json)；版本：未发布。

- 自动识别加入连续移动候选，降低有效停留位移门槛并缩短重复抑制范围；局部重叠保留可用时间，裁剪、变速和重复素材映射源轨迹，默认时长约两秒。
- 主动自动添加不再被新录制自动应用开关拦截；新录制准备任务取消后允许相同轨迹数量重新调度。
- 手动及自动新增缩放默认1.5倍，已有片段倍率保留；摄像头侧栏补充就地和读屏关联说明，九宫格改中文，自动匹配的高度改说明，明确反向缩放行为。
- 新资料空间默认追加演示录屏为第六项固定；已有固定、显式空列表和自定义顺序不覆盖。

- 验证：context-mode核对当前维护规则、设置规范及模块，保留前轮和用户未提交内容。
- 验证：专项18项单测通过，归档.artifacts/runs/2026-10-27T13-23-32-877Z-unit；覆盖连续移动、小位移、抖动排除、局部重叠、剪辑变速重复映射、1.5倍和默认固定保留。
- 验证：源码presentation-import和presentation-recorder两项通过，归档.artifacts/runs/2026-10-27T13-34-07-927Z-e2e；真实关闭自动应用后，从只有移动无点击的轨迹主动添加1.5倍缩放，摄像头说明、无障碍关联和中文九宫格检查、可见区域截图及完整录制编辑导出回收通过。
- 验证：settings-cleanup源码专项通过，归档.artifacts/runs/2026-10-27T13-28-04-871Z-e2e：六项新配置固定、快捷键默认关闭及资料迁移重启保留通过；该轮另外两个专项失败已修正后单独重跑通过。
- 验证：回归中修正HeroUI开关和导航的键盘/无障碍定位，以及测试仅写偏好而未更新当前控制条倒计时的设置方式；生产录制链未因此改动。修改测试与宿主默认代码ESLint、文档校验和回归分组--list通过。
- 验证：最终全量pnpm test --maxWorkers=2通过106文件738项，归档.artifacts/runs/2026-10-27T13-37-54-974Z-unit；修改文件ESLint、pnpm docs:check、pnpm maintain、pnpm maintain:check和git diff --check通过。
- 验证：pnpm build完整通过：主进程与渲染器类型检查、设置页类型检查、演示桥接、设置/工具/宿主生产构建；日志.artifacts/presentation-zoom-defaults-build.log。首次同步因预览仍运行而按保护规则中止，未替换程序或资料；用户确认退出后继续同步。
- 验证：pnpm preview:sync完成，316个既有配置、资料和插件文件逐文件保留，101项程序文件核对通过；回退资源.artifacts/backups/preview-sync/update-1793108556357/previous-resources。
- 验证：pnpm test:preview:resources通过100项程序、357项内置资源和1687项媒体运行文件布局校验；最终维护、文档及差异检查通过。

## 2026-10-27 · 演示录屏来源菜单、自动缩放与光标同步和渲染链路优化

记录：[presentation-render-pipeline](../../docs/history/entries/2026-10-27-06-presentation-render-pipeline.json)；版本：未发布。

- 来源选择复用控制条菜单，按屏幕和窗口单列缩略图显示，支持选中状态、再次点击、Esc、取消及失焦收起，不再为普通选择创建原生窗口；缩略图降低为160×90，避免无用应用图标传输。
- 缩放按操作时间、空间与最长聚合时长分段，采用配置的持续时间；真实点击外补充移动后有效停留，长停留不丢弃，采样断层和静止轨迹不误判，已有片段保持。
- Windows捕获就绪即采集轨迹，重复状态通知幂等；视频暂停恢复与轨迹共用边界，浏览器传入启动时间；视频提交帧时间统一驱动预览相机与光标，阻止React旧状态回写时钟。
- 预览及导出共用以帧时间为中心的光标平滑，点击处保留真实位置；稀疏点击和形状建立可回收弱引用索引，局部交互识别二分定位，时间轴热路径不再复制排序。
- 视频纹理与叠加层共同提交，暂停或重复帧不重复GPU重绘；界面进度更新限制到30Hz，帧合成继续跟随视频。补充同机性能及源码E2E断言。

- 验证：context-mode完成当前代码、维护流程及历史边界核对，保留原有未提交内容。
- 验证：首次单测因沙箱临时缓存重命名EPERM失败，原生环境专项10项通过，归档.artifacts/runs/2026-10-27T12-29-54-441Z-unit；120000采样、3600次事件查询43.1ms，索引建立后无完整轨迹读取。
- 验证：源码E2E期间修正测试语法、预加载桥接对引号格式的脆弱替换、播放按钮中文无障碍名称和控制条关闭后读取测试状态的时机；一次手动关闭窗口的运行未计入通过。视频首帧回归测出85.49ms偏差，新增等待首个提交帧门禁后复测归零。
- 验证：pnpm test --maxWorkers=2阶段性106文件733项通过，归档.artifacts/runs/2026-10-27T12-35-39-356Z-unit；新增时间轴重叠优先级后待最终全量复核。
- 验证：源码导入布局与相邻工具专项通过，归档.artifacts/runs/2026-10-27T12-47-29-475Z-e2e；完整录制编辑导出回收已通过一轮，归档.artifacts/runs/2026-10-27T12-43-51-424Z-e2e。
- 验证：pnpm docs:check、修改测试与构建脚本ESLint、presentation-recorder分组--list、pnpm maintain及pnpm maintain:check通过；工具生产构建已通过，待最终整包构建与预览同步。
- 验证：最终pnpm test --maxWorkers=2通过106文件734项，归档.artifacts/runs/2026-10-27T12-52-11-169Z-unit；120000点轨迹3600次索引查询49.25ms，索引建立后无完整轨迹读取。
- 验证：最终源码录制编辑导出与会话回收通过，归档.artifacts/runs/2026-10-27T12-50-00-824Z-e2e；模拟900ms准备延迟后轨迹末端与视频时长差-16.65ms，42个播放采样的提交帧与光标时间戳最大偏差0ms，暂停稳定后250ms观察窗口新增GPU绘制0次。该结果不代表所有硬件的端到端输入延迟。
- 验证：pnpm build完整通过，包含主进程/渲染器和设置类型检查、演示桥接、设置/工具/宿主生产构建；日志.artifacts/presentation-render-build.log。
- 验证：pnpm preview:sync完成固定免安装预览更新，303个既有配置、资料和插件文件逐文件保留，101项程序文件验证通过；回退资源.artifacts/backups/preview-sync/update-1793105686760/previous-resources。
- 验证：pnpm test:preview:resources通过：100项程序资源、357项内置资源及1687项媒体运行文件布局检查；最终文档、维护索引与差异检查通过。

## 2026-10-27 · 修复所有指令搜索结果固定到超级面板无反应

记录：[command-search-pinning](../../docs/history/entries/2026-10-27-05-command-search-pinning.json)；版本：未发布。

- 菜单快照随实际展示来源及本页规范指令数据同步，使用同一份已加载数据，覆盖搜索自动来源与清空后返回原来源，不额外发起异步刷新。
- 新增源码Electron回归，验证从设置来源搜索演示录屏后直接固定与取消固定，原有固定项和顺序保持不变。

- 验证：已通过context-mode核对设置规范、指令页、共享菜单和现有差异。
- 验证：新增源码Electron专项通过，实际从设置来源输入搜索词自动展示演示录屏，固定及取消固定成功，已有固定项目和顺序保持一致，清空搜索回到原来源；归档.artifacts/runs/2026-10-27T11-49-40-379Z-e2e。
- 验证：pnpm test --maxWorkers=2通过106文件727项，归档.artifacts/runs/2026-10-27T11-51-36-675Z-unit。设置页及测试ESLint、pnpm docs:check和settings-defaults分组--list通过。
- 验证：pnpm build完整通过，日志.artifacts/presentation-ui-build.log；pnpm maintain和pnpm maintain:check通过。
- 验证：pnpm preview:sync同步固定免安装预览成功，280个原有配置、资料和插件文件保持一致；pnpm test:preview:resources通过，程序回退副本.artifacts/backups/preview-sync/update-1793102078699/previous-resources。

## 2026-10-27 · 恢复演示录屏来源列表与流动边缘，精简编辑器图标和设置入口

记录：[presentation-ui-refinement](../../docs/history/entries/2026-10-27-04-presentation-ui-refinement.json)；版本：未发布。

- 控制条采用原创六点拖动手柄和无内部横线的麦克风；编辑工具栏采用左右回转的撤销、恢复箭头。首次显示前及再次显示时应用演示录屏原生图标和独立任务栏身份，来源列表窗口同样使用工具身份。
- 参考保留的Recordly来源列表源码，点击控制条弹出屏幕与应用窗口缩略图列表；选中后关闭列表并前置窗口，显示透明中心的绿色流动边缘，短时结束或会话退出释放。
- 撤下编辑区的设置齿轮、主页权限分类和手动保存按钮；动态效果等设置保留在项目主页，项目及编辑改动继续自动保存。
- 移除主页侧栏致谢，集中到已有的应用设置关于页；移除文件页英文重复说明，并修正截图审校发现的导出提示英文按钮，更新教程、模块说明与回归验收。

- 验证：已通过context-mode盘点流程、源码和既有差异，保留此前未提交内容；桥接构建及pnpm docs:check通过。
- 验证：首轮导入专项通过；扩展回归暴露观察器只枚举普通BrowserWindow而遗漏派生窗口，已改为保留真实创建事件中的原生实例，再检查图标像素、原生句柄和AppUserModelID。高亮验证改为显示事件观察，窗口可见框与Electron调整边框分别处理。初轮失败归档保留。
- 验证：本轮源码E2E中导入、工具目录与原生窗口身份、本地图文教程及重启资料保留通过，归档.artifacts/runs/2026-10-27T11-46-03-375Z-e2e；该次运动预设用例点到了隐藏原生radio，改为点击可见标签后验证选中态。
- 验证：完整演示录屏源码E2E通过：列表取消与真实选窗、中心alpha为0的高亮及短时销毁、控制条实际图标像素与原生句柄及独立AppID、无重复入口、未命名项目自动保存、运动预设立即改变当前项目并自动落盘、实际窗口视频和点击遥测、MP4导出、导入重开及资源回收；归档.artifacts/runs/2026-10-27T11-49-40-379Z-e2e。
- 验证：pnpm test --maxWorkers=2通过106文件727项，归档.artifacts/runs/2026-10-27T11-51-36-675Z-unit。宿主、设置页和测试改动范围ESLint零错误零警告；文档检查及两个回归分组--list通过。
- 验证：pnpm build完整通过，包含node/web及设置类型检查、演示桥接、设置与工具生产构建；导出提示中文按钮由最终构建包含。保留已有chunk体积、循环依赖和混合导入提示，日志.artifacts/presentation-ui-build.log。pnpm maintain及pnpm maintain:check通过。
- 验证：pnpm preview:sync同步固定免安装预览成功，280个已有配置、资料和已安装插件文件逐文件保持一致，程序回退副本.artifacts/backups/preview-sync/update-1793102078699/previous-resources。pnpm test:preview:resources核对100项程序、359项内置资源和1687项媒体依赖通过。

## 2026-10-27 · 优化演示录屏的窗口识别、自动缩放、布局与启动响应

记录：[presentation-capture-usability](../../docs/history/entries/2026-10-27-03-presentation-capture-usability.json)；版本：未发布。

- 保留原版按原生窗口前后层级与Electron可捕获来源取交集的识别逻辑；选择器等真实窗口边界和正文就绪后显示，支持悬停识别并选择已打开应用。
- Windows窗口枚举、前置和边界跟踪共用当前操作链的隐藏原生查询进程，空闲及会话退出回收；跟踪限制单请求并拒绝迟到结果，避免250ms一次重复编译和启动PowerShell。
- 控制条摄像头关闭使用相同摄像头轮廓加斜线；编辑页及原生标题栏使用演示编辑器名称和图标。
- 自动缩放优先真实点击，缺失点击时识别移动后的有效停留；修正缓慢位移停留判断，静止画面不生成兜底缩放，现有缩放区域不覆盖。
- 录屏入口使用mainHide和隐藏独立宿主准备，创建收尾与标题栏延迟聚焦均遵守show:false，控制条首显前不展示项目或编辑窗口；编辑正文按视口伸缩，首次编辑窗口适配工作区并预留时间轴。
- 录制准备并行读取独立元数据，Windows不重复执行macOS权限IPC；已满足原有分辨率/帧率范围的浏览器轨道不重复协商，控制条即时显示准备反馈并禁用重复启动。
- 空时间轴加号接入统一视频/项目导入，支持点击及Enter；取消保留空状态。补齐中文消息、直接显示文本和无障碍标签，撤下空高级分类。

- 验证：通过context-mode检查维护流程、改动与Bug索引、相关工具及设置规范，保留前两轮所有未提交内容。
- 验证：初轮真实窗口来源与原生边界枚举通过；补充用例发现关闭选择器的CDP确认时机和正文未稳定的指针操作，保留失败归档并改为等待原生选择器可见。
- 验证：pnpm test tests/main/presentationBehavior.test.ts tests/main/detachedWindowUpgrade.test.ts --maxWorkers=2通过2文件8项；含真实Windows窗口边界重复查询及进程回收，归档.artifacts/runs/2026-10-27T10-37-29-168Z-unit。
- 验证：扩展源码E2E发现创建收尾仍无条件show，已修正并用原生窗口show事件验证无闪窗；导入用例按正确模态对话框关闭、正确窗口ID定位标题栏。失败证据保留于10-27-25、10-32-11、10-40-59、10-42-56、10-45-16对应的自动归档。
- 验证：本轮四个源码专项全部通过：演示录制、空轨道导入、普通工具图标及生命周期、本地教程升级保留资料；归档.artifacts/runs/2026-10-27T10-51-33-691Z-e2e。
- 验证：新增实际应用窗口录制，FFprobe核对原始视频宽高比接近所选窗口，证明未退化为整屏；实体系统鼠标点击进入遥测并自动生成缩放，保存导入/MP4编码/重开与端口清理通过；归档.artifacts/runs/2026-10-27T10-54-44-713Z-e2e。
- 验证：去除合格轨道重复协商后，实际窗口录制及完整编辑导出链再次通过，归档.artifacts/runs/2026-10-27T10-56-48-410Z-e2e。源码计时受开发服务器缓存、自动化动作和桌面负载影响，仅作诊断，不用其单次值代表正式预览性能。
- 验证：空轨道加号点击取消、Enter导入实际MP4、中文标题及1180×754和980×580窗口下时间轴几何边界通过；归档.artifacts/runs/2026-10-27T10-48-07-258Z-e2e和四专项归档。截图直接捕获所属WebContents可见区域，无拼接。
- 验证：中文静态语法树审校补齐94个缺失词条，修正正文、工具提示、无障碍名称及录制回退/错误提示；后续仅文案改动由生产构建校验。
- 验证：pnpm test --maxWorkers=2：106文件727项全部通过，归档.artifacts/runs/2026-10-27T10-59-29-897Z-unit。宿主与测试修改范围ESLint零错误零警告；上游来源按现有配置排除，生产构建校验。
- 验证：pnpm build完整通过，含宿主node/web、设置类型检查和工具构建；保留已有chunk、循环依赖与混合导入提示，日志.artifacts/presentation-usability-build.log。pnpm docs:check及回归分组--list通过。
- 验证：最终中文静态键审校未发现未解析键；Git diff --check、pnpm maintain和pnpm maintain:check通过。根目录未留下临时文件。
- 验证：pnpm preview:sync成功同步固定免安装预览，262个既有配置、插件和资料文件逐文件保持一致；程序回退副本.artifacts/backups/preview-sync/update-1793098973088/previous-resources。pnpm test:preview:resources核对100项程序资源、361项内置资源和1687项媒体依赖通过。

## 2026-10-27 · 演示录屏指令直达控制条并修复失焦交接

记录：[presentation-control-entry](../../docs/history/entries/2026-10-27-02-presentation-control-entry.json)；版本：未发布。

- 保留上一轮未提交集成，普通指令直接显示原生浮动控制条；控制条提供演示编辑器入口，编辑页管理项目、最近项目与导入。
- 先分离所属工具会话，再在可见控制条和编辑宿主间交接；录制入口卸载编辑正文，避免主搜索窗口失焦清理控制条。不自动开启临时常驻。
- 可见辅助窗口按当前前台处理；全部窗口退出前台及明确关闭仍回收所属会话，不删除配置、项目或插件。
- 同步工具清单、开发规范、组件说明、README、更新说明、应用内及仓库教程和回归分组。

- 验证：通过 context-mode 阅读维护流程、改动索引、Bug 台账和相关模块规范，检查并保留工作区已有改动。
- 验证：pnpm typecheck:node 通过。
- 验证：首轮 pnpm test:e2e tests/e2e/presentation-recorder.spec.ts --workers=1 通过：无失焦抑制，原生控制条可见、编辑交接、真实录制、保存导入、MP4编码、文件重开、端口释放和临时常驻；归档 .artifacts/runs/2026-10-27T09-25-44-631Z-e2e。
- 验证：补充回归初轮因同名项目按钮选择器不唯一失败，证据归档 .artifacts/runs/2026-10-27T09-29-43-015Z-e2e；限定项目导航区域后通过。
- 验证：最终演示源码专项通过：编辑页项目与最近时间筛选入口、控制条关闭及最小化后的视图和媒体端口回收；归档 .artifacts/runs/2026-10-27T09-30-51-566Z-e2e。直接检查原生窗口可见性并捕获控制条、编辑主页和编辑正文，未拼接截图。
- 验证：新增辅助前台交接边界测试；生命周期专项3文件14项通过，归档 .artifacts/runs/2026-10-27T09-30-51-329Z-unit；pnpm test --maxWorkers=2 全部105文件723项通过，归档 .artifacts/runs/2026-10-27T09-32-10-695Z-unit。
- 验证：相邻 tools-catalog、local-tutorial 两个源码E2E通过，验证普通工具回收、图标、真实关于入口、离线教程及升级保留配置插件；归档 .artifacts/runs/2026-10-27T09-33-54-934Z-e2e。
- 验证：pnpm build 完整通过，含宿主node/web及设置类型检查、设置和工具构建；仅有已有依赖循环、大chunk和动态静态混合导入提示。
- 验证：宿主与测试修改范围ESLint零错误零警告；上游来源目录按现有配置排除，由构建校验。pnpm docs:check通过30份文档、200链接、39功能、14分类、30普通指令及12章77步教程；pnpm test:regressions presentation-recorder --list通过。Git diff --check通过。
- 验证：pnpm maintain 与 pnpm maintain:check通过；同步前确认免安装预览已退出。pnpm preview:sync成功替换程序资源，216个既有配置、插件和资料文件逐文件保持一致，程序回退副本位于 .artifacts/backups/preview-sync/update-1793093768407/previous-resources。
- 验证：pnpm test:preview:resources通过：100项程序资源、361项内置资源与1687项媒体依赖。最终测试文件导入方式经自动归档入口--list加载确认，未将发现用例计为重新执行断言。

## 2026-10-27 · 集成演示录屏与演示编辑器，完善 OCR 和公式默认设置

记录：[presentation-recorder-and-formula-defaults](../../docs/history/entries/2026-10-27-01-presentation-recorder.json)；版本：未发布。

- 文字提供商改为离线OCR引擎；离线公式与AI公式增加设为默认，使用独立defaultId.formula，保留已有OCR默认、开关与模型参数。
- 研究并固定Recordly 109ca3a13c362e969d9add25d1f93406c36dba2a（上游1.4.0）；复用实际录制、编辑、项目和导出源码及Windows x64原生组件，保留完整AGPLv3与依赖许可、UI致谢和改动说明。
- 新增演示录屏；单个.recordly文件匹配演示编辑器；原有录屏独立。编辑器显式提供保存项目与导入项目，项目继续引用原始视频等素材。
- 仅提供中文，补齐主页、录制、编辑、导出及设置文案；主题跟随宿主；取消上游更新、账户、共享、反馈、Discord与插件入口；解释循环光标。
- 六项可配置编辑动作移入TabDo快捷键页，缺失配置全部关闭；保留其他明确选择。通过宿主标题栏声明临时常驻，不自动开启或落库。
- 每个WebContents持有独立服务闭包、前缀IPC、辅助窗口、端口和进程；保存、录制收尾和导出按完整链登记任务。普通退出回收，常驻隐藏保留，取消常驻立即关闭。Windows只订阅宿主uiohook，不停止全局采集。
- 源码预览和E2E只构建服务桥接；正式工具构建包含React编辑器、WASM和静态素材；FFprobe纳入生产依赖、物理展开和免安装资源验证。
- 同步README、提供商说明、工具清单、设置与工具规范、许可、更新说明及两份12章77步本地图文教程。

- 验证：初始Git工作区干净；已依次阅读维护、改动、Bug和工具、设置、提供商、插件相关规范；全程使用context-mode盘点分析。
- 验证：pnpm test --maxWorkers=2：105个文件、720项通过；归档.artifacts/runs/2026-10-27T07-53-44-948Z-unit。
- 验证：pnpm typecheck:setting、宿主node/web类型检查、完整pnpm build与最终build:tools通过；保留已有大体积chunk/PostCSS警告。
- 验证：builtin-providers源码专项通过：新标签、公式默认按钮、AI启用/设默认和OCR原选择保留；.artifacts/runs/2026-10-27T07-58-58-667Z-e2e。
- 验证：演示源码专项已通过真实屏幕录制、视频解码、保存/导入、MP4实际编码（FFprobe核对视频轨和时长）、文件指令重新打开、旧服务端口释放、常驻隐藏与取消回收；证据见.artifacts/runs/2026-10-27T08-26-31-558Z-e2e。
- 验证：local-tutorial源码专项通过真实关于入口、离线资源和升级重启保留配置插件；.artifacts/runs/2026-10-27T08-26-31-558Z-e2e。
- 验证：tools-catalog源码专项通过分类、匹配入口及原有工具图标/退出回收；.artifacts/runs/2026-10-27T08-32-39-220Z-e2e。
- 验证：实施中失败均归档：修复预加载晚require、独立账户门禁、窗口适配与WASM资源路径；测试改为等待真实媒体、编码结果和新会话就绪，修正工具清单数量及普通/匹配分类断言。
- 验证：最终演示源码专项通过：主题明暗同步、循环光标实际说明、宿主配置启用后的真实快捷键播放、录制/导出/文件重开、端口回收与常驻隐藏/取消；.artifacts/runs/2026-10-27T08-50-41-904Z-e2e。
- 验证：新增实际plugin.json文件入口回归：单个大写.recordly可匹配，空输入、目录、其他扩展名与多文件拒绝；commandContextShared 18项通过，.artifacts/runs/2026-10-27T08-54-35-580Z-unit。
- 验证：相关15个适配文件ESLint零错误零警告；最终新增桥接与服务复核通过，Git diff --check通过；docs:check核对30份文档、200链接、39功能、14分类、30普通指令与12章77步教程。
- 验证：最终预览资源核对通过：100项程序资源、361项内置资源、1687项媒体运行依赖；保存完整可回退程序副本，189个既有配置/插件/资料文件保持一致。

## 2026-10-26 · 发布语言方向图标与中文选区自动翻译优化

记录：[release-tabdo-1.2.2-selection-translation](../../docs/history/entries/2026-10-26-02-release-1.2.2.json)；版本：1.2.2。

- 当前用户明确授权本轮push、云端构建与Release；版本递增为1.2.2，不覆盖已发布的1.2.1。
- 发布细线方向箭头和中文选文默认跳过自动翻译，取消旧请求并阻止迟到结果；所有指令保持原有搜索实现。
- 对照最终源码审校README、设置/提供商/发布及开发规范、应用内和仓库教程、更新说明及当轮记录，补充中文选文跳过规则；教程保持12章77步。
- 保留并随维护文档纳入此前本地清理事实记录，不提交备份、测试日志、截图、下载或个人资料。

- 验证：已读取当前AGENTS、维护流程、改动索引、Bug台账及发布规范；Git fetch确认main与origin/main一致，HEAD为a3dc461e，hooks保持启用。
- 验证：GitHub API确认latest为v1.2.1，v1.2.2尚不存在，近期发布工作流已完成；收据.artifacts/work/selection-release/remote-before.json。
- 验证：本轮完整pnpm test --maxWorkers=2通过105文件719项，自动归档.artifacts/runs/2026-10-26T02-31-51-984Z-unit；非历史通过记录。
- 验证：本轮selection-translation、builtin-providers与local-tutorial三个源码Electron专项全部通过，自动归档.artifacts/runs/2026-10-26T02-32-36-184Z-e2e；直接加载scripts/preview-main.cjs，显式隔离data/legacy，不为E2E打包。
- 验证：pnpm build通过，包含Node/Web/设置类型检查、两份内置插件及宿主编译；相关7个JS/TS/Vue文件ESLint零错误零警告。既有Rollup跨chunk循环依赖、静态/动态导入与pnpm配置警告保留。
- 验证：已人工核对README、开发/发布/设置/工具/Provider规范、应用内与仓库教程、更新说明和当轮记录。README与package版本更新为1.2.2，两份教程第2章选文步骤同步加入中文跳过说明；工具清单、快捷键、数据路径及生命周期行为仍准确。
- 验证：候选提交前再次审校受影响文档，通过pnpm maintain、maintain:check、docs:check和git diff --check；文档门禁核对30文件、196链接、37功能/13分类/29普通指令、12章77步。
- 验证：本地1.2.2免安装预览同步成功，189个data/legacy文件逐项保持，96项暂存程序核验；收据.artifacts/backups/preview-sync/update-1792982093287/preservation.json。test:preview:resources核对95程序、246内置和1676媒体资源通过。
- 验证：候选经pre-commit提交966a26f34dd76b05b875be7cba6dd27ba7d924a1，pre-push文档与维护门禁实际通过后推送main；触发前再次确认文档准确并通过docs:check、maintain:check，仅workflow_dispatch触发一次Release TabDo运行40260011964。
- 验证：云端build作业121370136075与publish作业121371332321全部成功，构建前和发布前文档门禁均通过；verification制品12623713545核实105文件719项单测全通过，win-x64制品12623682691归属候选SHA。证据.artifacts/work/selection-release/cloud-status.json和cloud-verification.json。
- 验证：v1.2.2正式Release ID423809720，非草稿、非预发布且为latest，发布时间2026-10-26T02:42:46Z；标签解引用和target_commitish均为966a26f34dd76b05b875be7cba6dd27ba7d924a1，地址https://github.com/DwenChen/TabDo/releases/tag/v1.2.2。
- 验证：四项资产全部实际下载并核对GitHub SHA-256及大小：latest.yml 8420字节、TabDo-1.2.2-win-x64-setup.exe 129168752字节、setup.exe.blockmap 135662字节、TabDo-1.2.2-win-x64.zip 176095879字节；更新清单版本、文件名、大小与安装包SHA-512一致。收据.artifacts/work/selection-release/release-verification.json。
- 验证：首次下载Actions验证压缩包因Accept头返回415；改用GitHub连接工具成功下载10628字节验证制品。四项发行文件沿用首次已完成的摘要校验，不重复下载或重算SHA-256；失败及恢复日志均保留，未重新构建或覆盖Release。
- 验证：正式ZIP 497条目、ASAR 3621条目：核对应用1.2.2、更新仓库、许可、中文跳过与取消判断、方向SVG及CSS、通用设置说明；编译教程逐段匹配12章77步187段正文与插图，排除本机data/legacy和开发工件。收据.artifacts/work/selection-release/package-verification.json。
- 验证：云端TabDo.exe仅替换已退出预览的主程序，FileVersion由1.2.1更新为1.2.2，原exe备份.artifacts/backups/selection-release-executable/1792982921961；此步不操作data/legacy、配置或插件，前述189文件保留检查来自程序资源同步。再次test:preview:resources通过95程序、246内置与1676媒体资源，未启动成品。收据.artifacts/work/selection-release/preview-executable.json。

## 2026-10-26 · 优化语言方向箭头，中文选文默认跳过自动翻译

记录：[selection-translation-and-language-direction](../../docs/history/entries/2026-10-26-01-selection-translation.json)；版本：未发布。

- 翻译服务配置以20px细线SVG替代文字箭头，对齐两侧语言下拉框中心。
- 超级面板自动翻译先判断文字，中文占主要部分、空白及仅数字标点时跳过；包含少量英文缩写的中文仍跳过，含假名日文继续翻译。切换到中文先取消旧请求并抑制迟到结果，主动翻译不变。
- 按用户最新指示撤回所有指令搜索相关改动，原有搜索实现保持原样。
- 同步提供商说明和TX-87/TX-88回归分组；保留此前历史清理条目和生成索引的未提交改动。

- 验证：开始时仅有此前历史清理记录及生成索引的未提交改动，完整保留；按用户补充撤回搜索实现与相关文档，git diff确认所有指令、共享指令操作、设置规范和两份教程均无差异。
- 验证：pnpm test tests/main/selectionTranslation.test.ts tests/main/superPanelClipboardTrigger.test.ts tests/main/builtinProviderService.test.ts --maxWorkers=2通过，3文件39项，归档.artifacts/runs/2026-10-26T02-18-43-355Z-unit。
- 验证：pnpm test:e2e selection-translation与builtin-providers两个源码专项通过，归档.artifacts/runs/2026-10-26T02-19-44-357Z-e2e；真实宿主自动翻译入口验证中文不调用、英文及日文调用、中文替换后取消旧请求和迟到结果、控制器回收，提供商使用替身不请求外网。builtin-providers覆盖主动翻译中文、配置语言、识别与资源释放。
- 验证：截图复核发现仅emulateMedia会与Electron主题不一致；增强普通材质背景断言后的首次运行失败，保留.artifacts/runs/2026-10-26T02-22-46-117Z-e2e。最终联合nativeTheme和页面配色覆盖重跑通过，归档.artifacts/runs/2026-10-26T02-24-00-745Z-e2e，明暗截图已直接查看，20px箭头居中误差不超过2px且无横向溢出。该失败属于测试主题驱动不完整，未扩展改动产品主题系统。
- 验证：pnpm build通过：Node/Web/设置类型检查、设置及工具插件和Electron宿主编译。保留既有两个设置跨chunk循环依赖、宿主静态/动态导入分块和pnpm配置警告，未为E2E打包或运行electron-builder/build:unpack。
- 验证：修改范围ESLint零错误零警告，git diff --check通过；pnpm test:regressions selection-translation --list确认3个单测和2个源码专项。未运行全量单测或全量E2E。
- 验证：pnpm maintain、maintain:check、docs:check通过；文档检查30文件、195链接和12章教程无错误。最终专项测试文件ESLint零错误零警告，git diff --check通过。
- 验证：pnpm preview:sync成功同步本地1.2.1程序，核对96项暂存程序文件，189个既有data/legacy文件逐文件保持；收据.artifacts/backups/preview-sync/update-1792981511718/preservation.json。未启动成品、重置资料或更改已安装插件。
- 验证：pnpm test:preview:resources通过，核对95项程序资源、246个内置插件文件与1676项媒体依赖。搜索相关源码和教程最终无差异，未提交、push、云端构建或release。

## 2026-10-25 · 清理历史程序备份、旧下载与可重建缓存，逐文件保留当前资料及原始证据

记录：[cleanup-historical-artifacts-2026-10-25](../../docs/history/entries/2026-10-25-06-artifact-cleanup.json)；版本：未发布。

- 按当前用户明确授权清理已确认的历史备份及临时材料，不重置资料、不启动预览、不强制结束应用，不提交或执行远端操作。
- 删除9次预览同步的程序暂存/回退载荷及3组旧主exe备份，保留9份preservation.json和发布核验收据。
- 删除v1.1.1/v1.2.0的8个过期发行下载文件、6个重复解包副本、39个已完成任务的一次性脚本/补丁，以及7个有相同SHA-256保留原件的游离测试/验证输出。
- 在相关程序退出后清理74个Chromium可重建缓存文件及40个Vite/ESLint缓存文件；不触及Cookies、Local/Session Storage、LMDB、剪贴板、收藏、插件及插件资料。
- 保留当前1.2.1四项原始发行文件、全部原始测试归档、发布核验JSON/日志/必要核验工具、原生构建来源、开发依赖和out/内置插件dist。仅保存路径/大小/摘要清单，未为本轮生成完整资料备份。

- 验证：开始时main工作区干净，HEAD为a3dc461e；依次读取AGENTS、维护流程、改动索引、Bug台账及数据/开发文档。相关进程通过Win32_Process确认已退出，未终止用户程序。
- 验证：删除前将105个目标解析为当前仓库内的绝对路径，逐层检查祖先和递归子项的ReparsePoint，未发现目录链接；核对文件数与逻辑大小后使用PowerShell原生Remove-Item和LiteralPath删除。计划、进程结果及逐目标日志位于.artifacts/cleanup-2026-10-25/。
- 验证：实际删除48649个文件，逻辑大小4795686485字节（约4.80GB、4.47GiB）；不是实测释放的磁盘空间。分类明细见.artifacts/cleanup-2026-10-25/verification.json。
- 验证：清理前后8925个受保护文件的路径、大小和SHA-256逐项完全一致，含2022个当前预览程序文件、99个预览持久资料文件、54个源码预览资料文件和5979个原始测试归档文件；完整预览文件差异仅为已批准的74个Chromium缓存文件。
- 验证：保留用途不明确的data/temp、旧data/usage-guide及可能包含持久会话的浏览器目录，不因名称含临时、缓存或旧教程而推断可删。原有配置、数据库、历史、收藏、已安装插件及私有资料未丢失或变化。
- 验证：pnpm test:preview:resources通过，核对95项程序资源、246个内置插件文件与1676项媒体依赖；pnpm docs:check、maintain、maintain:check及git diff --check通过。清理后相关项目进程仍为0，未启动预览或为清理重建程序/完整备份。
- 验证：最终Git差异仅为本轮维护条目和自动生成的改动索引；没有提交、push、云端构建或发布。详细计划、删除日志及前后SHA-256清单保留在.artifacts/cleanup-2026-10-25/，属于本轮审计材料。

## 2026-10-25 · 发布文档与本地教程修订，并强制发布前文档校验

记录：[release-tabdo-1.2.1-documentation-gate](../../docs/history/entries/2026-10-25-05-release-1.2.1.json)；版本：1.2.1。

- 当前用户授权本轮push、云端构建和Release，并要求将远端操作前的文档检查更新列为必须规范；保留前一轮尚未提交的文档与教程修改。
- 版本更新为1.2.1，不覆盖已发布1.2.0；发布重写后的README、开发规范和12章77步本地教程。
- AGENTS及维护/发布/开发/贡献规范明确文档人工审校与必要更新为强制前置条件；新增docs:check检查当前本地链接/锚点、工具统计/功能码/分类及教程正文/插图，推送hook、云端构建和发布作业均接入。
- 补充隔离单测覆盖文档门禁的正常、失效链接/锚点、清单漂移、过期教程和缺失插图，加入documentation回归分组；自动门禁不替代人工行为与语言审校。

- 验证：已依次阅读维护、变更索引、Bug台账与发布规范；git fetch后本地main和origin/main一致，原有文档修改保留，hooks保持启用，未获得或执行数据重置。
- 验证：已对照当前源码人工审校README、开发/插件/设置/悬浮规范、两份教程、更新说明和本轮记录。pnpm docs:check通过30份文档195个本地链接与锚点、37功能码/13分类/29普通指令、12章77步及插图一致性；自动检查不代替行为及语言审校。
- 验证：本轮完整pnpm test --maxWorkers=2通过104文件704项，含文档门禁5个隔离场景，归档.artifacts/runs/2026-10-25T05-06-38-038Z-unit。
- 验证：本轮local-tutorial源码E2E通过，归档.artifacts/runs/2026-10-25T05-08-13-442Z-e2e；检查真实关于入口、所有章节与插图、搜索、离线阅读及重启后资料保留，不为E2E打包。
- 验证：首次ESLint发现直接执行的ESM脚本被要求写TypeScript返回类型；按仓库同类ESM约定保留JSDoc签名并说明规则适用边界，复查pnpm lint零错误。设置页类型、Prettier和差异检查通过；documentation分组确认1个单测文件与1个源码专项。
- 验证：pnpm build通过，包含宿主Node/Web类型检查、设置/工具插件及宿主编译，仅用于预览交付；既有设置跨chunk循环依赖警告保留。第一次preview:sync因预览仍在运行而拒绝替换，用户明确回复已退出后重试，未强制结束进程或在线替换资源。
- 验证：preview:sync已同步1.2.1资源，原有173个data/legacy文件路径和SHA-256完全一致；收据.artifacts/backups/preview-sync/update-1792905118862/preservation.json，原资源回退位于同目录previous-resources。test:preview:resources通过95程序、246内置和1676媒体资源，未启动成品或重置资料。
- 验证：候选推送前再次审校最终文档并通过docs:check、maintain:check及差异检查；只暂存本轮文档、教程、门禁脚本/测试、hooks/工作流和版本说明，不包含日志、备份、下载、个人资料或凭据。
- 验证：正式ZIP内编译教程已按候选源码逐段检查187段文字，包含12章77步及问题解答，不仅检查章节标题。
- 验证：推送hook实际执行文档门禁并通过；云端Verify documentation before cloud build和Verify documentation before release两项均成功。发布前文档审校与必要更新已作为强制规范和实际流程生效。
- 验证：本轮已审阅文件通过pre-commit提交073902ec3998db1a7b7a7d01e67214471d635d56，经pre-push推送main；仅以workflow_dispatch触发一次Release TabDo工作流40164802020，没有另推标签或覆盖旧版。
- 验证：云端build作业121083556732与publish作业121084143456首次成功；verification制品12587409547已下载，核对104文件704项单测全部通过，win-x64制品12587304701归属候选SHA。收据.artifacts/work/docs-release/cloud-verification.json。
- 验证：v1.2.1正式Release ID423163831，非草稿、非预发布且为latest，发布时间2026-10-25T05:18:20Z；标签解引用及target_commitish均为候选提交。
- 验证：四项资产全部实际下载并核对GitHub SHA-256及大小：latest.yml 7653字节；TabDo-1.2.1-win-x64-setup.exe 129168406字节；TabDo-1.2.1-win-x64-setup.exe.blockmap 135653字节；TabDo-1.2.1-win-x64.zip 176095615字节。latest.yml版本、所引用安装包文件名、大小及SHA-512一致，收据.artifacts/work/docs-release/release-verification.json。
- 验证：ZIP共497条目、ASAR共3621条目，核对版本、更新仓库、许可及55项源文件/内置资源；中转UI、preload、图标和编译后的勾选/排序/自动提示教程均存在，无本机资料或旧全屏资源。收据.artifacts/work/docs-release/package-verification.json。
- 验证：云端TabDo.exe已同步固定预览，FileVersion为1.2.1；原exe备份位于.artifacts/backups/docs-release-executable/1792905712491，data/legacy共173文件前后路径和SHA-256完全一致。再次pnpm test:preview:resources通过95程序、246内置及1676媒体资源核对，未启动成品或重置资料。收据.artifacts/work/docs-release/preview-executable.json。
- 验证：发布核验记录经pnpm maintain、maintain:check和差异检查后以独立文档提交推送；发布标签保持指向已构建的候选提交。

## 2026-10-25 · 按1.2.0审校README、开发规范与本地图文教程

记录：[docs-review-and-local-tutorial-rewrite](../../docs/history/entries/2026-10-25-04-docs-review.json)；版本：未发布。

- 重写产品入口、运行与交付说明，区分普通免安装与仓库隔离预览；补充忽略安装脚本后需要显式安装FFmpeg运行文件的环境步骤。
- 对照清单纠正37个功能码、13分类、29个普通指令，删除现行文档中仍描述全屏自动引导和文本转入便签的过期说明。
- 明确临时常驻会话与独立内容窗口的生命周期边界，新增悬浮内容模块规范，拆分重复长段并保留资源、数据和许可约束。
- 审校全部12章应用内教程，拆分中转操作、补充常驻/置顶区别与批量类型规则，同步77步仓库教程；保留原章标识与插图。
- 整理文档导航、贡献、维护、设置、数据迁移和发布说明，统一术语、代码路径、Markdown与验证表述；历史记录和旧版发布事实保留原样。

- 验证：开始时工作区干净，保留已发布1.2.0的版本与标签；本轮没有获得新的远端发布指示，不推送、不触发云端构建或Release。
- 验证：已依次读取维护流程、变更索引、Bug台账与相关规范，对照当前清单、临时常驻API、中转宿主、预览入口、依赖安装器与本地教程源码审校。
- 验证：本轮检查29份当前文档的192个本地链接和锚点，全部存在；对照清单核对37功能码、13分类、29普通指令，逐条核对12章77步及所有问题解答与仓库教程一致，12张插图均存在。收据.artifacts/work/docs-review/docs-check.json。外部网址未作网络可达性承诺。
- 验证：pnpm test:e2e tests/e2e/local-tutorial.spec.ts --workers=1通过，归档.artifacts/runs/2026-10-25T04-51-00-341Z-e2e。从源码真实关于入口检查全部章节、插图、搜索、离线阅读和重启后配置及插件保持，保留明暗截图。未为E2E打包。
- 验证：修改教程源的ESLint、设置页类型检查及Markdown/TS/JSON的Prettier检查通过。pnpm build完成宿主Node/Web类型检查、设置/工具插件与宿主编译，仅用于预览交付；既有设置跨chunk循环依赖警告保留。本轮未重跑完整单测，不将1.2.0发布时的699项结果算作本轮执行。
- 验证：pnpm preview:sync已同步重写教程，173个原有data/legacy文件前后路径与SHA-256完全一致，收据.artifacts/backups/preview-sync/update-1792903992305/preservation.json；回退程序位于同目录previous-resources。未启动成品或重置资料。
- 验证：pnpm test:preview:resources通过，核对95程序、246内置插件及1676媒体资源；预览UsageGuide-Dxy6vLOl.js中的整列勾选、手动排序、禁止提示时长、常驻/置顶区别和备份说明逐项存在。pnpm maintain、maintain:check和git diff --check通过。

## 2026-10-25 · 发布悬浮中转、宿主临时常驻与剪贴板交互优化版本

记录：[release-tabdo-1.2.0](../../docs/history/entries/2026-10-25-03-release-1.2.0.json)；版本：1.2.0。

- 当前用户明确授权push、云端构建和release；保留前几轮全部功能与修复，不推导数据重置授权。
- 版本由1.1.1更新为1.2.0，更新发布说明；按现有Release TabDo流程发布Windows x64安装包、免安装ZIP及更新元数据。

- 验证：已依次读取维护流程、改动索引、Bug台账与发布规范，检查Git状态和现有未提交文件。git fetch后main与origin/main一致，hooks保持启用。
- 验证：发布候选完整pnpm test --maxWorkers=2通过103文件699项，归档.artifacts/runs/2026-10-25T04-20-06-403Z-unit。
- 验证：发布候选6个受影响源码E2E全部通过：clipboard-interactions、floating-relay、local-tutorial、tools-expanded、tools-lifecycle与tools-polish，归档.artifacts/runs/2026-10-25T04-21-07-174Z-e2e。使用scripts/preview-main.cjs和隔离data/legacy，不为E2E打包。
- 验证：pnpm lint、pnpm typecheck:setting和4份修改的公共JS/preload语法检查通过。远端正式版为1.1.1，候选1.2.0尚未存在。
- 验证：pnpm build包含宿主Node/Web类型检查、设置/工具插件和宿主编译全部通过；既有设置跨chunk循环依赖警告保留。编译用于预览交付，E2E仍直接加载源码。
- 验证：pnpm preview:sync同步1.2.0程序资源，原有data/legacy共173文件前后路径与SHA-256完全一致，收据.artifacts/backups/preview-sync/update-1792902275792/preservation.json；原程序资源保留在同目录previous-resources。未启动成品或重置资料。
- 验证：pnpm test:preview:resources通过，核对95程序、246内置插件及1676媒体资源；pnpm maintain、maintain:check与git diff --check通过。候选暂存只包含本轮源码、图标、文档、测试和版本说明，不包含日志、备份、资料或凭据。
- 验证：72个已审阅文件通过pre-commit提交30103ded159be05e32939a3455ae3a7268e60d1f，经pre-push推送main；仅以workflow_dispatch触发一次Release TabDo工作流40161913915，没有另推标签或覆盖旧版。
- 验证：云端build作业121075078609与publish作业121075924042首次成功；verification制品12586527844已下载，核对103文件699项单测全部通过，win-x64制品12586574696归属候选SHA。收据.artifacts/work/relay-release/cloud-verification.json。
- 验证：v1.2.0正式Release ID423147855，非草稿、非预发布且为latest，发布时间2026-10-25T04:32:11Z；标签解引用及target_commitish均为候选提交。
- 验证：四项资产全部实际下载并核对GitHub SHA-256及大小：latest.yml 6717字节；TabDo-1.2.0-win-x64-setup.exe 129168211字节；TabDo-1.2.0-win-x64-setup.exe.blockmap 135741字节；TabDo-1.2.0-win-x64.zip 176095300字节。latest.yml版本、所引用安装包文件名、大小及SHA-512一致，收据.artifacts/work/relay-release/release-verification.json。
- 验证：ZIP共497条目、ASAR共3621条目，核对版本、更新仓库、许可及55项源文件/内置资源；中转UI、preload、图标和编译后的勾选/排序/自动提示教程均存在，无本机资料或旧全屏资源。收据.artifacts/work/relay-release/package-verification.json。
- 验证：云端TabDo.exe已同步固定预览，FileVersion为1.2.0；原exe备份位于.artifacts/backups/relay-release-executable/1792902846367，data/legacy共173文件前后路径和SHA-256完全一致。再次pnpm test:preview:resources通过95程序、246内置及1676媒体资源核对，未启动成品或重置资料。收据.artifacts/work/relay-release/preview-executable.json。
- 验证：发布核验记录经pnpm maintain、maintain:check和差异检查后以独立文档提交推送；发布标签保持指向已构建的候选提交。

## 2026-10-25 · 剪贴板与中转提示自动消失，扩大勾选区域并恢复右侧排序手柄

记录：[relay-feedback-hit-area-and-reorder-handle](../../docs/history/entries/2026-10-25-02-relay-feedback-hit-area.json)；版本：未发布。

- 根据用户补充截图定位剪贴板底部弹窗与中转底部红色反馈，两处增加自动清除和重复触发重置计时，退出清理计时器。
- 剪贴板与中转左侧整列均可勾选，不再触发正文拖出；中转排序手柄恢复到删除按钮左侧，保留正文拖出和多选。
- 同步工具规范、指令清单、本地教程与TX-86回归分组。

- 验证：开始时保留已有未提交内容；未重置预览资料，未push、未云端构建、未release。
- 验证：pnpm test:e2e floating-relay与clipboard-interactions两个源码专项全部通过，归档.artifacts/runs/2026-10-25T04-09-20-337Z-e2e。验证排序结果提示自动清除、禁止提示4秒清除、相同错误重新触发后重置计时、左侧边缘勾选、左列系统拖动不交付内容、删除按钮左侧手柄排序，以及真实文本/文件/图片拖放、删除清空、关闭销毁和取消常驻回收。
- 验证：所有E2E从scripts/preview-main.cjs加载源码并隔离data/legacy，不为测试打包。node --check与改动Vue/E2E的ESLint通过，pnpm test:regressions relay-feedback --list确认2个专项。
- 验证：pnpm build通过，包含Node/Web类型检查、设置/工具插件与宿主编译，仅用于预览交付；原有设置跨chunk循环依赖警告保留。pnpm maintain、maintain:check及git diff --check通过。
- 验证：pnpm preview:sync已更新1.1.1本地预览，173个原有data/legacy文件的路径与SHA-256前后完全一致；收据.artifacts/backups/preview-sync/update-1792901489784/preservation.json，程序回退位于同目录previous-resources。
- 验证：pnpm test:preview:resources通过，独立核对95项程序资源、246个内置插件文件与1676项媒体依赖。提示计时、整列勾选和右侧手柄均已同步，未启动成品或改动已有配置与已安装插件。

## 2026-10-25 · 移除中转条目两侧操作手柄，恢复左侧勾选多选

记录：[relay-checkbox-selection-and-simple-rows](../../docs/history/entries/2026-10-25-01-relay-checkboxes.json)；版本：未发布。

- 按用户最新要求移除逐条排序与拖出图标，左侧改为勾选框；保留删除按钮。
- 恢复勾选、Ctrl切换、Shift范围和全选快捷键；同类型选择按显示顺序合并复制或拖出，混合文本图片文件仍禁止并明确反馈。
- 直接拖动正文进行外部粘贴，Alt拖动或上移/下移按钮继续支持手动排序；删除与清空仍只清理中转内容。

- 验证：开始时存在前几轮未提交内容，按用户最新要求恢复勾选多选，保留其他改动。未push、未云端构建、未release，未重置用户或预览资料。
- 验证：3个相关单测文件18项通过，归档.artifacts/runs/2026-10-25T03-09-49-501Z-unit；本轮不把上轮699项结论当作当前全量执行结果。
- 验证：floating-relay源码专项最终通过，归档.artifacts/runs/2026-10-25T03-17-26-659Z-e2e：两侧手柄不存在、左侧复选框勾选两条、按显示顺序合并复制、Shift范围及Ctrl+A取消全选、Alt正文拖动和按钮排序、删除/清空、混合选择复制与拖出可见禁止反馈。
- 验证：最终floating-relay实际用Windows系统鼠标从正文拖动两条选中文本到独立窗口textarea，核对中转第二条与中转第一条由空行分隔；TXT与PNG分别进入drop.files，未以DOM派发或调用标志代替接收。
- 验证：原生拖放早期出现未接收结果，失败归档保留。排查后夹具在每次系统拖动前显式聚焦源窗口，避免CDP点击不等同于Windows激活；原生拖放改用单向IPC和同步本地图标，不在鼠标手势期间等待系统图标查询，最终实收通过。
- 验证：clipboard-interactions通过见.artifacts/runs/2026-10-25T03-06-26-138Z-e2e中的1项通过；local-tutorial通过见.artifacts/runs/2026-10-25T03-11-51-973Z-e2e中的1项通过，两个归档的其他失败均保留并由后续专项修正，不宣称整轮全通过。
- 验证：所有E2E从scripts/preview-main.cjs加载源码并隔离data/legacy，不为测试打包。改动TS和E2E的ESLint零错误零警告，中转JS/preload的node --check通过。
- 验证：当前规范、清单、教程正文与剪贴板SVG已同步，TX-85标明恢复多选并替代旧单选要求；pnpm test:regressions floating-relay --list确认5个单测文件与4个源码专项，pnpm maintain、maintain:check和git diff --check通过。
- 验证：最后宿主拖放通道调整后再次执行相关3文件18项单测并通过，归档.artifacts/runs/2026-10-25T03-19-36-615Z-unit；pnpm build最终通过（Node/Web类型、设置与工具插件、宿主编译），仅用于预览交付，原有设置跨chunk循环依赖警告保留。
- 验证：pnpm preview:sync更新1.1.1本地预览，169个既有data/legacy文件前后路径和SHA-256逐项一致，收据.artifacts/backups/preview-sync/update-1792898472668/preservation.json，回退程序位于同目录previous-resources。未重置配置、收藏、历史或已安装插件，未启动成品。
- 验证：pnpm test:preview:resources通过，核对95项程序资源、246个内置插件文件与1676项媒体依赖；复选框界面、已移除的手柄、批量操作和原生拖放通道均已同步。

## 2026-10-24 · 补全中转入口多选反馈、单条管理和手动排序，修复取消临时常驻未回收

记录：[relay-single-item-management-and-residency-release](../../docs/history/entries/2026-10-24-06-relay-management.json)；版本：未发布。

- 保留工作区既有未提交内容；剪贴板侧栏中转按钮显示选择数量、选中样式与转交状态，并转入全部选中条目。
- 中转窗口取消多选、复选框及全选，Ctrl/Shift也只选一个；混合文本、图片、文件的复制或拖出明确禁止，普通文件集合保留文件传输语义。
- 增加单条删除与清空，清理会话图片及容量，不删除原文件和剪贴板历史；清空后继续接收新复制。
- 支持独立手柄拖动排序、上移/下移与Alt方向键；手动排序后新复制追加末尾，仍可切回时间排序。
- 用户取消临时常驻立即关闭所属独立会话并进入原有回收链，已登记任务正常收尾，配置和插件不受影响。

- 验证：开始时已有上一轮未提交内容，在其上增量修改，未回滚或清理用户文件；本轮不push、不云端构建、不release、不重置资料。
- 验证：pnpm typecheck通过；完整pnpm test --maxWorkers=2最终103文件699项全通过，归档.artifacts/runs/2026-10-24T07-20-01-041Z-unit。相关3文件11项先行验证通过，归档.artifacts/runs/2026-10-24T07-16-22-437Z-unit。
- 验证：floating-relay最终源码E2E通过，归档.artifacts/runs/2026-10-24T07-21-23-665Z-e2e：Ctrl单选且无复选框/全选、上移与真实拖动排序、手动追加、不同类型选择禁止提示、宿主绕过UI混合复制拒绝、单条删除清理PNG、清空后继续采集、保留原文件、取消常驻无需隐藏即关闭正文与标题栏。
- 验证：中转源码专项通过真实Windows系统鼠标向独立原生窗口拖动，文本实际进入textarea，TXT与PNG分别进入drop.files；中转只交付当前一条，不再一起拖出不同条目。
- 验证：clipboard-interactions、tools-polish和local-tutorial源码专项通过见.artifacts/runs/2026-10-24T07-18-49-331Z-e2e的3项通过；同轮floating-relay因隐藏界面暂停刷新而未找到历史的测试夹具失败，切换真实分类刷新后单独重跑通过，不宣称该轮全部通过。
- 验证：clipboard-interactions确认侧栏多选显示2项和选中样式，点击侧栏按钮真实转入两条；其早期失败因新复制生成同文历史而触发夹具严格定位，改用原始条目后通过。保留失败归档.artifacts/runs/2026-10-24T07-16-22-344Z-e2e。
- 验证：全部E2E从scripts/preview-main.cjs直接加载源码并隔离data/legacy，不为E2E打包；直接保留稳定中转和工具正文截图。更新当前规范、教程正文、剪贴板SVG及TX-84回归记录。
- 验证：43个改动JS/TS/Vue文件ESLint零错误零警告，中转JS/preload的node --check及git diff --check通过。pnpm build通过（类型、设置/工具插件及Electron宿主），仅用于预览交付；设置构建原有两个跨chunk循环依赖警告保留，未扩展到无关重构。
- 验证：pnpm test:regressions floating-relay --list确认5个单测文件和4个源码专项；pnpm maintain与maintain:check通过。
- 验证：pnpm preview:sync成功更新本地1.1.1免安装预览；165个原有data/legacy文件前后路径及SHA-256完全相同，收据.artifacts/backups/preview-sync/update-1792826739365/preservation.json；未启动成品或重置配置、历史、收藏及已安装插件。
- 验证：pnpm test:preview:resources通过，核对95项程序资源、246个内置插件文件与1676项媒体依赖；本轮中转单选、删除/清空、手动排序、侧栏状态与常驻取消的程序资源已同步。

## 2026-10-24 · 统一宿主临时常驻入口，新增悬浮中转并调整材质、品牌及便签编辑

记录：[floating-relay-and-host-residency](../../docs/history/entries/2026-10-24-05-floating-relay.json)；版本：未发布。

- 保留本轮开始前已有未提交改动；Windows 11缺省材质改为云母，其余系统无材质，已有选择不覆盖。超级面板默认图标使用TabDo品牌资源。
- 便签撤销/重做移至右上角，右键移除撤销、重做和全选，保留剪切复制粘贴。
- 临时常驻能力由开发者声明，用户开关统一由宿主标题栏右上角提供，使用窗口加号图标，正文不能自动启用常驻。
- 悬浮中转接收指定文本、图片、文件和打开后的复制，提供排序、取消全选、缩略图预览、复制和拖出，关闭清理会话内容但保留剪贴板记录。图片固定与标记保持独立。
- 新增悬浮中转普通与文本/图片/文件匹配指令，保留悬浮图片匹配；同步模块文档和本地图文教程。

- 验证：开始时存在上一轮未提交内容，本轮在其上增量修改并保留；不push、不云端构建、不release、不重置真实或预览资料。
- 验证：pnpm typecheck通过；pnpm test --maxWorkers=2最终103文件698项全通过，归档.artifacts/runs/2026-10-24T06-47-13-125Z-unit。旧常驻接口测试最初4项失败，按声明能力与宿主点击的新契约更新为6项后通过，保留失败证据。
- 验证：源码floating-relay最终通过，归档.artifacts/runs/2026-10-24T06-49-13-858Z-e2e：空入口不载历史、系统文本图片文件追加、两种排序、全选/取消、缩略图放大、复制后紧接外部复制不丢失、关闭销毁图片副本且保留用户文件、重开为空、普通及匹配指令、宿主固定常驻开关。
- 验证：floating-relay通过真实Windows鼠标跨窗口拖动：一条文本实际进入独立原生窗口textarea，图片PNG和用户TXT一起进入drop.files；未以DOM派发或startDrag标志代替实际接收。初版正文起拖不稳定，增加明确手柄后真实接收通过。
- 验证：clipboard-interactions通过，归档.artifacts/runs/2026-10-24T06-47-13-064Z-e2e：便签顶部撤销/重做、原生右键仅剪切复制粘贴、字号、多选文本/图片原生拖出、常驻默认关闭/分离/隐藏保留/取消及明确关闭释放。早期失败包括旧按钮位置断言及采集迟到混入新窗口，均已修正重跑。
- 验证：tools-expanded与tools-polish通过，归档.artifacts/runs/2026-10-24T06-42-45-581Z-e2e；local-tutorial与tools-lifecycle通过，归档.artifacts/runs/2026-10-24T06-39-36-230Z-e2e。这些归档中其他失败项已由后续专项修正，不宣称整轮全通过。
- 验证：全部E2E使用scripts/preview-main.cjs源码与隔离data/legacy，未为E2E打包。真实接收测试设置可见独立窗口并转换DIP至系统物理坐标；当前Windows单屏及1.375缩放，其他环境不作已验收承诺。
- 验证：本地图文教程正文和clipboard/notes两张SVG示意更新；超级面板默认图标与resources/icons/icon-tabdo.png的SHA-256相同。
- 验证：pnpm build通过（Node/Web类型、设置插件及工具插件、Electron宿主编译），仅用于交付预览；设置构建原有两个跨chunk循环依赖警告保留，不影响本次退出状态。39个改动JS/TS/Vue文件ESLint零错误零警告，公共preload、便签与中转JS/preload的node --check通过，git diff --check通过。
- 验证：pnpm test:regressions floating-relay --list确认4个单测文件与4个源码E2E文件；pnpm maintain、maintain:check均通过。各专项真实结果和失败修正见上文。
- 验证：pnpm preview:sync成功更新1.1.1程序资源，163个既有data/legacy文件更新前后路径与SHA-256完全一致；收据.artifacts/backups/preview-sync/update-1792824758498/preservation.json，回退程序在同目录previous-resources。未启动成品、重置资料或修改已安装插件。
- 验证：pnpm test:preview:resources通过，核验95程序资源、246内置插件文件和1676媒体依赖；同步器同时核对96项暂存程序清单。本轮中转HTML/JS/CSS/preload及教程SVG、工具新图标均已交付，构建警告与设备人工边界如上记录。

## 2026-10-24 · 优化便签编辑、独立文本悬浮、剪贴板多选拖出与临时常驻，统一设置控件

记录：[clipboard-interactions-and-residency](../../docs/history/entries/2026-10-24-04-clipboard-interactions.json)；版本：未发布。

- 便签默认14px，字号完成编辑后校验，原生右键提供剪切复制粘贴与撤销。
- 剪贴板文本与悬浮内容指令使用独立文本条目窗口，支持追加、选中、多选、复制与拖出，和便签互不混用。
- 图片悬浮按钮处理当前多选图片；文本使用标准文本拖放，图片通过宿主原生多文件拖出。收藏排序继续使用独立手柄。
- 提供setTemporaryResident/isTemporaryResident会话属性接口；剪贴板右上角启用时转入独立窗口，临时隐藏或最小化保留，明确关闭及退出仍释放，不保存状态。
- 通用表单控件统一34px高度与材质背景，关于教程入口沿用普通按钮；同步子组件、插件、设置开发规范。
- 同时修正关闭中的便签仍被追加路由命中、连续新建不能立即重置编号的边界；文本浮窗限定1000条/100万字符，初始化追加不提前显示空窗。

- 验证：初始Git状态干净；已依序阅读维护流程、改动索引、Bug台账与相关模块规范；本轮未获远端授权，不push、不云端构建、不release、不重置预览资料。
- 验证：pnpm test --maxWorkers=2最终102文件691项全部通过，归档.artifacts/runs/2026-10-24T04-57-57-893Z-unit；最终便签关闭路由调整后另跑floatingPointer与temporaryResidencyApi共17项通过，归档.artifacts/runs/2026-10-24T05-04-06-270Z-unit。
- 验证：首轮全量单测暴露文本浮窗静态导入提前初始化LMDB，导致旧窗口替身失败；改为按文本类型动态加载后全量通过。失败归档.artifacts/runs/2026-10-24T04-56-34-852Z-unit保留。
- 验证：源码clipboard-interactions最终通过，归档.artifacts/runs/2026-10-24T05-05-07-057Z-e2e：便签14px、清空后连续输入18、原生上下文菜单复制与粘贴；独立文本条目多选复制/追加与初始化并发有序，同便签相互隔离。
- 验证：专项通过真实系统鼠标跨窗口拖动：两条原始文本到独立原生窗口textarea、两张PNG到drop.files并核对收到文件名；未以DOM派发或startDrag调用标志代替实际接收。两张选中图片一键分别悬浮。
- 验证：临时常驻实际迁移当前页面，最小化和隐藏后页面仍在；取消后隐藏销毁，重新进入默认关闭，常驻时明确关闭仍销毁。第三方API单测验证调用者身份、分离失败不保活、会话状态隔离。
- 验证：早期源码专项失败分别暴露脚本top全局命名冲突、preload错误转发新IPC，以及未等待原生复制完成就写入下一份剪贴板的测试竞态；已修正并重跑。原生拖放夹具额外置顶以排除桌面其他程序遮挡，不改变产品置顶默认值。
- 验证：相邻tools-polish通过，归档.artifacts/runs/2026-10-24T05-00-57-151Z-e2e；tools-expanded、tools-lifecycle、local-tutorial通过见.artifacts/runs/2026-10-24T04-56-16-208Z-e2e中的3项通过（同轮另外2项失败已专项修正）；教程正文最终更新后local-tutorial再次通过，归档.artifacts/runs/2026-10-24T05-02-45-237Z-e2e。
- 验证：真实设置入口检查明暗×三材质控件外框34px与数字框背景、关于页全部普通按钮样式一致，保留文本浮窗、便签编辑与关于页直接截图。当前Windows单屏1397×786 DIP、scaleFactor1.375；WebContents透明通道不代表DWM最终观感。
- 验证：pnpm build最终通过（Node/Web与设置类型检查、两内置插件构建、宿主编译）；该构建只用于预览交付，所有E2E独立从scripts/preview-main.cjs加载源码与隔离data/legacy。改动文件ESLint零错误零警告，公共preload、便签与新文本浮窗脚本node --check通过。
- 验证：pnpm test:regressions clipboard-interactions --list确认4个单测文件、4个源码专项；pnpm maintain、maintain:check和git diff --check通过。
- 验证：pnpm preview:sync成功同步程序资源，原有data/legacy共157个文件前后路径及内容SHA-256完全一致；收据.artifacts/backups/preview-sync/update-1792818410097/preservation.json，程序回滚副本在同目录previous-resources。未启动成品或重置数据。
- 验证：pnpm test:preview:resources通过，核验96程序文件、244内置插件文件及1676媒体依赖；新增文本浮窗HTML/JS/CSS/preload及更新便签与公共preload的物理展开字节逐一与源码相同。

## 2026-10-24 · 彻底移除全屏引导，以12章本地图文教程替代并发布补丁版

记录：[local-illustrated-tutorial](../../docs/history/entries/2026-10-24-03-local-tutorial.json)；版本：1.1.1。

- 按本次用户指示替换不稳定全屏引导，并授权push、云端构建和release；不推导数据重置授权。
- 删除全屏教学、隔离子进程、运行资料与样例管理、焦点豁免、模拟提供商和Everything接口及专用资源；首次启动不再自动展示。
- 关于页新增本地图文教程入口，旧路由保留为教程页面；12章、70项操作步骤、24条问题说明与12张原创SVG，具备章节目录、全文关键词筛选、上下章及返回。
- 保留原配置、旧引导状态及遗留目录、历史和已安装插件，不再主动读取或清理旧练习资料。既有未提交清理记录保持。

- 验证：已检查Git状态与既有清理记录；依次阅读维护、索引、Bug台账、模块与发布要求。按功能链盘点后删除29个全屏引导专用文件、页面标记及模拟服务分支；rg确认运行源码、资源和测试中不再存在旧环境变量、IPC及教学DOM标记。
- 验证：Node/Web类型检查、设置插件类型检查通过；相关改动ESLint为0错误（resources/preload.js按仓库配置忽略，另以node --check通过），公共preload及tools-files语法检查通过。
- 验证：首次完整单测暴露一条仍调用已删除教学接口的遗留用例，按功能移除后重跑完整pnpm test --maxWorkers=2：101文件687项全部通过，归档.artifacts/runs/2026-10-24T02-57-00-595Z-unit。
- 验证：首次教程E2E夹具误从插件页调用宿主launch，改为主渲染器真实入口后通过；最终pnpm test:e2e运行local-tutorial、settings-cleanup与native-shutdown三项全部通过，归档.artifacts/runs/2026-10-24T02-58-23-058Z-e2e。
- 验证：源码E2E从真实设置关于入口读取全部12章与插图，阻断外网后检查目录、全文关键词筛选、空结果、翻页、返回和明暗截图；新资料与带旧引导标记重启均无全屏或练习目录，旧状态、显式空固定列表、数据库与插件文件哨兵保留。未把源码服务请求视为离线成品执行。
- 验证：pnpm build含Node/Web类型检查、设置与工具构建及宿主编译通过；最后公共脚本注释更新后补跑build:tools。编译仅用于程序交付，E2E均通过源码入口与隔离资料执行。
- 验证：pnpm preview:sync成功同步1.1.1程序资源，逐文件保留现有113个data/legacy文件，未重置或启动成品；回滚程序资源位于.artifacts/backups/preview-sync/update-1792810847926/previous-resources。
- 验证：pnpm test:preview:resources通过，预览归档中旧全屏资源与guide-samples均已移除，13个教程资源逐文件与源码一致；收据.artifacts/work/local-tutorial/preview-tutorial.json。
- 验证：pnpm maintain、maintain:check、usage-guide回归清单与git diff --check通过；已读取当前远端发行列表，v1.1.1尚不存在。推送与云端产物核验已完成，见后续条目。
- 验证：88个已审阅文件通过pre-commit提交82e23f2613d92a7cace8552caf7851bb530573cf，经pre-push推送main；全新v1.1.1注释标签解引用为同一提交。只以标签push触发一次云端工作流，未移动既有标签或覆盖已发布版本。
- 验证：云端运行40056793620的build作业120761428146与publish作业120762141094均首次成功；Node22/pnpm9.15.9执行维护校验、两组宿主与设置类型检查、101文件687单测及Windows打包。verification制品12545956643与win-x64制品12545637926归属候选SHA，收据.artifacts/work/local-tutorial/workflow-evidence.json。
- 验证：v1.1.1于2026-10-24 11:08:38（Asia/Shanghai）正式发布，release ID422482993；非草稿、非预发布，标签解引用与target_commitish均为候选82e23f2613d92a7cace8552caf7851bb530573cf。
- 验证：四项资产实际下载并全部核对GitHub SHA-256：setup.exe129156440字节、ZIP176079037字节、blockmap135739字节和latest.yml5537字节；更新清单版本1.1.1、所引用安装包文件名、大小与SHA-512一致。收据.artifacts/work/local-tutorial/release-verification.json。
- 验证：ZIP共491条目、ASAR3617条目；核对应用版本、许可证、更新仓库身份、46项源文件/教程资源及编译教程正文，旧全屏资源与guide-samples为0，不含项目个人资料目录。私有核验脚本的Windows ASAR路径分隔符已规范化后通过，未修改发布产物。收据.artifacts/work/local-tutorial/package-verification.json。
- 验证：安装包与主exe的FileVersion均1.1.1；云端主exe同步到固定预览前确认退出，原exe已备份，data/legacy共113文件前后路径及SHA-256完全一致。主程序ProductVersion1.1.1.0；再次test:preview:resources通过91程序、244内置、1676媒体依赖核验。未启动成品或重置资料，收据.artifacts/work/local-tutorial/preview-executable.json。

## 2026-10-24 · 清理历史版本与预览资料备份、下载包和运行缓存

记录：[local-history-backups-cache-cleanup](../../docs/history/entries/2026-10-24-02-local-cleanup.json)；版本：未发布。

- 按当前用户明确要求清理项目内历史版本、免安装预览历史配置及插件资料备份、运行缓存和临时材料；不重置当前资料，不修改Git历史或执行远端操作。
- 清理.artifacts/backups、downloads及旧history归档，删除过期诊断脚本、参考副本、解包目录和重复测试输出；原始自动测试归档、发布核验JSON及验证日志继续保留。历史记录中的被清理备份路径只代表当时事实，不再代表本机仍可恢复。
- 仅清理预览浏览器根与分区的明确缓存、日志和temp，以及项目Vite缓存；保留源码预览LMDB、配置、剪贴板、浏览器会话、插件及插件资料，保留当前免安装程序和构建依赖。
- 删除前检查Git与进程，校验绝对路径边界及目录链接，生成明确删除清单与当前预览逐文件SHA-256清单；清理后验证程序与持久资料保持一致。

- 验证：工作前Git main工作区干净；已阅读维护流程、改动索引、Bug台账、Agent指南、设置规范及备份迁移文档。
- 验证：进程检查没有项目相关程序运行；免安装预览data和legacy均为空，源码预览有独立资料，不按历史备份处理。
- 验证：按79个明确目标完成删除，累计162014个文件、14911285031字节（13.887 GiB逻辑大小，不等同于实测磁盘空间增量）；清单全部目标已不存在。详细本机收据位于.artifacts/cleanup-2026-10-24/before.json及result.json。
- 验证：清理前后2067个当前预览程序及持久资料文件的路径、SHA-256完全一致；免安装data和legacy仍各0文件。392份原始测试归档、发布核验收据和验证日志保留。
- 验证：清理前后pnpm test:preview:resources均通过：97项程序资源、236项内置资源、1676项媒体依赖一致。未修改业务代码，本轮未运行单测或E2E，也未启动预览。
- 验证：仓库其余目录补充扫描未发现遗漏的备份压缩包或临时文件；本轮临时清理脚本和清理后空目录移除，仅保留审计清单与结果。
- 验证：收尾pnpm maintain、pnpm maintain:check与git diff --check均通过；最终Git差异仅包含本轮历史记录和自动生成的改动索引，无业务源码变化。

## 2026-10-24 · 发布TabDo1.1.0全屏实操教学并核验云端成品

记录：[guide-v110-release](../../docs/history/entries/2026-10-24-01-guide-release.json)；版本：1.1.0。

- 当前用户指示“现在push到仓库，并完成后续流程”；按发布指南执行提交推送、Windows云端构建、正式Release和产物核验。发布不推导再次重置数据。
- 本轮将近期未提交的使用引导完整链与测试、维护记录一并审查提交；更新package.json和changelog为1.1.0，保留已发布1.0.0及历史标签。
- 使用全新v1.1.0标签作为唯一工作流触发入口，不重复手动派发，不覆盖既有发行产物。

- 验证：工作前检查main分支、未提交清单、Git hooks和发布文档；fetch后origin/main与本地HEAD同为1f73272e17bd78147a4c48998c5e144f641c9163。GitHub最新正式版本为v1.0.0。
- 验证：前一轮生产源码冻结后107文件729项单测、类型检查、ESLint与build通过；五项源码E2E最终归档.artifacts/runs/2026-10-23T16-04-04-896Z-e2e，主线42完成/8跳过、52份原生可见性记录，包含已同步免安装物理资源探针。
- 验证：1.1.0版本候选重新执行pnpm test，107文件729项全部通过，归档.artifacts/runs/2026-10-23T16-19-49-883Z-unit；pnpm build含Node/Web类型检查及设置、工具、宿主编译通过，另行typecheck:setting通过。日志.artifacts/work/guide-redesign/release-unit.log及release-build.log。
- 验证：提交范围只读审查通过，近期使用引导基础链及重做应完整纳入，无个人资料、配置、已安装插件、日志或构建输出；原创练习素材7份共179894字节。
- 验证：1.1.0执行preview:sync及test:preview:resources通过，98项程序同步，97程序/236内置资源/1676媒体依赖核验；data与legacy仍空，0份资料前后保持，不启动成品或再次重置。程序回滚副本.artifacts/backups/preview-sync/update-1792772485863/previous-resources。
- 验证：pnpm maintain、maintain:check及差异检查通过，91个已审查文件经pre-commit提交756ce1df8fc6585b8313055360a53b03678712eb并经pre-push推送main；全新v1.1.0标签经hook单独推送，远端main及标签均核对为该提交。
- 验证：标签push触发唯一云端运行39986556716，运行SHA与候选一致。普通main推送没有重复派发，未覆盖1.0.0。
- 验证：云端首轮Node/Web/设置页类型检查通过；单测728通过、Everything原生IPC测试夹具10秒启动超时1项失败，打包和发布未执行。诊断.artifacts/work/guide-release/cloud-failure-summary.json、cloud-failure.log及运行attempt1原始证据保留。相同用例以CI参数本机复验通过，归档.artifacts/runs/2026-10-23T16-28-04-744Z-unit；未改源码或断言，重试失败作业一次，仍为同一SHA和run的attempt2。
- 验证：云端attempt2构建与发布均成功，Node22/pnpm9.15.9执行107文件729项单测全通过；build job120528911197、publish job120531305903。成功原始日志.artifacts/work/guide-release/cloud-build-success.log；verification（12515104522）和win-x64（12516690830）制品归属同一候选SHA，工作流与制品元数据收据workflow-evidence.json。
- 验证：v1.1.0于2026-10-24 00:34:22（Asia/Shanghai）正式发布，release ID422076565，非草稿、非预发布；标签与target_commitish均为756ce1df8fc6585b8313055360a53b03678712eb。未移动既有标签或覆盖1.0.0。
- 验证：四项正式资产全部实际下载到.artifacts/downloads/TabDo-v1.1.0并核对GitHub SHA-256：安装包129338245字节、免安装ZIP176267610字节、blockmap135638字节、latest.yml4719字节；更新清单版本、文件名、大小与SHA-512均匹配。收据.artifacts/work/guide-release/release-verification.json。
- 验证：ZIP共490个条目（441文件），ASAR3623条；应用与PE版本、安装/更新身份、许可、图标、5项引导物理资源、115个内置public文件及新运行时标记通过静态核验，136项文件比较。源文件按精确发行Git提交及eol规则比较，收据.artifacts/work/guide-release/package-verification-1.1.0.json。私有探针初始Windows ASAR虚拟根分隔符及文件API路径格式已修正；本机LICENSE旧CRLF工作副本与发布LF差异经正文及提交字节核对一致，未改发布资产。
- 验证：本地预览补充替换已验收云端TabDo.exe，FileVersion1.1.0、ProductVersion1.1.0.0；原exe备份.artifacts/backups/guide-v110-executable/2026-10-23T16-41-42-433Z-79975720。切换前确认退出，data/legacy前后均空且指纹一致；最终test:preview:resources再次通过97程序/236内置/1676媒体依赖。未启动成品，首次欢迎状态保留。
- 验证：收尾执行pnpm maintain、pnpm maintain:check与git diff --check，通过hooks单独提交推送发行验收记录；v1.1.0保持原云端构建提交。

## 2026-10-23 · 重做全屏实操教学、剪贴板会话与首次启动选择

记录：[guide-interactive-teaching-redesign](../../docs/history/entries/2026-10-23-08-guide-redesign.json)；版本：未发布。

- 保留工作区既有未提交成果，重新梳理引导控制器、工具会话、鼠标触发与首次启动链。
- 删除代替用户复制的按钮，提供可选取的练习文字，由用户实际复制、中键呼出超级面板并选择剪贴板。练习独占鼠标触发期间暂停正式实例的面板输入，退出恢复，不停止正式剪贴板采集或修改正式配置。
- 按章节拆分连续教学，细化剪贴板搜索、收藏与悬浮，以及便签编辑、样式、新建和贴边收展；高亮跟随真实控件与菜单选项。
- 同工具连续步骤保留当前会话，恢复操作合并并发并设置有界等待，退出始终可用；复制序号与当前发布结果区分旧操作和迟到输出。明确非默认参数目标避免准备期误采，重命名与媒体连续步骤继承操作前文件基线。
- 首次全新资料启动直接显示全屏欢迎选择，用户可拒绝，关于入口可重新进入。浮窗按实际创建身份排序、换目标时提升和错位，避免新便签被旧窗口覆盖；鼠标透传按帧频更新且只在命中状态改变时调用原生接口。
- 按用户测试现场指出的设置页覆盖问题，进入工具教学时释放隔离实例旧设置前台，正式关于窗在欢迎接管后收起、退出后重开；同一宿主换新工具按WebContents身份重新提升，而不只缓存窗口ID。增加Windows原生HWND命中和实际屏幕验收，不能用CDP能操作隐藏页面替代可见性。引导快捷键文本只展示Windows写法。
- 真实选图与保存对话框打开时，覆盖层暂隐并暂停检查；选择、取消或失败后恢复，退出后的迟到结果不能复活页面。沿用受控file-input拦截，取消文件读取、阻止重复弹窗及退役页面回填；会话WeakMap保留用户所选File的实际路径，正式实例沿原API直通。图片标记独立保存同样纳入原生对话框让位。
- Windows隔离主工具切入教学卡片时按本次准确窗口身份保留可见，转到外部程序仍按既有失焦策略收束；退出撤销监听，不按URL或全局标记放宽所有窗口。网页快开必须保存明确非默认名称，初始页面直接保存不计完成。
- 本轮用户明确授权将优化同步免安装预览，并备份后还原为初始资料状态。

- 验证：鼠标交接单测18项通过，归档.artifacts/runs/2026-10-23T14-37-26-700Z-unit；验证暂停期间不触发、拒绝旧回调、退出恢复当前配置。
- 验证：全量105文件712项单测通过，.artifacts/runs/2026-10-23T15-03-58-517Z-unit；后续迟到输出防护连同运行时专项17项通过，.artifacts/runs/2026-10-23T15-07-28-224Z-unit。
- 验证：首次欢迎自动弹出、拒绝后清理与重启不重复，以及物理资源缺失/脚本缺失/正常首帧两项源码E2E通过，.artifacts/runs/2026-10-23T14-45-32-998Z-e2e。
- 验证：Node、Web、设置页类型检查及最终修改范围ESLint通过；resources下浏览器JS/CJS按仓库规则不纳入TS lint，node --check通过。本地pnpm build完成，日志.artifacts/work/guide-redesign/build.log，未执行electron-builder或远端操作。
- 验证：早期失败归档保留：旧按钮及旧完成协议断言、菜单文本与菜单行几何比较、首帧原生窗口边界读取时序已修正；主宿主搜索框漏定位、新便签枚举顺序与遮挡等真实问题由逐步源码E2E发现并修复。
- 验证：用户指出旧设置页遮挡后新增原生验收；15-15-17旧完整CDP主线通过只作为操作和文件结果证据，不能证明实际屏幕可见。15-23-35原生专项到crop后主动退出，图片标记/处理/裁剪窗口关键点Direct/Effective/Expected HWND和child PID一致且Visible=true；三张desktopCapturer整屏已逐张查看，正确工具位于前台。归档.artifacts/runs/2026-10-23T15-23-35-751Z-e2e。
- 验证：原生对话框scope、file-input取消与原API直通等专项通过，归档.artifacts/runs/2026-10-23T15-29-05-749Z-unit、.artifacts/runs/2026-10-23T15-30-28-076Z-unit。焦点身份及既有窗口行为26项通过，.artifacts/runs/2026-10-23T15-43-41-250Z-unit；文件路径和网页非默认目标专项30项通过，.artifacts/runs/2026-10-23T15-46-36-167Z-unit。
- 验证：最终全量107文件729项单测通过，归档.artifacts/runs/2026-10-23T15-47-53-456Z-unit。
- 验证：15-47-10五项源码回归中四项通过，主线断言在二维码组件主动清空file-input后读取文件而得到空值；改为change捕获阶段即时取证，15-54-03已确认真实File返回完整素材路径，生产WeakMap有效。该轮后续标注保存入口使用CDP点击但实际前台为外部窗口，未建立真实指针透传/焦点边界；改为先原生移入、核对WindowFromPoint直接命中工具HWND再点击，16-00-31已通过真实取消、选图及保存。保留失败归档，后续最终五项已通过。
- 验证：预览同步完成，切换98项程序资源前后108份资料文件逐字节不变；test:preview:resources核验97项程序、236项内置资源、1676项媒体依赖通过。
- 验证：16-00-31主线专项完整通过，51份原生可见性记录，真实取消、成功选图的完整路径、标记保存和媒体提示卡恢复均通过；已逐张查看稳定后的真实打开、另存为和修改尺寸整屏，正确工具处于前台。归档.artifacts/runs/2026-10-23T16-00-31-953Z-e2e。
- 验证：按本次用户明确授权执行preview:reset：108份配置/插件等原资料完整迁入.artifacts/backups/portable-profile/2026-10-23T16-04-27-307Z-edf63fb7，manifest前后逐文件指纹相同；data和legacy目录均为空，app.asar哈希不变，预览进程0。未再启动成品，保留下次首次欢迎状态。
- 验证：最终同次五项源码E2E全部通过，归档.artifacts/runs/2026-10-23T16-04-04-896Z-e2e：正式中键面板与外点击、工具退役与后台剪贴板、首帧故障释放、首次欢迎拒绝重启、实操主线。首帧探针通过TABDO_TEST_GUIDE_RESOURCE_ROOT直接读取已同步免安装物理资源，仅运行隔离源码实例，不访问预览data。主线报告42完成/8跳过、52份原生可见性记录，三次真实选图/保存点击前均直接命中所属工具HWND，成功File路径与素材绝对路径一致。
- 验证：最终修改范围ESLint和JS语法检查通过；收尾pnpm maintain与pnpm maintain:check通过，git diff --check通过。

## 2026-10-23 · 修复免安装引导空白与点击阻塞，精简按钮和更新提示

记录：[guide-preview-startup-and-update-copy](../../docs/history/entries/2026-10-23-07-guide-preview-startup.json)；版本：未发布。

- 实际检查免安装资源发现引导HTML、CSS和界面JS未物理展开，而加载器使用app.asar.unpacked路径；同步规则改为与打包的resources/**策略一致，核验器检查全部运行资源的展开标记及物理字节。
- 覆盖窗口保持隐藏，等待界面实际渲染回执再显示并报告启动成功；预加载错误、页面加载失败、渲染进程退出或10秒超时立即释放窗口并通知父实例清理，避免透明窗口拦截桌面。
- 缩小关于页开始全屏引导按钮；核对关于→内部更新API→UpdaterAPI→GitHub Releases调用链和下载Feed均为DwenChen/TabDo，将提示改为当前已是最新版本。
- 用户明确选择保留修复代码、重置免安装预览资料；交付前先备份并校验，再重置为首次启动，重置后不再启动预览。

- 验证：物理资源及更新源专项26项通过，.artifacts/runs/2026-10-23T14-00-10-928Z-unit；全量104文件698项通过，.artifacts/runs/2026-10-23T14-05-42-167Z-unit。更新源用例实际断言GitHub请求URL和下载页/Feed均为DwenChen/TabDo。
- 验证：启动失败/正常首帧及完整引导2项源码E2E通过，.artifacts/runs/2026-10-23T14-02-31-335Z-e2e；初次执行被测试fixture参数声明拦截，修正后通过，失败归档保留。
- 验证：pnpm build、修改文件ESLint、git diff --check及usage-guide回归清单通过。
- 验证：pnpm preview:sync及pnpm test:preview:resources通过；157个原资料文件同步时逐文件保留，97个程序文件、236个插件文件和1676个媒体依赖一致。引导HTML/CSS/JS/preload均在物理路径存在。
- 验证：以源码Electron入口加载已同步预览物理目录的启动探针通过，.artifacts/runs/2026-10-23T14-08-25-641Z-e2e；直接查看physical-guide-welcome.png，内容、样式与按钮可见，点击退出与缺资源失败边界均通过。未启动成品主程序或读写预览资料。
- 验证：按当前用户明确授权执行pnpm preview:reset --confirm-reset；备份157个资料文件，manifest前后摘要完全相同；重置后data/legacy均为空且预览进程数为0，未再次启动预览消耗首次状态。

## 2026-10-23 · 对齐关于页使用引导标题并移除冗长介绍

记录：[guide-entry-compact-layout](../../docs/history/entries/2026-10-23-06-guide-entry-layout.json)；版本：未发布。

- 按用户截图反馈移除使用引导标题前的装饰图标与flex间距，使其与本版项目等分节标题左对齐；同步删除未使用的图标素材及safelist。
- 删除从全屏分步提示到自动进入下一步的整段介绍，保留练习目录及退出清理说明和现有操作入口。
- 复用既有源码引导专项补充关于页当前可见区域截图，不为低影响样式新增独立测试。

- 验证：pnpm test:e2e tests/e2e/usage-guide.spec.ts通过，归档.artifacts/runs/2026-10-23T13-34-12-964Z-e2e；直接查看设置插件的about-guide-entry.png当前可见区域，两个分节标题左对齐，冗长介绍已移除。截图透明留白不作为DWM材质验收。
- 验证：pnpm build:setting通过（含vue-tsc）；修改文件ESLint通过；usage-guide回归分组清单确认完成。
- 验证：用户确认退出预览后，进程检查为0；pnpm preview:sync及pnpm test:preview:resources通过，153个已有资料文件逐文件保留，程序与内置插件资源一致。维护检查与差异检查通过。

## 2026-10-23 · 隔离引导使用后台教学接口，修复测试切换视图时的主进程异常

记录：[guide-demo-and-repaint-crash](../../docs/history/entries/2026-10-23-05-guide-demo-and-crash.json)；版本：未发布。

- 按用户反馈修复延迟重绘读取已释放视图的 webContents，回调校验原会话及布局；测试入口遇到未捕获异常时失败退出，避免原生错误框阻塞桌面。
- 按用户明确要求，在隔离引导中使用按次运行的后台脚本模拟 OCR、公式、翻译与 Everything；正式实例继续走真实服务。
- 欢迎页、设置、工具显示教学演示标识；教学启用开关不下载模型或校验凭据，识别结果为固定样例，搜索范围仅限本次练习目录。
- 新增设置启用教学接口步骤，实际开启两项开关、复制 OCR 与公式结果、切换搜索分类后自动推进；脚本取消、超时、断开均释放且不产生过程文件。
- 按用户遮挡反馈，将隔离实例的当前教学设置与工具窗口临时置顶，提示覆盖层保持在上方；不改变正式实例窗口。

- 验证：pnpm test main/usageGuideDemo.test.ts main/builtinProviderService.test.ts main/usageGuideVerification.test.ts main/viewRepaint.test.ts：17项通过；.artifacts/runs/2026-10-23T13-17-10-522Z-unit。
- 验证：重绘修复后的原23步源码引导专项通过：.artifacts/runs/2026-10-23T13-07-33-639Z-e2e。此前失败与崩溃记录保留，不视为通过。
- 验证：24步教学接口源码专项通过：.artifacts/runs/2026-10-23T13-21-52-207Z-e2e；开启两项教学开关、OCR与公式复制、模拟图片搜索、重进与退出清理均完成，其他步骤明确跳过。首次模拟搜索因渲染进程访问限制失败，改为鉴权主进程代理后通过；失败归档保留。
- 验证：pnpm test：104文件697项通过，.artifacts/runs/2026-10-23T13-23-46-061Z-unit；物理脚本加载器调整后相关12项再次通过，.artifacts/runs/2026-10-23T13-25-10-761Z-unit。
- 验证：pnpm build通过（包含主进程/渲染器/设置页类型检查与构建）；专项ESLint错误修复后通过；git diff --check通过。
- 验证：pnpm preview:sync通过，152个已有资料文件逐文件保留；pnpm test:preview:resources通过，97个程序文件、236个内置插件文件、1676个媒体依赖均一致，教学脚本按物理资源展开。未发现残留源码测试或教学脚本进程。
- 验证：pnpm maintain与pnpm maintain:check通过，维护索引及Bug台账已同步。

## 2026-10-23 · 将使用引导升级为全屏桌面交互教学，并移入关于

记录：[fullscreen-guided-walkthrough](../../docs/history/entries/2026-10-23-04-guided-walkthrough.json)；版本：未发布。

- 保留前轮全部未提交成果，按用户反馈重写引导体验：独立全屏透明覆盖窗口、工具镂空、侧边提示卡、具体设置项定位和真实操作结果自动推进。
- 在桌面排他创建带所有权标记的专属练习目录，工具文件选择和默认输出只在隔离实例临时定位；进程退出后双重校验并清理所属目录，桌面其他文件保留。
- 移除全部系统指令课程；设置教学伴随工具直达通用设置、快捷键和提供商页签，真实保存、识别记录、文件发布和用户选中等作为判定证据。
- 取消侧栏的使用引导菜单，改为设置→关于中的入口；旧路由兼容跳转到关于。跳过与完成分别统计，不提供手动伪造完成入口。

- 验证：pnpm test main/usageGuide.test.ts main/usageGuideVerification.test.ts：7项通过，归档.artifacts/runs/2026-10-23T10-07-25-853Z-unit；覆盖桌面清理所有权、旧结果不冒充完成、真实配置与识别证据。
- 验证：全量单测102文件689项通过，.artifacts/runs/2026-10-23T10-12-39-824Z-unit；23步源码专项最终通过，.artifacts/runs/2026-10-23T13-07-33-639Z-e2e。
- 验证：源码专项验证含任务栏的实际显示器覆盖范围、鼠标真实穿透、设置保存、复制与选中、便签、桌面改名、扫码复制、媒体输出和退出清理；原生与未操作课程明确跳过。分数DPI/native-fullscreen断言、未设置改名规则的测试与切换崩溃等前置失败记录保留，崩溃修复及后续教学模拟见同日05记录。

## 2026-10-23 · 首次启动使用引导与一次性隔离练习环境

记录：[first-use-guide](../../docs/history/entries/2026-10-23-03-usage-guide.json)；版本：未发布。

- 新增首次资料启动的使用引导，以及设置中的长期入口；已有资料升级不强制弹出。
- 八节课程覆盖36个内置功能码，并介绍超级面板、快捷键、提供商与插件设置；系统中断操作和外部程序入口只讲解。
- 每次使用独立Electron实例、数据根和样例副本，结束后等待进程退出再清理数据库、缓存和默认输出；可保留或删除可重建素材。
- 新增原创图片、练习文件及三秒视频；引导不复制正式配置、密钥或第三方插件，不抢占正式实例的全局鼠标触发。
- 用户本轮明确要求同步后还原本地预览至初始状态；执行前备份并逐文件校验旧预览数据和插件，正式资料不受影响。

- 验证：pnpm test main/usageGuide.test.ts：3项通过，覆盖所有权、越界/链接拒绝、运行目录清理、素材重建与36个功能码一致性；归档.artifacts/runs/2026-10-23T09-04-43-476Z-unit。
- 验证：pnpm test --maxWorkers=2：101个文件685项全量单测通过，归档.artifacts/runs/2026-10-23T09-10-23-817Z-unit。
- 验证：pnpm test:e2e tests/e2e/usage-guide.spec.ts：最终专项1项通过（42.8秒），归档.artifacts/runs/2026-10-23T09-16-48-704Z-e2e。实际覆盖首次展示、两文件重命名界面、960×600图片读取、切换销毁旧页、保留重入、删除重建、标题栏关闭、宿主退出清理及已有资料重启不自动提示，正式数据库和插件文件哨兵始终保留。
- 验证：pnpm test:e2e tests/e2e/usage-guide.spec.ts tests/e2e/settings-cleanup.spec.ts tests/e2e/tools-lifecycle.spec.ts：设置迁移及原有生命周期2项通过，引导关闭路径1项失败；原始归档.artifacts/runs/2026-10-23T09-11-54-192Z-e2e，不能将整批写成通过。关闭路径随后修复并由最终专项覆盖。
- 验证：失败证据保留：首轮新页尚未装配就查询（09-05-49）补充真实页面等待；关闭控制页的无所属WebContents收尾等待（09-11-54、09-14-48）改为只等待system工具会话；一次与旧测试服务退出重叠的09-16-11启动失败，随后独立重跑最终通过。未放宽清理和数据保留断言。
- 验证：pnpm typecheck、pnpm typecheck:setting、16个受影响源码/测试文件ESLint及pnpm build通过。交付编译在源码E2E后执行，不使用electron-builder或build:unpack作为E2E入口。构建日志.artifacts/work/usage-guide/build.log，保留现有循环分块与混合导入提示。
- 验证：已直接查看引导插件明暗主题正文截图；测试底色只便于查看透明正文，不作为DWM材质验收。设置侧栏书本图标显式加入UnoCSS safelist。
- 验证：pnpm test:regressions usage-guide --list正确选择2个单测文件和2个源码E2E；TX-72与BUG-GUIDE-CLOSE-WAIT同步记录。
- 验证：pnpm preview:sync完成，92个程序文件核验；171个原有data文件与legacy前后逐路径/SHA-256一致，证据.artifacts/backups/preview-sync/update-1792747203360/preservation.json。pnpm test:preview:resources通过：91个程序资源、238个内置文件、1676个媒体依赖。
- 验证：按用户本轮明确指示执行pnpm preview:reset --confirm-reset，先确认预览退出，完整迁出并校验171个旧资料文件，再创建空data/legacy；旧配置和插件原件保存在.artifacts/backups/portable-profile/2026-10-23T09-21-39-164Z-76d32a35，manifest的before/after完全一致。程序不变，未再次启动预览消耗首次引导状态。
- 验证：收尾pnpm maintain、pnpm maintain:check与git diff --check；没有提交、push、云端构建或release。

## 2026-10-23 · 建立 TabDo 独立仓库首版，统一产品定位、开发规范及来源致谢

记录：[independent-repository-v1](../../docs/history/entries/2026-10-23-02-independent-v1.json)；版本：1.0.0。

- 应用版本设为1.0.0，正式发行序列与旧fork开发版本分开，保留Git历史、许可及原始维护记录。
- 重写README、架构、开发、贡献和维护入口，新增Agent执行、项目定位、发布升级及第三方来源文档，核对原插件作者署名。
- 保留开始时媒体工具与便签未提交改动，纳入首版候选验证。
- 发布工作流统一TabDo命名，单测使用自动归档入口并保留云端验证证据。
- 修正pnpm9的CI测试参数解析差异：直接使用node scripts/run-tests.cjs unit --maxWorkers=2，继续自动归档测试证据。

- 验证：已核实旧仓库DwenChen/TabDo（ID 1415714024）为ZToolsCenter/ZTools的fork，当前账号有admin权限，无未关闭议题及下游fork。git bundle verify通过；完整历史位于.artifacts/backups/tabdo-before-independent-v1.bundle。五个旧版本20个资产共1291836856字节已核对大小与SHA-256，元数据、初始25个工作区文件及补丁保留在.artifacts/backups/tabdo-before-independent-v1/。
- 验证：旧本地发行标签转存refs/archive/tabdo-fork/tags/，保留对象和备份，不推送旧发行标签，不覆盖任何旧仓库发布对象。
- 验证：pnpm test --maxWorkers=2：100个文件、682项全部通过，归档.artifacts/runs/2026-10-23T07-42-18-281Z-unit。
- 验证：pnpm test:e2e完整首轮：29项通过、performance-budget一项面板结果等待超时、builtin-models按默认条件跳过；失败截图/trace和真实退出码保留于.artifacts/runs/2026-10-23T07-44-00-273Z-e2e，不能表述为整套一次通过。
- 验证：设置TABDO_MODEL_TEST_ASSETS指向已有v1.1.1归档后，pnpm test:e2e tests/e2e/performance-budget.spec.ts tests/e2e/builtin-models.spec.ts：2项通过（2.3分钟），归档.artifacts/runs/2026-10-23T07-53-11-799Z-e2e。未调整产品逻辑或放宽断言；性能回归确认实际30秒闲置回收、缓存预算、页面/任务释放及六次preload均为1，离线引擎实际执行并清理。合并两次结果覆盖31个场景。
- 验证：pnpm typecheck、pnpm typecheck:setting、16个受影响源码/测试文件ESLint、pnpm build均通过。编译仅用于交付资源，E2E全程直接加载源码，未使用electron-builder或build:unpack。当前本机Node24.15.0、pnpm11.25.0，云端继续固定Node22、pnpm9.15.9；保留现有Rollup循环分块/混合导入及本机pnpm配置提示。
- 验证：Markdown本地链接核对通过，发布YAML解析通过，确认版本1.0.0、单测自动归档及win-x64制品路径一致。保留原始LICENSE并新增TabDo修改版权行。
- 验证：pnpm preview:sync及pnpm test:preview:resources通过：91个程序文件、229个内置资源文件、1676个媒体依赖文件匹配；171个data文件前后路径与SHA-256一致，legacy为空并保留。证据.artifacts/backups/preview-sync/update-1792741594402/preservation.json。
- 验证：本地收尾执行pnpm maintain、pnpm maintain:check与git diff --check，保留提交和推送hooks；远端迁移、发布及成品结果补充如下。
- 验证：旧仓库已删除（API404），新建同名独立公开仓库ID1430751482，fork=false且无parent；8148c958候选已推送。云端首轮39921705044在pnpm9内置test命令解析maxWorkers时失败，未打包、未发布；日志保存在.artifacts/work/independent-v1/cloud-failure.json。修正后重新验证与派发。
- 验证：修正后的精确CI入口node scripts/run-tests.cjs unit --maxWorkers=2在本机再次执行，100文件682项通过，归档.artifacts/runs/2026-10-23T08-04-23-398Z-unit；release --list列出6个单测文件。验证证据上传显式允许固定.artifacts/runs路径中的隐藏目录。
- 验证：云端运行39922305495在提交84620c1c2e3e6721a81ad0647d682e665fba521a上构建和发布均成功；Node22.23.4、pnpm9.15.9执行100文件682单测通过。verification和win-x64两个制品归属该提交，测试归档真实保留。运行https://github.com/DwenChen/TabDo/actions/runs/39922305495。
- 验证：TabDo v1.0.0于2026-10-23 16:11（Asia/Shanghai）发布，release ID421592326，非草稿/非预发布，标签和target_commitish均为84620c1c；新仓库只拉取v1.0.0，旧标签保留本地归档引用，未强推或覆盖。
- 验证：全部四个资产已实际下载并核对GitHub SHA-256；latest.yml版本、文件名、大小与SHA-512均匹配。收据.artifacts/work/independent-v1/release-verification.json；发行https://github.com/DwenChen/TabDo/releases/tag/v1.0.0。
- 验证：ZIP包含475个条目，ASAR应用名/版本/来源、原项目与TabDo修改版权、录屏win32原生组件、识别及悬浮资源许可和媒体裁剪模块核对通过。初次私有探针误用省略win32的路径，按真实包结构修正后通过；剪贴板同版权MIT完整文本与包内共享许可逐字核对，未改写任何发布产物。
- 验证：本地预览补充替换云端TabDo.exe，文件版本1.0.0、产品版本1.0.0.0；旧exe另行备份。复制前确认预览退出，data171文件与legacy0文件前后SHA-256完全一致；证据.artifacts/backups/tabdo-independent-v1-executable/preservation.json。最终pnpm test:preview:resources通过91程序/229内置/1676媒体依赖。
- 验证：最终验收记录仅修改文档和台账，收尾再次pnpm maintain、pnpm maintain:check、git diff --check，并经hooks提交推送；v1.0.0标签保持原构建提交，不因后续文档归档移动。

## 2026-10-23 · 改善媒体批量读取容错、可视化尺寸与裁剪交互，并自动整理相邻便签色签

记录：[media-preview-and-note-stack](../../docs/history/entries/2026-10-23-01-media-preview-note-stack.json)；版本：未发布。

- 按文件隔离图片原生读取，解码异常仅产生该行错误；逐行回传并等待 IPC 送达后断开，连续添加串行排队，保留已读文件。工作进程异常补充退出诊断。
- 图片和视频常驻预览，前台更新防抖并取消、等待旧请求；效果图仅写入所属暂存目录，不向用户输出目录发布。尺寸、旋转、翻转、水印、边框、圆角等使用实际处理管线。
- 提供常用比例与尺寸组合、图片百分比缩放、旋转和倍速预选；统一裁剪入口，支持自由/固定比例框选、移动和四角调整，批次使用相对构图并保持固定比例。旧直达功能码保留。
- 视频提供播放画面、时间轴与当前位置设为截取起止点；静态构图效果复用生产视频滤镜，声音与完整编码效果仍以输出文件为准。
- 同屏同边缘的相邻便签在拖动释放后按数字顺序整齐排列并轻微错位，仅重叠标签留白；远处便签不移动，工作区不足时向内分列，正文和正常纸张尺寸保留。

- 验证：pnpm test:regressions media-note-interaction --list 正确列出5个单测文件与2个源码E2E；分组单测45项通过，归档 .artifacts/runs/2026-10-23T06-45-39-884Z-unit。
- 验证：pnpm test main/mediaOperations.test.ts main/floatingPointer.test.ts main/noteDockLayout.test.ts：最新33项通过，归档 .artifacts/runs/2026-10-23T06-48-42-645Z-unit；包含相对构图、固定比例、视频完整显示/裁边和四边贴靠。
- 验证：pnpm test main/mediaInspection.test.ts：最新1项通过，归档 .artifacts/runs/2026-10-23T06-51-12-512Z-unit。两轮各26文件含损坏与注入原生崩溃，24个正常文件均完整返回；13张合并预览限制前12张，返回96×768且源文件字节保留。
- 验证：pnpm test:e2e tests/e2e/media-batch.spec.ts：最新1项通过（39.3秒），归档 .artifacts/runs/2026-10-23T06-51-29-193Z-e2e。验证尺寸预选、固定比例框选及真实输出、预览取消峰值1、播放器时间设起止点、播放器错误后逐帧回退、旧直达裁剪入口、明暗截图、输出目录和取消清理。
- 验证：pnpm test:e2e tests/e2e/floating-pointer.spec.ts tests/e2e/tools-lifecycle.spec.ts：2项通过，归档 .artifacts/runs/2026-10-23T06-47-32-500Z-e2e。实际系统鼠标把第三张便签拖入组，核对编号排序、0/3/6 DIP错位、每张文字范围不与其他色签窗口相交、点击展开及正文保留；生命周期检查后台采集继续与必要任务收尾。
- 验证：失败与修正均保留归档：首轮Vue模板多语句格式化后无法解析，改为独立有JSDoc的函数；次轮预览预算在防抖开始前取样，改为等待效果完成；扩展便签用例有窗口关闭等待缺口，补充逐页等待真正销毁后重跑通过。
- 验证：直接查看插件WebContentsView的尺寸/裁剪/时间选择截图，核对常驻预览与固定底栏；便签单窗截图及文字矩形检查通过。截图不代表其他显示器/DPI或DWM最终视觉已验收。
- 验证：pnpm typecheck、相关15个源码/测试文件ESLint、pnpm build均通过。编译用于本地交付，未使用electron-builder或build:unpack作为E2E入口；构建保留Rollup循环分块和混合导入提示。
- 验证：pnpm preview:sync 完成；preservation.json确认data的171个文件前后路径与SHA-256完全一致，legacy为空且保留。pnpm test:preview:resources通过：91个程序文件、229个内置资源文件、1676个媒体依赖文件。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check 与 git diff --check。

## 2026-10-22 · 放大鼠标主体并改为透明背景，改善 TabDo 托盘与任务栏图标

记录：[transparent-mouse-icon](../../docs/history/entries/2026-10-22-03-transparent-icon.json)；版本：2.0.1。

- 用户提供任务栏与托盘截图，指出鼠标主体过小并要求透明背景。直接编辑既有SVG，移除圆角背景和顶部箭头，放大浅绿色鼠标、加粗轮廓及滚轮。
- 同步六份品牌PNG、Windows多尺寸ICO、ICNS与托盘模板。ICO补充20/40像素帧，覆盖16至256像素的九种尺寸；未改动内置工具各自的专属图标。
- 原品牌文件保存在忽略目录.artifacts/backups/icon-refresh/2026-10-22；小尺寸浅色/深色/粉色底对照与一次性生成脚本在.artifacts/work/icon-refresh，临时材料不进入根目录或提交。
- 图标调整阶段未push或发布；用户随后明确要求push并完成后续流程，本轮按2.0.1补丁版本完成提交、云端构建与release，保持现有预览资料，不重置。

- 验证：开始时工作区干净；已阅读维护、变更索引、Bug台账及工具/设置规范。检查实际消费路径，Windows托盘读取windows-icon.png，主界面与设置使用各自logo，发布与预览exe需要同步ICO。
- 验证：已目视比较16/20/24/32/48像素在浅、深与截图近似粉色底上的效果，主体与滚轮更清楚。资产字节核验通过：六份512像素PNG一致，四角及侧边透明；512主图可见范围396×500，ICO的16像素帧为14×16。ICO九帧、ICNS三帧解码透明边界通过，记录.artifacts/work/icon-refresh/asset-check.json。
- 验证：pnpm test:e2e tests/e2e/plugin-cleanup-tray.spec.ts通过1项，23.2秒正文操作、整批46.3秒；使用源码Electron和隔离数据，未为E2E打包。归档.artifacts/runs/2026-10-22T01-40-18-915Z-e2e。pnpm test:regressions branding --list确认只选择该专项。
- 验证：源码验证之后执行pnpm build，仅为预览编译Node/Web/设置/工具资源，类型检查及编译通过，未执行electron-builder或云端构建。保留已有编译提示，日志在.artifacts/work/icon-refresh/build.log。
- 验证：预览停止状态校验通过；先将TabDo.exe备份至.artifacts/backups/icon-refresh/2026-10-22/preview/TabDo.exe，在临时副本更新ICO，确认九帧PNG确实嵌入后替换。程序版本与其他元数据未改，153个现有资料文件在exe更新前后逐文件一致。
- 验证：pnpm preview:sync完成，91份程序文件核对、153份现有资料文件同步前后逐文件一致；程序资源回退位于.artifacts/backups/preview-sync/update-1792633421284/previous-resources。pnpm test:preview:resources通过90个程序资源、229个内置插件文件、1676个媒体运行库文件。
- 验证：针对当前预览TabDo.exe发送Windows Shell条目更新通知；图标阶段EXE产品名TabDo、文件与产品版本2.0.0保持。未启动真实预览写入测试数据。收尾执行pnpm maintain、pnpm maintain:check和git diff --check。
- 验证：用户授权发布后将package/changelog更新为2.0.1，并规范SVG源码LF换行。最新远端main与工作基线一致，v2.0.1标签尚不存在，不覆盖v2.0.0。
- 验证：2.0.1发布候选全量单测98文件675项通过（.artifacts/runs/2026-10-22T01-55-43-813Z-unit）；源码托盘专项再次通过1项（.artifacts/runs/2026-10-22T01-57-01-806Z-e2e，21.0秒）。pnpm lint、pnpm typecheck:setting和pnpm build均通过；E2E先于仅为预览进行的资源编译，未在本地运行electron-builder。
- 验证：最新预览EXE版本与产品版本更新为2.0.1，九帧图标仍完整；旧EXE保存在.artifacts/backups/icon-release/2.0.1/TabDo.exe。pnpm preview:sync核对91个程序文件，保留当前161份资料文件；回退资源.artifacts/backups/preview-sync/update-1792634349114/previous-resources。pnpm test:preview:resources通过90/229/1676项，未重置资料。
- 验证：发布提交fb419b50e92591b3bfc90e2243f971fd63f66bec正常hook提交并push，远端SHA一致；云端run 39709129095的build与publish均成功，维护/类型检查及98文件675项单测通过。v2.0.1标签和release target均指向该提交，latest已指向2.0.1：https://github.com/DwenChen/TabDo/releases/tag/v2.0.1。
- 验证：四项公开资产实际下载并与GitHub SHA-256核对：安装包129127851字节、ZIP176045418字节、blockmap135237字节、latest.yml883字节。更新清单版本、文件名、大小及SHA-512均与安装包一致，证据.artifacts/work/icon-release/release-verification.json。
- 验证：静态检查云端ZIP474项及ASAR3616项：不含本地预览、测试和私有目录，package为TabDo 2.0.1，更新源与appId正确。EXE九帧PNG逐帧匹配ICO，设置/主界面/托盘PNG与当前源文件字节一致，SVG与提交版本一致。程序与安装包产品名TabDo、文件版本2.0.1；未运行真实安装或成品E2E。证据.artifacts/work/icon-release/package-verification.json及package/exe-metadata.json。
- 验证：完成发布后仅补充本轮归档与Bug台账，执行maintain/maintain:check和差异检查后正常hook提交push文档；不改发布tag、不重复触发云端任务。

## 2026-10-22 · 按独立项目重写 TabDo README，补齐特性与内置工具介绍

记录：[tabdo-readme](../../docs/history/entries/2026-10-22-02-readme.json)；版本：未发布。

- 用户要求将TabDo作为新的独立项目介绍。README以产品定位、超级面板与内容匹配开篇，补充常用入口、按需运行、提供商与个性化特性。
- 按实际工具清单介绍剪贴板、截图取色、识别、文件、便签悬浮、录屏、媒体处理、网页及系统能力，补充使用场景、Windows产物选择和首次启动步骤。
- 整理插件市场与session-v1开发入口、本地数据与在线服务边界、源码运行和文档导航；上游来源与许可统一保留在末尾致谢。README_CN继续指向唯一中文主文档。
- 用户随后明确授权将本轮README文档改动提交并push到仓库，且无需构建或发布。仅推送main文档提交，不创建tag或触发workflow_dispatch。

- 验证：修改前工作区干净；已阅读维护、改动索引、Bug台账及工具清单、设置默认值、提供商、媒体和插件规范。按源码核对鼠标触发选项与固定工具，未把独立文本翻译或未发布平台写成现有能力。
- 验证：README的21处本地文件/章节链接、图标路径及示例pnpm脚本名称核对通过；工具清单与实际manifest均为36个功能码。正文在许可致谢之前不再出现旧品牌引用。
- 验证：README与本轮JSON已通过Prettier格式化；完成后执行pnpm maintain、pnpm maintain:check及git diff --check。未借用上一轮程序测试结果作为本轮文档验证。
- 验证：推送前确认工作区仅有README、当前历史条目及生成索引；发布工作流仅由版本tag或手动调度触发，main分支文档push不会触发构建与发布。

## 2026-10-22 · TabDo 最终整理、资源策略与独立插件市场

记录：[tabdo-final](../../docs/history/entries/2026-10-22-01-tabdo-final.json)；版本：2.0.0。

- 保留工作区既有多轮未提交成果；用户本轮明确授权软件更名、独立插件市场、内存优化、push、云端构建、release及预览重置。
- 软件统一更名为TabDo，独立应用仓库更名DwenChen/TabDo，更新来源/发布元数据/界面/启动器同步；新建浅绿色鼠标SVG、多尺寸ICO/PNG/ICNS及托盘图标。旧API别名、资料与备份格式仅作迁移兼容，上游版权与README/关于致谢保留。
- 第三方与内置工具共享session-v1资源作用域：隐藏/最小化/切换/刷新后移出缓存，前台立即取消与清理；有限任务保留旧IPC身份完成后销毁。移除退出保活、随主程序启动设置和运行链；可见独立子窗口归自身、解除父引用。
- 隐藏Provider/动态指令按完整调用链引用计数，合并并发装载；最后一个调用结束后回收隐藏页。登记资源支持主动提前释放并移除闭包；最新版本缓存上限128项，独立索引请求合并且有2MiB/15秒边界。新Session默认system代理不重复设置，自定义配置切换仍串行。
- 新建DwenChen/TabDo-plugins，含插件源码/图标/校验构建脚本/CI/索引及可安装的hello-tabdo示例。仅收录session-v1，主程序不再请求原市场服务或回退旧目录缓存；讨论/提交改为仓库入口。安装核对实际包的名称、版本与生命周期。
- 新增第三方开发规范与市场维护说明，移除原CLI/类型同步发布脚本及未初始化的旧子模块入口；开发使用本地plugin.json。保留开发期API类型依赖和许可。整理文档入口、回归分组、Bug台账及历史记录，未挪动稳定业务目录。
- 新安装默认.tabdo；已有.ztools、旧Chromium资料、迁移位置指针和旧备份格式原地兼容；NSIS保留原安装GUID，产品与新安装标记使用TabDo。用户本轮授权的预览重置单独备份后执行。

- 验证：开始前阅读维护、变更索引、Bug台账、性能审查及工具/设置约定；默认使用context-mode。
- 验证：首轮全量单测发现6项失败：新市场协议fixture、实际旧资料根与更名后的原生文件路径假设；修正后98文件673项全量通过（.artifacts/runs/2026-10-21T16-26-17-204Z-unit），之后补充旧备份兼容用例待最终全量。
- 验证：第三方源码E2E连续8次分配并填充32MiB后退出，缓存归零，最终仅宿主1页；后台保存重进、超时清理、可见子窗口独立及最小化回收通过。补充并发Provider成功后最后一次调用回收；初次3项及Provider专项分别归档16-19-24和16-24-37运行目录。
- 验证：首轮全量源码E2E共30项，20通过、8失败、1模型资源未指定跳过、1串行后续未执行；保留失败证据（.artifacts/runs/2026-10-21T16-26-40-510Z-e2e）。失败包括旧品牌/QR矩阵/原生窗口类的更名假设、相同URL取到收束旧页、设置Page退出后仍复用，以及第三方新Session代理初始化挂起并导致worker teardown超时。
- 验证：修正fixture会话选择与新建设置页预期，不为通过测试改产品布局；QR矩阵重新生成并由真实Worker解码，原生Win32类名保留二进制接口。新Session默认代理不重复写入后宿主专项15.2秒通过；不将单次通过推断为所有系统网络服务故障已消除。第二批12项11通过，仅设置计数仍沿用错误假设，已纠正，最终全量进行中。
- 验证：独立市场初始CI与tag发布成功，v1.0.0示例ZPX 21245字节；实际源码Electron联网读取新索引、下载发布包、安装、保存、退出回收和重进保留数据通过（第二批16-38-07运行）。主仓库尚未push/构建/release。
- 验证：pnpm lint最终零错误零警告；类型与最终源码/单测、预览和发布核验待完成。
- 验证：最终全量单测98文件675项通过（.artifacts/runs/2026-10-21T16-52-48-136Z-unit）；新增旧备份marker恢复私有数据、模拟hashed preload成品目录装载作用域与zbrowser客户端的回归。首个成品路径夹具误用已Mock的fs已修正，失败证据保留。
- 验证：指定本机既有v1.1.1离线归档运行最终31项源码E2E（.artifacts/runs/2026-10-21T16-41-12-329Z-e2e）：30项通过，含真实OCR/公式推理、录屏和截图；1项tools-polish仍按同URL取到收束旧页。先仅排除旧Page又破坏同指令无操作重入，改为按宿主当前WebContents身份选页后专项通过（.artifacts/runs/2026-10-21T16-55-01-780Z-e2e）。31项不同场景本轮均实际通过，未把有失败的整批记录宣称为整批全绿。
- 验证：最终第三方压力同机工作集约601MiB起始、748MiB峰值、615MiB结束，页面/缓存仍回到1/0；工作集可因系统调度波动，不宣称反复操作必然降低全部工作集。原始JSON在最终全量运行的third-party-memory.json。
- 验证：补跑宿主、市场联网安装、第三方生命周期与浮图/搜索专项：16-52-36运行前三项通过，最后夹具修正后16-55-01通过。公共SDK按资源根装载浏览器客户端，避免编译后相对hashed目录丢失依赖。所有E2E均使用preview-main.cjs源码与临时数据，未用本地成品做E2E。
- 验证：pnpm typecheck:setting、pnpm build通过Node/Web/设置类型检查及设置、工具、宿主/preload编译；pnpm lint最终零错误零警告。保留已有循环重导出/供应商脚本/混合导入提示。只为交付预览编译，所有源码E2E已先执行；未执行本地electron-builder或build:unpack。
- 验证：预览运行时沿用相同Electron基座，原可执行文件与启动器完整备份后将Windows图标/产品名/文件版本更新为TabDo 2.0.0；旧exe移入.artifacts/backups/preview-branding/1792601892226。启动器3种调用方式用私有GUI探针核对真实目录、TABDO数据/旧数据隔离和ELECTRON_RUN_AS_NODE清除均通过；未启动真实预览写入测试数据。
- 验证：pnpm preview:sync最终同步2.0.0，209个既有资料/插件文件前后逐文件一致，91个程序文件核验；资源回退.artifacts/backups/preview-sync/update-1792602163010/previous-resources。同步脚本完整替换当前resources/out，并去除历史开发入口与旧原生文件，防止更名后旧资源残留；portablePreviewResources的11项专项通过。
- 验证：pnpm test:preview:resources通过：90个程序资源、229个内置插件文件、1676个媒体运行库文件。随后按当前用户授权执行pnpm preview:reset --confirm-reset，209文件完整备份到.artifacts/backups/portable-profile/2026-10-21T17-04-16-175Z-2382ea83，指纹一致，data/legacy确认空目录，程序不变。真实用户资料根未重置。
- 验证：提交hook的差异检查发现jsQR许可副本末尾多余空行并阻止首次提交；仅规范化末尾换行，许可正文保持不变，再次执行正常hook。暂存清单未包含.local、.artifacts、test-results或个人环境文件，新增文件无超过50MiB的单文件。
- 验证：主仓库e8155966已正常hook提交并push，远端SHA一致。首次云端run 39641049196在设置类型检查失败：pnpm workspace仅包含根项目，原--dir安装命令未安装独立设置插件的API类型依赖。尚未构建产物、未发布tag/release；修为显式--ignore-workspace并用pnpm9复验后重跑。
- 验证：CI修复复验：CI=true并使用pnpm 9.15.9对独立设置插件执行--ignore-workspace --frozen-lockfile --force，实际重装完成，API类型解析到插件自身node_modules；pnpm typecheck:setting通过。仅工作流及开发说明调整，继续正常hook提交并重跑云端。
- 验证：CI修复提交6d25e186d1c34e0ae6e0c03ab1d66c559df3ee7a已push；云端run 39642241585的build/publish均成功。维护、两组类型检查和98文件675项单测通过，Windows云端构建生成NSIS/ZIP及更新资产。v2.0.0标签与release target均核对指向该提交；公开发布https://github.com/DwenChen/TabDo/releases/tag/v2.0.0，latest已指向2.0.0。
- 验证：最终发布资产全部实际下载到忽略目录并核对GitHub SHA-256：安装包129126560字节、ZIP176045951字节、blockmap135646字节、latest.yml1088字节。更新清单2.0.0的文件大小、路径、SHA-512与安装包逐项相符。静态检查安装包及ZIP内TabDo.exe的产品名/版本为TabDo/2.0.0；未运行安装或成品E2E。
- 验证：ZIP静态核验474项、app.asar内3616项，未包含.local/.artifacts/test-results/预览入口等私有文件，ASAR package.json为TabDo 2.0.0；发布包生命周期源码与当前源文件规范化换行后一致。成品更新源DwenChen/TabDo与appId正确，保留新原生模块命名和媒体运行库。证据在.artifacts/work/final-release/release-verification.json及packaged-verification.json。
- 验证：独立市场v1.0.0及main CI均成功，当前main d7d859686c75396a4fd3af30d2f3f68f4b5056ee；主仓库与市场的生命周期类型声明规范化换行后一致。最后归档发布记录后执行maintain/maintain:check并正常提交push，仅文档变更不重发版本。

## 2026-10-21 · 覆盖宿主、超级面板、插件与工具子组件的性能审查及优化

记录：[performance-audit](../../docs/history/entries/2026-10-21-08-performance-audit.json)；版本：未发布。

- 完成宿主、面板、插件 Session、搜索索引、设置页及 37 个工具功能/10 个异步工具页面的资源审查，新增 docs/performance-audit.md，区分本轮实现、保留设计、验证范围和设备边界。保留工作区既有修改。
- 公共 preload 按 Session 幂等注册，代理初始化按配置合并及串行切换；关闭通知携带切换身份，避免旧关闭通知隐藏新工具。插件 RPC 和 DOM 就绪等待在成功、超时、失败或销毁后撤销监听。
- 超级面板在系统复制等待期间准备隐藏首帧，隐藏即清空选文/图片/翻译/结果，取消内置翻译，30 秒闲置回收页面；请求编号拒绝迟到结果，未就绪通道只保留最新消息，同批更新合并布局测量。
- 只读搜索集合和 Fuse 索引改为 shallowRef，保留别名、排序和所有输入匹配；网页文本匹配直接读取原工具私有配置并执行原二级菜单，不再创建完整工具页面，不改变管理页和识图流程。
- 图标缓存限制为 128 条/16MiB并合并同源在途提取；剪贴板分类缓存只留版本/哈希及分类、上限1024条；分页文件存在性检查使用4×8有界I/O，保持顺序且失败先等待已开始工作收束。
- 媒体前台读取和预览取消旧请求并等待进程结束后再执行最新请求，清空、换模式和退出均令旧结果失效，退出等前台请求收束；必要编码任务保持独立。设置子输入框立即注册、有限重试、卸载清理注册与聚焦计时器。
- 新增 performance 回归分组、TX-62～64和资源预算/压力用例；同步 Bug 台账。未改UI设计、布局、功能码或用户数据。

- 验证：默认使用 context-mode 盘点与分析，先阅读维护、当前改动、Bug台账及工具/设置约定；不把已有未提交修改当作本轮新工作。
- 验证：基线源码 E2E 复现连续6次切换公共preload注册1→6，归档 .artifacts/runs/2026-10-21T14-45-06-261Z-e2e；最终资源压力回归注册数稳定为1。
- 验证：pnpm test 最终全量96文件/667项通过，归档 .artifacts/runs/2026-10-21T15-26-50-448Z-unit；包含100次preload配置、100次RPC超时清理、2000条搜索索引重建、1000项有界I/O、图标字节淘汰及20次设置页面生命周期/失败重试。
- 验证：14个不同源码E2E分批执行并补跑后通过。首批 .artifacts/runs/2026-10-21T15-06-46-816Z-e2e 的12项中11通过，tools-expanded最后断言仍使用旧文案“悬浮文本”，按当前清单修为“悬浮文字”后 .artifacts/runs/2026-10-21T15-13-00-354Z-e2e 通过，未改产品文案。设置清理、设置稳定性和真实原生选区3项在 .artifacts/runs/2026-10-21T15-20-34-568Z-e2e 通过。其余覆盖识别、剪贴板、生命周期、截图、录屏、悬浮与宿主。
- 验证：media-batch新增真实读图的快速换图检查通过，前台预览并发峰值1、旧请求被取消、最终选择正确；首次新增检查因循环已停留在手动裁剪而没有触发新读取，修正测试准备步骤后通过。
- 验证：最终性能专项 .artifacts/runs/2026-10-21T15-25-16-508Z-e2e 通过：真实30秒闲置后仅宿主1个WebContents、工具缓存0；1040条历史缓存1024且不含正文，修改记录后分类仍正确。固定600ms复制延迟交替对照中位数1923ms→935ms（约51%）；文本二级菜单905ms→395ms（约56%），直达路径不创建工具页。包含Playwright往返，不作为所有设备/生产版的承诺。冷开/复用基准改用中性测试窗口交接焦点，避免把宿主失焦恢复前应用的真实行为误判为面板性能失败，保留产品的blur退出。
- 验证：实现期间的新用例语法/选择器、命名空间Mock及临时Prettier文件写入失败均已纠正，失败记录保留；首次全量因新增静态LMDB导入扩大旧测试依赖失败，改为文本匹配路径内按需导入后全量通过。
- 验证：修改范围ESLint零错误零警告；pnpm build通过Node/Web/设置类型检查及设置、工具、宿主/preload编译。保留构建中的循环重导出、供应商脚本和混合导入提示；LMDB按需导入用于缩小AppsAPI直接依赖，主程序其他静态引用使其仍在主包内，不宣称分包收益。全部E2E先于交付编译使用源码运行，未执行electron-builder、build:unpack或云端构建。
- 验证：pnpm preview:sync同步1.1.0，208个既有资料/插件文件前后逐文件一致，核对89个程序文件；回退资源 .artifacts/backups/preview-sync/update-1792596500264/previous-resources，同目录preservation.json保留指纹。pnpm test:preview:resources通过：88个程序资源、229个内置插件文件、1676个媒体运行库文件。
- 验证：pnpm maintain、pnpm maintain:check及git diff --check均通过；维护记录与自动索引已刷新。未重置数据、未push、未云端构建、未发布release。

## 2026-10-21 · 图片标记窗口以图片图标和中文标题替代左上角装饰点

记录：[annotation-window-title](../../docs/history/entries/2026-10-21-07-annotation-title.json)；版本：未发布。

- 移除拖动区的三颗装饰点，补充简洁的图片图标与“图片标记”标题，保留原生拖动。标题单行可收缩，基础第三方样式保持原样。

- 验证：使用 context-mode 阅读维护、变更、Bug、工具与悬浮窗口规范。生产改动仅涉及独立 HTML/CSS 及来源说明，保留原生拖动区和现有操作，无新增运行时函数或依赖。
- 验证：运行既有 tools-polish 源码 Electron 用例，首次在旧的 Everything 命名实例定位器处失败；当前精简界面已移除此字段且连接区域已分为两组，因此更新定位器及全部区域的无内部裁剪检查，未改变产品逻辑。
- 验证：增加默认/窄窗口截图时发现旧 setSize 调用没有真正缩到预期宽度，记录仍为 618 CSS px；改为调用实际窗口手柄使用的受限 resize 入口，并等待宽度不超过 342。最终记录 341×520 CSS px，标题及所有现有操作在视口内。
- 验证：pnpm test:e2e tests/e2e/tools-polish.spec.ts 最终 1/1 通过，归档 .artifacts/runs/2026-10-21T14-30-02-711Z-e2e。绘制、荧光笔配色、文字标注、复制图片、独立窗口存续/关闭、便签及文件搜索既有路径均通过；测试使用隔离数据和旧数据目录，不访问真实或预览资料。
- 验证：直接查看工具独立 WebContents 的 tools-image-toolbar-default.png 与 tools-image-toolbar-narrow.png 当前可见区域截图。默认及窄窗口标题均完整、无装饰点，操作按钮正常；尺寸记录在 annotation-toolbar-layout.json。仅复用现有用例补充截图和修正旧假设，未为此低影响样式新增独立测试。
- 验证：修改范围 ESLint 通过；Prettier 完成格式检查。HTML/CSS 由预览同步器直接复制，未更改需要编译的生产源码，本轮沿用已有编译输出，未重新构建或运行打包器。
- 验证：pnpm preview:sync 已同步 1.1.0，208 个现有配置及插件文件前后逐项一致，核对 89 个程序文件；备份 .artifacts/backups/preview-sync/update-1792593049065/previous-resources，同目录 preservation.json 留存前后指纹。pnpm test:preview:resources 通过：88 个程序资源、229 个内置插件文件、1676 个媒体运行库文件。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check 及 git diff --check，全部通过。未重置资料，未启动实际免安装预览写入测试资料，未 push、云端构建或发布 release。

## 2026-10-21 · 修复聚焦窗口中快捷键页签实色色带，恢复整页详情的材质融合

记录：[material-page-layout](../../docs/history/entries/2026-10-21-06-material-page-layout.json)；版本：未发布。

- 确认上轮防透字方案把不透明背景同时用于固定导航和整页详情，原生材质在聚焦时变化后出现固定色带，失焦时才接近页面底色。快捷键页签改为独立布局，正文单独滚动并裁剪，页签不再覆盖旧内容，移除固定实色和吸顶偏移。
- 设置共享 DetailPanel 与市场分类页恢复 --bg-color；离场列表/详情在过渡开始隐藏，分类退到详情后立即隐藏，数据二/三级页隐藏主级导航，避免透明材质内叠放两页文字。真正覆盖正文的菜单、对话框、提示及工具表头继续使用不透明底色。
- 重新审查上轮实色处理：固定页签和整页详情恢复材质；菜单/消息/确认栏等具备独立弹层用途，保留遮挡。宿主 DetailPanel 当前无使用方，不以未知调用推断应透明。设置、工具开发必读及覆盖层清单更新为先分区/撤下旧页、再判断实际叠放，不把透明材质全部填实。
- overlay-surfaces 新增 TX-61 真实焦点与材质回归；TX-58 的页签检查改为越界裁剪，透明反例移至实际菜单，继续覆盖之前修复的工具弹窗和便签。

- 验证：遵照项目要求使用 context-mode 阅读维护、当前变更、Bug 及设置/工具规范，核对共享详情全部调用处和列表的 v-show/过渡结构，保留既有未提交内容。
- 验证：pnpm test:regressions overlay-surfaces --e2e 最终 5/5 通过，归档 .artifacts/runs/2026-10-21T14-11-06-069Z-e2e。48 次分区/弹层像素检查保持通过；菜单透明反例有效；新增明暗 × none/Mica/Acrylic × 真实窗口聚焦/失焦共 12 组、三个滚动位置的几何检查，固定页签不移动且与正文不交叉。
- 验证：16 处页签或详情留白 PNG 透明通道检查通过：Mica/Acrylic alpha=0，普通材质 alpha=255；检查快捷键编辑、插件安装、数据二/三级详情旧内容或导航隐藏。当前 Windows 单屏 1397×786 DIP，scaleFactor=1.375；显示器/主题记录在 native-focus-environment.json。数据和旧数据目录均隔离，不访问真实或免安装预览资料。
- 验证：直接捕获并查看插件 WebContents 当前可见区域，未拼接宿主截图。WebContents 不含 DWM 最终材质合成，因此透明通道和真实焦点断言不能冒充桌面原生色彩的最终视觉验收。
- 验证：首轮新增详情测试错误地寻找已安装页中的内置工具，而该页按裁剪约定排除内置插件，定位超时；改用真实的 npm 安装子页覆盖同一详情组件，未实际安装插件或改产品筛选规则。一次 Prettier 写入返回临时 UNKNOWN，重试成功；失败及最终通过记录均保留。
- 验证：修改范围 ESLint 零错误零警告；pnpm build 完成 Node/Web/设置类型检查及设置、工具、宿主/preload 编译。保留已有循环重导出、混合导入及 pnpm 兼容提示；源码 E2E 先于交付编译完成，未使用编译成品或 electron-builder 运行测试。
- 验证：pnpm preview:sync 已同步 1.1.0，204 个现有配置及插件文件前后逐项一致，核对 89 个程序文件；备份 .artifacts/backups/preview-sync/update-1792592090038/previous-resources，同目录 preservation.json 留存前后指纹。pnpm test:preview:resources 通过：88 个程序资源、229 个内置插件文件、1676 个媒体运行库文件。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check 及 git diff --check，全部通过；仅同步程序资源，未重置资料，未启动实际免安装预览写入测试资料，未 push、云端构建或发布 release。

## 2026-10-21 · 修复快捷键吸顶栏透字，并统一设置、工具和独立窗口的覆盖层背景

记录：[opaque-interaction-surfaces](../../docs/history/entries/2026-10-21-05-overlay-surfaces.json)；版本：未发布。

- 快捷键页签补充不透明主题底色并覆盖两侧/底部留白，抵消滚动容器 20px 内边距，吸顶后上方不再露出旧卡片。
- 设置共享 Dropdown、TagDropdown、Select 改用 --dialog-bg；四类 Toast 的透明语义色叠在不透明底色上。设置/宿主详情和市场分类覆盖页不再复用透明窗口背景，宿主增加明暗 --bg-elevated。
- 剪贴板右键、收藏、确认及悬浮提示改用工具 --bg-elevated，公共表格吸顶表头和固定确认条补充不透明底色与叠放顺序。
- 便签选项移出纸张 opacity 层，纸张降至 35% 时菜单继续不透明；图片标记文字输入、提示、工具栏、悬浮图片控制按钮，以及更新来源提示和窗口信息采用不透明前景背景。保留纸张、画布、选区、OCR 定位、遮罩、窗口圆角及录屏效果的透明用途。
- 新增覆盖层审查文档，记录现有正确表面及透明例外，并将约束写入设置/工具开发必读。新增 overlay-surfaces 源码 E2E 回归组，登记 TX-58/59/60 和 Bug 台账。

- 验证：使用 context-mode 分析；初始扫描设置、工具、宿主及独立 HTML/CSS 共 122 个文件、256 条交互/定位规则，逐类检查背景变量、父表面、布局及同名规则覆盖，补查主进程生成的窗口 HTML。修正后再次解析 122 文件、248 条规则，零解析错误；剩余候选包含有意透明的遮罩/选区、普通流控件及过渡态，不能按颜色字符串批量改造。私有扫描器和盘点保存在 .artifacts/work/opacity-audit、.artifacts/reviews/opacity-audit-2026-10-21。
- 验证：pnpm test:regressions overlay-surfaces --e2e 最终 4/4 通过，归档 .artifacts/runs/2026-10-21T13-47-37-622Z-e2e。48 次正向内部像素比较全部不受底图变化影响，透明反例出现约 23.47% 变化，证明探针有效。明暗 × none/Mica/Acrylic 覆盖吸顶栏、设置菜单及四类 Toast；剪贴板右键/收藏/清空确认、文件表头/确认条、35% 透明度便签菜单覆盖明暗。取消后测试历史与 25 个文件保留，关闭便签后窗口销毁。
- 验证：验证直接从 scripts/preview-main.cjs 加载源码与设置开发页，数据和旧数据目录均隔离；截图直接捕获对应 WebContents 当前可见区域。人工查看吸顶栏、明暗菜单/收藏、文件确认条及便签截图。未为 E2E 使用编译成品或打包器。
- 验证：首轮探针在 Vue 进入位移完成前采样 Toast，后改为等待帧提交/不透明；表格探针原先在 tr 中插入 div 造成匿名盒重排，改为在 table 前插入且保持同层顺序。正向检查通过后视觉发现吸顶上方仍有 20px 缝隙，新增贴顶几何断言并修正偏移；各次失败、通过和截图均由测试入口归档，未隐去失败。
- 验证：修改范围 ESLint 零错误零警告；pnpm build 完成 Node/Web/设置类型检查及设置、工具、宿主/preload 编译，保留已有循环重导出、混合导入及 pnpm 兼容提示。
- 验证：pnpm preview:sync 已同步 1.1.0，177 个现有配置及插件文件前后逐项一致，核对 89 个程序文件；备份 .artifacts/backups/preview-sync/update-1792590566277/previous-resources，同目录 preservation.json 留存前后指纹。pnpm test:preview:resources 通过：88 个程序资源、229 个内置插件文件、1676 个媒体运行库文件。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check 与 git diff --check。仅更新预览程序资源，未重置配置、插件或历史，未启动实际预览写入测试资料；不提交私有文件、不 push、不云端构建或 release。

## 2026-10-21 · 优化通用设置翻译入口、快捷匹配文案和秒数输入宽度，统一插件默认高度为 540

记录：[general-settings-compact-controls](../../docs/history/entries/2026-10-21-04-general-settings-layout.json)；版本：未发布。

- 描述区可收缩换行，操作区保持独立宽度，前往翻译按钮保持单行；精简自动翻译与复制后匹配说明，标签去掉固定中键。秒数输入框覆盖旧 250px 最小宽度，固定为 96 CSS 像素。
- 插件正文初值、无效输入回退、主动重置与宿主初值统一使用 DEFAULT_PLUGIN_HEIGHT=540；已有自定义高度保留，占位文字和重置按钮同步采用共享常量。
- 最近主动复制的回退匹配不再限定 middle 且非长按，跟随当前配置的超级面板触发键，当前选区仍优先；既有独立中键兼容入口保持原行为。
- 用户补充要求对此触发键适配单独测试并加入测试集：新增 17 项用例和 clipboard-trigger 三文件回归组；同步 Bug 台账、TX-56 视觉/TX-57 行为说明及既有剪贴板 E2E 标签定位器（本轮未运行 E2E）。

- 验证：按用户最初要求，界面仅做隔离源码窗口视觉验证；随后按其补充要求，仅对触发键逻辑运行专项单测。本轮未运行 E2E，未使用成品执行端到端流程。
- 验证：直接捕获并查看设置插件当前可见区域的默认、较窄及高度位置三张图。视口 804×543 和 788×551 CSS 像素，翻译按钮为 nowrap，秒数框实测 96px，表单及宿主高度为 540。截图/布局记录在 test-results/playwright/settings-layout-visual，独立资料在 .artifacts/visual/settings-layout，不访问真实或免安装预览资料。
- 验证：首轮视觉发现旧最小宽度仍把输入框撑至 250px，修正选择器后截图确认 96px。私有截图脚本初次退出等待及关闭后 process API 失效已修正，最终视觉脚本正常退出。
- 验证：pnpm test:regressions clipboard-trigger --list 明确选择 3 个单测文件、0 个 E2E；--unit 实际 35 项通过，新增触发链用例 17 项，归档 .artifacts/runs/2026-10-21T10-20-03-281Z-unit。原生监视器和窗口发布边界用替身隔离，宿主异步匹配链真实执行；剪贴板既有测试用真实时效读取验证过期/关闭。
- 验证：修改范围 ESLint 零错误零警告；pnpm build 完成 Node/Web/设置类型检查与设置、工具、宿主/preload 编译。既有循环重导出、混合静态/动态导入及 pnpm 兼容提示保留；未执行 electron-builder/build:unpack。
- 验证：pnpm preview:sync 已同步 1.1.0，105 个现有资料及插件文件前后校验一致；核对 89 个程序文件，回退资源在 .artifacts/backups/preview-sync/update-1792578060763/previous-resources，资料指纹在同目录 preservation.json。pnpm test:preview:resources 通过：88 个程序资源、229 个内置插件文件、1676 个媒体运行库文件。
- 验证：本轮只更新程序资源，未重置任何预览或正常用户资料，未启动实际免安装预览写入测试资料。收尾执行 pnpm maintain、pnpm maintain:check 与 git diff --check，不提交私有文件，不 push、云端构建或发布 release。

## 2026-10-21 · 整理设置与快捷键，精简调试日志和托盘菜单，增加数据缓存目录选择并调整初始指令

记录：[settings-shortcuts-defaults-and-data-location](../../docs/history/entries/2026-10-21-03-settings-defaults-storage.json)；版本：未发布。

- 通用设置优先展示超级面板，开发者组默认折叠；呼出及全屏快捷键统一移至快捷键的内置页，呼出明确打开应用设置页。所有应用级快捷键与全屏暂停初始关闭，宿主、插件、分离视图、开发者全局注册和录屏 F10 均按显式 true 启用；Windows 移除会绕过开关的 Electron 默认菜单。
- 完整删除唤醒黑名单设置、系统指令、运行时拦截与内部 API，失效内置固定/历史引用清理且不改原始配置。工具清单现为 36 功能、28 个普通中文入口和 13 类。删除调试日志页、路由、内存收集器及日志 API，保留文件日志。托盘左键打开设置，右键删除重复显示/隐藏设置；游戏模式继续暂停呼出/全局指令快捷键和超级面板鼠标触发，不优化性能或停止剪贴板采集。
- 新增数据与缓存目录选择，迁移整个 .ztools 配置、插件、历史与缓存。原生确认后退出，由专属工作进程复制并逐文件 SHA-256 校验、发布空目标、最后原子切换锚点位置记录并重启；userData/sessionData 跟随新根。原件保留，拒绝非空/嵌套/联接，复制失败不切换；插件私有同名文件保留，宿主路径重定位，根外开发插件仍在原位。
- 首次缺失对应存储键时禁用设置来源全部普通与匹配指令，并按截图、剪贴板、便签、文件搜索、录屏顺序固定到超级面板；已有明确选择和空列表不覆盖。
- 新增设置开发必读并关联 AGENTS.md、维护必读和文档入口；同步架构、迁移、工具清单、Bug 台账与 settings-defaults 回归组。再次核对终端、代理、剪贴板保留、外观材质及插件高度仍有实际消费者，保留其设置。保留本来已有的未提交改动。

- 验证：全量单测 90 文件 637 项通过，.artifacts/runs/2026-10-21T04-54-30-926Z-unit。此前全量发现浮动窗口夹具缺少上轮图标 API mock，补齐 nativeImage/createFromPath 与窗口 setter 后通过，失败归档 .artifacts/runs/2026-10-21T04-53-54-210Z-unit。
- 验证：追加二次迁移和插件私有 .data-location.json 保留场景后，目录迁移单测 9 项通过，.artifacts/runs/2026-10-21T04-58-32-172Z-unit；覆盖完整内容、非空/同根/相互嵌套/联接/复制失败和坏位置记录。
- 验证：settings-defaults 源码 Electron E2E 七项通过，.artifacts/runs/2026-10-21T04-55-20-249Z-e2e；覆盖设置默认状态、实际 Ctrl+D 开关、托盘游戏模式、设置指令禁用及固定项、完整资料迁移退出重启、相邻宿主/窗口稳定/任务栏图标/生命周期/原生录屏/退出清理。未用成品或打包进行 E2E。
- 验证：迁移专项先修正测试输入方式（CDP 按键不经过宿主 before-input-event，改原生 ctrl 注入）、Playwright 调试连接释放、重启探针错误模块引用及等待启动迁移完成；曾遇到测试 worker 原生退出和清理时 EBUSY。失败和一次挂起中断均保留归档，不表述为首次通过；最终专项单独通过 .artifacts/runs/2026-10-21T04-51-26-710Z-e2e，完整组再次通过。
- 验证：已直接查看设置插件当前可见区域截图，核对超级面板提前、快捷键归类及关闭状态；目录 E2E 真实重启后核对 userData/sessionData、插件版本、私有二进制、宿主绝对路径与原件保留。
- 验证：Node、设置类型检查通过，修改范围 ESLint 零错误，格式修正后新增测试零警告，数据工作进程 node --check 通过；pnpm build 完成 Node/Web/设置类型检查及设置、工具、宿主/preload 编译。既有设置组件循环分块与宿主静态/动态导入提示保留；未执行 electron-builder/build:unpack。
- 验证：pnpm preview:sync 已同步 1.1.0，494 个原有配置及插件文件前后逐项校验一致，核对 89 个程序资源；回退资源 .artifacts/backups/preview-sync/update-1792558789805/previous-resources，资料校验在同目录 preservation.json。pnpm test:preview:resources 通过：88 个程序资源、229 个内置插件文件及 1676 个媒体运行库文件均与当前编译/源码一致。
- 验证：按用户本轮明确要求，在同步后运行 pnpm preview:reset --confirm-reset：494 个原配置和已安装插件文件完整移入 .artifacts/backups/portable-profile/2026-10-21T05-03-44-894Z-9a453e96，备份前后指纹完全一致。data 和 legacy 已确认空目录，程序不变，未启动真实预览写入测试资料，下一次通过 PreviewPortable.cmd 初始化最新默认状态。正常用户 .ztools 未重置。
- 验证：收尾生成 CHANGES.md 首次遇到 UNKNOWN 文件访问错误，随后只重试标准维护入口成功；最终执行 pnpm maintain、pnpm maintain:check 和 git diff --check，不绕过维护检查。不提交私有配置、插件、截图、日志或备份，未提交、push、云端构建或 release。
- 验证：初次清理旧隔离测试临时目录被自动审批拒绝，返回 blocked by policy；用户随后明确授权重试时仍被拒绝，当时未绕过限制，临时资料保留。项目根未产生临时文件。
- 验证：用户切换为请求审批并再次要求清理后，通过 require_escalated 发起一次审批并执行成功。仅删除系统临时目录下 ztools-settings-cleanup-DJwdWu、ztools-settings-cleanup-Jblrmi、ztools-settings-cleanup-e9UuQT：先核对绝对路径白名单、普通目录/无联接及无 Electron 占用，再逐项删除并确认不存在。项目、预览程序、用户配置及资料备份未参与删除；预览可执行文件和 494 文件备份清单仍存在。仅补记清理结果，未改业务源码，无需重新构建或运行 E2E；收尾执行标准维护与差异检查。

## 2026-10-21 · 工具指令中文去重与分类，配备独立功能图标并补齐子组件任务栏入口

记录：[tools-command-catalog-and-window-icons](../../docs/history/entries/2026-10-21-02-tools-catalog-icons.json)；版本：未发布。

- 全面梳理 37 个功能：普通文字指令 57 → 29，清除同功能中英文重复名称；保留全部功能码及文本、图片、文件、窗口匹配约束。按 13 类整理，录屏、区域录屏和停止录屏同组，图片处理与网页快开等同样归类。
- 设置所有指令与插件详情共用分组函数，指令菜单仍传递原功能码；分类名参与搜索。每项功能采用独立 Lucide 图形与本地 128px PNG，固定来源提交，保留原始 SVG、完整许可及逐项配色清单。
- 可见工具正文打开时更新宿主任务栏图标、标题与身份，退出和分离后恢复搜索面板。补齐分离、自动分离、便签、悬浮图片、图片标记、窗口信息及录屏控制条图标；临时选区、倒计时和效果覆盖层继续不占任务栏。
- 同步工具开发原则、工具清单、Bug 台账和 tools-catalog 回归组；保留本来已有的未提交改动，未提交、push、云端构建或 release。
- 按用户补充要求，将语义去重、唯一中文命名、分类保留原指令身份、免费图标许可/来源/本地资源、专属图形、可见窗口任务栏及验证要求写入工具开发必读；根 AGENTS.md 和维护必读建立强制关联。

- 验证：tools-catalog 回归单测 6 文件 42 项通过，.artifacts/runs/2026-10-21T03-46-59-044Z-unit；覆盖分组保持原成员身份、筛选与第三方不误合并、指令排序、宿主启动和旧默认配置保留。
- 验证：新增 E2E 夹具先修正 Windows PowerShell 编码与 UIntPtr 参数、Electron 没有 isSkipTaskbar getter（改为观察实际 setter）及测试误取退出中的旧页面；失败归档保留，不表述为首次全绿。
- 验证：最终完整相关源码 E2E 4 项通过，.artifacts/runs/2026-10-21T03-47-12-840Z-e2e：宿主冷热启动/单例/分离、工具分类和全部正文/独立窗口、生命周期、实际原生录屏/网页快开。均使用 preview-main.cjs、源码服务器和隔离数据，无成品 E2E。
- 验证：进一步补充实际 setIcon 像素比对后，tools-catalog 与 tools-recorder-web 两项再通过，.artifacts/runs/2026-10-21T03-50-47-592Z-e2e。20 个窗口全部通过对应功能图标、Windows WM_GETICON 原生句柄和真实任务栏 setter 检查；另验证实际录制控制条。分组内单条禁用/恢复不影响同组、图片和文件匹配保留；直接切换旧页关闭、宿主分离后恢复搜索任务栏、独立图片/便签隐藏后销毁。
- 验证：38 张本地 PNG（37 功能及工具总图标）均为 128×128，像素哈希全部不同；固定 Lucide 提交 c29c276f16590cf017126671535ad8c792be64d8，保留原始 SVG 和完整许可。已查看图标总览及稳定插件正文截图；证据 .artifacts/reviews/tools-catalog-2026-10-21。
- 验证：Node 与设置类型检查、修改范围 ESLint 零错误零警告、git diff --check 通过；pnpm build 完成 Node/Web/设置类型检查、设置/工具/宿主与 preload 编译。既有设置组件循环重导出、宿主静态/动态导入分块和 pnpm 配置兼容提示仍保留；未执行 electron-builder/build:unpack。
- 验证：pnpm preview:sync 已同步 1.1.0，470 个配置及插件文件前后校验一致；回退资源 .artifacts/backups/preview-sync/update-1792554733856/previous-resources，数据校验在同目录 preservation.json。pnpm test:preview:resources 通过，核对 87 个程序资源、234 个内置插件文件和 1676 个媒体运行库文件。
- 验证：收尾运行 pnpm maintain、pnpm maintain:check 和 git diff --check；不提交配置、插件、备份、截图、探针或日志。

## 2026-10-21 · 按用户原录屏插件重做布局交互，媒体默认输出源目录并精简文件搜索设置

记录：[recorder-reference-and-source-output](../../docs/history/entries/2026-10-21-01-recorder-reference-output.json)；版本：未发布。

- 重新在隔离渲染器对照用户录频助手 2.1.0，不执行原 preload、不开外部账号。替换上一版录屏页面和区域选择器：全屏单列大图、窗口图标列表、横排声音/操作、3–9 秒分段及中心数字倒计时；区域按钮直接进入真实鼠标所在屏幕的全屏可调整选区，支持八方向、宽高、键盘微调、显式确认和取消。
- 设置改为原版式右抽屉、系统/自定义存储目录、质量、左右键独立颜色与 Emoji 卡片/恢复、屏幕取色、五种键帽与九宫格位置；实际效果与预览一致，声音勾选检查设备且不持有流。保留统一系统字体、绿色、明暗与圆角控制条。自动命名保存，停止等待封装后定位文件；宿主真正退出只保存，启动、取消和停止等待完整准备链及资源清理。
- 图片与视频输出方式各自保存，默认源文件同级，多目录逐项分别输出，合并归首项，剪贴板图片回退下载目录。自定义路径保留可切换；源模式不显示无效的自定义路径，减少误解。各输出卷暂存目录由宿主登记准备 Promise 并统一清理，排他发布不覆盖，非硬链接文件系统回退排他复制。
- 文件搜索移除命名实例和通用权限说明输入块，默认自动连接常用实例，旧命名配置只读兼容回退；正则和大小写改为独立搜索方式、说明示例和持久化。更新工具开发规范、媒体/录屏文档、Bug 台账与 recorder-reference 回归组。保留已有未提交内容，没有提交、push、云端构建或 release。

- 验证：单测 6 文件 35 项通过，.artifacts/runs/2026-10-21T02-39-39-264Z-unit。包括真实媒体编码、非硬链接排他复制、Everything Unicode/标志/分页、查询组装、录屏避让、依赖树及预览核验逻辑。
- 验证：源码 E2E 先后修正多屏夹具选择、误用不存在的 uiohook 鼠标接口及外部失焦干扰扫码；保留失败归档。区域效果刻意录入的键帽与输入法候选使纯色阈值不成立，改为聚焦专属纯色窗口按 Shift，并等待键帽退场后核对控制条排除。新增剪贴板测试另修正 output 元素隐含 status 导致的定位歧义。没有把这些失败写成一次全绿。
- 验证：最终录屏区域、文件搜索/相邻工具和原生录屏/网页 3 项通过，.artifacts/runs/2026-10-21T02-56-58-036Z-e2e；界面和生命周期在 .artifacts/runs/2026-10-21T02-53-43-461Z-e2e 中通过，其余录屏项后续独立复核。完整启动和停止覆盖自动保存、确认/取消、捕获进程与效果窗口/输入订阅释放。
- 验证：媒体 E2E 新增多目录同级输出、合并首项、图片/视频独立设置、同级编码暂存区出现后取消和剪贴板下载回退；并检查原版来源布局、设备缺失提示、设置卡片/颜色/Emoji/九位置、明暗主题。最终补充及收紧输出设置复核通过，.artifacts/runs/2026-10-21T03-05-10-819Z-e2e。截图直接捕获稳定插件 WebContentsView，并查看对照，留存 .artifacts/reviews/recorder-reference-2026-10-21。
- 验证：修改范围 ESLint 零错误零警告，Node 类型检查、Vue 模板检查及 git diff --check 通过。pnpm build 成功，包含 Node/Web/设置类型检查和全部编译；最后收紧输出目录设置后 pnpm build:tools 通过。既有循环重导出、静态/动态分块和 pnpm 配置兼容提示仍保留，未执行 electron-builder/build:unpack。
- 验证：pnpm preview:sync 完成，更新免安装预览 1.1.0，467 个配置及插件文件前后校验一致；备份与校验清单位于 .artifacts/backups/preview-sync/update-1792552103610。pnpm test:preview:resources 通过，核对 87 个程序资源、156 个内置插件文件和 1676 个媒体运行库文件。预览 Electron 的隔离媒体探针 6 项通过，证据 .artifacts/probes/media-runtime-1792552287762/result.json。
- 验证：收尾执行 pnpm maintain、pnpm maintain:check 和 git diff --check。

## 2026-10-20 · 研究用户提供的三个插件，移植图片与视频批量处理并完善录屏

记录：[media-tools-asar-port](../../docs/history/entries/2026-10-20-11-media-tools-port.json)；版本：未发布。

- 对照用户提供的录频助手 2.1.0、图片批量处理 2.2.5、视频批量处理 1.2.0 研究布局与实际依赖；新建图片/视频批处理子组件，左侧功能、中间参数、右侧文件队列，统一系统字体、绿色强调色与明暗主题，不重复宿主标题。增加图片文件夹、手动裁剪、合并直达入口及文件/图片匹配。
- 图片处理接入 Sharp、PDFKit 和用户提供的 x64 GIF 编码器，支持压缩、九种输出格式、尺寸、裁剪、旋转/翻转、水印、圆角、边框/填充和图片/PDF/GIF 合并。视频通过所属 FFmpeg 支持压缩、截取、比例裁剪、格式、动图、水印、尺寸、封面、倍速、翻转/旋转、合并、音轨和提帧。原文件保留，同名结果独占发布并自动编号，逐项提示错误，可取消。
- 媒体读取和处理使用按次 Electron Node 工作进程，读取随前台退出取消，确认批次登记完整必要任务。取消、超时或宿主真正退出等待所属进程树结束后清理本次暂存目录，不停止全局剪贴板，不读外部插件配置。
- 录屏更新为用户提供的 2.1.0 六参数引擎，补质量、存储和点击/按键效果设置及区域/停止快捷入口；输入效果复用宿主已有全局输入管理器的专属订阅。按最新要求控制条改为 12px 圆角矩形、原生透明四角并适配明暗，保留拖动、停止、录区避让与首次显示前的捕获排除。
- 修复新增子组件遗漏宿主视图白名单导致不显示，补齐首帧高度；开发文档加入入口四处登记和真实宿主验证要求。记录三份 ASAR/原生文件哈希与许可来源，新增 media-tools 文档、Bug 台账和回归组。生产依赖完整版本树进入免安装物理展开及逐文件核验。保留既有未提交修改，未提交、push、云端构建或 release。

- 验证：专项单测最终 4 文件 30 项通过，归档 .artifacts/runs/2026-10-20T16-12-40-759Z-unit。实际编码九种图片格式、压缩大小边界、图片像素/几何、PDF/GIF、视频水印像素、封面、音轨替换、混合尺寸/缺音轨合并和取消；验证非覆盖发布与生产依赖树展开。较早测试失败和修正保留在 runs，不覆盖失败证据。
- 验证：源码 E2E 首轮发现宿主白名单遗漏；后续发现并修正 Vue 清空事件模板解析问题。测试夹具修正原生目录对话框 async API、插件 outPlugin 调用作用域及纯色底图被无关桌面窗口遮挡问题。media-batch 独立通过 .artifacts/runs/2026-10-20T16-05-29-642Z-e2e；最终组合 .artifacts/runs/2026-10-20T16-12-30-423Z-e2e 为 3 通过 1 失败，图片/视频、生命周期、录屏/网页均通过，新增透明断言误将仅返回 RGB 的 getBackgroundColor 当含 alpha，按本地 Electron 类型说明改为直接检查捕获位图 alpha；补充键盘效果测试另修正主进程裸 require 的解析上下文。最终 recorder-overlay 独立复核通过 .artifacts/runs/2026-10-20T16-16-16-230Z-e2e，圆角 12px、角像素 alpha=0、原生按键显示、效果窗口关闭与专属订阅释放全部通过。解码视频 578×358、底图绿色比例 1、洋红控制条比例 0。保留失败归档，不表述为组合一次全绿。所有 E2E 从源码和隔离数据启动，未为 E2E 打包。
- 验证：修改范围 ESLint 零错误零警告，git diff --check 通过。pnpm build 成功，包含 Node/Web/设置类型检查、设置与工具构建及宿主编译；已有设置循环重导出和宿主静态/动态混用提示仍存在，未改无关构建策略；未执行 electron-builder/build:unpack。
- 验证：pnpm preview:sync 同步 1.1.0，86 个程序文件（含 package.json），458 个 data/legacy 文件前后哈希完全一致；备份 .artifacts/backups/preview-sync/update-1792512518240/previous-resources，同目录 preservation.json。只读资源核验通过：85 运行时、156 内置插件、1676 媒体依赖文件。
- 验证：同步后使用成品自己的 Electron Node 和物理工作脚本执行六个合成媒体探针：图片缩放、PDF、GIF、BMP 转换与读取，以及视频缩放均成功，验证依赖从 app.asar 完整解析；证据 .artifacts/probes/media-runtime-1792512648302/result.json。未启动产品界面，未读取/写入预览配置或用户图片。
- 验证：最终 pnpm maintain 与 pnpm maintain:check 刷新并检查历史、Bug 和项目索引；未改预览数据、未启动产品界面。

## 2026-10-20 · 修复 Google Lens 浏览器结果上传失败与录屏控制条进入画面

记录：[lens-result-and-recorder-overlay](../../docs/history/entries/2026-10-20-10-lens-recorder-followup.json)；版本：未发布。

- 根据用户确认的浏览器上传失败，复现应用会话返回的 Lens 地址在独立浏览器缺少图片和结果；修正上轮仅验证重定向的验收表述。Lens 改由默认浏览器直接提交一次性内存 JPEG 表单，使用随机回环端口和路径、无同源权限的 CSP sandbox、nonce、无缓存/无来源策略和限定 Google 的提交与跳转；不保存临时图片、不使用图床，不保活工具视图。
- 一次性页面完整送达后关闭所属服务；浏览器启动失败、取消、连接中断及 60 秒未领取统一清理。Bing 保留已验证的 ClientRequest 重定向方式，搜索图片的校验、缩放和 JPEG 编码共用。
- 录屏控制条在首次显示前设置系统排除捕获；区域模式按全局 DIP 坐标依次避让到下、上、侧面及其他显示器，覆盖负坐标工作区。全屏或用户拖入选区仍保留系统保护，不改变原录制进程和停止收尾链。
- 工具子组件开发原则、录屏说明和工具模块文档补齐浏览器完整会话交接、临时资源释放和视频像素验证要求；同步 Bug 台账与 recorder-web 回归分组。保留已有未提交改动，不 push、不云端构建、不发布 release。

- 验证：新增 Lens 交接与录屏布局单测，专项 3 文件 13 项通过，归档 .artifacts/runs/2026-10-20T14-52-13-841Z-unit；最终 recorder-web 单测分组 6 文件 45 项通过，归档 .artifacts/runs/2026-10-20T14-56-35-408Z-unit。覆盖领取协议、JPEG 内容、CSP、失败/取消/超时端口回收和布局边界，以及相邻迁移与预览资源逻辑。
- 验证：源码 E2E 首轮 3 项通过、1 项失败，归档 .artifacts/runs/2026-10-20T14-52-45-028Z-e2e。录屏实际区域视频、原生进程清理、网页快开及工具生命周期均通过；Lens 已完成表单提交和图片解码，失败来自自定义 protocol Request 不携带 Origin，而断言只接受字符串 null。修正测试边界后 Lens 独立复核通过，归档 .artifacts/runs/2026-10-20T14-56-08-139Z-e2e；保留首轮失败，不写成一次完整运行全绿。E2E 均使用源码和隔离数据，未为测试打包。
- 验证：真实区域录制将洋红控制条强制移入绿色录区，解码 MP4 得到 578×358、绿色比例 0.9960468577835341、洋红比例 0；初始位置也验证在选区外。当前桌面验证系统排除真实生效，不只检查 API 标志。
- 验证：真实联网使用生产 launchWebQuickOpen 和本机生成的 640×400 彩色网格；由替代 shell.openExternal 的独立无持久化 Chromium 会话领取表单并直接上传，Google 结果页显示 640×400 原图和实际搜索内容。未上传用户图片。已查看截图，证据 .artifacts/reviews/lens-recorder-2026-10-20，不能把网络替身 E2E 或单纯跳转当作外网验收。
- 验证：pnpm typecheck:node、修改范围 ESLint 和 git diff --check 通过；pnpm build 成功，含 Node/Web/设置类型检查、设置与工具及宿主编译。保留已有设置组件循环重导出等提示，未调整无关构建策略；未执行 electron-builder 或 build:unpack。
- 验证：pnpm preview:sync 已同步 1.1.0，更新 77 个程序文件（含 package.json），458 个 data/legacy 文件同步前后 SHA-256 一致；pnpm test:preview:resources 只读核验 76 个运行时文件、154 个内置插件文件一致。保留 .artifacts/backups/preview-sync/update-1792508330474/previous-resources 与同目录 preservation.json，未启动成品。
- 验证：收尾执行 pnpm maintain 与 pnpm maintain:check，生成变更、故障和项目索引；不提交配置、插件、备份、日志、截图或探针。

## 2026-10-20 · 重命名预览校验与清晰提示、文件搜索设置修复、新增内置录屏及网页快开

记录：[recorder-web-search-and-tool-refinements](../../docs/history/entries/2026-10-20-09-recorder-web-search.json)；版本：未发布。

- 重命名主按钮改为执行重命名；预览增加逐行名称、重复目标、既有目标、父子混合和源文件身份检查，8 路有界并发、去抖与迟到结果隔离，提供刷新；事务仍重新校验并支持回滚与撤销，无二次确认。
- 模型未配置等状态消息进入独立布局并使用不透明 --bg-elevated 明暗背景，避免叠字；收紧规则栏，保留预览列表可读空间。
- 文件搜索补齐 FinderIcon 导入和可见设置文字，抽屉只保留一个关闭按钮；整理分类响应式网格、连接选项和复选框尺寸，增加焦点及 Esc。
- 移植指定 screen-recorder 2.0.1 的 Windows x64 原生录制引擎，来源提交 af6dc6df9bae6dc61022dabeb3a1d0c54e6de8f2、MIT 许可保留。统一 Vue 界面提供全屏/窗口/区域、系统声音/麦克风/鼠标及倒计时。录制由独立可见控制条和隔离工作进程持有，停止等待原生捕获与工作进程退出后发布 MP4，异常保留可恢复文件。启动等待首个输出再计时，避免编码器尚未开始就提前停止导致空文件。
- 新增网页快开网站配置，以及文本搜索/以图搜图匹配指令。多个启用项使用独立紧凑二级菜单，取消和失焦销毁；文字编码进网址模板，图片上传 Bing 或 Google Lens 并在默认浏览器打开结果。使用 Electron ClientRequest 捕获重定向，避免 net.fetch manual 模式拒绝跳转；无图片缓存或图床。
- 旧网页快开迁移逻辑明确保留新增的两个固定匹配功能码，避免重启时删除其固定项和使用统计；预览同步与核验把录屏 exe 纳入必须物理展开的资源。
- 更新工具开发原则、模块说明、Bug 台账和 recorder-web 回归分组；保留已有未提交工作、配置和插件，不 push、不云端构建、不发布 release。

- 验证：全量单测 83 文件 596 项通过，归档 .artifacts/runs/2026-10-20T13-32-11-080Z-unit；随后迁移专项新增保留固定指令用例，6 项通过，归档 .artifacts/runs/2026-10-20T13-34-13-972Z-unit。
- 验证：录屏资源展开和网页请求单测专项 15 项通过，归档 .artifacts/runs/2026-10-20T13-46-48-597Z-unit；更换 Electron 请求方式后网页专项 4 项通过。
- 验证：完整源码 E2E 首轮 16 通过、1 跳过、1 失败，归档 .artifacts/runs/2026-10-20T13-32-53-015Z-e2e；失败确认录制进程已启动但编码器尚未输出，过早停止未生成 MP4，改为等待输出后计时。此前和后续专项保留全部失败与修复证据，不把失败计为通过。
- 验证：补验真实 Electron 联网时发现 net.fetch redirect:manual 报 Redirect was cancelled，改用 ClientRequest redirect 事件并立即关闭请求。用本机生成的 32×32 纯色图片调用实际生产上传函数，Bing 返回 www.bing.com/images/search，Google Lens 返回 www.google.com/search，证据 .artifacts/probes/recorder-web-network.json；未上传用户图片。
- 验证：最终网页快开/录屏源码专项通过，归档 .artifacts/runs/2026-10-20T13-51-18-382Z-e2e；实际点击二级菜单、验证两个匹配入口、MP4 和两级进程清理、倒计时及区域取消。Windows 菜单请求宽度 250，实际页面客户区 254，紧凑宽度断言允许 260；不套用超级面板的固定宽度断言。
- 验证：最终全量单测 83 文件 598 项通过，归档 .artifacts/runs/2026-10-20T13-53-16-069Z-unit；包含新增迁移保留与 exe 解包用例。类型检查、修改范围 ESLint（无错误）和 runtime 脚本语法检查通过，git diff --check 通过。
- 验证：最终完整源码 E2E 16 通过、1 跳过、1 原生截图工具栏点击超时，归档 .artifacts/runs/2026-10-20T13-53-05-634Z-e2e；新工具、重命名、搜索设置及生命周期均通过。原生截图未改代码单独复核通过，归档 .artifacts/runs/2026-10-20T13-59-38-493Z-e2e。不能将跨运行合并结果写成一次完整运行全绿；保留整轮失败和 trace。跳过项为缺少真实离线模型归档。
- 验证：已查看重命名模型提示、文件搜索设置、网页快开明暗及录屏正文截图；稳定截图等候抽屉过渡完成，截图直接来自工具 WebContentsView，留存 .artifacts/reviews/recorder-web-2026-10-20。
- 验证：pnpm build 编译成功，包含类型检查、设置、工具、宿主和 preload；未执行 electron-builder 或 build:unpack，E2E 均使用源码。保留既有设置循环重导出等构建提示，未借本轮改动调整无关构建策略。
- 验证：pnpm preview:sync 成功同步 1.1.0，更新 77 个程序文件（含 package.json），453 个 data/legacy 文件前后 SHA-256 一致。pnpm test:preview:resources 只读核验 76 个运行时文件及 154 个内置插件文件一致，包含新原生 exe 的物理展开。保留回滚 .artifacts/backups/preview-sync/update-1792504944574/previous-resources，数据证据同目录 preservation.json。
- 验证：pnpm maintain 与 pnpm maintain:check 完成；源码和免安装交付分开验证，未启动成品替用户操作，未 push、未云端构建、未 release。

## 2026-10-20 · 恢复窄版面板、上次使用置首、切换退役旧页面，重命名取消二次确认并修复图标

记录：[panel-ranking-and-tool-switch](../../docs/history/entries/2026-10-20-08-panel-ranking-and-switch.json)；版本：未发布。

- 根据用户确认隐藏匹配指令的描述，仅显示名称并收紧图标和行间距；恢复初始 250×400 默认尺寸，内容高度限于 250–400，宽度不大于高度。每次调整或复用均显式使用逻辑宽度，不继承异常旧宽度。
- 匹配候选中最近使用的一项固定首位，其余按真实频次降序，同频次按最近时间再保持稳定顺序；不再以频次封顶和近期权重竞争首位。插件统计按路径与功能码识别，显示别名不丢失使用记录。超级面板先等待最新统计，并对合并后的结果统一排序。
- 重命名执行按钮使用 SVG 圆与三角形，三角形几何中心与圆心重合，不依赖字体三角字符的基线和字面框。
- 确认同工具插件路径的子组件切换此前复用同一 WebContents，绕过整页退役；现于占位/显示前移除旧工具，撤销可见性、退出缓存、释放前台，必要任务收尾后关闭旧 WebContents。保留同一文本指令的无操作重入及第三方插件缓存/分离单例行为。
- 按用户后续要求取消重命名二次确认：点击时锁定计划快照，在同一必要任务中校验并直接执行；防重复提交，冲突阻止、失败回滚及本次撤销保留。删除确认状态、暂存计划和弹层样式。
- 保留本轮开始时已有未提交工作，未 push、未云端构建、未发布 release，未重置配置或插件。

- 验证：排序与生命周期单测 34 项通过，归档 .artifacts/runs/2026-10-20T11-59-55-442Z-unit。首次类型检查发现持久化功能码可为 null，补齐参数后 pnpm typecheck 通过。
- 验证：pnpm test 全量单测：82 文件 591 项通过，归档 .artifacts/runs/2026-10-20T12-07-44-778Z-unit。
- 验证：源码专项：plugin-host-regressions 通过；super-panel-selection 在 .artifacts/runs/2026-10-20T12-04-35-290Z-e2e 中通过；最终 tools-expanded（单击、冲突与撤销）及 tools-lifecycle（直接切换、有保存任务）2 项通过，归档 .artifacts/runs/2026-10-20T12-07-32-481Z-e2e。
- 验证：保留失败证据：.artifacts/runs/2026-10-20T12-01-02-722Z-e2e 初次窗口断言只容忍 1px，但实际 Windows 客户区为 252px；改为 2px 并继续验证 20 次请求完全稳定。生命周期用例原先只按共享 URL 选页，曾误选尚在导航或退役的扫码页；改为等待本次剪贴板正文，不以额外延时掩盖。相关失败记录均保留。
- 验证：最终 pnpm test:e2e 完整源码回归：16 项通过、1 项因缺少真实离线模型归档跳过，归档 .artifacts/runs/2026-10-20T12-09-31-887Z-e2e。未为 E2E 打包，测试结束无隔离 Electron 进程遗留。
- 验证：pnpm build 编译交付资源成功，包含宿主、preload、设置与工具；未运行 electron-builder 或 build:unpack。保留设置循环重导出、工具静态 highlight 脚本的既有构建提示。修改范围 ESLint 无错误，git diff --check 通过。
- 验证：用户从托盘退出预览后，pnpm preview:sync 成功替换 64 个程序文件（含 package.json）；450 个 data/legacy 文件前后 SHA-256 相同。pnpm test:preview:resources 只读核验 63 个运行时文件和 150 个内置插件文件一致。实际截图已查看并留存 .artifacts/reviews/panel-switch-2026-10-20。

## 2026-10-20 · 对齐剪贴板与 OCR 的系统字体和绿色主题，重命名界面统一配色，二维码改为方正双栏并固化开发要求

记录：[tools-visual-consistency](../../docs/history/entries/2026-10-20-07-tools-visual-consistency.json)；版本：未发布。

- 抽出工具共用系统字体变量，剪贴板、OCR、utility 页面与重命名复用；文件名和手动编辑不再使用上游等宽字体。
- 重命名主题接入工具现有强调色、文本、背景与边框变量，默认绿色，移除上游蓝色主题、焦点及阴影；保留用户宿主主题注入和错误/警告语义色。
- 二维码空态、扫描中与结果态均为左图右结果等宽双栏；图片充分占用左栏并保持比例，右栏结果独立滚动，主窗口按宽度计算有界高度尽量方正，首帧同步更新。窄窗可堆叠，宽度监听随会话释放。
- 工具子组件开发要求补充字体、默认绿色、语义色、明暗模式、紧凑间距、图片双栏、稳定窗口与可访问性要求，并明确实际正文截图和视觉验收。
- 保留本轮开始时已有未提交工作；不 push、不云端构建、不发布 release，不修改用户配置与已安装插件。

- 验证：pnpm test:e2e tests/e2e/tools-expanded.spec.ts tests/e2e/builtin-providers.spec.ts tests/e2e/tools-clipboard.spec.ts tests/e2e/tools-lifecycle.spec.ts：4 项通过，归档 .artifacts/runs/2026-10-20T10-45-23-898Z-e2e。全部直接运行源码且使用隔离数据，未为 E2E 打包。
- 验证：真实二维码 Worker 解码、完整文本复制、HTTP(S) 打开通过；图像实际展示宽度超过左栏 85%，双栏对齐且无横向溢出，宿主宽高比小于 1.35。空态与结果态均截取实际插件视图，明暗截图已人工查看。
- 验证：重命名文件名、编号输入和手动编辑的计算字体与剪贴板一致，默认选中及执行按钮为绿色；深色正文可读，实际规则预览、执行、撤销及无效名称阻止继续通过。
- 验证：pnpm typecheck、本轮改动范围 ESLint 及 git diff --check 通过。
- 验证：pnpm build 交付资源编译成功（含类型检查、设置/工具及宿主），未执行 electron-builder 或 build:unpack。设置页原有循环重导出和工具静态 highlight 脚本构建提示仍存在，本轮未改其实现。
- 验证：pnpm test:regressions tools-visual --list 正确选择 4 个源码 E2E 文件；审阅截图留存 .artifacts/reviews/tools-visual-2026-10-20。
- 验证：用户从托盘退出预览后，pnpm preview:sync 成功替换 64 个程序文件（含 package.json）；436 个 data/legacy 文件前后 SHA-256 完全一致。只读 pnpm test:preview:resources 验证 63 个运行时资源与 150 个内置插件文件一致。测试结束无隔离 Electron 实例遗留。

## 2026-10-20 · 逐项复查工具优化，直接复用 batch-rename 界面、压紧解散文件夹，修复窗口尺寸遗漏与主进程 EPIPE 弹窗

记录：[tools-review-ui-and-window-behavior](../../docs/history/entries/2026-10-20-06-tools-review.json)；版本：未发布。

- 直接复用 batch-rename 提交 af6dc6df9bae6dc61022dabeb3a1d0c54e6de8f2 的编号卡片、替换/插入/手动/智能面板、图标与底部操作栏，保留 MIT 许可；六个标签按用户顺序排列。
- 重命名双列预览明确原名/新名，手动页行内编辑并校验非法名称；虚拟列表仅在条目集合或顺序变化时归零，编辑不会跳回首行。规则清理用四个紧凑分组，AI 模型仅进入智能页才查询；保留 Worker、执行检查、事务回滚及撤销。 清理配置区按当前分组自然高度收紧；无变化使用中性状态，与待改名及错误区分。
- 解散文件夹删除重复拖放占位与选择块，目录栏和模式/冲突策略压紧为两行；不再展示标题或介绍。目录解散、历史与撤销经过实际临时文件验证。
- 二维码以紧凑入口、固定最大缩略图和结果双栏减少留白，避免用 vh 造成窗口越测越高；二维码、解散目录及重命名冷启动和缓存恢复时直接使用目标高度。
- 浮窗成功入口不再渲染大标题、介绍或重试页；保留 mainHide 与转交完成后入口释放。 App 改为按需加载当前工具组件，避免扫码入口先解析全部工具；只加载组件定义，不缓存退出的实例。
- 便签拖动中暂停不贴靠，释放即收起且悬停不展开；标签可沿边移动并同步恢复位置，点击或拖离解除，拖出本次释放不会再贴回。贴靠开关同步全部便签，正文字号保留 12–32。
- 贴靠动画调整为 200ms 缓出；标签去空格、零字距、upright 使数字直立紧凑；解除拖出直接接续纸张拖动。
- 修复图片连续缩小时旧画布滚动条造成的透明区域：画布按百分比铺满窗口；单边缩放等比跟随，拖动固定最近缩放的逻辑尺寸，避免 Windows 非整数 DPI 下 getBounds/setPosition 的逐次尺寸增长。
- 超级面板补齐此前遗漏的宿主 preload 尺寸接口，按自然内容高度伸缩至 84–420 DIP；头部拖动及返回按钮 no-drag 保持可用。
- 使用频次与最近使用统一排序，最近七天按精确时间连续衰减，补上同一天使用先后的区分。复制名称（文件及目录）和复制路径的文本历史及 mainHide 重新验收。
- 针对用户新截图的 electron-log EPIPE，安装/免安装模式关闭控制台通道；开发方式同步/异步断管只停用控制台，保留文件日志与订阅，其他异常保持抛出。新增真实关闭管道的源码 E2E。
- 预览同步遇到旧原生模块哈希残留导致的校验失败，发生在切换资源之前；重建当前展开清单，排除失效 out 哈希但保留依赖完整性校验，并清理私有暂存中的旧 out。实际重新同步成功。
- 保留开始时的全部未提交工作；本轮未 push、未云端构建、未发布 release、未重置配置或插件。

- 验证：最终全量单测 pnpm test：82 个文件 586 项通过，归档 .artifacts/runs/2026-10-20T08-59-55-784Z-unit。
- 验证：主进程与渲染器类型检查通过；本轮修改范围 ESLint 无错误。
- 验证：源码 E2E 先后暴露真实画布滚动条留白、面板 preload 漏接及移动 DPI 尺寸增长，已逐项修复并通过专项。首轮失败与修复后日志均由测试入口归档。
- 验证：pnpm test:e2e 完整源码验证：16 通过、1 跳过（未提供真实离线模型归档），归档 .artifacts/runs/2026-10-20T09-07-45-115Z-e2e。之后的最终界面收紧与组件按需加载，重命名/二维码/浮窗/文件搜索、解散文件夹及生命周期 3 项专项通过（.artifacts/runs/2026-10-20T09-22-46-826Z-e2e）；识别工具与冷启动/分离宿主另 2 项通过（.artifacts/runs/2026-10-20T09-24-39-228Z-e2e）。
- 验证：确认并正常退出一个父进程已结束的旧隔离测试实例（临时 ztools-folder-break 数据目录），先停用断开的控制台；未退出用户免安装实例或改动真实数据。
- 验证：此前完整回归包含一次长截图高度不足的失败；保留失败证据 .artifacts/runs/2026-10-20T08-48-44-036Z-e2e，未修改截图实现，专项复验及最终完整回归均通过，不把偶发失败隐藏或归入 EPIPE 的已证实根因。
- 验证：pnpm build 编译交付资源成功，含宿主、宿主 preload、设置及工具分块；源码 E2E 不依赖这些编译产物，未执行 electron-builder 或 build:unpack。构建保留设置页既有循环重导出分块警告，本轮未修改设置模块。
- 验证：新版插件视图截图留存 .artifacts/reviews/tools-2026-10-20（直接 WebContentsView 捕获，未拼接宿主）。
- 验证：预览同步器补充新旧哈希替换及缺失依赖回归，portablePreviewResources 10 项通过，归档 .artifacts/runs/2026-10-20T10-30-41-327Z-unit。
- 验证：pnpm preview:sync 成功：64 个程序文件比对（含 package.json）；433 个 data/legacy 文件 SHA-256 前后完全一致。只读 pnpm test:preview:resources 通过：63 个运行时文件及 150 个内置插件文件一致。

## 2026-10-20 · 便签字号与贴靠交互重做、图片悬浮尺寸跟随、重命名预览重做、指令使用热度排序

记录：[note-dock-interaction-and-command-ranking](../../docs/history/entries/2026-10-20-05-note-dock-and-ranking.json)；版本：未发布。

- 便签选项新增字号设置（12–32 像素），只影响当前窗口正文，不写入用户配置。
- 图片悬浮窗口尺寸按原图比例锁定：缩小高度跟随图片、放大不超过原图，拖动只保留原点不再还原旧尺寸；悬浮窗口禁用原生边缘缩放，缩放统一走页面手柄。
- 便签贴靠改为拖动释放即收起，指针停在色签上不再自动展开；点击色签或把色签拖离边缘才解除贴靠，解除后需再次拖动才会重新贴边。
- 收起后的色签可以沿所属边缘自由拖动，位置不再由宿主固定分配；标签在垂直边缘使用 18×80、水平边缘使用 88×18。
- 贴靠与解除改为分帧缓出过渡（150ms），色签与正文增加淡入动画，贴靠过程更顺滑。
- 竖排色签去掉“便签 1”里的空格并把字距收紧到 1 像素，标签与编号之间不再出现大间距。
- 匹配指令列表按使用频次与最近使用排序：新增 calculateUsageBoost（频次最多 120、最近使用最多 180 并按天衰减），接入文本搜索排序与图片/文件/文本/窗口匹配列表，启动指令后强制刷新统计。
- 文件批量重命名预览区按上游 batch-rename 重做：卡片式“原名 → 新名”行、状态徽标（待改名/无变化/错误）、行内改名、还原与移除、全选与已选计数、筛选框、有界滚动提示，底部按左右分组排列操作。
- 重命名、二维码扫描、解散文件夹三个子组件不再自带标题与说明文字，正文直接进入控件。
- 修复超级面板头部拖动区域吞掉左上角“返回固定列表”按钮点击：标题按钮补 no-drag。
- 修复源码 E2E 与源码预览在 Electron 系 IDE 终端下误判打包环境：启动被测 Electron 前清除宿主残留的 ELECTRON_FORCE_IS_PACKAGED（连同 ELECTRON_RUN_AS_NODE），避免内置插件与原生资源按 app.asar.unpacked 解析。

- 验证：仅验证本轮改动与相关回归，没有为验证打包应用。
- 验证：node scripts/run-tests.cjs unit：81 个文件 580 项通过（含 calculateUsageBoost 与指令使用统计键、贴合与图片比例、贴靠状态机用例）；归档 .artifacts/runs/2026-10-20T07-22-36-036Z-unit。
- 验证：node scripts/run-tests.cjs e2e：全量源码 E2E 15 通过 1 跳过（4.9 分钟），覆盖 floating-pointer、super-panel-selection、tools-polish、tools-expanded、tools-folder-break、tools-copy-commands、tools-clipboard、tools-screenshot、tools-lifecycle、builtin-providers、local-edition、plugin-host-regressions 等；归档 .artifacts/runs/2026-10-20T07-17-29-909Z-e2e。
- 验证：floatingPointer 单测 9 项通过：四边识别与拖动释放收起、指针停留不展开、点击解除贴靠、色签沿边缘拖动与拖离解除、图片窗口比例锁定与拖动保持尺寸、贴靠开关。
- 验证：floating-pointer 源码 E2E 通过：系统鼠标把便签拖到边缘后释放即收起、指针停在色签不展开、拖动色签改变位置、点击色签解除贴靠并保留纸张尺寸与正文，图片正文进入后按钮显示并真实点击关闭。
- 验证：tools-expanded 源码 E2E 通过：二维码、重命名插入规则→检查并重命名→确认执行→撤销、便签与悬浮窗口、mainHide 与入口退役、本地搜索；tools-polish 通过贴靠登记与解除、便签字号 16/22、本地搜索 Finder 布局；super-panel-selection 通过返回按钮可点击断言。
- 验证：node_modules/.bin/tsc --noEmit -p tsconfig.node.json 与 node_modules/.bin/vue-tsc --noEmit -p tsconfig.web.json 通过；vite build internal-plugins/system 与 electron-vite build 成功。
- 验证：宿主环境修复前后对比：同一终端下全量 E2E 从 13 失败 2 通过变为 15 通过 1 跳过；探针确认内置插件路径回到 internal-plugins/<name>/public。

## 2026-10-20 · 便签贴靠手感与开关、入口页面闪现、二维码扫描、重命名与解散文件夹、复制名称与复制路径、超级面板自适应

记录：[tools-commands-panel-and-rename](../../docs/history/entries/2026-10-20-04-tools-commands-panel.json)；版本：未发布。

- 便签拖动释放后宿主在尺寸稳定时立即贴靠，不再要求指针离开便签；释放位置仍在色签上时保持收起，指针离开后重新进入才展开，指针已在别处则照常响应悬停。
- 便签选项新增贴靠开关，作用于本次运行的整组便签；关闭时解除已有贴靠并恢复完整纸张，不写入用户配置。
- 竖排收起色签的文字使用 text-orientation: upright，编号不再横躺。
- 只开独立窗口的子组件（便签、悬浮内容、图片标记）声明 mainHide，面板或快捷键启动不唤出宿主窗口；入口转交完成后主动隐藏宿主窗口并按内容收紧高度，去除闪出的入口页面。
- 二维码扫描重做紧凑界面并按实测正文高度请求 setExpendHeight，去掉固定高度留下的大片空白。
- 纯系统指令（复制路径、复制名称、前往文件夹、取色等）声明 mainHide，从超级面板触发不再闪出宿主窗口。
- 新增匹配指令“复制名称”，文件与文件夹均能匹配，复制末级名称并登记到剪贴板历史。
- 修复“复制路径”：宿主 clipboardManager.writeTextEntry 写入文本并立即按文本条目登记，剪贴板与历史都呈现路径文本。
- 文件批量重命名按 batch-rename 界面重做：上栏顺序为自动编号、查找替换、规则清理、插入内容、手动编辑、智能重命名；规则清理含大小写转换、文件名清洗、扩展名处理、删除字符；预览列表、行内改名、排序、检查后确认执行与撤销上次改名。
- 新增内置“解散文件夹”：单层或递归模式、自动重命名/覆盖/跳过冲突策略、预览统计、确认后执行、最近 50 条历史与撤销；文件事务在插件私有桥接内完成并先回滚。
- 超级面板按正文与列表实测高度自适应（120–420），弹层展开时撑到上限；面板头部可拖动窗口。

- 验证：仅验证本轮改动与相关回归，没有为验证打包应用。
- 验证：node scripts/run-tests.cjs unit：81 个文件 574 项通过，含新增的贴合/开关用例与重构后的重命名规则用例；归档 .artifacts/runs/2026-10-20T05-41-02-695Z-unit。
- 验证：node scripts/test-regressions.cjs tools-commands：新增分组（2 个单测文件 24 项 + tools-copy-commands、tools-expanded、tools-folder-break 三个源码 E2E）全部通过；归档 .artifacts/runs/2026-10-20T05-46-43-799Z-unit 与 .artifacts/runs/2026-10-20T05-46-45-864Z-e2e。
- 验证：node scripts/run-tests.cjs e2e 全量：15 项通过、1 项跳过（builtin-models 因本机没有离线模型资产）；归档 .artifacts/runs/2026-10-20T05-35-40-016Z-e2e。覆盖真实系统鼠标拖动贴靠与展开、便签开关、超级面板弹出与关闭、剪贴板与工具生命周期、原生退出码。
- 验证：floating-pointer 用真实系统鼠标按下/移动/松开标题栏后释放即收起、指针离开重进展开；tools-polish 验证开关关闭/开启与竖排色签 text-orientation；tools-expanded 验证 mainHide、入口转交后宿主隐藏、重命名执行与撤销、二维码扫描。
- 验证：tools-copy-commands 先在剪贴板与历史留下文件条目，再以超级面板来源启动复制路径与复制名称，断言剪贴板文本、历史首条为文本条目、宿主窗口未 show() 且两条指令声明 mainHide。
- 验证：tools-folder-break 单层解散把文件与子目录移到父目录并删除空目录，历史保留移动 2 项并可撤销回原结构。
- 验证：node_modules/.bin/tsc --noEmit -p tsconfig.node.json 与 node_modules/.bin/vue-tsc --noEmit -p tsconfig.web.json 通过。
- 验证：vite build internal-plugins/system 与 electron-vite build 通过，仅为交付预览编译；未执行 electron-builder、build:unpack，未使用 dist 替代源码 E2E。
- 验证：node scripts/project-maintenance.cjs prepare 与 check 通过（prepare 生成 2 份索引，check 无待处理项）。
- 验证：node scripts/sync-portable-preview.cjs：更新 64 份程序文件、保留 423 份用户数据文件，版本 1.1.0，回滚资源 .artifacts/backups/preview-sync/update-1792475161288/previous-resources。
- 验证：node scripts/verify-portable-preview.cjs：63 份运行资源与 134 份内置插件资源一致。

## 2026-10-20 · 修复便签贴边漏触发与悬浮图片关闭按钮难以显示

记录：[floating-edge-and-pointer-input](../../docs/history/entries/2026-10-20-03-floating-pointer.json)；版本：未发布。

- 贴边识别覆盖接近和越过工作区边缘，使用实际窗口位置和系统鼠标坐标；不再依赖 moved 或页面悬停消息。
- 便签标题栏及普通图片使用受控指针拖动，避免原生 app-region 拦截移动/悬停；图片关闭按钮保持淡显，鼠标进入图片后完整显示。
- 共享鼠标观察器仅属于存活的独立窗口，最后一个窗口关闭后立即释放；标记窗口不运行此观察器。
- 更正旧专项里手工 emit moved 和调用 dock-hover 的验证，新增系统鼠标按下、拖动、松开及真实关闭点击验收。
- 拖动和展开恢复使用正常纸张尺寸，便签最小纸张尺寸由受限缩放入口保证，避免频繁切换原生最小尺寸及移动时累积 DPI 舍入。

- 验证：仅验证相关改动，没有全量回归。
- 验证：pnpm test tests/main/floatingPointer.test.ts：最终 5 项通过，覆盖四边越界贴靠、展开及解除、鼠标状态发布和观察器回收；归档 .artifacts/runs/2026-10-20T01-58-47-411Z-unit。
- 验证：pnpm test:e2e tests/e2e/floating-pointer.spec.ts tests/e2e/tools-polish.spec.ts：2 项源码 Electron E2E 通过，归档 .artifacts/runs/2026-10-20T01-57-52-141Z-e2e。真实系统鼠标按下/移动/松开拖动标题栏；四边接近/越界后收起、系统鼠标进入展开、拖离解除、正文及纸张尺寸保留；鼠标进入图片正文使按钮完整显示，真实系统点击关闭按钮成功。
- 验证：旧人工 emit moved / 调用 dock-hover 的专项已改为系统鼠标输入。真实系统拖动复现旧方案失败，并发现展开与移动的 DPI 尺寸累积；修复后专项通过，所有中间失败 trace 和拖动诊断均保留。
- 验证：pnpm typecheck:node、变更文件 eslint --no-cache --max-warnings=0、node --check resources/tools-floating.js 通过。源码测试结束后无 preview-main Electron 进程遗留。
- 验证：pnpm test:e2e tests/e2e/floating-pointer.spec.ts --repeat-each=2：针对用户报告的交互可靠性，系统鼠标专项连续两次通过，归档 .artifacts/runs/2026-10-20T02-02-00-641Z-e2e；未扩大到全量回归。
- 验证：pnpm build 通过，仅为预览交付编译，没有为 E2E 构建或使用打包应用；未调用 electron-builder/build:unpack。原有 Rollup 分块及 highlight 脚本提示保留。
- 验证：pnpm preview:sync：64 份程序文件核验，268 个 data/legacy 文件内容指纹保持一致，版本 1.1.0；回滚资源 .artifacts/backups/preview-sync/update-1792461684701/previous-resources。
- 验证：pnpm test:preview:resources 通过：63 份运行资源及 134 份内置插件资源一致。

## 2026-10-20 · 定位并修复原生剪贴板及窗口监听未停止导致的退出崩溃

记录：[native-monitor-shutdown](../../docs/history/entries/2026-10-20-02-native-shutdown.json)；版本：未发布。

- 独立进程复现：仅加载正常；启动剪贴板或窗口监听后直接退出均返回 0xc0000409；先停止监听均返回 0。未替换原生二进制。
- 真正退出前停止原生提供商桥接、全局剪贴板及窗口监听；先封闭回调入口并等待已接收记录保存，再继续窗口和数据库关闭。
- 退出清理幂等，取消复制等待计时器；目录初始化迟到时不再启动原生线程。工具隐藏/关闭不停止全局采集。
- 开发终止信号走同一清理链，移除会跳过异步保存的 process.exit。

- 验证：只运行相关验证，没有全量回归。
- 验证：独立进程对照证据 .artifacts/runs/native-exit-reproduction.json。
- 验证：pnpm test tests/main/clipboardShutdown.test.ts tests/main/clipboardTypeDetection.test.ts tests/main/clipboardCategory.test.ts：3 文件 27 项通过，归档 .artifacts/runs/2026-10-20T01-29-03-397Z-unit。覆盖在途保存等待、停止幂等、迟到初始化、原有采集分类与写入行为。
- 验证：pnpm test:e2e tests/e2e/native-shutdown.spec.ts tests/e2e/tools-lifecycle.spec.ts：2 项源码 Electron E2E 通过，归档 .artifacts/runs/2026-10-20T01-28-47-078Z-e2e。自动化关闭、app.quit、SIGTERM 三个真实进程退出码均为 0，重启读取隔离哨兵记录验证留存；工具隐藏后仍采集新内容和必要任务收尾也通过。
- 验证：修复后的专项期间 Windows Application Error 未新增 ztools_native.node 事件；无本轮源码测试进程遗留。检查证据 .artifacts/runs/native-exit-after-fix-events.json。
- 验证：pnpm typecheck:node 及变更文件 eslint --no-cache --max-warnings=0 通过。
- 验证：pnpm build 通过，仅用于本地预览交付；没有为 E2E 构建应用，没有调用 electron-builder 或 build:unpack。原有 Rollup 分块及 highlight 脚本提示保留。
- 验证：pnpm preview:sync：64 份程序文件核验，267 个 data/legacy 文件内容保持一致，版本 1.1.0；回滚资源 .artifacts/backups/preview-sync/update-1792459918748/previous-resources。
- 验证：pnpm test:preview:resources 通过：63 份运行资源及 134 份内置插件资源一致。

## 2026-10-20 · 新增便签贴边彩色标签，修复多选悬浮与编号重置，恢复原文件搜索分类及布局

记录：[floating-multiselect-and-original-finder](../../docs/history/entries/2026-10-20-01-floating-and-finder.json)；版本：未发布。

- 图片悬浮隐藏绘图工具栏与标注交互，仅保留悬停置顶/关闭；标记仍使用完整工具栏。
- 多选文本按可见列表顺序合并悬浮；便签全部关闭后序号和颜色重新开始。
- 重新检查 upstream 691870b5b45a209f34b3626b162efeb00f177601，复用原分类侧栏、设置抽屉、分栏拖动与排序底栏，使用宿主搜索框。
- 原十类筛选、自定义分组与启用排序；空搜索仍列举分类文件，全部支持空表达式浏览，保留连接检测契约。
- 便签拖至屏幕工作区四边后收起为同色编号小标签，移入展开、移出收起，拖离解除；完整纸张尺寸和正文保留，追加文字时展开。
- 修复搜索底栏箭头默认 SVG 视口放大，统一图标尺寸；设置连接指引按内容自然布局，避免被挤压。

- 验证：按用户要求仅验证相关改动，不进行全量回归。
- 验证：pnpm test tests/main/localSearchQuery.test.ts tests/main/everythingBridge.test.ts：2 文件 4 项通过，归档 .artifacts/runs/2026-10-20T01-16-03-888Z-unit。覆盖原十类、空查询、正则与分类组合、自定义规则、桥接分页/Unicode/路径匹配。
- 验证：pnpm typecheck、变更源码及测试 eslint --no-cache --max-warnings=0、node --check resources/tools-floating.js 通过。
- 验证：验证期间修复 Windows PowerShell 5 对无 BOM 中文注释的解析问题；便签窄标签断言兼容当前 Windows DPI 的 2 DIP 舍入。真实 Everything 已返回文件，将旧空列表断言改为接受已连接与未连接状态。
- 验证：pnpm test:e2e tests/e2e/tools-polish.spec.ts：最终 1 项源码 Electron E2E 通过，归档 .artifacts/runs/2026-10-20T01-20-54-277Z-e2e。覆盖图片悬浮与标记分离、多选文本全部悬浮、便签黄色编号重置、贴边标签实际鼠标移入/移出和解除、原十类空查询、宿主输入、排序/分栏、真实文件预览及查询进程退出。
- 验证：原生退出日志仍记录 ztools_native.node 0xc0000409，未宣称修复。已保留 .artifacts/runs/tools-followup-native-exit-events.json，并确认最终无本轮源码 Electron、Everything 桥接或 IPC 夹具进程遗留。
- 验证：pnpm build 通过，仅用于预览交付；连接卡片布局补充后 pnpm build:tools 再次通过。未使用 electron-builder 或 build:unpack，源码 E2E 未使用构建应用。原有 Rollup 分块及 highlight 脚本提示保留。
- 验证：pnpm preview:sync：核验 64 份程序文件，267 个 data/legacy 文件内容指纹一致，版本 1.1.0；备份 .artifacts/backups/preview-sync/update-1792459318350/previous-resources。
- 验证：pnpm test:preview:resources 通过：63 份运行资源及 134 份内置插件资源一致。

## 2026-10-19 · 优化便签、图片标记、搜索及识别界面，增加自动翻译与语言设置

记录：[tools-ui-and-translation-preferences](../../docs/history/entries/2026-10-19-06-tools-polish.json)；版本：未发布。

- 便签缩小初始尺寸，黄色起始并轮换新窗口颜色，置顶独立图标，支持四边和角落缩放。
- 图片窗口按原图与工作区适配，修复文字输入焦点，荧光笔独立颜色、默认荧光黄，五档笔触与分行工具栏。
- 本地文件搜索复用原插件 Finder 布局与样式，集中连接指引、分类与预览。
- 选区弹窗新增独立自动翻译开关；在线服务保存源语言和目标语言，默认自动识别并译为简体中文。
- 识别页参考原插件双栏布局，保留坐标选文并增加受限 LaTeX 预览。

- 验证：按用户本轮指示，仅验证相关改动，不运行全量单测或全量 E2E。
- 验证：pnpm test tests/main/builtinProviderService.test.ts --maxWorkers=2：1 个文件、6 项通过，归档 .artifacts/runs/2026-10-19T15-43-17-890Z-unit。覆盖在线语言默认值、服务配置、显式调用优先级与原有提供商协调。
- 验证：pnpm test:e2e tests/e2e/builtin-providers.spec.ts：在两次组合执行中均通过，最近证据 .artifacts/runs/2026-10-19T15-49-58-796Z-e2e。覆盖自动翻译关闭后不调用服务、开关持久化、在线语言配置、OCR 双栏坐标选文与翻译，以及 KaTeX 实时预览和公式格式复制。该组合中的 tools-expanded 失败未计为通过。
- 验证：pnpm test:e2e tests/e2e/tools-polish.spec.ts：独立专项通过，归档 .artifacts/runs/2026-10-19T15-54-42-067Z-e2e。覆盖图片初始贴合、340px 工具栏、文字实际输入与画布变化、荧光笔独立配色、五档笔触、便签初始黄色/新建轮色/独立置顶/真实边缘拖动、原搜索布局和连接提示、真实文件预览及分类查询。
- 验证：开发验证中的模板多语句编译错误、入口固定绿色参数、Windows DPI 尺寸断言等均已修正并在最终专项通过。首次类型检查发现 unknown 配置值类型不匹配，已增加字符串边界检查；后续 pnpm typecheck、pnpm typecheck:setting 及 pnpm build 中类型检查通过。
- 验证：早期 tools-expanded 组合在无关二维码阶段出现页面重载/结果丢失，并有一次测试 worker 原生退出异常，未宣称该宽组通过。按用户范围新增无二维码/重命名路径的 tools-polish 专项，失败日志与 trace 均保留。
- 验证：修改文件 eslint --no-cache --max-warnings=0、resources/tools-floating.js 的 node --check、git diff --check 通过；新增专项文件 lint 通过。
- 验证：公式预览固定使用 KaTeX 0.16.22，trust:false，保留 MIT 许可；原搜索 Finder 固定源码的布局/样式来源及 MIT 许可随插件保留。依赖增加只包含 KaTeX 和 commander@8.3.0，保留既有 jsQR 变更。
- 验证：pnpm build 通过，仅用于本地预览交付，未执行 electron-builder、build:unpack 或云端构建。原有 Rollup 分块和 highlight 非 module 脚本警告仍保留。
- 验证：pnpm preview:sync 通过：64 份程序文件核验，172 个 data/legacy 文件同步前后内容指纹一致；版本保持 1.1.0，回滚程序 .artifacts/backups/preview-sync/update-1792425398894/previous-resources。
- 验证：pnpm test:preview:resources 通过：63 份运行资源与 134 份内置插件资源一致。
- 验证：用户询问 Java 报错弹窗后，读取 Windows Application Error，发现本轮源码 Electron 在退出时发生 ztools_native.node 0xc0000409。还发现 23:49 创建的本轮中断 E2E 进程 PID 28656 遗留，已按精确 PID 结束该进程及其两个子进程，并确认无仍运行的本项目 preview-main 源码实例；未按进程名批量结束用户应用。事件证据 .artifacts/runs/tools-polish-native-exit-events.json。弹窗正文尚未取得，不能断言原生异常就是该弹窗或已修复底层退出问题。
- 验证：最终 pnpm maintain、pnpm maintain:check、git diff --check 通过；变更、Bug 与测试索引已刷新。

## 2026-10-19 · 复用原插件悬浮界面并改为临时纸张便签

记录：[floating-plugin-ui-and-ephemeral-notes](../../docs/history/entries/2026-10-19-05-floating-ui.json)；版本：未发布。

- 移除系统边框，复用原图片插件窗口结构、SVG 工具栏、拖动与缩放手柄，保留 MIT 许可和明确来源。
- 颜色为预览圆圈点击展开八种基本配色，笔触大小为单独显示的拖动滑块；窄窗口工具栏可换行。
- 便签复用原插件窄彩色标题栏与五种纸色，增加纸张折角；关闭即释放，不再记录或提供历史入口。
- 文字条目右下角增加悬浮固定，匹配标签精简为悬浮文本/悬浮图片；文本匹配优先于残留剪贴板图片。
- 剪贴板文字默认以空行追加到最近聚焦的存活便签，保留用户编辑；多窗口关闭后顺延，首次初始化期间排队追加。独立便签指令、窗口加号和 Ctrl+N 可主动新建空白窗口，新窗口错开位置。
- 按本轮明确要求，在程序同步和资源校验后备份并重置免安装预览为初始状态。
- 工具默认嵌入主窗口；一次迁移只撤回工具旧版默认自动分离与通用退出开关。内置插件隐藏主窗口与独立窗口右上角行为设置入口。
- 评估后保留专属后台释放：子组件取消资源，宿主等待已登记任务后销毁页面；工具分支不会重复进入通用杀插件流程，退出 Promise 和窗口标识提供幂等保护。

- 验证：pnpm test --maxWorkers=2：78 个文件、554 项单测通过，归档 .artifacts/runs/2026-10-19T13-58-59-364Z-unit。
- 验证：全套源码 pnpm test:e2e：8 项通过、2 项失败、1 项真实模型测试按默认跳过；两项失败分别是新增标题栏检查未等待页面，以及冷启动未等待宿主 IPC 监听。保留完整失败日志 .artifacts/runs/2026-10-19T13-55-54-938Z-e2e。
- 验证：修正等待条件后，pnpm test:e2e tests/e2e/plugin-host-regressions.spec.ts tests/e2e/tools-expanded.spec.ts：2 项通过，归档 .artifacts/runs/2026-10-19T14-00-50-586Z-e2e。本轮所有 10 个常规源码 E2E 均有通过记录，未把默认跳过模型测试计为通过。
- 验证：tools-expanded 验证透明无边框、340px 工具栏、颜色圆圈与预设色板、实际滑块拖动、标注复制、文字快捷入口、折角/配色、关闭不持久化、多窗口聚焦追加/关闭回退、独立便签指令、加号与 Ctrl+N、新窗口初始化期间排队追加。
- 验证：builtin-providers 验证工具默认嵌入后的自动识别和退出释放；宿主/设置稳定性回归验证内置两种标题栏无行为入口，第三方两种标题栏仍保留入口。
- 验证：开发中早期高 DPI 1px 边界、output 隐式 status 角色、便签指令未加入宿主白名单及旧菜单断言等失败均已修正。失败输出与 trace 均保留于 .artifacts/runs，未删改或覆盖为成功。
- 验证：pnpm typecheck、全仓 eslint --no-cache --max-warnings=0 通过；格式化过程的 Windows 临时文件占用已重试成功。
- 验证：界面来源及 MIT 许可随资源保留；原图片插件基础 CSS 与下载版本一致。
- 验证：git diff --check 通过。
- 验证：pnpm build 通过，仅用于免安装预览交付；未执行 electron-builder 或 build:unpack。既有 Rollup 循环分块、动态/静态导入和 highlight 非 module 脚本警告仍保留，未宣称消除。
- 验证：pnpm preview:sync 成功：64 份程序文件核验，565 个 data/legacy 文件同步前后 SHA-256 一致；版本保持 1.1.0。程序回退 .artifacts/backups/preview-sync/update-1792418577471/previous-resources。
- 验证：pnpm test:preview:resources 通过：63 份运行资源、73 份内置插件资源一致。
- 验证：按本轮用户明确授权执行 pnpm preview:reset --confirm-reset：原 data/legacy 共 565 文件完整迁移并校验到 .artifacts/backups/portable-profile/2026-10-19T14-03-52-978Z-a6ef7c76，创建空数据目录，程序不变；同步后未再次启动预览。
- 验证：pnpm maintain、pnpm maintain:check 与最终 git diff --check 通过；记录更新后的索引过期提示已通过重新生成解决。

## 2026-10-19 · 工具扩充与剪贴板悬浮融合

记录：[tools-expansion-and-clipboard-floating](../../docs/history/entries/2026-10-19-04-tools-expansion.json)；版本：未发布。

- 超级面板译文改为可选文、可滚动区域；识别工具进入、换图、粘贴与切换渠道后自动识别。
- 纯图片文件组进入剪贴板图片分类并显示缩略图，保留文件载荷及资源管理器粘贴语义。
- 参考指定五个上游插件 c8475ad7944ffdb78843cc5f56886d1443d0a724，内置文件重命名、二维码扫描、悬浮标注与本地文件搜索。
- 重命名提供十类规则工作流、Worker 预览、冲突预检、交换改名、失败回滚和本次撤销；扫码在可终止 Worker 中执行，HTTP(S) 结果可默认浏览器打开。
- 剪贴板右键与选区匹配可打开图片标注或悬浮；独立文字便签可选六种颜色并保存，图片标记采用换行工具栏与统一画笔设置。
- Everything 仅连接用户已运行的本机实例，缺失或未运行时提供官方安装和开机启动指引；不随包携带、下载或自动运行 Everything。
- 本地搜索提供有界文本、图片、目录与音视频预览；图片条目提供逐张悬浮/标记入口，支持含空格、井号和 Unicode 的路径。

- 验证：pnpm test --maxWorkers=2：77 个单测文件、551 项通过，归档 .artifacts/runs/2026-10-19T12-53-50-066Z-unit。
- 验证：原生 Everything IPC 在唯一命名的隔离 Win32 测试实例中验证中文路径、正则/大小写标志、排序及 100 条分页；不启动或停止用户 Everything。
- 验证：最终 pnpm test:e2e：11 项中 10 项通过、1 项显式真实模型下载测试默认跳过；全套只启动 scripts/preview-main.cjs 源码和隔离数据。归档 .artifacts/runs/2026-10-19T12-55-36-664Z-e2e。
- 验证：新增 tools-expanded 源码 E2E 覆盖真实二维码 Worker 解码与默认浏览器点击、图片文件历史分类、340 像素标注窗口无横向溢出、真实绘制/复制、关闭剪贴板后悬浮窗口保留、便签颜色/编辑/重开、真实重命名与撤销、查询进程退出以及长译文滚动。
- 验证：自动识别由 builtin-providers 验证进入后选图、换图后取消旧翻译并自动重新识别、切换 OCR 服务及公式模式。
- 验证：开发期间遇到模板多语句解析、测试焦点/旧 Page 选择、悬浮脚本全局 top 名冲突、窄窗口溢出及画笔浮层遮挡等失败，均已修正；失败日志和 trace 继续保存在 .artifacts/runs，未删改为成功。
- 验证：pnpm typecheck、pnpm typecheck:setting、全仓 eslint --no-cache --max-warnings=0 通过。
- 验证：pnpm build 通过，仅用于本地预览交付，未运行 electron-builder、build:unpack；保留既有构建警告记录，未将警告当作错误或宣称消除。
- 验证：pnpm maintain、pnpm maintain:check 和 git diff --check 通过；预览同步完成后再次维护检查。
- 验证：pnpm preview:sync 成功：61 份含版本元数据的程序文件通过同步核验，555 个 data/legacy 文件同步前后 SHA-256 一致；版本保持 1.1.0。
- 验证：程序回退资源与 preservation.json：.artifacts/backups/preview-sync/update-1792414913480。
- 验证：pnpm test:preview:resources：60 份运行资源、73 份内置插件资源一致；免安装物理展开目录包含查询桥接、文件事务和 jsQR 许可，未携带 Everything.exe。

## 2026-10-19 · 长截图持续拼接验证与大图交付优化

记录：[long-screenshot-continuity](../../docs/history/entries/2026-10-19-03-long-screenshot.json)；版本：未发布。

- 按用户后续要求，以固定数万像素连续页面验收，不查找极限上限；身份色带检查拼接连续性和完整输出。
- 宿主直接复用原生 PNG，不再重复读取并编码剪贴板；Windows/macOS 确认时沿用原生复制/保存，避免再次解码写回。
- 保留旧原生模块缺少 PNG 的兼容回退；取消不触碰剪贴板，保存文件可返回正确原图而非旧剪贴板。

- 验证：screenCaptureResult 与 toolsHostLifecycle 2 个单测文件、7 项通过，归档 .artifacts/runs/2026-10-19T11-38-26-541Z-unit。
- 验证：初次扩展场景原生日志生成 PNG，但 E2E 完成后遇到 CDP 临时求值 Promise 被 GC 而失败；加入仅针对该错误的有限等待重试后完成完整验收，失败证据仍保留。
- 验证：最终全量 pnpm test --maxWorkers=2：74 个文件、531 项通过；日志 .artifacts/runs/2026-10-19T11-41-25-266Z-unit。
- 验证：最终源码 Electron E2E builtin-providers 与 tools-screenshot 2 项通过，归档 .artifacts/runs/2026-10-19T11-40-55-149Z-e2e；pnpm typecheck、全仓 eslint 通过。
- 验证：固定页面 96 次滚动后输出 931×48170 PNG，549 个身份编号段从 2 到 550 连续，gapCount=0；完成、预抓帧超时和取色取消后全部工具进程退出。
- 验证：此前 80 次滚动场景同样通过：931×40250、459 个身份段无断序，归档 .artifacts/runs/2026-10-19T11-39-18-877Z-e2e。最终场景均记录 1 次 CDP 临时求值 GC 重试，其他通信错误不忽略；不将本次长度声称为最大上限。
- 验证：最终 pnpm build 通过；pnpm preview:sync 核验 57 份程序文件，527 个 data/legacy 文件同步前后 SHA-256 一致，未重置数据或插件。
- 验证：预览回退资源和 preservation.json：.artifacts/backups/preview-sync/update-1792410460157；程序版本保持 1.1.0。
- 验证：pnpm test:preview:resources：56 份运行资源、67 份内置插件资源通过；pnpm maintain、pnpm maintain:check 与 git diff --check 通过。

## 2026-10-19 · 精简识别指令并恢复图片选文、坐标标注与识别后翻译

记录：[ocr-selection-and-translation](../../docs/history/entries/2026-10-19-02-ocr-interaction.json)；版本：未发布。

- 移除独立文本翻译、代码翻译及图片识别并翻译功能入口；旧快捷键返回已移除说明，保留翻译提供商供结果翻译与公共 API 使用。
- 保留 OCR 完整行框，恢复原图坐标、逐行高亮、缩放对齐与图上整行和部分文字选择。
- 识别后手动翻译英文，优先选文否则全文；原文、坐标与译文分别展示，换图/取消/退出阻止迟到回填。
- 离线翻译沿用引擎单次 1000 字符限制，结果页明确拒绝超长输入并提示选文或改用在线/AI，避免静默截断。

- 验证：提供商与指令相关 6 个单测文件、64 项通过。
- 验证：源码 Electron E2E：builtin-providers、tools-clipboard、tools-lifecycle、tools-screenshot 共 4 项通过；补充翻译失败重试、无坐标说明与公式识别后 builtin-providers 专项通过。
- 验证：pnpm typecheck、全仓 eslint --no-cache --max-warnings=0、pnpm build 通过；构建仅用于交付，E2E 直接加载源码。
- 验证：失败过程包括旧控件名称、模板多语句格式化及纯中文夹具仍含 AI 英文；均修正并保留自动归档。
- 验证：日志：.artifacts/runs/2026-10-19T11-24-00-535Z-unit、2026-10-19T11-25-36-101Z-e2e、2026-10-19T11-28-08-865Z-e2e；成功截图分别记录原图标注与译文。
- 验证：最终全量 pnpm test --maxWorkers=2：74 个文件、531 项通过；日志 .artifacts/runs/2026-10-19T11-41-25-266Z-unit。
- 验证：最终源码 Electron E2E builtin-providers 与 tools-screenshot 2 项通过，归档 .artifacts/runs/2026-10-19T11-40-55-149Z-e2e；pnpm typecheck、全仓 eslint 通过。
- 验证：最终补充离线翻译长度提示与拒绝截断的源码 E2E 通过，归档 .artifacts/runs/2026-10-19T11-45-37-571Z-e2e。
- 验证：最终 pnpm build 通过；pnpm preview:sync 核验 57 份程序文件，527 个 data/legacy 文件同步前后 SHA-256 一致，未重置数据或插件。
- 验证：预览回退资源和 preservation.json：.artifacts/backups/preview-sync/update-1792410460157；程序版本保持 1.1.0。
- 验证：pnpm test:preview:resources：56 份运行资源、67 份内置插件资源通过；pnpm maintain、pnpm maintain:check 与 git diff --check 通过。

## 2026-10-19 · 提供商内置、工具子组件与本地版默认行为优化

记录：[builtin-providers-and-tools](../../docs/history/entries/2026-10-19-01-builtin-providers.json)；版本：未发布。

- 研究并固定 f-provider 源码 ae2bd2cc678b743f7683c3fb40b6606940acc3d1，将翻译、OCR、公式识别及图床配置内置到提供商页。
- 在线翻译四个服务共用下拉栏目；AI OCR 直接复用宿主视觉模型。离线资源启用即下载，支持校验、取消、重试与删除。
- 将文本翻译、文字/公式识别、图片识别并翻译、九种代码命名和处理记录整合为工具子组件；移除重复截图入口。
- 默认路由只调用仍存在且已启用的提供商；保留旧 f-provider 安装与私有数据，兼容旧参数、默认标识和快捷入口。
- 原生能力按次独立进程执行，结果交付前结束进程树；ONNX 显式 release，Bergamot 按次释放 Worker 并改用隔离数据根。
- 超级面板始终启用，缺省按下中键触发，保留已有按键设置；已安装列表隐藏内置插件，首次应用其默认分离与退出结束配置。

- 验证：pnpm test --maxWorkers=2：73 个单测文件、526 项通过；之后增加的旧提供商显式标识兼容用例随 providerConsumption/pluginPreloadInternalApi 专项 15 项通过。
- 验证：源码 Electron E2E 全量运行 10 项：9 项通过，托盘用例因 Playwright 尚未登记插件 Page 引用失败；补充正文/页面等待后专项复测通过。
- 验证：最终 pnpm test:e2e builtin-models、builtin-providers、plugin-cleanup-tray 专项 3 项通过；其余 7 项已在全量运行通过。所有 E2E 仅加载源码并使用隔离数据。
- 验证：真实微信 OCR 识别 HELLO 123 通过；真实 ONNX 公式模型完成推理、逐项 release 与资源删除，实际文本记录在 real-offline-results.json，精度不作为本次通过结论。
- 验证：初次全量单测 520 项通过、1 项窗口测试超时；该文件单独 7 项通过，随后完整 526 项通过。初期界面语法、测试控件及旧默认假设失败与修正日志均保留。
- 验证：pnpm typecheck、pnpm typecheck:setting、全仓 eslint --no-cache --max-warnings=0 及 pnpm build 均通过；编译仅用于本地交付，E2E 未使用编译或打包产物。
- 验证：日志和截图证据：.artifacts/runs/2026-10-19T10-51-58-470Z-unit、2026-10-19T10-54-41-602Z-unit、2026-10-19T10-49-06-766Z-e2e、2026-10-19T10-54-12-021Z-e2e。
- 验证：pnpm preview:sync：57 份含版本元数据的程序文件通过核验；241 个 data/legacy 文件同步前后 SHA-256 一致。回退资源与 preservation.json 位于 .artifacts/backups/preview-sync/update-1792407479668。
- 验证：pnpm test:preview:resources：56 份运行资源、67 份内置插件资源一致；公式适配脚本采用 .cjs 确保免安装预览物理展开，独立进程的两个 CommonJS 适配模块导入通过。
- 验证：pnpm maintain 与 pnpm maintain:check 通过，改动索引、Bug 台账和回归分组已同步；既有启动器修复及维护记录未撤销。

## 2026-10-18 · 修复免安装启动器找不到可执行文件

记录：[portable-launcher-absolute-path](../../docs/history/entries/2026-10-18-05-portable-launcher.json)；版本：1.1.0。

- 复现根启动器相对 CALL 后内部脚本切换工作目录，导致 %~dp0 重新解析并把 .local/portable-preview 重复拼接。
- 根启动器在调用前保存绝对入口路径；本机内部启动器在 cd 前保存绝对目录，并检查 exe 存在。两份批处理使用 CRLF，关闭延迟展开以兼容含感叹号的路径。
- 本地预览入口已直接修复，程序资源、配置、数据、已安装插件和原数据备份均不改动；本轮不 push、不云端构建、不发布 release。

- 验证：先在隔离副本复现重复路径，确认 LF 和 CRLF 都存在同一相对路径问题，未将换行格式误记为根因。
- 验证：Windows 真实 cmd.exe 调用三种启动方式全部通过：从无关目录以绝对路径调用根入口、从父目录以相对路径调用根入口、直接相对调用内部入口；夹具路径包含空格和中文。
- 验证：隔离探针验证实际可执行目录、工作目录、data/legacy 目录及 ELECTRON_RUN_AS_NODE 清除；探针不启动 ZTools，不读写真实预览数据。证据：.artifacts/runs/portable-launcher-smoke-result.json。
- 验证：仅修复批处理启动入口，未修改宿主/插件代码，未运行源码 E2E 或应用编译打包。

## 2026-10-18 · 目录集中整理、自动维护与一次授权发布

记录：[repository-maintenance-and-release](../../docs/history/entries/2026-10-18-04-maintenance.json)；版本：1.1.0。

- 归档历次日志、一次性脚本、下载与程序回退资源；活跃预览和私有数据集中到 .local。
- 建立维护必读、Bug 台账、版本化变更条目、全量测试索引和历史回归分组。
- 单测/E2E 自动归档日志和退出状态；提交前自动刷新索引并要求变更记录，推送及云端执行只读维护检查。
- 统一维护文本的 LF 换行并清理全仓遗留 lint 问题，Windows 启动脚本保留 CRLF，供应商压缩库保留原样。
- 中键取词 E2E 等待真实剪贴板通知和窗口焦点；每轮截图、trace 和主进程日志单独归档，避免后续运行覆盖证据。
- 修复迁入 .artifacts 后 ASAR 展开规则失配，新增隐藏目录单项/多项展开回归测试；预览同步同时更新版本元数据。
- 用户明确授权本次 push、云端构建及 release；该授权不延续到后续任务。
- 按用户确认保留最新预览程序，完整备份配置和插件后重置预览数据为首次启动状态。

- 验证：Windows：pnpm test 全量 71 个文件、517 项单测通过，涵盖归档、提交约束、预览重置与隐藏路径展开。证据：.artifacts/runs/maintenance-unit-complete.log。
- 验证：pnpm typecheck、pnpm typecheck:setting 通过；全仓 eslint --no-cache --max-warnings=0 通过，后续变动文件再次检查通过。
- 验证：源码 Electron E2E 的 8 个场景均通过：整套先通过 7 项；中键原生输入夹具改进后专项通过，并连续复测两次通过。首次失败及复测证据均保留，不声称整套一次通过。
- 验证：本地交付 pnpm build 通过；pnpm preview:sync 更新为 1.1.0，核验 52 份含版本元数据的程序文件；pnpm test:preview:resources 核验 51 份运行资源和 67 份内置插件资源通过。E2E 未使用该编译产物。
- 验证：按本轮明确确认将原配置和插件完整移入 .artifacts/backups/portable-profile/2026-10-18T12-14-09-536Z-4de7271d，1189 个文件重新核对 SHA-256 一致；新 data/legacy 为空，未启动以保留首次启动状态。
- 验证：本条目记录发布前验证；本轮授权的云端构建和 release 以 GitHub Actions 对应提交及 v1.1.0 release 的最终结果为准，执行回执存于 .artifacts/runs/。多屏/DPI 与截图像素质量继续保留人工验收。

## 2026-10-18 · 工具整合、剪贴板/中键回归和运行时释放

记录：[tools-integration-and-lifecycle](../../docs/history/entries/2026-10-18-03-tools.json)；版本：1.1.0。

- 内置工具集成剪贴板分类、高亮、显式选择与合并复制，保留插件标识 system。
- 修复中键选区匹配、固定项回退、外部点击关闭和异步结果重开。
- 截图进入编辑态，修复非 wheel 长截图；Windows 截图/取色按次独立进程运行。
- 工具退出清理前台资源，必要任务完成再销毁；旧任务保持原插件数据隔离。
- 预览资源完整同步；此前 1186 个用户文件前后校验一致，保留程序回退副本。

- 验证：本次整理前历史验证：508 项单测通过；8 个源码 E2E 场景均通过（整套 7 项通过后，对旧 Page 引用修正并重跑相关 2 项通过）。
- 验证：历史类型检查与修改文件 lint 通过；全仓 lint 的遗留问题在本轮维护中处理。
- 验证：历史原始日志迁入 .artifacts/history/，原生截图视觉边界仍需人工验收。

## 2026-10-18 · 设置窗口稳定性与插件菜单恢复

记录：[settings-stability](../../docs/history/entries/2026-10-18-02-settings.json)；版本：1.0.1。

- 避免设置循环重开，复用并发请求，丢弃过期装配和焦点结果。
- 恢复分离、开发者工具、运行设置与终止菜单，保护原生菜单期间的焦点。

- 验证：历史证据：ba75802 与 v1.0.1 成功云端工作流 39099861246；详情见 changelog.md。

## 2026-10-18 · 本地版边界与 Windows 云端发布基线

记录：[local-edition-baseline](../../docs/history/entries/2026-10-18-01-local-edition.json)；版本：1.0.0。

- 保留超级面板、插件、自定义模型和系统能力；裁剪账号、云同步、MCP 与主搜索等孤立入口。
- 完整数据备份和迁移增加 SHA-256 校验、恢复前检查、回滚与路径重定位。
- 源码 Electron 预览和隔离测试数据；发布范围收敛至 Windows x64。

- 验证：历史证据：changelog.md、3579d85、5879de3、d5368ed、6136fe4；v1.0.0 已由云端发布。
