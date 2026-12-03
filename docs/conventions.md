# 代码约定

> 这些是实现细节；必须遵守的硬边界见 [`../AGENTS.md`](../AGENTS.md)。

## 通用

- 公开项写 `///`，含 `@param` / `@returns`；解释为什么，而不是复述代码。
- 能收紧的可见性就收紧（`pub(crate)`、`#[must_use]`）；测试要用的东西用 `#[cfg(test)]` 门控。
- 可测的纯函数优先：把“决定”（取值、拆分、折叠、优先级）做成纯函数，绘制/传输只做转交。
- 协议形状以实测为准；认不出的形状宁可什么都不做，也不要猜一个错误的结果。
- 不写死 UI 数字：字号/间距/圆角/颜色一律来自 `quorfloat/frontend/src/styles/tokens.css`。
- 用户可见文案一律来自 `quorfloat/frontend/src/logic/i18n/` 的中英字典；字典之外不得出现 CJK 代码字面量；
  key 类型由字典推导，漏 key 是编译错误。
- 面向用户的文案一律说“悬浮窗”；`侧车`/sidecar 只留在代码、标识符、注释、locale 命名空间与日志里。
  面板与 Harness 客户端半是两套字典，但状态词必须同口径。

## 前端

- 一个文件一个组件；跨组件复用的小块也各自成文件，不合并成 `parts.tsx`。
- 纯逻辑放 `quorfloat/frontend/src/logic/`（无 DOM）；副作用放 `quorfloat/frontend/src/hooks/`；
  组件只做绘制与事件转发。
- 快照是权威，组件不改快照；所有改动经 `api.ts`。
- 线程只挂载视口内的行（`@tanstack/react-virtual`），行高实测；动 `#q-thread` 结构前先读 `Thread.tsx`
  的坐标空间注释。
- 呼出即复位：页面、打开的菜单、录制状态、本地错误消息在 `App.onPanelShown` 清零；线程阅读位置与
  折叠状态属于对话，不在复位范围。
- 父组件的 `max-height` 是声明式的；子组件 layout effect 先于父组件，测量要么恢复原状，要么别动它。
- 窗口化里“记住的高度”必须能过期：每帧重读已挂载行的高度；未挂载行变矮不会触发 ResizeObserver。
- 读者在看哪儿是一条承诺：输入框长高、正文变化时同步兑现跟随底部或保留滚动偏移。
- 图标直接放在设计放置它的容器里；多包一层 `<span>` 会让针对子元素的选择器失效。
- 设置页的行、开关、芯片复用同一套令牌与交互词汇；不要再造第二套按钮或颜色。

## Rust / 侧车

- `quorfloat/src/app/` 是状态与逻辑；`ipc/` 只做协议；`runtime/` 只做热键、托盘、marker。
- 侧车不产出面向用户的句子；结构化原因交给前端字典渲染。
- 高度协调遵守“申请 → 等待有期限 → 兑现或放弃并写 marker”的状态机；不要逐帧 resize。
- 主 WebView 只允许内置页面及其页内锚点；开发 URL 只允许同一文档；其他导航与新窗口拒绝。
- CSP 只允许必要的脚本、样式、字体、图片与 IPC；不要为了省事放开 `script-src` 或 `object-src`。

## 协议与传输

- 协议表、限额与形状以 `ARCHITECTURE.md` §4 为准；改协议时两边镜像一起改，并更新方法表测试。
- 大负载一律分片，并按**字节**度量：单帧 4 MiB、传输片段原始 2 MiB、逻辑消息上限 64 MiB、
  快照/历史片约 256 KiB；不要用字符数估算。单条消息正文不截断。
- 分片与事件共用通道时发送端逐帧串行化，否则事件会越过分片被判过期。
- 缺片有界重发；装配超时、被取代、打开过多都要写 marker，不能静默空白。
- 幂等键必须每次尝试唯一且跨进程唯一；宿主拒绝已花掉的键，侧车把原因显示给用户。
- 超时只说明“没等到答复”，不等于远端没执行；不可逆操作要按此设计。

## 平台与构建

- 从 `URL`/`import.meta.url` 造文件系统路径一律 `fileURLToPath`，禁止取 `.pathname`。
- npm 脚本不得出现前导 `./`、`.bin/` shim 或依赖 shell 解析的写法；工具用 `node <真实入口>`。
- `chmod`/`X_OK` 在 Windows 上不可靠，只能是非致命检查，不得成为构建门禁。
- Windows 构建期需要 `icons/icon.ico` 与 MSVC Build Tools + Windows SDK；新增平台先查清构建期资源。
- 源码目录不得与 `.gitignore` 的任意条目重名；新增目录后 `git check-ignore -v <path>` 确认没被吞掉。
- 忽略规则归属它管辖的那一层：根 `.gitignore` 只管根一级，子项目产物写在子项目自己的 `.gitignore`。
- 发布产物只能由 `scripts/release.mjs` / `scripts/release-npm.mjs` 产出；Windows 包在 Windows 上构建，
  macOS 默认 universal；不签名、不公证，由发布者在真机安装验证。
- 同名产物是陷阱：打包前升版本或先删旧档；不要复用同名旧 tgz 或旧 debug 二进制。

## 版本与文档

- 产品版本只在根 `package.json` 与 `quorfloat/Cargo.toml` 声明，两处必须一致；
  `scripts/version.mjs` 在发布构建第一句校验。测试从真值来源推导，不硬编码版本号。
- `PROTOCOL_VERSION` 是接口契约号，与产品版本独立，不随发版变动。
- 文档索引与归属见 `README.md`；本地未追踪笔记（如 `TODO.md`）不作为规范，代码注释也不得引用。
