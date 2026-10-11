# 两版对照

lei 已确认两版都留。完整版继续留在本仓库；网关版是从本地标签 `gateway-only-v0` 克隆出去的独立目录，功能与该标签相同，只改了会和完整版抢目录、host、socket、存储的名字。

两边都以本地 `main` 准备首次公开。没有在真实 Chrome 里加载，没有注册 Native Messaging，没有写 `~/.pagelens/`、`~/.chromegate/`、`~/.chromegate-gw/`，也没有改 MCP 配置。

## 目录和 HEAD

| 版本 | 路径 | HEAD |
| --- | --- | --- |
| 完整版 ChromeGate | `/Users/example/developer/self-test-grounding/chromegate` | 功能提交 `4fdc962696474bc9fef607d61d096877d0cff54c`。公开的 main 还包含本文件，hash 见文末说明 |
| 网关版 ChromeGate Gateway | `/Users/example/developer/self-test-grounding/chromegate-gateway` | `979e0385d93601c19769389ef75e5a3bc101288b` |

网关版 `git status -sb` 为 `## main`，没有 upstream。`git remote -v` 为空。

## 网关版怎么建出来

指定的命令是：

```bash
git clone ~/developer/self-test-grounding/chromegate chromegate-gateway && git checkout -b main gateway-only-v0
git remote remove origin
```

`git clone` 已经建好名为 `main` 的分支（当时指向完整版 `f4f8a63`），所以 `git checkout -b main gateway-only-v0` 失败：`fatal: a branch named 'main' already exists`。实际执行的是 `git checkout -B main gateway-only-v0`，把已有 `main` 指到标签 `gateway-only-v0`（`3cc69f33b26d7441812267e9796277f21d14e161`），然后 `git remote remove origin`。

其后只做改名，没有改网关行为。改名提交是 `09cabc2a478093ecc5a6969d03b8a9ed5ec4281c`。再往后一笔只在 LICENSE 注明源自 open-chrome-ai，公开的 main 是上表的 `979e0385`。

## 身份

同时安装时靠这些名字分开。chrome.storage 和 IndexedDB 本来按扩展隔离，键和库名仍然改了，方便在日志里分辨。

| 项 | 完整版 | 网关版 |
| --- | --- | --- |
| 显示名 / 版本 | ChromeGate 0.12.1 | ChromeGate Gateway 0.1.0 |
| 界面 | 侧栏，`Alt+L` | 工具栏弹窗 |
| 最低 Chrome | 116 | 120 |
| 运行时目录 | `~/.chromegate/` | `~/.chromegate-gw/` |
| Native host | `com.chromegate.host`（`native/pagelens-host.mjs`） | `com.chromegate.gateway`（`native/host.mjs`） |
| socket | `~/.chromegate/bridge.sock`；Windows 管道 `chromegate-bridge-*` | `~/.chromegate-gw/bridge.sock`；Windows 管道 `chromegate-gw-bridge-*` |
| 环境变量 | `CHROMEGATE_SOCKET`、`CHROMEGATE_TOKEN`、`CHROMEGATE_MCP`、`CHROMEGATE_AGENT_NAME` | `CHROMEGATE_GW_HOME`、`CHROMEGATE_GW_SOCKET`、`CHROMEGATE_GW_TOKEN`、`CHROMEGATE_GW_MCP` |
| IndexedDB | `chromegate-data`、`chromegate-fs`、`chromegate-skills-fs` | `chromegate-gw-data`（store 名 `kv` 未改） |
| chrome.storage | `cg.sessions.*`、`cg.asr.*`、`cg.debug.log`、`cg.art.*`、`chromegate_clippings`、`chromegate_reviews`、`chromegateNotes` | `cgw.settings`、`cgw.agentTokens`、`cgw.agentBridgeJobs`、`cgw.agentApprovalQueue`、`cgw.agentGatewayStatus` |
| 闹钟 | `chromegate-agent-gateway` | `chromegate-gw-agent-gateway` |
| debugger 目标名 | `chromegate-bridge` | `chromegate-gw-bridge` |
| MCP 键 | `chromegate` | `chromegate-gateway` |
| token 前缀 | `plk_` | `cgk_` |
| 字幕缓存 | `~/.cache/chromegate-docs` | 无 |
| 笔记目录 | `ChromeGate/sessions`、`clippings`、`reviews` | 无 |

token 前缀是故意留下的差异，这次没有把 `cgk_` 改掉。网关版函数名 `chromegateHome` 还在，它返回的目录改成了 `~/.chromegate-gw`。场景步骤里的保存名 `"settings"` 不是存储键，没有改。

## 测试

### 完整版

