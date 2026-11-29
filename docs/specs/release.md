# 版本发布与升级

本文规定 TabDo 的版本规则、构建发布流程、产物说明与旧版本迁移方式。正式交付平台为 Windows x64；开发验证见 [开发指南](development.md)，日常交付及授权规则见 [维护流程](../Maintenance.md)。

## 发布前置条件

执行 `git push`、触发云端构建与发布 Release 均须由当前用户明确授权。历史记录、脚本示例、Git hooks 与已有发行版不构成后续授权；预览数据重置属于独立动作，不由发布授权推导。

1. **文档审校门禁（强制）**：对照最终源码审校并更新受影响的 `README.md`、`docs/Project.md`、`docs/specs/*`、两份本地教程（`internal-plugins/setting/src/views/UsageGuide/tutorialChapters.ts` 与 [本地教程](usage-guide.md)）、`changelog.md` 及当轮记录，并确保 `pnpm docs:check` 与 `pnpm maintain:check` 通过。自动检查不替代人工对行为、术语与格式的审校，不得跳过 hooks 或云端文档校验。
2. **版本与记录同步**：更新 `package.json` 版本号、`README.md` 基准版本、`changelog.md` 当版条目及 `docs/history/entries/*.json`（涉及缺陷同步 [BUGS.json](../BUGS.json)）。
3. **本地检查（按改动范围）**：执行 `pnpm typecheck`、`pnpm typecheck:setting`、`pnpm lint` 及受影响的单测和源码 Electron E2E。**push、云端构建与 Release 前不必运行全量回归（全量 `pnpm test` 或全量 `pnpm test:e2e`），仅在用户明确要求时执行。**
4. **本地预览同步（涉及程序或随包资源时）**：执行 `pnpm build`、`pnpm preview:sync` 与 `pnpm test:preview:resources`，确认 `.local/portable-preview/` 中的配置、数据与已安装插件逐文件保留，并清理过期暂存与多余回退副本。
5. **维护校验与提交**：执行 `pnpm docs:check`、`pnpm maintain`、`pnpm maintain:check` 与 `git diff --check`，通过 `.githooks/` 提交并核对暂存清单无本机数据、`.backup/`、日志、截图或凭据。

## 云端构建与发布

1. 推送 `main` 分支后，通过推送与 `package.json` 一致的 `v<版本>` 标签，或在 GitHub Actions 手动触发 `Release TabDo`（`.github/workflows/release.yml`）工作流；单次发布仅使用一个触发入口，避免重复执行。
2. 云端 Windows Runner 安装根项目与设置插件依赖，运行 `pnpm maintain:check`、`pnpm docs:check`、`pnpm typecheck`、`pnpm typecheck:setting` 与 `pnpm build:win`（`build/afterPack.js` 同时验证呼叫AI随附的 `npm`、`npx` 与 `pip` 命令），归档 `win-x64` 制品。
3. Publish Job 再次执行 `pnpm docs:check`，解析版本与标签一致性，通过 `scripts/updater.mjs` 生成更新元数据，并以 `GITHUB_TOKEN` 创建正式 Release 与上传附件。

当前仓库未配置 Windows 代码签名证书，也不正式发布 macOS 或 Linux 产物；非 Windows 构建脚本仅供开发参考，不代表正式支持承诺。

## 产物说明与验收标准

| 产物                                      | 用途               |
| ----------------------------------------- | ------------------ |
| `TabDo-<版本>-win-x64-setup.exe`          | Windows NSIS 安装包 |
| `TabDo-<版本>-win-x64.zip`                | 免安装完整程序压缩包 |
| `TabDo-<版本>-win-x64-setup.exe.blockmap` | 安装包差分更新元数据 |
| `latest.yml`                              | 标准自动更新清单   |

- **默认验收范围**：跟踪工作流直到 `build` 与 `publish` 作业全部成功；核对运行提交 SHA、标签指向、Release 正式状态（非草稿、非预发布、版本与 `latest` 标记）及上述四个附件均已上传。仅有“触发成功”不能记为发布完成。
- **下载校验条件**：**Release 完成后默认不下载产物进行本地 SHA-256/SHA-512 或 ZIP 解包校验；仅在当前用户明确要求下载校验时才下载全部产物并逐项核验。**
- **异常处理**：构建失败时根据云端日志定位并修复后重新触发；已发布的正式版本标签与产物不得覆盖或强推，需要修正时发布新的补丁版本。

## 从旧仓库版本迁移

TabDo 独立仓库从 `1.0.0` 起计数，与旧 fork 仓库的 `1.x` / `2.x` 版本相互独立；旧 fork 的 `2.x` 无法通过自动更新识别本仓库新版本，须从本仓库 Releases 手动下载安装。

1. 在现有程序中导出完整备份（`.ztbackup`），并退出全部相关进程。
2. 安装版运行新安装包；若安装器阻止较低版本号覆盖，先卸载旧程序（**保留应用数据，勿勾选或执行数据清理**），再安装新版本。
3. 免安装版完整解压至新程序目录，保留原数据位置与自定义启动参数（免安装不改变默认 `~/.tabdo` 位置规则）。
4. 启动后核对设置、快捷键、固定项、剪贴板历史、收藏与已安装插件；需要回滚时按 [数据恢复流程](backup-and-migration.md#恢复与回滚) 执行。
