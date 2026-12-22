# 工具指令与图标清单

本文对应当前内置工具清单，以 `internal-plugins/system/public/plugin.json` 为准：共 42 个功能码、16 个分类、31 个普通文字指令。每个功能最多保留一个简洁唯一的中文普通入口，其余入口按文本、图片、文件或窗口匹配。

同一功能可声明多种输入匹配规则（如扫码接收图片内容与图片文件，悬浮中转接收文本、图片与任意文件），因此普通文字指令数不等于功能码总数。

“设置 → 所有指令 → 工具”按清单 `group` 归类展示并支持分类搜索；分类只组织展示，不改变成员指令的功能码、匹配规则、快捷键、固定状态或别名身份。

## 分类与功能清单

| 分类       | 中文名称       | 功能码                   | 图标来源或原始名称   |
| ---------- | -------------- | ------------------------ | -------------------- |
| 呼叫AI     | 呼叫AI         | `call-ai`                | 原创对话与星芒       |
| 插件管理   | 停止所有插件   | `clear`                  | blocks               |
| 插件管理   | 清除使用记录   | `clear-history`          | rotate-ccw-clock     |
| 电源       | 重启           | `reboot`                 | rotate-cw            |
| 电源       | 关机           | `shutdown`               | power                |
| 电源       | 注销           | `logoff`                 | log-out              |
| 电源       | 睡眠           | `sleep`                  | moon                 |
| 电源       | 锁屏           | `lock-screen`            | lock-keyhole         |
| 网页快开   | 打开网址       | `open-url`               | external-link        |
| 文件操作   | 打开文件夹     | `open-folder`            | folder-open          |
| 窗口工具   | 窗口信息       | `window-info`            | panels-top-left      |
| 文件操作   | 复制路径       | `copy-path`              | folder-symlink       |
| 文件操作   | 复制名称       | `copy-name`              | copy                 |
| 文件操作   | 打开终端       | `open-terminal`          | terminal             |
| 屏幕工具   | 屏幕取色       | `color-picker`           | pipette              |
| 屏幕工具   | 截图           | `screenshot`             | scan-line            |
| 剪贴板     | 剪贴板         | `clipboard`              | clipboard-list       |
| 剪贴板     | 拆分选词       | `split-words`            | 原创段落与拆分词语块 |
| 文件操作   | 重命名         | `file-renamer`           | text-cursor-input    |
| 文件操作   | 解散文件夹     | `folder-break`           | folder-output        |
| 文件操作   | 文件占用       | `file-locksmith`         | file-lock            |
| 图片识别   | 扫码           | `qrcode-scan`            | qr-code              |
| 图片处理   | 图片标记       | `image-annotate`         | pencil-line          |
| 悬浮与便签 | 悬浮图片       | `float-content`          | picture-in-picture-2 |
| 悬浮与便签 | 悬浮中转       | `floating-relay`         | 原创窗口双向箭头     |
| 悬浮与便签 | 便签           | `sticky-note`            | sticky-note          |
| 文件搜索   | 文件搜索       | `local-search`           | folder-search        |
| 录屏       | 录屏           | `screen-recorder`        | video                |
| 演示录屏   | 演示录屏       | `presentation-recorder`  | 原创演示屏幕与光标   |
| 演示录屏   | 演示编辑器     | `presentation-editor`    | 原创播放屏幕与时间轴 |
| 录屏       | 停止录屏       | `screen-recorder-stop`   | circle-stop          |
| 图片处理   | 图片处理       | `image-batch`            | images               |
| 图片处理   | 读取图片文件夹 | `image-batch-folder`     | image-plus           |
| 图片处理   | 裁剪图片       | `image-manual-crop`      | crop                 |
| 图片处理   | 合并图片       | `image-merge`            | combine              |
| 视频处理   | 视频处理       | `video-batch`            | clapperboard         |
| 网页快开   | 网页快开       | `web-quick-open`         | globe                |
| 网页快开   | 网页搜索       | `web-search-text`        | search               |
| 网页快开   | 按图搜索       | `web-search-image`       | scan-search          |
| 图片识别   | 文字识别       | `recognize`              | scan-text            |
| 图片识别   | 公式识别       | `latex-recognize`        | sigma                |
| 互联服务   | 互联传输       | `interconnect-transfer`  | 原创节点与双向箭头   |

## 图标与资源来源