`npm test` 跑 `extension/tools/test_*.mjs`。老仓库同一批是 105 个；删掉只覆盖同传/音频的 39 个后剩 66 个。结果：**66 passed, 0 failed**（约 28 秒）。

不在 `npm test` 里、老仓库同样不在该 runner 里的 `native/test_host.mjs` 和 `native/test_gateway.mjs` 单独跑过，均为 PASS。

测试代码自功能提交 `4fdc962696474bc9fef607d61d096877d0cff54c` 起没有再改行为；公开前因为改写历史（测试夹具里的本机用户目录换成了 `/Users/example`）又跑了一遍 `npm test`，仍是 **66 passed, 0 failed**。`native/test_host.mjs` 和 `native/test_gateway.mjs` 也再跑过，均为 PASS。没有在老仓库跑测试（那边的 `npm test` 会写 `extension/vendor`）。

### 网关版

在公开的 main `979e0385d93601c19769389ef75e5a3bc101288b` 上执行 `npm test`（`node scripts/run-tests.mjs`，只收录 `test/test_*.mjs`）：

```
  RUN   test_auth_scope ... PASS
  RUN   test_bridge ... PASS
  RUN   test_gateway ... PASS
  RUN   test_hygiene ... PASS
  RUN   test_inbox ... PASS
  RUN   test_page_actions ... PASS
  RUN   test_verify ... PASS

7 passed, 0 failed
```

测试用临时目录，没有创建 `~/.chromegate-gw/`。

## 权限清单

### 完整版 ChromeGate 0.12.1

必需：

- `activeTab`
- `sidePanel`
- `storage`
- `scripting`
- `debugger`
- `contextMenus`
- `unlimitedStorage`
- `offscreen`
- `alarms`

可选：

- `userScripts`
- `downloads`
- `cookies`
- `sessions`
- `search`
- `pageCapture`
- `tabs`
- `tabGroups`
- `bookmarks`
- `history`
- `notifications`
- `clipboardWrite`
- `clipboardRead`
- `nativeMessaging`
- `webNavigation`
- `favicon`

没有必需的 `host_permissions`。可选 host：`<all_urls>`、`http://*/*`、`https://*/*`、`file://*/*`。

相对 PageLens 只去掉为音频/同传服务的两项：必需权限里的 `tts`，可选权限里的 `tabCapture`。`offscreen` 留下，剪贴板和 inbox 还要用。

### 网关版 ChromeGate Gateway 0.1.0

必需：

- `storage`
- `tabs`
- `scripting`
- `debugger`
- `nativeMessaging`
- `alarms`

可选：`userScripts`。

必需 host：`http://*/*`、`https://*/*`。没有可选 host，不包括 `file://` 和 `chrome://`。

不申请 `sidePanel`、`tts`、`offscreen`、`cookies`、`downloads`、`history`、`bookmarks`、`clipboardRead`、`clipboardWrite`、`tabCapture`、`contextMenus`、`unlimitedStorage`、`webNavigation`。host 不提供 shell，也不做任意文件读写。

## 功能差异

| 能力 | 完整版 | 网关版 |
| --- | --- | --- |
| 侧栏聊天、读页问答 | 有 | 无 |
| 视频总结、字幕文稿 | 有。有字幕走字幕；没有字幕数组就停，不下载音轨，不录音，不跑 ASR | 无 |
| 同声传译 | 无 | 无 |
| 配音、TTS、参考音色、纯享音频 | 无 | 无 |
| Agent 操作网页 | 有，含原 PageLens 工具面。host 可以跑本机 shell | 只有 `list_tabs`、`navigate`、`click`、`type`、`query_dom`、`screenshot`、`run_js`、`read_console`、`read_network`。host 拒绝 shell 和任意 fs |
| 标签、书签、历史 | 有。书签文件夹是「ChromeGate 智库」 | 只有 `list_tabs` / `navigate` |
| 会话导出、剪藏、知识盘点 | 有 | 无 |
| Skill | 有 | 无 |
| 公众号与多平台发布 | 有 | 无 |
| JEV、Automa、COSE | 有 | 无 |
| Langfuse | 有 | 无 |
| 外部 Agent（MCP / inbox / bridge） | 有。token `plk_`，MCP 键 `chromegate` | 有。token `cgk_`，MCP 键 `chromegate-gateway`。默认只有 `tabs:read` 和 `page:read`；`page:act`、`page:js` 必须单独勾选 |
| 不可逆操作确认 | 有 | 有。像发布、发送、删除的点击，以及打开付款页，要在弹窗里确认一次 |
| `verify` 场景回放 | 无。没有从标签把 verify MVP 合回来 | 有。`node native/cli.mjs verify`，模板是 `scenarios/identity.json`、`stream-integrity.json`、`dialog-state.json`。不调用模型，断言失败就停 |
| 文本翻译（回答语言、文本模型） | 有。不是同声传译 | 无 |

