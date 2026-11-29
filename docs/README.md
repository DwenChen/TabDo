# TabDo 文档总览

本目录采用“**核心必选文档 + `specs/` 专题规范**”两层结构：根目录与本页提供全局入口和索引，各领域细粒度规则集中沉淀在 `docs/specs/`。

- **全局指南与维护**：[AGENT.md](../AGENT.md)、[AGENTS.md](../AGENTS.md)、[维护流程](Maintenance.md)、[项目技术报告](Project.md)。
- **初次使用产品**：[产品说明](../README.md)、[本地教程](specs/usage-guide.md)。
- **参与开发与测试**：[贡献指南](../CONTRIBUTING.md)、[开发指南](specs/development.md)、[测试指南](../tests/README.md)。

## 核心文档与台账

| 文档                           | 用途                                                         |
| ------------------------------ | ------------------------------------------------------------ |
| [维护流程](Maintenance.md)     | 日常迭代、缺陷修复、备份回滚、本地预览与远端发布标准作业流程 |
| [项目技术报告](Project.md)     | 当前系统架构、模块划分、核心流程、关键接口与系统边界         |
| [变更台账](CHANGES.json)       | 结构化变更记录数组（由 `pnpm maintain` 自动同步生成）        |
| [Bug 台账](BUGS.json)          | 结构化全生命周期缺陷台账                                     |

## 专题规范（`docs/specs/`）

### 产品功能与使用

| 文档                                                     | 内容                                         |
| -------------------------------------------------------- | -------------------------------------------- |
| [本地教程](specs/usage-guide.md)                         | 与应用内教程对应的 16 章离线操作说明         |
| [工具清单](specs/tools-catalog.md)                       | 内置工具功能码、分类、普通入口、图标来源与行为说明 |
| [识别与翻译](specs/builtin-providers.md)                 | 内置翻译、文字与公式识别配置及离线资源边界   |
| [媒体工具](specs/media-tools.md)                         | 图片与视频批处理、快速录屏及格式边界         |
| [悬浮内容与会话](specs/floating-content.md)              | 悬浮中转、便签、悬浮图片、图片标记与临时常驻 |
| [呼叫AI规范](specs/call-ai.md)                           | 一次性 Agent 对话、权限审批、内置运行时与网页工具 |
| [数据备份与迁移](specs/backup-and-migration.md)          | 完整备份、恢复、回滚与安全数据目录迁移       |
| [版本发布与升级](specs/release.md)                       | 版本规则、云端构建、发布流程及旧仓库迁移     |

### 开发、插件与专题约束

| 文档                                                     | 内容                                         |
| -------------------------------------------------------- | -------------------------------------------- |
| [Agent 执行指南](specs/agent-guide.md)                   | 自动化 Agent 上下文建立、验证与交付细则      |
| [开发指南](specs/development.md)                         | 环境准备、源码预览、数据隔离与模块修改入口   |
| [项目空间管理](specs/workspace-storage.md)               | 产物保留边界、预览暂存清理、复核阈值与安全验收 |
| [内存与重开体验](specs/memory-development.md)            | 闲置内存口径、真实资源释放、任务保护与重开验收 |
| [工具开发规范](specs/tools-development.md)               | 内置子组件界面、会话退出、原生进程与任务栏规范 |
| [设置开发规范](specs/settings-development.md)            | 通用设置、快捷键、托盘、互联服务与首次默认值 |
| [交互覆盖层审查](specs/interaction-surfaces.md)          | 页面材质保留、浮层不透明规则与覆盖层回归边界 |
| [插件开发规范](specs/plugin-development.md)              | 插件清单、`session-v1`、生命周期 API 与验收标准 |
| [插件市场规范](specs/plugin-market.md)                   | 独立市场索引协议、缓存回退、收录与校验规则   |
| [Provider 开发指南](specs/provider-development-guide.md) | 翻译与 OCR Provider 声明、注册与消费契约     |
| [HTTP API](specs/http-api.md)                            | 本机 HTTP 控制接口、认证与请求示例           |
| [第三方来源与致谢](specs/third-party.md)                 | 原项目、适配插件、依赖组件来源及许可文件位置 |
| [性能审查（历史测量）](specs/performance-audit.md)       | 历史性能排查记录、资源预算边界与基线测量条件 |

### 演示编辑器专题

| 文档                                                             | 内容                                       |
| ---------------------------------------------------------------- | ------------------------------------------ |
| [侧栏 UI 规范](specs/presentation-inspector-ui.md)               | 检查器文字层级、开关对齐、折叠留白与滚动条 |
| [时间轴关联规则](specs/presentation-timeline.md)                 | 录屏重排对变焦、注释、字幕与独立音视频的影响 |
| [变焦镜头](specs/presentation-zoom-camera.md)                    | 连续倍率、2D/3D 镜头参数、透视投影与项目兼容 |
| [预览、按键与注释](specs/presentation-visual-effects.md)         | 全屏预览、物理键帽、形状遮罩、箭头与进出场动画 |
| [默认值与重置](specs/presentation-editor-defaults.md)            | 新项目出厂参数、各分类重置范围与保留边界   |

## 辅助文档与自动生成索引

- **测试与脚本说明**：[测试指南](../tests/README.md)、[回归分组](../tests/regressions/README.md)、[脚本清单](../scripts/README.md)。
- **自动生成索引**（由 `pnpm maintain` 维护，勿手动编辑）：[项目与测试索引](generated/PROJECT_INDEX.md)、[变更索引](generated/CHANGES.md)、[Bug 索引](generated/BUGS.md)。
- **代码与插件示例**：[Provider 示例](examples/provider-example/README.md)、[插件生命周期类型](examples/plugin-lifecycle.d.ts)。

## 文档维护原则

- `Project.md`、`README.md` 与 `docs/specs/` 始终描述当前系统的现行行为；版本历史与变更事实分别由 `changelog.md`、`docs/CHANGES.json`、`docs/BUGS.json` 与 `docs/history/entries/` 承载。
- 本机测试日志、截图、预览程序与备份保存在 `.backup/`、`.local/`、`.artifacts/` 与 `test-results/`，不纳入源码提交与发行包。
