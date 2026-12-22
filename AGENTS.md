# AGENTS.md

本文定义自动化 Agent 在 TabDo 仓库中的强制执行约束，与全局入口 [AGENT.md](AGENT.md) 及 [维护流程](docs/Maintenance.md) 协同使用。

## 工作前提与规范闭环

- 修改前先检查 `git status` 与现有差异，保留用户及其他任务未提交内容；依次阅读 [维护流程](docs/Maintenance.md)、[项目报告](docs/Project.md)、[改动索引](docs/generated/CHANGES.md)、[Bug 台账](docs/generated/BUGS.md) 及受影响专题文档。
- 实质性改动开始前执行 `pnpm backup` 更新 `.backup/project_latest.tar.gz`（仅保留单份最新备份）。
- 每轮新增或更新 `docs/history/entries/*.json`，据实记录原因、改动、检查结果、未验收项和预览状态；缺陷修复同步更新 [docs/BUGS.json](docs/BUGS.json) 与 `tests/regressions/suites.json`。
- 收尾执行 `pnpm docs:check`、`pnpm maintain` 与 `pnpm maintain:check`，提交保留 `.githooks/`；禁止将日志、临时脚本、下载文件或个人资料留在根目录或纳入提交。
- 空间管理遵守 [项目空间管理规范](docs/specs/workspace-storage.md)：每轮回收已消费的程序暂存与一次性脚本；预览同步核验后只保留最近一次程序回退及全部 `preservation.json`。

## 交付、push 与 Release 边界

- **日常交付**：完成工作区修改并同步至 `.local/portable-preview/`（通过 `PreviewPortable.cmd` 使用隔离数据，保留已有配置与插件）。未经当前用户明确授权，不得执行 `git push`、触发云端构建、发布 Release 或重置预览数据。
- **远端操作前置条件**：执行 `git push`、云端构建或 Release 前，必须对照当前源码审校并更新受影响的文档、应用内教程与维护记录，并通过 `pnpm docs:check` 与 `pnpm maintain:check`（自动检查不替代人工对行为、界面用语和格式的审校；禁止跳过 hooks 或云端文档门禁）。
- **测试与校验边界**：
  - 禁止在未获用户明确要求时运行全量回归（全量 `pnpm test` 或全量 `pnpm test:e2e`）；**push、云端构建与 Release 前同样不必运行全量回归，仅运行受影响的单测、受影响 E2E 文件、类型检查与维护/文档校验，除非用户明确要求**。
  - **测试集同步更新与清理**：每当功能合并、拆分、移除、撤销或界面选择器、文案、默认行为变化时，须在同一轮同步修订受影响的单测、E2E 用例、夹具、`tests/regressions/suites.json` 与 `tests/regressions/README.md`；及时移除已废弃的断言、死选择器与误导性夹具，并在替代覆盖位置或当轮维护记录中注明去向（禁止保留过时断言，也禁止无说明删减有效回归保护）。具体口径见 [测试指南](tests/README.md#测试集修订与清理规范)。
  - **Release 完成后只需核对云端工作流运行、标签指向、Release 状态与附件上传；不必在 Release 后下载产物进行本地校验，除非用户明确要求**。

## 模块强制约束

- **演示编辑侧栏**：遵守 [UI 规范](docs/specs/presentation-inspector-ui.md)，统一标题、小节、子选项、描述、开关对齐、折叠留白与滚动条；涉及导轨时同步验证撤销与重做。
- **内置工具及宿主能力**：遵守 [工具开发规范](docs/specs/tools-development.md) 与 [工具清单](docs/specs/tools-catalog.md)；按功能去重并保留简洁唯一的中文普通入口，相关操作归同一分类，不同功能使用可区分图标，可见窗口具备任务栏图标。
- **第三方插件与市场**：遵守 [插件开发规范](docs/specs/plugin-development.md) 与 [插件市场规范](docs/specs/plugin-market.md)；统一采用 `session-v1` 生命周期，不恢复退出保活、跟随宿主启动或旧市场服务。
- **设置、快捷键与数据路径**：遵守 [设置开发规范](docs/specs/settings-development.md)；应用快捷键集中于“快捷键”且首次全关，“设置”来源指令默认关闭，含演示录屏与呼叫AI的七个常用工具默认固定；仅补缺失配置，保留已有明确选择；数据迁移必须在退出后执行、逐文件校验并保留原件。

## 生命周期与内存约束

- 内存优化遵守 [内存与重开体验规范](docs/specs/memory-development.md)：100MB 仅作为无任务、无临时常驻时的全应用闲置目标，分别记录工作集与私有提交量并联合验证重开速度。
- 工具或插件退出前台后立即取消前台活动并释放临时资源；必要任务登记完整操作链，完成、失败、取消或超时后立即清理；禁止长期缓存旧工具视图、模型或工作进程。
- 用户可通过宿主标题栏右上角的原生“临时常驻”开关保留当前独立会话（默认关闭且不落库，嵌入页面启用时先分离，与置顶图钉分设图标）；开发者仅声明支持状态，不自建开关或主动开启。
- 清理仅作用于所属会话运行时，不得删除配置、剪贴板历史、收藏或已安装插件，不得停止宿主全局剪贴板采集，也不终止用户自行打开的外部程序。

## 代码注释规范

- 新增或实质修改的方法和函数必须在声明正上方提供多行 JSDoc，说明职责并为每个参数提供 `@param`、为返回值提供 `@returns`（包括 `void` 与 `Promise<void>`）；主动抛错时补充 `@throws`。
- 在准备、校验、状态切换、资源发布、回滚及清理等关键步骤前添加单行注释，说明目的、约束或失败边界，并与当前实现保持一致。

## Electron E2E 规范

- 使用 `pnpm test:e2e <受影响测试文件>`，通过 `scripts/preview-main.cjs` 直接加载源码（设置服务地址 `TABDO_SETTING_DEV_SERVER_URL=http://127.0.0.1:15177`），禁止为 E2E 执行 `electron-builder`、`pnpm build:unpack` 或安装额外 Chromium。
- 显式隔离 `TABDO_DATA_ROOT` 与 `TABDO_LEGACY_USER_DATA_PATH`，不读写真实 `~/.tabdo`。
- 界面改动交付前须执行视觉检查：等待正文稳定后直接截取插件 `WebContentsView` 当前可见区域（禁止与宿主截图拼接），截图与 trace 输出至 `test-results/playwright/`（不提交），并将观察结果写入当轮记录。
