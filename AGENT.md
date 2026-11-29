# AGENT.md

本文是 TabDo 仓库的全局工程指导与文档总入口，适用于人工开发者与自动化 Agent。自动化 Agent 同时加载 [AGENTS.md](AGENTS.md) 中的工具与运行时约束。

## 1. 项目定位与核心边界

- **产品定位**：TabDo 是面向 Windows x64 的鼠标驱动本地桌面工具箱，围绕超级面板提供选区识别、内置工具、演示录屏、悬浮中转、一次性 AI 对话（呼叫AI）、局域网互联与 `session-v1` 按需插件。
- **技术栈与运行时**：Electron 41、Vue 3、TypeScript、Node.js 22、pnpm 9.15.9；内置工具插件使用 Vue 3，演示编辑器使用 React 19，本地持久化使用 LMDB，重型媒体与原生能力通过按次工作进程隔离执行。
- **核心边界**：
  - 正式交付平台为 Windows x64，用户数据默认保存在 `~/.tabdo`，开发预览与自动化测试必须使用显式隔离数据目录。
  - 默认交付范围为工作区源码修改与 `.local/portable-preview/` 本地免安装预览同步（保留已有配置、数据与已安装插件）。
  - `git push`、触发云端构建、发布 Release 与重置预览数据均须由当前用户明确授权，历史记录或先例不构成后续授权。

## 2. 目录与文档导航

项目文档总入口为 `./docs/`，采用“**核心必选文档 + `docs/specs/` 专题规范**”两层结构：

| 路径                                     | 类型     | 职责与读写要求                                                                     |
| ---------------------------------------- | -------- | ---------------------------------------------------------------------------------- |
| [docs/Maintenance.md](docs/Maintenance.md) | 核心必选 | 日常开发、缺陷修复、本地预览、备份回滚与远端发布 SOP；改动前阅读                   |
| [docs/Project.md](docs/Project.md)         | 核心必选 | 独立客观的项目现行技术报告；架构、接口或核心行为变化时同步更新                     |
| [docs/CHANGES.json](docs/CHANGES.json)     | 核心必选 | 结构化变更台账（6 必填字段）；由 `pnpm maintain` 从 `docs/history/entries/*.json` 同步生成 |
| [docs/BUGS.json](docs/BUGS.json)           | 核心必选 | 结构化缺陷台账（7 必填字段）；修复或核验缺陷时同步更新                             |
| [docs/specs/](docs/README.md)              | 按需专题 | 模块设计、工具清单、UI/内存/插件/设置/发布专题规范；索引见 [文档总览](docs/README.md) |
| `.backup/`                                 | 自动备份 | 改动前单份最新备份（`project_latest.tar.gz`），已列入 `.gitignore`               |

## 3. 全局开发红线

1. **改动前必须备份**：执行实质性源码、配置或批量文档修改前，先运行 `pnpm backup` 更新 `.backup/project_latest.tar.gz`（仅保留单份最新备份）。
2. **禁止跳过校验与门禁**：提交保留 `.githooks/`；禁止使用 `--no-verify` 或跳过 `pnpm docs:check` 与 `pnpm maintain:check`。
3. **禁止在 `docs/Project.md` 写入历史与对比修辞**：始终以完成态客观陈述当前架构与行为，不出现版本回忆、前后对比或演进描述。
4. **验证按影响范围执行**：仅运行与当前改动相关的单测、受影响 E2E 和静态检查；**即使在 push、云端构建和 Release 前，也不必运行全量回归（全量 `pnpm test` 或 `pnpm test:e2e`），除非当前用户明确要求**。
5. **Release 后默认不下载校验**：核对云端工作流运行、标签指向、Release 状态与附件上传即可；**Release 之后不必下载产物执行本地校验，除非当前用户明确要求**。
6. **数据与 E2E 隔离**：Electron E2E 通过 `scripts/preview-main.cjs` 直接加载源码并隔离数据目录，禁止为 E2E 打包应用或读写真实 `~/.tabdo`；禁止在线复制数据库或在路径失效时静默创建空白配置。
7. **代码注释与空间清理**：新增或实质修改的函数必须在声明正上方提供完整多行 JSDoc（含 `@param`、`@returns` 及主动 `@throws`），并在关键步骤添加单行注释；每轮结束按 [空间管理规范](docs/specs/workspace-storage.md) 回收临时文件与过期暂存。

## 4. 标准作业闭环

1. **查阅上下文**：检查 `git status`、当前分支与未提交改动（保留已有有效修改），阅读 [维护流程](docs/Maintenance.md)、[项目报告](docs/Project.md)、[改动索引](docs/generated/CHANGES.md)、[Bug 台账](docs/generated/BUGS.md) 及受影响的 `docs/specs/*.md`。
2. **执行自动备份**：运行 `pnpm backup`，确认 `.backup/project_latest.tar.gz` 生成且校验通过。
3. **实施修改与测试**：在规范目录内完成源码或文档修改，同步补充或更新 `tests/` 中受影响的单元/E2E 用例并执行验证。
4. **本地交付与视觉验收**：涉及程序或随包资源时，构建并执行 `pnpm preview:sync` 与 `pnpm test:preview:resources`；涉及界面改动时通过真实窗口或 WebContentsView 截图完成视觉检查。
5. **刷新台账与报告**：新增或更新 `docs/history/entries/*.json`，按需更新 `docs/BUGS.json`、`docs/Project.md` 与 `docs/specs/*.md`；运行 `pnpm maintain`、`pnpm maintain:check` 与 `pnpm docs:check` 生成并核验 `docs/CHANGES.json` 与索引。
6. **空间清理与收尾**：清理本轮已消费的暂存、过期构建载荷与临时脚本，核对根目录与 `.backup/` 无冗余残留；若当前用户已明确授权远端操作，再执行提交、push、云端构建与 Release 状态核验。
