# 文档索引

本目录是项目文档的入口。根目录 `AGENTS.md` 只写执行约束，并只引用本文件；需要项目细节时，从这里进入。

## 文档地图

| 文档 | 内容 | 何时读 |
|---|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | 产品定位、架构、协议、会话、审批、UI 契约与分发 | 改协议、会话、审批、UI 或分发前 |
| [development.md](development.md) | 构建、测试、dev、CI、发布命令 | 开始开发、运行验证或发布前 |
| [observability.md](observability.md) | marker、诊断入口、环境变量 | 排查运行时问题 |
| [conventions.md](conventions.md) | 前端、Rust、协议、平台的实现约定 | 写代码前 |

根目录文档：

| 文档 | 内容 |
|---|---|
| [README.md](../README.md) / [README.zh.md](../README.zh.md) | 安装、更新与基本使用 |
| [CHANGELOG.md](../CHANGELOG.md) / [CHANGELOG_EN.md](../CHANGELOG_EN.md) | 版本与工程根因 |
| [AGENTS.md](../AGENTS.md) | agent 执行约束 |

## 阅读顺序

- 新进入项目：先读根目录 README，再读 `ARCHITECTURE.md`，最后按任务读 `conventions.md`。
- 改协议/会话/审批/UI：先读 `ARCHITECTURE.md` 对应章节，再读 `conventions.md`。
- 跑构建、测试、dev、发布：读 `development.md`。
- 排查运行时问题：读 `observability.md`。
- 用户可见文案、窗口外观和交互：以 `ARCHITECTURE.md` 的界面契约为准，并遵守 `conventions.md`。

## 文档维护

- **一事一处**：同一事实只在一份文档中维护，其他文档引用，不复制。
- **新增文档必须更新本索引**：否则它不会从 `AGENTS.md` 的入口被发现。
- **规范不写历史**：`AGENTS.md` 和 `ARCHITECTURE.md` 使用现在时；版本与根因写 `CHANGELOG.md` / `CHANGELOG_EN.md`。
- **双语同步**：`CHANGELOG.md` 中文为准，`CHANGELOG_EN.md` 在同一次提交内更新，版本号、日期与段落顺序一一对应。
- **不引用本地笔记**：本目录文档不引用未追踪的本地笔记（如 `TODO.md`），也不引用已退役的文件名。
- **数值不复制**：版本、测试数、界面令牌、依赖版本以代码、配置或命令输出为准，文档只写规则与指针。
