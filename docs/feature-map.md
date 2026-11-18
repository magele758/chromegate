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

## 浏览器属性测试

[本地运行、CI、覆盖门槛与失败重放](bombadil-testing.md)。设置、主侧栏和知识图谱有各自的属性文件；主侧栏复用生产启动入口，并使用两份带旁注的测试会话。
