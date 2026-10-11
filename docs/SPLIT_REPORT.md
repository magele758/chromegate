# ChromeGate 拆分报告（只剥离同声传译和音频）

上一版只留网关、剥掉了 PageLens 的其余能力，已打本地标签 `gateway-only-v0`（`ede887ce17abb93e6cd0dd2c715b98b8859efe13`），没有合并回 main。本版以老仓库 `chrome-plugin-gemini` 的 `HEAD`（`4f319f5`，PageLens 0.12.1）完整归档为基础，只删同声传译和音频。

`gateway-only-v0` 里的 verify MVP 没有加回来。它是按精简网关重写的调用路径做的，合进来会改变保留功能的行为。

老仓库只读。结束时 `git status --short` 仍只有 `?? yarn.lock`。没有写 `~/.pagelens/`、MCP 配置或 NativeMessagingHosts，没有在真实 Chrome 里安装，没有推送。

## 删除的文件和功能

同声传译：

- `extension/lib/interpret.js`、`interpret-*.js`、`planned-interpret.js`
- `extension/sidepanel/interpret-client.js`
- 侧栏「同声传译」「译」、原音开关、当前译文条，以及 `sw.js` 里的 `createInterpretRouter`
- 文档 `docs/planned-interpret.md`、`docs/interpret-performance-review-2026-09-29.md`、`docs/interpret-semantic-translation-plan.md`
- `extension/tools/test_interpret*`、`test_multi_interpret.mjs`、`test_playback_tab_switch.mjs`、`test_video_concurrency.mjs`、`live_interpret_e2e.mjs`、`eval_interpret_quality.mjs`、`fixtures/interpret-quality/`

音频 / 配音 / 语音识别实现：

- `dub-cache.js`、`dub-sentences.js`、`dub-timeline.js`、`audio-composer.js`、`streaming-audio-player.js`、`tts.js`、`asr.js`、`speech-quality.js`、`subtitle-text.js`
- `tab-audio.js`、`tab-audio-sw.js`、`tab-audio-record.js`、`downloaded-audio-source.js`、`offscreen-doc.js`
- `extension/offscreen/audio.html`、`audio.js`（剪贴板 offscreen 保留）
- `extension/sidepanel/compact-player.js`（纯享音频）
- `tools/media_helper.py`、`yt_subtitle_dubber.py`、`audio_analysis.py`、`requirements-audio.txt`、`create_demo_media.py`、`diagnose_interpret_regressions.mjs`
- `tools/test_media_helper.py`、`test_subtitle_metadata.py`、`test_yt_subtitle_dubber.py`、`test_audio_analysis.py`
- `docs/advanced-asr-tts.md`
- Agent 工具 `tts_speak`、`capture_voice_ref`
- 测试 `test_dub_*`、`test_asr`、`test_tts`、`test_voice_*`、`test_speech_quality`、`test_page_audio`、`test_vad_slice`、`test_audio_composer`、`test_streaming_audio`、`test_full_audio_generation`、`test_downloaded_audio_source`、`test_capability_isolation`、`test_subtitle_voices`、`test_reference_recovery`、`test_pure_audio_isolation`

新增且只为字幕文稿服务的文件：`extension/lib/transcript-format.js`（从原 `asr.js` 抄出 `rollingDelta` / `collapseRollingCues` / `formatTranscript`，不含幻觉过滤）。

## 对照老仓库

