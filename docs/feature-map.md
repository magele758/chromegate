# ChromeGate 产品功能地图

按用户看到的名称定位功能。入口 ID 来自[侧栏页面](../extension/sidepanel/index.html)。同一项功能可以跨侧栏、后台和本机进程，最后一列给出最先值得运行的验证。新增入口、迁移实现或修改用户约定时，在同一个改动里更新对应行。

| 用户入口 | 用户可观察的行为 | 从哪里改 | 从哪里验证 |
| --- | --- | --- | --- |
| 对话框 → 发送 `#btn-send` | 当前网页或 PDF 可以作为提问上下文，切换标签会刷新当前页 | [当前标签](../extension/sidepanel/tab-context.js)、[页面内容包](../extension/lib/page-pack.js) | [PDF 提取与上下文](../extension/tools/test_pdf.mjs)；真实标签切换需加载扩展 |
| 历史会话 `#btn-history` | 重新打开会话可续聊，也可导出 Markdown | [历史界面](../extension/sidepanel/history.js)、[会话存储](../extension/lib/sessions.js) | [会话读写与导出](../extension/tools/test_sessions.mjs)、[历史搜索与折叠](../scripts/bombadil/panel.spec.js) |
| 旁注分支 `#btn-sidechat-header` | 从一段回答继续追问，分支继承锚点之前的上下文，主线后续消息不进入分支 | [旁注界面](../extension/sidepanel/sidechat-ui.js)、[上下文组装](../extension/lib/sidechat-context.js) | [分支隔离、锚点与导出](../extension/tools/test_sidechat.mjs)、[跨会话草稿与侧栏导航](../scripts/bombadil/panel.spec.js) |
| 视频 → 一键总结 `#btn-summarize-video`、只要文稿 `#btn-transcribe` | 文稿只走字幕。没有字幕就报已有的那句错误，不下载音轨。摘要可再引用到对话 | [视频操作](../extension/sidepanel/video-actions.js)、[全文摘要](../extension/lib/summarize-transcript.js) | [文稿](../extension/tools/test_full_transcript.mjs)、[摘要内容](../extension/tools/test_summary_content.mjs) |
| 窗口协作 `#window-mail` | 每个窗口各自持有会话。可以向另一个窗口发消息，或把任务委派到那个窗口执行 | [窗口消息](../extension/sidepanel/window-mail.js)、[窗口任务锁](../extension/lib/window-scope.js) | [窗口消息](../extension/tools/test_window_mail.mjs)、[窗口任务锁](../extension/tools/test_window_scope.mjs) |
| 剪藏 → 确认保存 `#btn-clip-confirm`、知识盘点 `#btn-review` | 剪藏保留来源和批注，可按主题打开知识图谱。日／周盘点按时间范围归集材料 | [剪藏](../extension/sidepanel/clippings-ui.js)、[主题图谱](../extension/lib/clipping-graph.js)、[盘点](../extension/sidepanel/review-view.js) | [剪藏格式](../extension/tools/test_clippings.mjs)、[主题连接](../extension/tools/test_preprocess_knowledge.mjs)、[盘点筛选与导出](../extension/tools/test_reviews.mjs)、[剪藏知识图谱](../scripts/bombadil/graph.spec.js) |
| 设置 → 基础配置／高级配置 `#btn-settings` | 切换分类时选中项、显示面板和键盘焦点一致，保留未保存的输入 | [设置标签页](../extension/sidepanel/settings-page.js)、[配置存储](../extension/lib/storage.js) | [导航状态转换](../extension/tools/test_settings_navigation.mjs)、[Bombadil 属性](../scripts/bombadil/settings.spec.js)、[配置保存与迁移](../extension/tools/test_settings_grouped.mjs) |
| 写入文稿文件夹 `#btn-obsidian` | 将当前会话写入用户选择的目录，生成 Obsidian 可读取的 Markdown | [目录界面](../extension/sidepanel/library-ui.js)、[文件写入](../extension/lib/library.js) | [目录与文件规则](../extension/tools/test_library.mjs)；系统目录选择器需在扩展中验证 |
| 高级配置 → Skill 目录 `#btn-skills-pick` | 选择目录后扫描 Skill，读取名称和说明，按需读取正文 | [目录界面](../extension/sidepanel/skill-folder-ui.js)、[扫描与读取](../extension/lib/skill-folder.js) | [Skill 扫描与载入](../extension/tools/test_skill_folder.mjs) |
| 高级配置 → Agent 网关 `#agent-gateway` | 外部客户端通过本机网关请求扩展能力，连接和工具授权分别处理 | [网关面板](../extension/sidepanel/agent-gateway-panel.js)、[接入说明](agent-interop.md) | [扩展协议与策略](../extension/tools/test_bridge_protocol.mjs)、[本机网关](../native/test_gateway.mjs) |
| 新对话 `#btn-new` | 结束当前窗口这条会话，另开一条。已保存的历史还在 | [会话](../extension/sidepanel/session.js) | [会话读写与导出](../extension/tools/test_sessions.mjs) |
| 基础配置 → 模型连接 `#settings-text-model`、对话模型 `#text-model-pick` | 选择已保存的文本服务商和模型。还没配置时，对话提示先到设置里添加 | [服务商界面](../extension/sidepanel/text-providers-ui.js)、[目录](../extension/lib/text-providers.js) | [服务商读写](../extension/tools/test_text_providers.mjs) |
| 快捷问题 `#skills`、添加问题 `#btn-add-shortcut` | 输入框上方的芯片一点就发出去。名称和问题在基础配置里改。Skill 总开关关掉时，这些芯片仍在 | [芯片](../extension/sidepanel/messages.js)、[问题列表](../extension/sidepanel/slash-menu.js) | [芯片与斜杠区分](../extension/tools/test_slash.mjs) |
| 截图 `#btn-shot` | 把当前标签的画面附到下一次提问，发送前可以移除 | [按钮](../extension/sidepanel/app.js)、[截图](../extension/lib/chrome.js) | [当前标签截图](../extension/tools/test_tools.mjs) |
| 生成中的回答 `#msgs` | 回复还在生成时，消息上显示等待模型、正在思考、正在写或正在调用工具，以及已用时间和字速。点开可看字数 | [消息渲染](../extension/sidepanel/messages.js)、[状态文案](../extension/sidepanel/live-status.js) | [阶段、耗时与字速](../extension/tools/test_live_status.mjs) |
| 运行日志 `#btn-debug-export` | 下载一份当前运行日志的 JSON | [导出按钮](../extension/sidepanel/app.js)、[日志](../extension/lib/debug-log.js) | [日志内容](../extension/tools/test_debug_log.mjs) |
| 界面主题、重置配色 `#btn-theme-reset` | 基础配置里切换默认、赛博、终端、暖纸、青柠。高级配置里改当前主题的四个基础色，重置只恢复这一套 | [主题切换](../extension/sidepanel/theme.js)、[配色](../extension/lib/ui-theme.js) | [主题与配色](../extension/tools/test_ui_themes.mjs) |
| 右键「剪藏到 ChromeGate 智库」「用 ChromeGate 问选区」 | 剪藏打开确认框，带上选区、标题和网址。问选区把选中文字放进输入框。侧栏已经开着时也会收到 | [菜单](../extension/sw.js)、[侧栏接收](../extension/sidepanel/composer.js) | [剪藏保存格式](../extension/tools/test_clippings.mjs)；菜单本身需加载扩展后在页面上点一次 |
| 允许当前站点 `#btn-allow-current-site` | 外部 Agent 控制已打开、当前普通网页不在白名单时出现。点一下把这个网站加进白名单。页面已经换掉再点会拒绝 | [按钮](../extension/sidepanel/allow-current-site.js) | [加入白名单与竞态](../extension/tools/test_allow_current_site.mjs) |
| 本机命令与授权 → 安全授权 `#hitl-mode`、会话授权 `#trust-bar`、允许执行 `#btn-hitl-approve` | 智能审查放行只读和提问里写明的动作；严格模式要确认特权；全自动不弹窗。会话条可改本轮允许的动作和目标。网页和工具结果不能授权。待批准出现在授权条，特权操作走弹窗 | [授权条](../extension/sidepanel/trust-panel.js)、[判定](../extension/lib/agent/trust/decide.js)、[弹窗](../extension/sidepanel/hitl-ui.js) | [授权判定](../extension/tools/test_trust_decision.mjs)、[确认弹窗](../extension/tools/test_hitl.mjs)、[意图胶囊](../extension/tools/test_trust_capsule.mjs) |
| 本机命令 `#native-shell`、调试器接管 `#cdp-input` | 两项默认开着。关掉本机命令后 Agent 不能跑 shell。关掉调试器后不能做真实点击、拖拽、上传和整页截图 | [命令门禁](../extension/lib/agent/tools.js)、[敏感设置](../extension/lib/agent/settings-tools.js) | [命令开关](../extension/tools/test_tools.mjs)、[设置保护](../extension/tools/test_settings_tools.mjs) |
| 高级配置 → 文件 inbox `#agent-inbox`、立即检查 `#btn-inbox-poll` | 默认关闭。打开后轮询 `~/.chromegate/agent-inbox`，结果写到 `~/.chromegate/agent-outbox`。粘贴和发布只作用于白名单里的标签；没有 token 时每次弹窗确认 | [inbox](../extension/lib/agent/inbox.js)、[后台轮询](../extension/sw.js)、[投递命令](../tools/agent-inbox.mjs) | [inbox 任务](../extension/tools/test_agent_inbox.mjs)、[后台提问](../extension/tools/test_inbox_agent.mjs) |
| 外部委托任务 `#delegate-tasks` | 外部 Agent 交给扩展内 Agent 的任务显示来源、授权和步骤。运行中可以取消，待批准会标出来 | [任务面板](../extension/sidepanel/delegate-panel.js) | [任务行](../extension/tools/test_delegate_panel.mjs) |
| 输入框 → Skill 调用 `#slash-menu`、启用 Skill `#skills-enabled` | 启用后输入 `/` 选出技能，插入「使用 名称 skill」。模型只在用户点名时读取正文。内置技能和所选目录里的技能都在菜单里 | [名称匹配](../extension/lib/slash.js)、[菜单](../extension/sidepanel/slash-menu.js) | [斜杠与点名](../extension/tools/test_slash.mjs) |
| 内置 Skill「ChromeGate」 | 给其他项目里的 agent 用。MCP 键是 `chromegate`；没有 MCP 时把任务写到 `~/.chromegate/agent-inbox` | [说明](../extension/skills/chromegate/SKILL.md)、[inbox 用法](../extension/skills/chromegate/inbox.md)、[索引](../extension/skills/index.json) | [MCP 键 `chromegate`](../native/test_gateway.mjs)；技能正文没有单独断言 |
| 高级配置 → JEV 决策模型 `#jev-enabled` | 打开并配好服务后，Agent 可以用结构化判断选择下一步。关闭或未配好时不提供这组工具。公网地址还要模型名和密钥 | [连接](../extension/lib/jev.js)、[下一步](../extension/lib/agent/tools.js) | [快照、判断与执行](../extension/tools/test_jev_tools.mjs) |
| 公众号与多平台发布 | 命令行按平台勾选 Doocs／COSE 的发布框，默认停在确定之前，加上 `--confirm` 才点击。也可以只填公众号草稿，不点发表 | [发布脚本](../tools/doocs-publish.mjs)、[inbox 动作](../extension/lib/agent/inbox.js) | [草稿与发布确认](../extension/tools/test_agent_inbox.mjs) |
| 高级配置 → 运行追踪 `#langfuse-enabled` | 打开后，对话和工具调用发到填写的 Langfuse。测试连接用来检查地址和密钥 | [追踪](../extension/lib/langfuse.js) | [格式与连通](../extension/tools/test_langfuse.mjs) |

## 浏览器属性测试

[本地运行、CI、覆盖门槛与失败重放](bombadil-testing.md)。设置、主侧栏和知识图谱有各自的属性文件；主侧栏复用生产启动入口，并使用两份带旁注的测试会话。
