# 任务盒需求评审与缺陷分析

2026-12-22 · 第一步 · [需求、用户确认和验收场景](task-box-requirements-2026-12-22.md)

**评审结论**　活动、心愿、任务、完成反馈的关系已明确。审核通过与开盒时间共同决定任务能否公开，任务的完成状态由愿主的反馈审核结果决定。现有普通心愿和评论没有这两项能力。另有一项独立的包分配保存弹窗缺陷已在本地组件中复现。

| 对照项 | 判断 | 核心验收条件 |
| --- | --- | --- |
| D1 活动、分类与标签 | 新增能力 | 只有本期有效心愿归入本期，普通同名话题不能混入 |
| D2 多次投递与封存 | 高风险 | 新投可以多次，重试不重复。本人、愿主、公开入口和无权限后台均不能提前看到任务 |
| D3 活动开关与任务盒永久有效 | 高风险 | 关闭收集不会取消已收任务。任务盒按时开盒，开盒前后均不会因时间推移自动过期 |
| D4 逐条完成反馈 | 新增能力，有内容错配风险 | 愿主只能给对应任务反馈，整份图文审核通过才公开标记完成 |
| D5 两端历史与兼容 | 权限与兼容风险 | 活动下线后仍可按期查阅，历史、旧版本和切换账号不能扩大可见范围 |
| [B1 每日任务库](#b1-每日任务库保存成功后弹窗未关闭) | **组件已复现** | 新建、编辑或核实保存成功后，对应弹窗关闭。失败和结果未知需保留输入 |

D1–D5 是根据当前源码推演的新需求缺口，未观察到线上任务泄露或错配。B1 有独立复现证据。以下路径及行号对应本次检查的 `develop` 版本。

| 仓库 | 本地提交 |
| --- | --- |
| Go 后端 | `68c03cc92b70c52fcee75d9aaf225e7a9cc760ce` |
| 微信小程序 | `2b4e21c4d836ecdd9f1aee9421eda337c464fb70` |
| Web 管理端 | `9cdee2d7a426e0aae88d380742fe8075377226d2` |

## D1 活动归属与默认标签

**核对场景 01、02、12。** [小程序分类](../../liyuanci-miniprogram-uniapp/src/types/wish.ts#L2)、[后端发布校验](../../liyuanci-backend-go/internal/modules/wish/content.go#L96)、[广场分类筛选](../../liyuanci-backend-go/internal/modules/wish/query.go#L200)和[心愿分类约束](../../liyuanci-backend-go/internal/migration/sql/0002_interactions.up.sql#L255)均按六种普通分类处理。现有[征集活动](../../liyuanci-admin-vue/src/services/event-operations.ts#L22)区分站内投稿、外部渠道及仅展示说明。[首页轮播活动](../../liyuanci-miniprogram-uniapp/src/utils/event-destination.ts#L18)进入征集详情。它们都未表达“进入当期任务盒心愿列表，按开盒时刻切换评论规则”。

[普通话题编辑](../../liyuanci-miniprogram-uniapp/src/utils/topic-editor.ts#L32)允许移除，且[同名话题聚合](../contracts/content-topics.v2.md)会统一部分字符写法。若靠文本认定活动，普通心愿手写同名话题即可混入，修改正文又可能让真实任务盒消失。验收时同时准备两期同名活动、一条普通同名心愿，分别检查草稿、公开展示、筛选、开盒与历史。管理端修正说明也不能更改旧期任务类别的意义。

## D2 不限投递，封存期间只看提交状态

**核对场景 03、04、06、07。** [普通评论输入](../../liyuanci-backend-go/internal/modules/wish/comment_types.go#L9)包含正文、身份、回复关系，未区分任务类别。[现有写入规则](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L25)支持根评论、回复和作者补充，另有[资格、频率与防重复处理](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L147)。同人不同次投递是有效业务，不能按账号加心愿或按相同正文去重。重复发送同一次操作只认一份，网络中断后沿用[原请求核实规则](../contracts/community-optimization.v9.md#发言与核实)。

| 核对位置 | 普通评论现状 | 直接沿用会出现的反例 |
| --- | --- | --- |
| [审核通过与通知](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L194) | 审过即公开，并向符合条件的愿主或被回复人写入通知 | 离开盒还有一天，愿主已收到新评论提醒。隐藏详情页仍会暴露有人投递 |
| [回执取值](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L231)、[本人详情](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L86)、[小程序提交成功处理](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L674) | 本人可取得原文、身份和可执行操作，页面保留本人记录并尝试定位 | 出题人提交后立即看到任务，或从原请求重试、撤回回执、定位及编辑页回看 |
| [评论历史](../../liyuanci-backend-go/internal/app/comment_history.go#L61)、[后台公开评论](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L448) | 前者可带本人正文、原因、编辑动作，后者查询公开内容 | 即使普通列表过滤了任务，待审原文或引用原文的驳回意见仍可能经历史回显 |
| [列表计数](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L370)、[公开主页](../../liyuanci-miniprogram-uniapp/src/pages/public-profile/index.vue#L181)、[楼层定位](../../liyuanci-backend-go/internal/modules/wish/comment_location.go#L27) | 心愿卡片有评论数，本人定位可返回公开楼层 | 广场显示两条评论，详情空白，或直接定位能读封存楼层 |

建议以“同一心愿尚无投递”和“已有两条通过审核的封存任务”作对照。开盒前，除出题人本人的状态和授权审核所需信息外，两者在任务相关公开计数、未读、摘要、楼层和互动权限上应无差别。到点后两条各出现一次，通知遵守当时的可见性与去重规则。

## D3 提前关闭、按时开盒与永久有效

**核对场景 05–08、14。** 用户已确认任务盒无限有效期。收集有截止时间，已发布的任务盒没有到期日。关闭收集、普通关评和撤下心愿产生不同后果。

| 现状 | 会破坏需求的情况 | 验收判断 |
| --- | --- | --- |
| [普通关评](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L287)会取消未公开评论的审核 | 管理员提前关活动，仍待审的十条任务随关评丢失 | 停收后已受理任务继续审核，不提前揭晓。相反，尚未公开的心愿在关闭期间审过也不能开始收题 |
| [小程序有效期校验](../../liyuanci-miniprogram-uniapp/src/utils/wish.ts#L32)和[数据库约束](../../liyuanci-backend-go/internal/migration/sql/0029_wish_publication_images.up.sql#L2)限定 1–90 天，后端[默认 7 天](../../liyuanci-backend-go/internal/modules/wish/content.go#L133) | 沿用默认值会让第十天才开盒的心愿提前消失，填 90 天也会使历史任务盒失效 | 发布任务盒无需填写天数，不显示到期倒计时或续期要求。普通心愿保留原有期限 |
| 普通心愿[首次发布起算](../../liyuanci-backend-go/internal/modules/wish/state.go#L256)，[公开读取](../../liyuanci-backend-go/internal/modules/wish/state.go#L299)和[评论资格](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L119)都检查到期时间 | 仅取消发布页天数限制，仍可能导致老任务盒从广场消失或无法评论 | 活动已关闭且发布超过 90 天甚至跨年，合规任务盒仍可按权限查看、讨论和反馈。收集截止后不能追加任务 |
| [评论审核](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L105)核对心愿当前版本、状态、评论开关与当事人资格 | 收题后改写心愿，旧任务失去归属，或被误挂到新内容 | 建议发布后锁定题面。撤下、下架、注销等限制仍优先，不能用“统一开盒”跳过治理 |
| [接受应愿](../../liyuanci-backend-go/internal/modules/wish/applications.go#L434)会创建会话并转入匹配中，[小程序评论区](../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L154)依赖已发布状态 | 从广场或旧版分享页发起应愿，匹配后评论区消失 | 无论入口和客户端版本，均不能让任务盒进入应愿、匹配和聊天流程 |

判定跨时请求时应区分两种情况。开盒前已经受理的投递，即使开盒后才核实，也只能是原任务。开盒前开始输入、开盒后才首次到达的投递，不能作为普通评论直接公开，须由用户重新决定是否公开发言。

## D4 一条任务的完成反馈

**核对场景 09–11、13。** [普通心愿确认实现](../../liyuanci-backend-go/internal/modules/wish/stories.go#L144)要求已经匹配并关闭对应会话，[首次还愿](../../liyuanci-backend-go/internal/modules/wish/stories.go#L258)要求心愿已实现且存在匹配对象。任务盒不建立这些关系。把完成感言当作普通回复，也无法区分愿主在讨论和愿主正式反馈。

- **对象错配**　同一出题人投两条同文任务，愿主只完成第二条。第一条、整个心愿及同文普通评论的状态均应保持原样。并发反馈、撤回后迟到的审核和任务改稿都不能把旧反馈附到另一条任务或新题面上。
- **图文先后通过**　现有[心愿配图](../../liyuanci-backend-go/internal/modules/wish/images.go#L295)归属心愿及对应内容版本，[图片展示规则](../contracts/image-display.v1.md#心愿图片读取)约束缩略图和原图的可见性。心愿已公开不能推导出某条反馈图也可公开。文字通过但第三张图待审、失败或被撤回时，其他人不能先看到文字、图片或完成标记。
- **撤回与治理**　反馈通过后，读者从活动列表、普通心愿详情和历史中看到同一完成结果。反馈被下架，完成标记与图文一同撤下。任务被撤回，即使普通讨论保留“已删除”占位，也不能通过占位、旧图链接或通知看到反馈。

## D5 历史访问、岗位和旧版本

**核对场景 01、04、11、12。** [现有首页](../../liyuanci-miniprogram-uniapp/src/pages/index/index.vue#L115)和[“我的”入口](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L76)分别有快捷入口、包分配、我的评论和资料投稿。按评论找不到未收到任务的愿主心愿，按心愿归属找不到自己投给别人的任务。关掉首页入口以后仍应分别能找回这两种历史。

[活动配置、稿件处理和内容审核](../../liyuanci-admin-vue/src/router/index.ts#L85)分属不同权限。[稿件处理入口](../../liyuanci-admin-vue/src/stores/admin.ts#L186)面向有角色或运营授权的活跃后台账号。不能由此推导出查看封存任务原文的资格。核对普通运营、实际承办审核员和撤权后的同一账号，历史、直达详情和导出均不能扩大授权。

[本人评论历史](../../liyuanci-miniprogram-uniapp/src/api/comments.ts#L79)校验来源、类型、状态和动作。旧版遇到陌生状态可能无法显示整页。旧版无法表达封存或完成反馈时，普通心愿及无关历史仍须可读，不能把任务当成可自由查看、回复或应愿的普通内容。[注销受理时隐藏关联评论](../../liyuanci-backend-go/internal/modules/privacy/content_interactions.go#L13)的范围也须覆盖任务盒的历史、反馈和图片，避免历史入口恢复已删除内容。

## B1 每日任务库保存成功后弹窗未关闭

**本地已复现，未修复。** 原文第 31–33 行报告新建成功不关窗。本轮在管理端“包分配 → 每日任务库”复现了新建问题，还发现编辑成功后标题会从“编辑任务”变为“新建任务”。空表单容易让人误以为刚才未保存。实验中首次新建只发出一次写请求，未证实有重复入库。

**复现步骤**　进入每日任务库，选择“新建任务”，填写有效任务内容，保留线上、最早可分配日 0 和启用状态，提交“保存任务”。返回有效成功回执并完成列表回读后，页面提示“任务已保存。”，弹窗仍在，正文变为空白。保持在当前页观察，不主动取消或跳转。

| 本轮验证的分支 | 实际观察 | 关闭缺陷的验收条件 |
| --- | --- | --- |
| 新建成功 | 1 次 POST，提示成功，仍显示空白新建弹窗 | 自动关闭当前窗口，不弹未保存确认，保留成功反馈和刷新结果 |
| 编辑成功 | 1 次 PUT，正文清空，标题变为“新建任务” | 关闭编辑窗口，不打开新建窗口 |
| 写入断网，再点“核实本次操作” | 首次保留输入，两次请求正文与幂等键相同，核实成功后仍停在空白弹窗 | 结果未知先保留输入，只核实原请求。核实成功后关窗，不重复新建 |
| 保存成功，列表回读返回 503 | 提示已保存但刷新失败，空白弹窗仍在 | 关闭已成功的编辑窗口，明确已保存，重试只读列表 |
| 纯空白、服务端拒绝 | 前者无写入，后者返回 400，均未提示成功，输入仍在 | 保留当前窗口和可恢复输入，明确失败原因 |
| 列表行内启停 | 写入一次，未打开弹窗 | 保持行内操作独立，不误关其他窗口。固定首日任务选择仍正常 |

**原因**　[窗口开关](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L85)由页面持有，手动关闭才将其设为关闭。[表单提交](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L228)交给[保存流程](../../liyuanci-admin-vue/src/composables/useMatchmaking.ts#L289)。[写入成功处理](../../liyuanci-admin-vue/src/composables/useMatchmaking.ts#L417)清空编辑标识和表单，回读列表并提示结果，未关闭页面弹窗。标题由编辑标识决定，所以编辑成功后还会切到“新建任务”。[现有用例](../../liyuanci-admin-vue/src/views/MatchmakingView.spec.ts#L333)核对了请求内容，随即跳转，没有检查弹窗消失。

**验证边界**　使用管理端现有 Vitest、Vue Test Utils 和 jsdom 挂载真实页面组件，使用合成账号和请求回包。原文件 15 个用例通过，另在内存中加入上述 7 个观察用例，断言的是当前表现，包含缺陷本身。未改动测试文件或业务代码，未访问开发数据库、真实岗位或线上服务。没有执行修复后回归、浏览器实机或微信真机验收。