| 能力 | 状态 | 处理 |
| --- | --- | --- |
| 读页问答 | 保留 | 未改调用路径 |
| 视频总结、字幕文稿 | 受影响 | 字幕分支保留。见下节 |
| Agent 操作网页（点击、填写、CDP、run_js） | 保留 | 未改 |
| 标签 / 书签 / 历史 | 保留 | 书签文件夹改为「ChromeGate 智库」，避免和 PageLens 写进同一个文件夹 |
| 会话与导出 | 保留 | 笔记路径改为 `ChromeGate/sessions/`，存储键 `cg.sessions.*` |
| 剪藏 | 保留 | 路径 `ChromeGate/clippings/`，键 `chromegate_clippings` |
| 知识盘点 / 复盘 | 保留 | 路径 `ChromeGate/reviews/`，键 `chromegate_reviews` |
| Skill | 保留 | IndexedDB `chromegate-skills-fs` |
| 本机 Shell | 保留 | Host 文件仍是 `native/pagelens-host.mjs`，注册名改为 `com.chromegate.host`，包装脚本路径 `~/.chromegate/chromegate-host` |
| 外部 Agent 网关（MCP / inbox / bridge） | 保留 | 目录 `~/.chromegate/`，socket `~/.chromegate/bridge.sock`，环境变量 `CHROMEGATE_SOCKET` / `CHROMEGATE_TOKEN` / `CHROMEGATE_MCP` / `CHROMEGATE_AGENT_NAME`，MCP 键 `chromegate`。token 前缀仍是 `plk_`。Service Worker 全局仍是 `__pl` |
| 公众号与多平台发布 | 保留 | inbox 目录改到 `~/.chromegate/agent-inbox` |
| JEV | 保留 | 连接探测句仍是 `PageLens connection test...`，避免改探测载荷 |
| Automa / COSE | 保留 | 未改 |
| 安全层（HITL、信任、权限申请） | 保留 | 只从清单里去掉音频权限 |
| Langfuse | 保留 | 追踪名称改为 ChromeGate |
| 侧栏聊天 | 保留 | 去掉同传/配音按钮和设置页音频分组 |
| 不属于同传/音频的翻译（回答语言、文本模型） | 保留 | 未改 |
| 同声传译 | 删除 | 按钮、路由、控制器、文档、测试都去掉 |
| 配音、TTS、参考音色、纯享音频 | 删除 | 含 `tts_speak`、`capture_voice_ref` |
| 下载音轨转写 / 跟随播放录音 | 删除 | 见下节降级 |
| verify MVP | 不在本版 | 只在标签 `gateway-only-v0` |

## 受影响功能怎么处理

视频文稿：`acquireFullTranscript` 仍请求本机 `http://127.0.0.1:18789`。返回 `job.subtitles` 数组时走字幕，`source: 'subtitles'`。没有字幕数组（包括旧助手只给 `subtitle` 对象、或只有音轨分片）时抛出「当前视频没有可用字幕。下载音轨转写已移除……」，不下载音轨，不调用语音识别，不跟随播放录音。仓库不再附带 `media_helper.py`，也不会自动拉起它。若本机已经有 `health.service === 'pagelens-media'` 的服务，仍可以只提供字幕。这个服务名故意不改，以便已经在跑的兼容助手还能用。

文稿格式化不再调用已删除的 `isWhisperHallucination`。普通 VTT 的滚动字幕折叠与原来一致；像 Whisper 幻觉的字幕句不会再被滤掉。

视频选择器只 `chrome.tabs.update` 激活所选标签，不再后台开始同传。`isMediaPlaybackActive()` 恒为 false：切走标签不会再为同传/配音留后台会话。当前标签的总结和文稿仍走原来的 `mediaActionTab` / 字幕包。

设置对象里的 `asr` / `tts` 字段仍会规范化，避免读到旧设置时崩溃；界面不再展示，也不会再去连 ASR/TTS。侧栏模型行不再显示 ASR/TTS。

剪贴板：以前如果 offscreen 正开着 `audio.html` 就拒绝改写。音频文档已不存在，inbox 现在会关掉已有 offscreen 再打开 `offscreen/clipboard.html`。`clipboard-sw.js` 仍拒绝替换 URL 为 `offscreen/audio.html` 的文档，对应测试保持原断言。

页面注入标记改为 `data-chromegate-player`、`data-chromegate-hl`，页面全局改为 `__cgVideoIndex`、`__cgLiveWatch`、`__cgSiMute`、`__chromegateSnap`，避免和同时安装的 PageLens 抢同一个页面。

样式表里还留着未使用的 `.compact-player-bar` 规则，没有对应 DOM，不影响行为。设计文档（`docs/01`–`04`、侧栏改版说明）仍按上游 PageLens 记述同传，README 开头已写明那些安装步骤不要执行。

Agent 路由正则里仍有「同传」一词，只用来决定要不要打开 `media_player` 工具域（字幕、总结、播放控制），不会启动同传。

## 权限

