# TabDo 测试指南

测试按运行层组织，完整文件清单见 [项目与测试索引](../docs/generated/PROJECT_INDEX.md)，跨模块历史故障覆盖见 [回归分组](regressions/README.md)。

内存专项回归遵守 [内存与重开体验规范](../docs/specs/memory-development.md)，通过 `pnpm test:regressions idle-memory --list` 查看覆盖清单。

| 目录                      | 验证范围                                       |
| ------------------------- | ---------------------------------------------- |
| `main/`                   | 宿主服务、系统能力、插件、数据库、隔离与运行时 |
| `renderer/`               | 渲染器纯逻辑                                   |
| `scripts/`                | 备份、归档、预览、维护、文档门禁与发布元数据   |
| `e2e/`                    | 真实源码 Electron 用户流程                     |
| `regressions/suites.json` | 按历史故障编排测试，执行时自动去重             |

## 执行入口与策略

```powershell
pnpm test tests/main/mediaOperations.test.ts
pnpm test:regressions --list
pnpm test:regressions media-note-interaction --list
pnpm test:e2e tests/e2e/media-batch.spec.ts
```

日常开发及 `git push`、云端构建、Release 前，均只执行受影响的单测、受影响 E2E 文件与类型检查（`pnpm typecheck`、`pnpm typecheck:setting`）；**不必运行全量回归（全量 `pnpm test` 或 `pnpm test:e2e`），除非用户明确要求**。

## 隔离与截图

E2E 直接加载 `scripts/preview-main.cjs` 源码，自动准备回环服务与临时 Electron 实例，显式隔离 `TABDO_DATA_ROOT` 与 `TABDO_LEGACY_USER_DATA_PATH`（设置页使用 `TABDO_SETTING_DEV_SERVER_URL=http://127.0.0.1:15177`）。测试不读写真实 `~/.tabdo`，不为 E2E 打包应用，也不安装额外 Chromium。多个依赖同一桌面或端口的专项按顺序执行。

界面验证从真实宿主启动工具或插件，等待正文稳定特征后直接截取插件 `WebContentsView` 当前可见区域，禁止与宿主截图拼接；设备、多屏、DPI 与原生材质边界在维护记录中单独写明。

## 测试集修订与清理规范

- **同轮同步更新**：凡功能合并、拆分、移除、撤销，或入口功能码、界面选择器、提示文案、默认行为变化，必须在同一轮同步更新受影响的单测、E2E、夹具、`tests/regressions/suites.json` 与 [回归分组说明](regressions/README.md)。
- **清理陈旧断言与夹具**：及时删除面向已移除页面/选择器/指令的断言，以及与当前行为矛盾的夹具文案（例如已取消的桌面通知或已删除的功能码），避免测试名、夹具或说明误导后续排查。
- **保留可追溯的替代覆盖**：删除旧断言前确认对应能力已有新用例或反向回归断言覆盖；若确属撤销或下线功能，须在测试注释、回归说明或当轮 `docs/history/entries/*.json` 中注明去向，不得静默削弱有效保护。
- **校验范围保持收敛**：修订测试集后，仅运行受影响的单测、受影响 E2E 文件、静态检查与文档/维护校验；未经用户明确要求不跑全量回归。

## 结果归档与门禁

`pnpm test` 与 `pnpm test:e2e` 将输出、参数、时间与真实退出码自动归档至 `.artifacts/runs/<时间-类型>/`（失败同样保留）；Playwright 截图与 trace 输出到 `test-results/playwright/` 后随当次归档副本保存。

修改随包教程时，须通过 `tests/e2e/local-tutorial.spec.ts` 验证真实入口、章节、搜索、离线阅读与重启资料保留。push、云端构建与 Release 前须通过 `pnpm docs:check` 与 `pnpm maintain:check`，并由人工核对行为、术语与格式。
