# TabDo 贡献指南

欢迎参与 TabDo 的功能改进、缺陷修复、测试补充与文档完善。开始前请先阅读 [AGENT.md](AGENT.md)、[项目技术报告](docs/Project.md)、[开发指南](docs/specs/development.md) 与 [维护流程](docs/Maintenance.md)；自动化 Agent 同时遵守 [AGENTS.md](AGENTS.md)。

## 提交问题或建议

通过 [GitHub Issues](https://github.com/DwenChen/TabDo/issues) 反馈时请附带：应用版本、Windows 版本、安装版或免安装版、最小复现步骤、预期结果与实际结果。界面问题补充屏幕缩放比例与截图，并清除日志中的密钥、令牌、私人正文和本机路径。功能建议请说明使用场景、当前阻塞与期望行为。

## 实现与验证

1. 检查 `git status` 与现行改动，确定受影响模块，保留工作区中未提交的其他修改；实质改动前运行 `pnpm backup` 更新单份备份。
2. 遵循对应模块规范：内置工具见 [工具开发规范](docs/specs/tools-development.md)，设置见 [设置开发规范](docs/specs/settings-development.md)，插件见 [插件开发规范](docs/specs/plugin-development.md)。
3. 新增或实质修改的函数须在声明正上方补全多行 JSDoc，并在关键状态切换、校验、回滚与清理处添加单行注释。
4. 运行 `pnpm typecheck`、`pnpm typecheck:setting` 与受影响的单元测试/源码 Electron E2E（数据显式隔离，禁止为 E2E 打包应用）；push 前无需运行全量回归，除非当前任务明确要求。
5. 新增或更新 `docs/history/entries/*.json` 记录本轮变更；缺陷修复同步更新 [docs/BUGS.json](docs/BUGS.json) 与 `tests/regressions/suites.json`。
6. 执行 `pnpm docs:check`、`pnpm maintain`、`pnpm maintain:check` 与 `git diff --check`，使用 `.githooks/` 提交，禁止使用 `--no-verify`。

## 文档修订规范

- 先对照当前源码和清单核实行为，再调整文案。产品说明使用界面可见名称；开发规范明确模块入口、状态边界与资源归属；历史条目仅保留当时事实。
- 应用内教程正文维护在 `internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts`，修改时同步更新 [本地教程](docs/specs/usage-guide.md)，保留章锚点与离线说明。
- 仅修改仓库文档时核对链接、锚点、格式与维护索引，无需重建应用；修改随应用分发的教程或界面时须验证源码页面并同步本地免安装预览。
- 执行 `git push`、云端构建或 Release 前必须先审校受影响文档并通过 `pnpm docs:check` 与 `pnpm maintain:check`（自动门禁不替代人工审校）。

## 审阅与兼容边界

- PR 须说明修改原因、最终行为、实测命令与结果，以及未覆盖的设备或场景边界。
- 保持既有配置、快捷键、固定项、插件私有数据与 LMDB 格式兼容；临时资源清理不得误删持久资料或中断全局剪贴板采集。
- 新增或替换第三方资源时保留原始许可并同步更新 [第三方来源](docs/specs/third-party.md)。
- 扩展插件源码与索引在 [TabDo-plugins](https://github.com/DwenChen/TabDo-plugins) 独立维护与发布；日常修改默认交付至本地免安装预览，远端操作及数据重置均须当前用户明确指示。