从 `manifest.json` 去掉只为音频/同传服务的权限：

- 必需权限去掉 `tts`（`offscreen` 保留，剪贴板和 inbox 仍用）
- 可选权限去掉 `tabCapture`

其余安装权限和可选权限与老仓库相同。`optional-permissions.js` 的安装集、可选集和说明同步去掉这两项。

## 共存改名

| 项 | 老 PageLens | ChromeGate |
| --- | --- | --- |
| 扩展显示名 | PageLens | ChromeGate |
| 运行时目录 | `~/.pagelens/` | `~/.chromegate/` |
| Native host | `com.pagelens.host` | `com.chromegate.host` |
| socket | `~/.pagelens/bridge.sock`，管道 `pagelens-bridge-*` | `~/.chromegate/bridge.sock`，管道 `chromegate-bridge-*` |
| IndexedDB | `pagelens-data` / `pagelens-fs` / `pagelens-skills-fs` | `chromegate-data` / `chromegate-fs` / `chromegate-skills-fs` |
| 存储键 | `pl.sessions.*`、`pl.asr.*`、`pl.debug.log`、`pl.art.*`、`pagelens_clippings`、`pagelens_reviews`、`pagelensNotes` | `cg.sessions.*`、`cg.asr.*`、`cg.debug.log`、`cg.art.*`、`chromegate_*` |
| 字幕缓存 | `~/.cache/pagelens-docs` | `~/.cache/chromegate-docs` |
| Obsidian 笔记 | `PageLens/sessions|clippings|reviews` | `ChromeGate/...` |

没有改：`plk_` token、`__pl`、`pagelens-media` 健康检查名、源文件名 `native/pagelens-host.mjs`、PDF 夹具里的 “Hello PageLens”。没有执行 `native/install-native-host.mjs`。

## 测试和基线

没有在老仓库跑测试（`npm test` 会写 `extension/vendor`）。基线是同一批仍适用的测试文件。

老仓库 `extension/tools/test_*.mjs` 105 个。删掉只覆盖同传/音频的 39 个后剩 66 个，`npm test` **66 passed, 0 failed**（约 28s）。另有不在 `npm test` 里、老仓库同样不在该 runner 里的 `native/test_host.mjs`、`native/test_gateway.mjs`，本目录单独跑过，均为 PASS。四个只测媒体助手/配音的 Python 测试随实现一起删除。

为删除行为改过断言的测试：`test_full_transcript`（音轨分片改为拒绝并清理任务；字幕优先仍通过）、`test_tools`（不再包含 `tts_speak` / `capture_voice_ref`；离线转写仍匹配「完整媒体服务未启动」）、`test_optional_permissions`（清单不再含 `tts` / `tabCapture`）、`test_video_pick`（去掉静音/WebAudio 用例；补回 `window = globalThis`，否则 Node 里 `window.getComputedStyle` 会炸）。其余失败都来自共存改名后的路径和键名，已随实现一起改断言，不是功能回归。

静态 import：`extension/` 下 680 处相对 `import`/`export from`，解析后没有指向已删文件。

## grep 证据

在本目录排除 `node_modules`、`docs`、`*.md`、`extension/vendor` 后：

- 没有 `createInterpretRouter`、`planned-interpret`、`lib/tts.js`、`lib/asr.js`、`tab-audio`、`media_helper.py` 的实现引用。
- 仅剩：`test_tools.mjs` 断言工具名 **不**包含 `tts_speak` / `capture_voice_ref`；`test_clipboard_sw.mjs` 用 `offscreen/audio.html` 这个 URL 测「不要替换音频 offscreen」（文件本身已删）；`optional-permissions.js` 的注释说明这两项权限已去掉。
- 磁盘上已没有 `interpret*.js`、`planned-interpret.js`、`dub-*`、`asr.js`、`tts.js`、`audio-composer.js`、`tab-audio*`、`offscreen/audio.*`、`media_helper.py`。

## 提交

本地 main，无 remote，未推送。

- 代码与本报告：`7162c5d9d5629b6d0d5fbfdd60babc99206475da`
- 上一版网关树：标签 `gateway-only-v0` = `ede887ce17abb93e6cd0dd2c715b98b8859efe13`
