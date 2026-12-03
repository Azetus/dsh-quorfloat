# 开发、构建与验证

> 在仓库根目录执行；测试数量以命令输出为准。

```sh
# Rust：单测、构建、文档
cd quorfloat && cargo test
cargo build && cargo doc --no-deps      # 两者都必须 0 告警
cd ..

# JS：完整套件（协议/上游/健壮性 + 桌面集成）
npm run test:only                       # 使用已编译产物；不重新构建
npm run test:unit                       # 先编译宿主，跑协议/上游/健壮性，不启动真实侧车
npm run test:desktop                    # 完整 debug 构建后，跑真实侧车桌面集成
npm run test                            # 完整 debug 构建后跑以上两组

# 云端门槛（不启动真实桌面侧车）
npm run ci:install                      # 先装 .tooling/ci 的上游契约依赖
npm run ci:test

# 前端：单测与类型检查
cd quorfloat/frontend && npm test
npx tsc --noEmit
cd ..

# 本地开发（隔离环境，状态写入 .dev-home/）
npm run dev
npm run dev -- --release                # 用 release 侧车做体感验证
npm run dev -- --empty-workspaces       # 零工作区首启；默认工作区建到 .dev-home/
```

构建与 CI 入口：

| 命令 | 产物 |
|---|---|
| `npm run build` | 可发布的离线 bundle：release 编译 + macOS universal `lipo` + 组装到 `bundles/` + 自动 `npm pack` |
| `npm run build:npm` | npm 主包 + 当前平台依赖包及各自 tgz，输出到 `bundles/npm/<版本>/` |
| `npm run build:local` | 本地 debug 全量：`build:plugin` + `build:sidecar` |
| `npm run build:plugin` | 宿主 TS → `lib/` |
| `npm run build:frontend` | Vite 前端 → `quorfloat/frontend/dist/` |
| `npm run build:sidecar` | 先构建前端，再编译侧车 |
| `npm run ci:install` | 按 CI 固定版本安装 `.tooling/ci` 的上游契约依赖；`ci:test` 的前置 |
| `npm run ci:test` | 不启动桌面侧车的云端门槛：先构建前端与宿主，再跑 Rust/前端/JS 契约与单测 |

`scripts/cargo.mjs` 是本地与发布共用的 cargo 构建层；新脚本必须复用它，不要各写一遍。
**改了前端就必须重建侧车**：前端资源在编译期嵌入侧车二进制，只跑 `build:frontend` 不会更新二进制。

`npm run dev` 默认先构建宿主插件、前端和当前 Rust profile 的侧车，再复制到 `.dev-home/sidecar/` 并启动；
`--no-build` 跳过构建并要求所选二进制已存在。它没有热重载，改代码后仍需**重启 dev**；前端嵌入侧车，
不能只跑 `build:frontend`。判断副本是否更新，可以直接检查二进制里是否还有源码中已删除的字符串。

## 测试分组

- `tests/*.test.mjs`：云端可执行的协议/接口、上游绊线与健壮性测试；允许 Node 测试 peer。
- fixture 与解析器不能出自同一个假设；优先把真实载荷粘进测试，并写明来源。
- `tests/desktop/rust-peer.test.mjs`：启动真实 Rust/Tauri 侧车的桌面集成，需要本地窗口服务与 WebView。
- `scripts/test.mjs unit|desktop|all` 用明确文件路径选择套件，不依赖 shell glob；空套件报错。
- `ci:test` 先构建 `frontend/dist` 与 `lib/`，再跑 Rust/前端既有单测、前端 typecheck 与 JS 协议/上游/健壮性测试，不执行桌面集成。
  先运行 `npm run ci:install` 安装 `.tooling/ci` 的上游契约依赖；缺少时 `ci:test` 会直接报错并给出这条命令。
  这是明确缩小云端范围，不把桌面测试计成通过或静默 skip；发布前的桌面集成与 UI 实机验收在本地完成。
