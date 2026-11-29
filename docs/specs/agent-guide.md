# Agent 执行指南

本文面向自动化 Agent，细化上下文建立、实现推进、验证取证与交付顺序，与 [AGENT.md](../../AGENT.md)、[AGENTS.md](../../AGENTS.md) 及 [维护流程](../Maintenance.md) 协同使用。

## 1. 上下文建立与规范区分

- 开始任务前检查 `git status`、当前分支、远端与未提交改动，保留用户及其他任务已有修改；禁止通过回滚、清空目录或重建配置获取干净状态。
- 依次阅读 [维护流程](../Maintenance.md)、[项目技术报告](../Project.md)、[改动索引](../generated/CHANGES.md)、[Bug 台账](../generated/BUGS.md) 及受影响的专题规范。
- 区分**现行规范**与**历史事实**：`Project.md`、`README.md` 与 `docs/specs/` 规定当前实现要求；`docs/CHANGES.json`、`docs/history/entries/` 与 `docs/BUGS.json` 记录当时的操作与验收事实。历史版本号、通过数量、授权或数据重置许可均不能直接沿用到当前任务。

## 2. 改动前备份与实现约束

- 实质性修改开始前运行 `pnpm backup` 更新 `.backup/project_latest.tar.gz`（仅保留单份最新备份）。
- 先沿真实调用链定位资源所有者再做最小改动；保留既有配置键、功能码与插件身份兼容，仅在存在消费者时保留旧兼容入口。
- 新增或实质修改函数按规范编写完整多行 JSDoc（含 `@param`、`@returns`、主动 `@throws`）与关键步骤单行注释。
- 界面改动须经真实宿主或独立窗口入口验证，禁止仅单独挂载 Vue 组件而绕过命令路由、窗口尺寸、任务栏身份与会话管理。
- 文档任务先对照源码与清单核实行为，再调整文案；修改应用内教程 `tutorialChapters.ts` 时同步更新 [本地教程](usage-guide.md)，验证源码页面并同步本地预览；仅修改仓库文档时不重建程序。

## 3. 验证、截图与证据规范

- 按受影响模块选择检查，运行 `pnpm typecheck`、`pnpm typecheck:setting`、`pnpm lint` 及相关的 `pnpm test` / `pnpm test:e2e`；未获用户明确要求时禁止运行全量回归（包括 push 前）。
- Electron E2E 直接加载 `scripts/preview-main.cjs` 源码，显式隔离 `TABDO_DATA_ROOT` 与 `TABDO_LEGACY_USER_DATA_PATH`，禁止读写真实 `~/.tabdo`、为 E2E 打包应用或安装额外 Chromium。
- 界面验证等待正文稳定特征后直接截取插件 `WebContentsView` 当前可见区域，禁止与宿主截图拼接；测试输出、日志、退出码与截图自动归档在 `.artifacts/runs/` 与 `test-results/playwright/`。
- 测试结论必须严格匹配实测范围：跳过、未运行、仅静态断言或仅检查接口标志，不得表述为完整流程通过，须在 `pending` 中写明未覆盖边界。

## 4. 空间收尾与交付顺序

1. 按 [项目空间管理规范](workspace-storage.md) 清理本轮已消费的程序暂存、过期回退载荷与一次性脚本，确保 `.backup/` 仅存一份最新备份且无临时文件残留。
2. 补全 `docs/history/entries/*.json`（并在缺陷处理时更新 `docs/BUGS.json` 与 `tests/regressions/suites.json`），若架构或核心行为变更则同步更新 `docs/Project.md` 与受影响 `docs/specs/*.md`。
3. 执行 `pnpm docs:check`、`pnpm maintain`（刷新 `docs/CHANGES.json` 与生成索引）、`pnpm maintain:check` 与 `git diff --check`。
4. 涉及程序或随包资源时，执行 `pnpm build`、`pnpm preview:sync` 与 `pnpm test:preview:resources` 核验本地免安装预览（保留全部既有配置与插件），清理过期回退副本后再次运行 `pnpm maintain:check`。
5. 仅当当前用户明确授权远端操作时，使用 `.githooks/` 提交并执行 `git push`、触发云端构建与 Release；跟踪工作流至完成并核对提交 SHA、标签、Release 状态与附件上传，除非用户明确要求，不必在 Release 后下载产物本地校验。最终向用户如实报告完成项、验证命令与结果、预览状态、未验收边界及可访问的 Release/工作流链接。