网关版 `node native/cli.mjs mcp-config` 只打印片段，不写 Cursor、Claude 或 Codex 的配置，也不注册 host。

## lei 在真实 Chrome 里分别验证

下面的步骤留给 lei 自己做。这次没有做。

### 同时看两份扩展

1. 打开 `chrome://extensions`，打开开发者模式。
2. 「加载已解压的扩展程序」，选 `/Users/example/developer/self-test-grounding/chromegate/extension`。
3. 再加载 `/Users/example/developer/self-test-grounding/chromegate-gateway/extension`。
4. 列表里应同时有 **ChromeGate**（0.12.1）和 **ChromeGate Gateway**（0.1.0），扩展 ID 不同。两边的 manifest 都没有 `key`，所以 ID 由目录决定，不要装成同一个。
5. 确认 `~/.pagelens/` 没被改写。完整版运行时只应出现在 `~/.chromegate/`，网关版只应出现在 `~/.chromegate-gw/`。

### 完整版

1. 按 `Alt+L`，应打开侧栏，不是弹窗。
2. 侧栏里不应再有「同声传译」「译」、原音开关、纯享音频，设置里也不应再有 ASR/TTS。
3. 找一个有字幕的视频做总结或文稿，应仍走字幕。找一个没有字幕的视频，应提示下载音轨转写已移除，并且不开始录音或语音识别。
4. 读页问答、剪藏、书签、会话笔记仍按原来的入口用。笔记应进 `ChromeGate/`，不要进 `PageLens/`。
5. 若要自己注册 host：新建 `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.chromegate.host.json`，`path` 指向本仓库的 `native/pagelens-host.mjs`，`allowed_origins` 用完整版自己的扩展 ID。不要覆盖已有的 `com.pagelens.host.json`，也不要写成 `com.chromegate.gateway`。本仓库不会替你执行 `native/install-native-host.mjs`。
6. MCP 片段的键是 `chromegate`，token 以 `plk_` 开头。片段由你自己粘贴到编辑器配置，仓库不写。

### 网关版

1. 点工具栏图标，应是弹窗：token、网关开关、待确认队列、审计。没有侧栏。
2. 在弹窗里打开网关，新建一个 token。明文只显示一次。默认只有 `tabs:read` 和 `page:read`。需要点击或输入时再勾 `page:act`；需要 `run_js` 再勾 `page:js`。
3. 若要自己注册 host：另建 `com.chromegate.gateway.json`，不要复用完整版那份。`name` 为 `com.chromegate.gateway`，`path` 指向 `/Users/example/developer/self-test-grounding/chromegate-gateway/native/host.mjs`（文件要有 `#!/usr/bin/env node` 和可执行位），`allowed_origins` 用网关版自己的扩展 ID。
4. token 自己存到 `~/.chromegate-gw/agents/<name>.token`（前缀 `cgk_`，建议 `umask 077`）。不要写到 `~/.chromegate/` 或 `~/.pagelens/`。
5. 在网关仓库里执行 `node native/cli.mjs mcp-config`。它只打印。Cursor / Codex 的键是 `chromegate-gateway`，Claude 的名字也是 `chromegate-gateway`。由你自己贴进配置。
6. 不连 Chrome 的检查：`node native/cli.mjs verify scenarios/identity.json --dry-run`。真跑才需要 token 和已打开的网关，例如 `node native/cli.mjs verify scenarios/identity.json --token-file ~/.chromegate-gw/agents/cursor.token --var base=http://127.0.0.1:4173`。失败证据写在 `~/.chromegate-gw/outbox/`，不会写到 `~/.chromegate/`。
7. 被截图或观察的标签上，Chrome 会显示调试提示条。像删除、发布、付款的操作应停在弹窗确认，而不是直接执行。

## 提交

首次公开前改写了尚未推送的本地历史，把文档和测试夹具里的本机用户目录换成 `/Users/example`。下面的 hash 都是改写之后的。

- 网关版 main：`979e0385d93601c19769389ef75e5a3bc101288b`（改名 `09cabc2a478093ecc5a6969d03b8a9ed5ec4281c`；标签 `gateway-only-v0` = `3cc69f33b26d7441812267e9796277f21d14e161`）
- 完整版功能提交：`4fdc962696474bc9fef607d61d096877d0cff54c`
- 完整版本对照报告：`b536d982d603a51040fa573aaf92cf1c402b28bb`；补上该 hash 的下一笔是 `1bd0ed2a0c7f0016459204a1bbea72974fd33d90`
- 完整版注明 open-chrome-ai 来源、并改写上述 hash 的提交包含本段。它不能把自身 hash 写进来；公开的 main 以 GitHub 上的 `main` 为准
