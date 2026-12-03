# 观测与诊断

> 宿主会吞掉侧车 stderr，运行时排查从 marker 开始。

## marker 是唯一可靠的运行时记录

宿主会吞掉侧车的 stderr，所以事后可查的是 marker。marker 默认不写；在 DSH 的运行环境里设置一次：

```sh
DSH_QUORFLOAT_RUST_MARKER=<path>
```

侧车随后每次启动都往该文件追加。正常安装的用户不产生 marker 文件、零追加写入。

常用行：

```text
workspaces N                         工作区列表答复
sessions N named M                   会话列表答复（每 30 秒对账、握手与呼出）+ 其中带标题的条数
sessions changed: upsert <id>        会话列表推送：整行新增/更新（带 title/cwd/updatedAt/running/blank）
sessions changed: status <id> running|idle   会话列表推送：运行状态
sessions changed: activity <id>      会话列表推送：用户消息推进了 updatedAt 与排序
sessions changed: title <id>         会话列表推送：标题投影变化
sessions changed: refresh (<reason>) 推送要求权威列表（removal 不删行，只重查）
workspaces changed: archived N       归档集合更新（baseline 或 archived 帧，整集替换）
unpin <id> (archived)                固定会话被归档，静默清除 pin（不产生 pinNotice）
left <id>: archived                  当前会话被归档，已离开并通知宿主
snapshot dropped: <id> is archived  已归档会话的迟到快照被丢弃
follow <id> generation=N             附着成功
detached <id>                        离开会话（已通知宿主）
interaction <id> approval arrived    审批到达面板（追问同理：question arrived）
create-then-prompt N bytes           惰性新建会话后补发首条消息
unpin <id> (no longer listed)        固定项失效被清除
layout panel=… window=WxH          高度核算；面板被裁切时看这行
height capped at N: asked M, …       平台始终没给够高度：改用窗口现有高度并停止重绘
transcript skipped: N dropped        转录窗口按字节回收时丢弃的条数
fragment rejected: <reason>        传输分片组装失败（缺片/乱序/超时/超限）
snapshot parts: N (M bytes max)      分块快照装配完成
snapshot part missing; requesting resend  缺片，已请求重发
snapshot dropped: <reason>           分块快照被丢弃（超时/被新 begin 取代/打开过多）
frames decoded=D garbage=G oversized=X  退出时统计：解码/垃圾/超限帧
settings initial / preferences set / window config applied  设置与实际窗口配置的真值面包屑
preferences save failed: <path>: <error>  偏好写入失败（内存值仍生效）
pins save failed: <path>: <error>         固定项写入失败（内存值仍生效）
window position save failed: <path>: <error>  窗口位置写入失败（窗口仍可用）
workspaces changed: baseline <n>     工作区推送流基线
workspaces changed: upsert <id>      工作区新增/改名
workspaces changed: removed <id>     工作区删除
workspaces changed: order <n>        工作区顺序变化
panel languages reported: tag, tag   面板 WebView 原样上报的 navigator.languages
webview navigation blocked           主 WebView 拒绝离开允许的面板文档
external URL could not be opened     已校验的网页链接未能交给默认浏览器
language seeded: zh|en               首次启动采用种子语言
language changed: zh|en              运行时语言变更
window position remembered at X,Y    启动时读到的记忆位置
window restored at X,Y               记忆位置有效
window anchored at X,Y               没有记忆位置，按锚点摆放
window position rejected: …          记忆位置或拖动区在工作区内不足 → 回退锚点
tray created                         菜单栏/通知区图标建好
tray menu: show|hide|restart|exit    用户从托盘菜单选了什么
tray menu: window position reset to X,Y (anchor)  托盘重置窗口位置
tray menu: panel drag area unavailable; showing again  拖动区在工作区内不足，托盘呼出并回退
hotkey: panel drag area unavailable; showing again     拖动区在工作区内不足，热键呼出并回退
window hide: yielding activation to the previous app  收起时把激活交还上一个应用
transcript skipped: … internal / N unrecognised (kind, …)  被藏起来的条数与未识别 kind
```

前端自己的 marker 走 `api.log`，都带 `frontend` 前缀：`frontend show`、`frontend blur: …`、
`frontend hide requested (generation N)`、`frontend hide finished`、
`frontend hide ignored: hiding=… visible=…`、`frontend hide ack timeout: resetting the hide state`、
`frontend hotkey: …`、`frontend switch aria-checked=… hideOnBlur=…`。加/改显隐路径时顺手补一行。

## 诊断入口

- 安装态：DSH 的插件日志（宿主半边）、supervisor 捕获并限流转发的侧车 stderr、上面的 marker；
  marker 只有 dev/CI 或手动设置 `DSH_QUORFLOAT_RUST_MARKER` 时才存在。
- 宿主 `diag/snapshot`：配置、握手与监督状态；宿主侧协议入口，正常 UI 不调用。
- 用户导出：设置页“导出诊断日志”调用 `quorfloat/diagnostics`，宿主把当前状态快照、最近
  supervisor 事件环和侧车 stderr 环写到 `~/.dsh-quorfloat/logs/` 并返回绝对路径。日志环固定
  上限（100 事件/64 KiB、200 行/32 KiB、单行 2 KiB），导出最多 256 KiB；不读取 DSH 自身日志，
  也不读取 marker。
- 诊断的 `dshVersion` 从 `@deepseek-ai/dsh-app-boot/package.json` 读取（与 DSH 的
  `getDshRuntimeVersion()` 同源），`DSH_VERSION` 只作回退；解析失败才是 `unknown`。
- 诊断快照为扁平文本，不使用 JSON：普通对象一行一个 `key: value`；对象数组写成
  `name (count):` 后每项一行 `- key=value｜...`；标量数组一行逗号分隔；空值写 `(none)`。
- 不要依赖旧的帧缓冲截图、图元 dump 或动画抓帧工具；这些方法已退役，当前栈不再产出那些开关。

常用环境变量：

| 变量 | 用途 |
|---|---|
| `DSH_QUORFLOAT_PATH` | 覆盖侧车可执行文件路径；开发与 CI 用 |
| `DSH_QUORFLOAT_PREFERENCES` / `_PINNED` / `_WINDOW_STATE` | 覆盖三个状态文件路径；测试必须指向临时目录 |
| `DSH_QUORFLOAT_LOG_DIR` | 覆盖诊断日志目录；默认随 preferences 的父目录，dev 下落在 `.dev-home/logs/` |
| `DSH_QUORFLOAT_RUST_MARKER` | 打开侧车 marker；唯一可靠的运行时记录 |
| `DSH_QUORFLOAT_DEV_URL` | 指向 Vite dev server；WebView 只允许同一文档 |
| `DSH_QUORFLOAT_WINDOW_*` / `_THEME` / `_HOTKEY` | 宿主 spawn 时下发的启动基线；`ready` 会再下发一次有效配置 |
| `DSH_QUORFLOAT_WINDOW_START_VISIBLE` | 启动即显示，供无人值守的调试运行 |
| `DSH_QUORFLOAT_PARENT_PID` | 宿主进程身份，供侧车做父进程存活检测 |
| `DSH_QUORFLOAT_CARGO_LOCKED` | CI 中强制 `cargo --locked` |
| `DSH_QUORFLOAT_PEER_*` | 测试/脚本化 peer 的行为开关，不用于正常安装 |
| `DSH_VERSION` | 仅作为 `dshVersion` 的第二来源；正常 DSH 运行以 app-boot runtime 为准 |
