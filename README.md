# TabDo

<img src="resources/icons/icon.png" width="96" alt="TabDo 浅绿色鼠标图标" />

**把常用操作带到鼠标旁。**

TabDo 是面向 Windows 的本地桌面工具箱。选中文本、图片、文件或窗口后呼出超级面板，即可触发适配当前内容的操作；在空白处呼出则展示固定工具入口。

项目由 DwenChen 独立维护，源自 ZTools 并保留原项目与插件作者的署名与许可。当前功能说明以 **1.5.17** 为基准，逐版变化见 [更新说明](changelog.md)。

[下载](https://github.com/DwenChen/TabDo/releases/latest) · [快速开始](#快速开始) · [内置工具](#其他内置工具) · [插件市场](https://github.com/DwenChen/TabDo-plugins) · [文档](docs/README.md) · [问题反馈](https://github.com/DwenChen/TabDo/issues)

## 下载与安装

正式交付平台为 **Windows 10 / 11 x64**（录屏 WGC 捕获要求 Windows 10 1903 及以上）。

| 安装产物                         | 使用方式                                                   |
| -------------------------------- | ---------------------------------------------------------- |
| `TabDo-<版本>-win-x64-setup.exe` | 运行安装程序后使用                                         |
| `TabDo-<版本>-win-x64.zip`       | 完整解压至独立目录后运行 `TabDo.exe`，保留全部配套资源文件 |

从 [Releases](https://github.com/DwenChen/TabDo/releases/latest) 获取正式版本。更新前退出主程序并保留原数据目录；从旧 fork 仓库迁移前先阅读 [旧版本迁移说明](docs/specs/release.md#从旧仓库版本迁移)。

免安装 ZIP 表示程序无需安装，用户数据仍默认保存在用户主目录下的 `.tabdo`。仓库开发测试使用隔离启动器，详见 [开发指南](docs/specs/development.md#本地免安装交付)。

## 快速开始

1. 启动 TabDo，左键点击系统托盘图标打开设置。
2. 在“通用设置 → 超级面板”配置鼠标触发方式与长按时间。
3. 在空白处呼出面板，试用首次固定的“截图、剪贴板、便签、文件搜索、录屏、演示录屏、呼叫AI”；再尝试选中文本或文件后呼出。
4. 按需在“快捷键”启用按键，在“提供商”配置识别与翻译服务，在“插件市场”安装扩展插件。
5. 打开“设置 → 关于 → 阅读本地教程”查看完整 16 章离线操作说明。

全新配置下应用级快捷键与“设置”来源指令默认关闭，已有选择继续保留；Windows 11 默认使用云母材质，其他系统默认无材质。

## 超级面板

选中文本、图片、文件或窗口后，通过鼠标中键、侧键或长按呼出超级面板执行匹配操作；空白处呼出展示固定工具。常用入口支持排序、分组、别名与快捷键配置。开启选文自动翻译后，译文直接显示在面板顶部（以中文为主的文本默认跳过）。

## 演示录屏

**从录制到运镜剪辑，在一个工具内完成。** 适用于软件教程、产品演示与操作说明，可直接导出成片。

- **录制与独立轨道**：入口“演示录屏”直接打开浮动控制条，停止后进入编辑器（“演示编辑器”入口可管理已有项目；快速录屏请使用独立工具“录屏”）。始终录制鼠标，按需开启“录制按键”、系统音频、麦克风与摄像头；系统音频、麦克风与摄像头素材自动进入独立轨道，在左侧栏调整音量、响度与淡入淡出。
- **自动运镜与 2D/3D 变焦**：依据点击、移动与停留生成运镜焦点。变焦支持 1–5× 连续倍率、2D/3D 镜头切换（新片段默认 2D、1.5×），3D 模式支持角度预设与拖拽、焦距、光圈、景深、对焦点及屏幕反光调节。镜头围绕完整录屏平面取景，并支持 0.25–4× 独立视频倍速与镜头动画倍速。
- **时间轴剪辑与关联规则**：支持裁切、分割、变速、同轨片段拖拽排序与整轨拖拽排序，提供片段右键“复制 / 粘贴 / 删除片段 / 静音”。录屏重排仅移动覆盖画面的变焦与注释（跨切口自动拆段），字幕按源时间投影，独立音视频保持各自时间位置；详细规则见 [时间轴关联规则](docs/specs/presentation-timeline.md)。
- **注释、视觉效果与预览导出**：支持文字、图片、6 款矢量箭头、矩形/圆形/手绘涂抹遮罩（模糊、马赛克、聚焦）及实体键帽显示；预览支持全屏播放与进度条定位，所有编辑动作自动保存，支持 `.recordly` 项目导入及视频/GIF 导出。详细规则见 [预览、按键与注释](docs/specs/presentation-visual-effects.md)。

## 剪贴板与悬浮中转

- **剪贴板**：自动记录复制过的文本、图片与文件，支持按类型与关键词筛选、行内/右键编辑文本、星标快捷收藏与备注、多选复制并粘贴以及原生拖出；文本条目提供“拆分选词”智能分词复制，文本、图片与文件条目还可一键“互联传输”到已配对设备。截图与纯图片文件可混选并按文件集合传递。关闭窗口后继续采集。
- **悬浮中转**：作为当前任务的临时收集篮，打开后自动追加新复制文本、图片与文件；支持编辑文本、长文本折叠、缩略图点击放大、拆分选词（✂）、条目互联传输（⇗）、手动排序、同类多选复制与原生拖出。关闭即清空本次中转，不影响剪贴板历史、收藏与原文件。

## 便签与图片标记

- **便签**：独立纸张窗口用于临时记事（隐藏任务栏图标），支持多张便签、撤销/重做、纸色、透明度与字号调整，拖至屏幕边缘可贴边收起为色签。便签正文不跨关闭持久化。
- **悬浮图片与图片标记**：剪贴板图片支持“悬浮固定”作为置顶参考图，或打开“图片标记”使用 9 项标注工具（矩形、椭圆、箭头、画笔、荧光笔、马赛克、文字、序号圆圈、聚光灯）与橡皮擦进行编辑并复制或另存。

## 其他内置工具

- **呼叫AI**：复用“提供商”模型，内置 Node.js 24 LTS 与 Python 3.13 运行时，提供独立窗口内的一次性 Agent 对话。支持请求批准与完全权限、“/”按轮引用 Skill 与 MCP、拖放或粘贴文件/图片/文件夹、网页搜索（DeepSeek 官方接口、Brave Search、博查搜索）、LaTeX 公式、代码高亮及内联 SVG/静态 HTML 展示；关闭窗口即释放会话、进程与临时文件，保留生成产物。详见 [呼叫AI规范](docs/specs/call-ai.md)。
- **互联服务**：在设置中启用后，基于局域网协议发现并配对设备，在已配对在线设备间同步剪贴板文本与图片；匹配指令“互联传输”支持向选定设备发送文件、图片或文本，传输状态与操作集中在宿主“互联传输”面板。详见 [设置开发规范](docs/specs/settings-development.md#互联服务)。

| 分类           | 核心功能                                                               |
| -------------- | ---------------------------------------------------------------------- |
| 截图与取色     | 屏幕截图（含标注与直达文字识别）、屏幕取色                             |
| 文字与公式识别 | 离线/在线/AI 图片文字识别、图上行框选文与译文、LaTeX 公式识别          |
| 文件搜索       | 基于 Everything 检索本地文件，支持分类筛选、预览、右键操作与拖出       |
| 文件整理       | 批量重命名、解散文件夹、文件占用查询与进程结束、路径/名称复制与打开    |
| 图片处理       | 批量压缩、转换、缩放、裁剪、水印、旋转，以及图片/PDF/GIF 合并          |
| 视频处理       | 批量压缩、截取、裁剪、转换、倍速、水印、合并、音频与帧提取             |
| 网页与系统     | 网页快开、网页搜索、按图搜索（Bing / Google Lens）、窗口信息与电源操作 |
| 扫码           | 紧凑单栏二维码解码，点击“复制内容”写入剪贴板后自动关闭窗口             |

完整功能码、分类与图标来源见 [工具清单](docs/specs/tools-catalog.md)，离线资源与媒体限制见 [识别与翻译](docs/specs/builtin-providers.md) 与 [媒体工具](docs/specs/media-tools.md)。

## 插件扩展与生命周期

- **独立插件市场**：[TabDo-plugins](https://github.com/DwenChen/TabDo-plugins) 管理扩展插件源码、索引与 `.zpx` 安装包；应用同时支持市场在线安装与本地 `.zpx` 导入。
- **按需会话与临时常驻**：所有工具与 `session-v1` 插件默认退出即释放页面、模型与工作进程，已登记必要任务完成后收尾；配置、收藏、历史与已安装插件保留。支持的页面可在宿主标题栏右上角开启原生“临时常驻”（状态不落库），隐藏或最小化后保留当前独立会话，取消开关或关闭窗口即回收。详见 [插件开发规范](docs/specs/plugin-development.md) 与 [插件市场规范](docs/specs/plugin-market.md)。

## 数据目录与网络边界

- 数据默认保存在用户主目录下的 `.tabdo`，可在“设置 → 通用设置 → 数据与缓存目录”迁移至安装目录外的空文件夹（退出后逐文件 SHA-256 校验，保留原件）。
- 完整备份（`.ztbackup`）包含插件私有数据、服务密钥与会话且当前未加密，须保存在可信位置。在线翻译、AI、网页搜索与按图搜索会将当前输入发送至用户显式启用的外部服务。详见 [数据备份与迁移](docs/specs/backup-and-migration.md)。

## 开发与文档导航

环境要求：Windows x64、Node.js 22、pnpm 9.15.9（技术栈：Electron 41、Vue 3、React 19、TypeScript）。

```powershell
git clone https://github.com/DwenChen/TabDo.git
cd TabDo
pnpm install --frozen-lockfile --ignore-scripts
pnpm --dir internal-plugins/setting install --ignore-workspace --frozen-lockfile --ignore-scripts
node node_modules/electron/install.js
node node_modules/ffmpeg-static/install.js
pnpm hooks:install
pnpm preview:local
```

- **全局指导与维护**：[AGENT.md](AGENT.md)、[AGENTS.md](AGENTS.md)、[贡献指南](CONTRIBUTING.md)、[维护流程](docs/Maintenance.md)、[项目技术报告](docs/Project.md)。
- **开发规范与台账**：[开发指南](docs/specs/development.md)、[发布指南](docs/specs/release.md)、[文档总览](docs/README.md)、[变更台账](docs/CHANGES.json)、[Bug 台账](docs/BUGS.json)。

## 许可与致谢

TabDo 主体源码适用 [MIT 许可证](LICENSE)；演示录屏组件及其衍生修改适用 AGPLv3，组合分发须同时遵守相应开源义务，详见 [演示组件说明](internal-plugins/system/presentation/README.md)。其他依赖、模型与原生组件保留各自许可。

感谢 [ZToolsCenter/ZTools](https://github.com/ZToolsCenter/ZTools) 原作者 Zing、版权持有人 lzx8589561 及社区贡献者（TabDo 基于上游提交 `6c9dee8` 独立发展），同时感谢 [ZTools-plugins](https://github.com/ZToolsCenter/ZTools-plugins)、[ztools-plugin-cli](https://github.com/ZToolsCenter/ztools-plugin-cli)、[ztools-api-types](https://github.com/ZToolsCenter/ztools-api-types) 与 [KDE Connect](https://invent.kde.org/network/kdeconnect-kde) 公开协议文档。

感谢以下原插件作者与团队提供的界面与交互参考：

| 作者或团队               | 原插件                                                |
| ------------------------ | ----------------------------------------------------- |
| Zing                     | clipboard、web-quick-open                             |
| nichijoux                | file-renamer                                          |
| yyxxd                    | batch-rename                                          |
| meidlinger               | dir-break                                             |
| 福州猿力信息科技有限公司 | qrcode-helper                                         |
| leco                     | clipboard-image-paintbrush                            |
| 麦兜                     | sticky-note                                           |
| the_tree                 | local-search-neo                                      |
| kaineooo                 | f-provider                                            |
| ScottLim                 | web-search                                            |
| uTools 团队              | screen-recorder、录频助手、图片批量处理、视频批量处理 |

完整来源链接、固定版本与许可位置见 [第三方来源与致谢](docs/specs/third-party.md)。
