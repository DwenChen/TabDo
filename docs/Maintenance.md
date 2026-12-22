# TabDo 维护流程

本文规定 TabDo 仓库日常迭代、缺陷修复、备份回滚、本地预览交付及远端发布的标准操作流程（SOP）。自动化 Agent 同时遵守 [AGENT.md](../AGENT.md) 与 [AGENTS.md](../AGENTS.md)。

## 标准维护流程

1. **建立上下文**：检查 `git status`、当前分支与已有未提交改动（保留有效修改）；阅读 [项目报告](Project.md)、[改动索引](generated/CHANGES.md)、[Bug 台账](generated/BUGS.md) 及受影响专题文档（`docs/specs/`）。
2. **改动前备份**：执行 `pnpm backup` 生成 `.backup/project_latest.tar.gz` 并完成完整性校验（仅保留单份最新备份）。
3. **实施与同步维护测试**：在规范目录内修改源码或配置，同步补充、修订或清理 `tests/` 中受影响的单元测试与源码 Electron E2E 用例；若功能、入口、选择器、文案或默认行为已合并、撤销或移除，须在同轮移除陈旧断言与过时夹具，并同步更新 `tests/regressions/suites.json` 与 [回归分组说明](../tests/regressions/README.md)（细则见 [测试指南](../tests/README.md#测试集修订与清理规范)）。
4. **本地验证**：运行 `pnpm typecheck`、`pnpm typecheck:setting`、`pnpm lint`，以及与本次改动相关的单元测试和受影响 E2E 文件。
   - 测试通过 `pnpm test` 与 `pnpm test:e2e` 运行，日志、参数与真实退出码自动归档至 `.artifacts/runs/`（失败同样保留）。
   - 涉及界面改动时，等待稳定正文后直接捕获插件 `WebContentsView` 可见区域截图完成视觉检查，并将观察结果记入当轮记录。
5. **本地预览交付（涉及程序或随包资源时）**：按 [开发指南](specs/development.md#本地免安装交付) 执行构建、`pnpm preview:sync` 与 `pnpm test:preview:resources`，确认 `data/`、`legacy/` 与已安装插件逐文件完整保留。纯仓库文档修改不执行构建和预览同步。
6. **更新台账与报告**：
   - 新增或更新 `docs/history/entries/YYYY-MM-DD-序号-主题.json`（必填 `id`、`date`、`summary`、`changes`、`checks`、`pending`）。
   - 涉及缺陷处理时同步更新 [BUGS.json](BUGS.json)（必填 `id`、`title`、`status`、`cause`、`fix`、`cases`、`coverage`）与 `tests/regressions/suites.json`。
   - 若系统架构、模块职责、接口契约或核心配置发生变化，同步更新 [Project.md](Project.md) 及 `docs/specs/` 下对应规范。
7. **空间清理与校验收尾**：
   - 按 [项目空间管理规范](specs/workspace-storage.md) 回收本轮已消费的暂存目录、过期程序回退载荷与一次性脚本；预览同步核验后仅保留最近一次 `previous-resources` 回退副本及全部 `preservation.json`。
   - 执行 `pnpm docs:check`、`pnpm maintain`（自动生成 `docs/CHANGES.json` 与 `docs/generated/*.md`）、`pnpm maintain:check` 与 `git diff --check`。

## 备份与回滚流程

- **生成备份**：`pnpm backup`（`scripts/backup-project.cjs`）排除 `.backup/`、`node_modules/`、`out/`、`dist/`、`.git/`、`.local/`、`.artifacts/`、运行时缓存及预生成产物后打包为 `.backup/project_latest.tar.gz`，校验归档条目完整性后原子替换旧备份。
- **恢复现场**：需要回滚源码与工作区配置时运行 `pnpm backup:restore`，脚本先校验 `.backup/project_latest.tar.gz` 与 `.backup/latest.meta.json` 中的 SHA-256 摘要及路径安全边界，再解压恢复工作区文件；恢复后重新运行 `pnpm typecheck` 与相关测试确认状态。
- **预览回退与资料重置**：
  - 免安装预览固定位于 `.local/portable-preview/`，手动测试通过根 `PreviewPortable.cmd` 启动（源码预览使用 `Preview.cmd`），不得绕过启动器直接双击 `TabDo.exe`。
  - 仅在当前用户明确要求重置预览数据时执行 `pnpm preview:reset --confirm-reset`，脚本在确认进程退出、完整备份并逐文件校验 `data/` 与 `legacy/` 后再创建空目录。

## 交付边界与远端发布策略

- **授权原则**：日常交付止于工作区修改与本地预览同步。`git push`、触发云端构建、发布 Release 与重置预览数据各自需要当前用户明确授权，历史记录或先例不构成下一次授权。
- **文档强制门禁**：`git push`、云端构建与 Release 前必须对照当前源码审校受影响的 README、专题规范、两份本地教程（`internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts` 与 [本地教程](specs/usage-guide.md)）、`changelog.md` 及当轮维护记录，并通过 `pnpm docs:check` 与 `pnpm maintain:check`。自动检查不替代人工审校。
- **回归测试策略**：push、云端构建与 Release 前**不必运行全量回归**（全量 `pnpm test` 或 `pnpm test:e2e`），仅执行受影响单测、受影响 E2E 文件与静态检查；**仅在用户明确要求时运行全量回归**。
- **发布后核验策略**：Release 工作流完成后核对构建与发布状态、运行提交 SHA、标签指向、Release 正式状态及附件上传结果；**Release 之后不必下载产物执行本地校验，仅在用户明确要求时下载并校验 SHA-256/SHA-512 与包内文件**。详细发布步骤见 [版本发布与升级](specs/release.md)。

## 提交与环境维护

- **Git Hooks**：通过 `pnpm hooks:install` 启用 `.githooks/`。`pre-commit` 自动运行 `project-maintenance.cjs commit` 并检查空白符；`pre-push` 执行 `pnpm maintain:check` 与 `pnpm docs:check`。禁止使用 `--no-verify` 跳过钩子。
- **环境与依赖**：使用 Node.js 22、pnpm 9.15.9；依赖变更须同步锁文件与对应许可声明（参见 [第三方来源](specs/third-party.md)）。禁止将日志、测试截图、下载包、密钥或个人配置放入根目录或纳入提交。
- **换行与编码**：遵守 `.gitattributes` 的 LF 规则，Windows `.cmd` 脚本保留 CRLF；第三方许可与原生供应商文件不作无关改写。