除上表注明的原创图形外，工具图标来自 [Lucide](https://lucide.dev/license)（固定提交 [`c29c276f16590cf017126671535ad8c792be64d8`](https://github.com/lucide-icons/lucide/tree/c29c276f16590cf017126671535ad8c792be64d8)）。原始 SVG 位于 `internal-plugins/system/public/icons/lucide/`，完整许可位于 `public/LICENSE.lucide`，逐项映射与配色位于 `public/icons/sources.json`。运行时仅加载随包本地 128×128 PNG。

演示时间轴中的文字、图片、箭头、模糊、聚焦与按键图标复用随包 Solar 细线图标，马赛克使用原创细线网格。

## 重点功能交互说明

### 剪贴板、拆分选词与悬浮中转

- **剪贴板**：上栏搜索框右侧预留窗口拖动区；截图与纯图片文件可混选并以文件集合复制或拖出。文本、图片和文件条目的右下角提供“互联传输”，可直接发送到已配对在线设备。
- **拆分选词（`split-words`）**：提供文本智能分词、点选复制、双击单选复制与 `Ctrl+A` / `Enter` / `Esc` 快捷操作；可从剪贴板条目、悬浮中转条目（✂）或选中文本匹配指令打开。
- **悬浮中转（`floating-relay`）**：独立收集篮窗口，承接明确转入的条目及打开后新增的复制内容（无分类页与全量历史导入）；支持左侧整列多选、文本编辑与长文本折叠、缩略图预览、时间/手动排序、同类复制与原生拖出，条目右侧 ⇗ 可直接互联传输。关闭即清空并销毁临时图片，保留剪贴板历史、收藏与原文件。
- **临时常驻**：支持常驻的会话在宿主标题栏右上角提供原生开关，与便签、悬浮中转等独立内容窗口分属不同机制；契约见 [插件开发规范](plugin-development.md#用户临时常驻)。

### 呼叫AI、文件整理与媒体

- **呼叫AI（`call-ai`）**：支持文本、图片、文件与窗口匹配（剪贴板图片转为本次会话临时文件），内置公式、代码高亮、静态 HTML 与可导出 SVG 图示；详见 [呼叫AI规范](call-ai.md)。
- **文件搜索与整理**：文件搜索支持宿主临时常驻声明、右键操作、多选批量复制与拖出，以及 PDF、Word（`.docx`/`.doc`）、PPTX、XLSX、ODT、RTF、CSV/TSV 与 UTF-8/GB18030 文本的轻量化有界预览；“文件占用”基于 Windows Restart Manager 递归展开目录（上限 20000 文件、按 1024 分批）并支持确认结束占用进程；批量重命名六个顶层标签互不叠加，规则清理三组勾选可叠加，统一以“执行重命名”触发有界预检与事务回滚保护。
- **图片裁剪与本地教程**：媒体页面统一裁剪入口，`image-manual-crop` 保留原功能码直达裁剪；离线 16 章本地教程位于“设置 → 关于 → 阅读本地教程”（不新增工具功能码），正文见 [本地教程](usage-guide.md)。

### 演示录屏与演示编辑器

- **入口与窗口**：“演示录屏”直接打开浮动录制控制条（仅在当前会话启用，支持鼠标始终录制与按需开启按键、系统音频、麦克风及摄像头）；“演示编辑器”管理 `.recordly` 项目导入、编辑与视频/GIF 导出，并作为独立窗口在最小化或失焦时保留会话。来源与 AGPLv3 许可见 [演示组件说明](../../internal-plugins/system/presentation/README.md)。
- **捕获同步**：Windows 屏幕与窗口录制统一采用排除系统指针的 WGC 原生捕获，相机与音频按 QPC / WASAPI 时钟与首包帧计数同步；库内素材删除采用不提权系统回收，缺失素材项目保留恢复与独立删除入口。
- **变焦、轨道与效果**：原缩放检查器升级为“变焦”（1–5× 连续倍率、2D/3D 镜头、0.25–4× 独立视频与镜头动画倍速、光学与景深参数），围绕完整录屏平面取景；按键“显示按键输入”开关、独立音频/摄像头轨道、片段右键菜单、整轨排序与注释动画分别遵守 [时间轴关联规则](presentation-timeline.md)、[变焦镜头](presentation-zoom-camera.md)、[预览、按键与注释](presentation-visual-effects.md) 及 [侧栏 UI 规范](presentation-inspector-ui.md)。

### 互联传输

“互联传输”（`interconnect-transfer`）属于“互联服务”分类，共用于选中文本同步与文件/图片发送：触发时刷新已配对在线设备，单台直接发送、多台弹出目标选择；传输进度、错误重试、文件定位与清空记录集中在宿主级“互联传输”面板，详情见 [设置开发规范](settings-development.md#互联服务)。

## 任务栏身份与生命周期

- 嵌入主窗口的可见工具进入正文时通过 `applyToolsWindowIdentity` 更新窗口标题、原生图标与任务栏身份，退出时撤回；独立窗口在首次显示前设置对应功能图标（便签隐藏任务栏入口，临时覆盖层不独立占位）。
- 工具与插件默认在切换、隐藏、最小化或关闭时释放旧 `WebContents` 并取消前台活动；TabDo 设置、演示编辑器、呼叫AI聊天及开启临时常驻的会话在隐藏或最小化后保留，明确关闭或宿主退出时回收。

## 验证

通过 `pnpm test:regressions tools-catalog --list`、`pnpm test:regressions floating-relay --list` 与 `pnpm test:regressions interconnect --list` 查看关联回归清单，执行结果记入 [变更索引](../generated/CHANGES.md) 与 [变更台账](../CHANGES.json)。
