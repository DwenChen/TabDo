# TabDo 开发指南

本文说明开发环境准备、源码运行方式、数据隔离、模块入口选择、本地验证及免安装预览交付流程。使用说明见 [产品说明](../../README.md) 与 [本地教程](usage-guide.md)，日常交付与维护流程见 [维护流程](../Maintenance.md)，提交要求见 [贡献指南](../../CONTRIBUTING.md)。

## 环境准备

正式验证与发行平台为 Windows x64，使用 Node.js 22、pnpm 9.15.9 及锁文件指定的 Electron 版本；根项目与设置插件独立维护依赖。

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

上述安装流程先跳过默认安装脚本，再显式下载 Electron 与媒体工具所需的 FFmpeg 预编译二进制；下载异常时优先检查网络与代理设置，不通过修改依赖版本或锁文件绕过问题。随包原生组件需重建时按对应资源说明操作，中间文件置于 `.artifacts/native/`。

## 运行方式与数据隔离

`pnpm preview:local` 或 `Preview.cmd` 通过 `scripts/preview-main.cjs` 直接加载源码（主进程在内存中转换，Vue 页面由 Vite 提供），无需预先打包 `out/` 或 `dist/`。

| 用途           | 启动入口                             | 隔离数据目录                                                     |
| -------------- | ------------------------------------ | ---------------------------------------------------------------- |
| 日常源码预览   | `pnpm preview:local` / `Preview.cmd` | `.local/source-preview-data/` 与 `.local/source-preview-legacy/` |
| 自动化窗口测试 | `pnpm test:e2e <测试文件>`           | 各用例显式创建的临时 `data` 与 `legacy` 目录                     |
| 成品手动测试   | `PreviewPortable.cmd`                | `.local/portable-preview/` 下的隔离资料                          |

开发服务回环端口：`127.0.0.1:5174`（宿主渲染器）、`127.0.0.1:15177`（设置插件）、`127.0.0.1:15178`（工具插件）。源码预览窗口退出后开发服务保持运行以支持重开，按 `Ctrl+C` 结束全部服务；直接打开子页面 URL 不具备完整宿主桥接。

源码 E2E 通过工具服务的 `/__tabdo_source_preview_ready` 等待三项服务全部监听并校验 HTTP 状态后再启动 Electron。

## 模块入口与修改规范

先查阅 [项目技术报告](../Project.md) 与 [项目和测试索引](../generated/PROJECT_INDEX.md) 定位模块，再沿真实调用链修改：纯逻辑置于 `src/shared/`，系统调用、进程与资源生命周期由 `src/main/` 或工作进程承担，渲染层负责状态与交互。

- **内置工具**：遵守 [工具开发规范](tools-development.md) 与 [工具清单](tools-catalog.md)，同步功能清单、路由、首帧尺寸、原生图标与任务栏身份。
- **设置、快捷键与数据路径**：遵守 [设置开发规范](settings-development.md) 与 [数据备份与迁移](backup-and-migration.md)。
- **第三方插件与市场**：遵守 [插件开发规范](plugin-development.md) 与 [插件市场规范](plugin-market.md)。
- **翻译与 OCR Provider**：遵守 [Provider 开发指南](provider-development-guide.md) 与 [识别与翻译](builtin-providers.md)。
- **呼叫AI**：会话、权限审批、内置运行时、脚本回执与网页工具由 `src/main/core/callAiService.ts` 管理（`pnpm build:call-ai` 构建 agent 与 Windows 运行时）；详见 [呼叫AI规范](call-ai.md)。
- **演示录屏**：宿主入口为 `src/main/core/presentationRecorder.ts`，编辑器与桥接位于 `internal-plugins/system/presentation/`（构建前自动运行 `scripts/build-presentation.cjs`）；许可见 [演示组件说明](../../internal-plugins/system/presentation/README.md)。

### 会话与悬浮中转核心入口

| 入口                                  | 职责                                       |
| ------------------------------------- | ------------------------------------------ |
| `src/main/core/temporaryResidency.ts` | 当前 `WebContents` 的能力声明与临时常驻状态 |
| `src/main/api/plugin/lifecycle.ts`    | 插件生命周期声明、宿主开关验证与分离/关闭链 |
| `src/main/core/toolsTextFloat.ts`     | 悬浮中转会话、复制追加、容量与临时图片清理 |
| `resources/tools-text-float*`         | 中转窗口界面、受控 preload 与拖放交互      |

## 验证与证据

按实际改动范围选择验证命令；**未获用户明确要求时禁止运行全量回归（全量 `pnpm test` 或 `pnpm test:e2e`），包括在 push、云端构建和 Release 前**。

```powershell
# 静态检查
pnpm typecheck
pnpm typecheck:setting
pnpm lint

# 受影响单元测试与回归分组
pnpm test tests/main/clipboardSelectionState.test.ts
pnpm test:regressions floating-relay --list

# 受影响源码 Electron E2E（按文件顺序执行）
pnpm test:e2e tests/e2e/floating-relay.spec.ts --workers=1

# 维护与文档校验
pnpm docs:check
pnpm maintain
pnpm maintain:check
git diff --check
```

- **归档机制**：`pnpm test` 与 `pnpm test:e2e` 自动归档命令、日志、退出码及 Playwright 截图/trace 至 `.artifacts/runs/`。
- **E2E 隔离**：测试显式隔离 `TABDO_DATA_ROOT` 与 `TABDO_LEGACY_USER_DATA_PATH`，不读写 `~/.tabdo`；禁止为 E2E 打包应用或另行安装 Playwright Chromium。
- **视觉验收**：涉及界面元素或展示状态的修改，须通过真实宿主打开受影响页面，等待正文稳定后直接截取插件 `WebContentsView` 可见区域（不与宿主截图拼接），核对明暗主题、材质透明、布局对齐与滚动边界，并将观察结果记入当轮记录。
- **内存专项**：涉及内存或会话回收的改动须遵守 [内存与重开体验规范](memory-development.md)，联合记录工作集、私有提交量、资源释放与重开响应耗时。

## 本地免安装交付

本地固定免安装预览位于 `.local/portable-preview/`。涉及程序或随包资源变更时，先退出所有预览窗口再执行：

```powershell
pnpm build
pnpm preview:sync
pnpm test:preview:resources
```

同步脚本仅替换程序资源并逐文件核验 `data/` 与 `legacy/` 完整保留，随后通过根 `PreviewPortable.cmd` 启动测试；核验通过后按 [空间管理规范](workspace-storage.md#预览同步后的收尾) 清理本轮已消费的程序暂存与过期回退副本。纯仓库文档修改不运行构建与预览同步。远端 `git push`、云端构建与 Release 流程见 [版本发布与升级](release.md)。
