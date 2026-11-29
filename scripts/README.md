# 脚本职责与稳定入口

| 分类           | 入口                                                                                                        | 作用                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 自动备份       | `backup-project.cjs`                                                                                        | 改动前打包单份最新备份（`.backup/project_latest.tar.gz`）并校验完整性，支持回滚恢复         |
| 自动维护       | `project-maintenance.cjs`                                                                                   | 根临时材料归档、生成 `docs/CHANGES.json` 与 `docs/generated/*`、校验 `docs/BUGS.json` 与提交记录 |
| 文档门禁       | `check-docs.mjs`                                                                                            | 检查本地链接/锚点、工具清单与两份教程一致性；推送、云端构建与发布前必检                       |
| 测试入口       | `run-tests.cjs`、`test-regressions.cjs`                                                                     | 自动留存测试输出与真实退出码；按历史故障分组执行（默认仅运行受影响测试）                      |
| 源码预览       | `preview-local.cjs`、`preview-main.cjs`、`source-loader.cjs`、`preview-renderer.mjs`、`preview-preload.cjs` | 加载源码和预编译运行时；源码 Electron E2E 复用稳定入口                                        |
| 免安装预览     | `sync-portable-preview.cjs`、`verify-portable-preview.cjs`                                                  | 只切换程序资源、保留数据；只读核验完整产物                                                    |
| 显式重置       | `reset-portable-preview.cjs`                                                                                | 仅在用户明确授权后备份并重置预览数据，不改动程序                                              |
| 原生构建       | `build-tools-screenshot.cjs`                                                                                | 固定来源版本的截图模块重现，构建中间文件进入 `.artifacts/native/`                             |
| 定位与性能     | `compare-windows-scanner.cjs`、`diagnose-windows-scanner-paths.cjs`、`measure-lmdb-memory.mjs`              | 专项目标诊断脚本，不纳入默认检查                                                              |
| 版本与发布支持 | `version-utils.mjs`、`update-metadata.mjs`、`updater.mjs`                                                   | 版本解析、云端制品更新元数据生成                                                              |

禁止在根目录遗留 `_fix*.cjs` 等一次性脚本；临时诊断置于 `.artifacts/`，可复用工具放入本目录并补全 JSDoc、单元测试与维护记录，严禁在脚本或日志中写入凭据。

产物保留与清理遵守 [项目空间管理规范](../docs/specs/workspace-storage.md)。`project-maintenance.cjs` 负责索引生成与校验，不代替空间清理；预览同步核验通过后，执行者须同轮清理已消费暂存与多余回退副本。纯文档任务不重建或同步预览。
