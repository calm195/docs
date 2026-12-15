# 评论身份、审核后定位与公开状态 · 第二步独立评审

2026-12-15　[需求 R1–R7 与 A1–A12](comment-requirements-2026-12-15.md) · [缺陷分析](comment-defects-2026-12-15.md) · [设计总稿](../design/comment-experience-2026-12-15/README.md) · [服务端](../design/comment-experience-2026-12-15/service.md) · [定位](../design/comment-experience-2026-12-15/visibility.md)

> **2026-12-15 修订说明**　以下为首轮取证记录。18 项已逐项纳入[第二步修订稿](../design/comment-experience-2026-12-15/README.md#评审修订对照)。文中原型和设计链接现指向修订版，复现现象保留首轮结果。业务代码和生效契约未变。

**三位独立评审人均建议修订后复审。** 保留心愿与暖评共用三档身份和一份偏好、三档使用个人头像、仅作者核对自己内容公开状态的决定。最先要解决的是作者如何知道自己的内容是否真的公开，以及怎样避免用错误的身份发言。

## 三个独立结论

| 评审方向 | 结论 | 关键证据 |
| --- | --- | --- |
| 产品与小程序交互 | 保留三档与简化设置。本人记录和两条关键发送路径需修订 | 作者看不到可靠的当前状态。首次告知会改写选好的署名，回复目标撤回时核实会陷入循环 |
| 服务端、数据与审核 | 补全旧包兼容、隐私清理和审核依据后复审 | 旧包处理升级错误会丢输入。现有身份约束与注销清理冲突。审核候选缺少可靠的脱敏依据 |
| 自动更新与定位 | 保留按受理 ID 和版本定位。补齐整楼可见性、并发和终态同步 | 有回复计数却无可读根楼。较早窗口可能恢复已撤回的邻居。只刷新父级数量不能修正本人记录和楼内数 |

合并重复发现后共 18 项，**P1 共 9 项，含 7 项设计及衔接问题、2 项原型偏差**。其余 9 项列为 P2。P1 涉及发言归属、隐私、错误发布状态、无法完成关键操作或丢稿。P2 为需要补齐的验收条件与体验问题。下文优先级为复核建议。首轮评审时各项均待修订。

## P1 · 设计与现有系统的衔接

### D1　本人记录缺少当前公开结论，审核结束后还可能保留旧操作版本

[方案要求](../design/comment-experience-2026-12-15/README.md)按每条内容、每个版本的实际可见状态展示。三个现有数据来源都存在反例。

| 场景 | 当前依据 | 按原方案可能得到的错误结果 |
| --- | --- | --- |
| 已公开心愿评论，随后仅关闭新评论 | [本人查询](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L79)要求开评，[公共查询](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L69)允许原评论继续阅读 | 作者看见上下文变化，无法确定自己的评论仍在公开 |
| 暖评已通过，父帖被运营隐藏或已审昵称被撤销 | [本人状态](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L44)使用[父帖审核状态](../../liyuanci-backend-go/internal/modules/whisper/repository.go#L104)，[公共父帖](../../liyuanci-backend-go/internal/modules/whisper/query.go#L122)和[评论](../../liyuanci-backend-go/internal/modules/whisper/comment_repository.go#L154)另行过滤 | 读者已经看不到，作者仍可能看到“已公开” |
| 攻略有已发布旧版，运营隐藏，随后新稿送审 | [本人列表](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L226)只含历史公开版本号。[可见标志](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L137)仅在[待审详情](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L98)返回 | 列表无法支持[对照原型](../design/comment-experience-2026-12-15/status.html)中的“原版本仍可阅读”或“运营已隐藏” |

同时，[心愿本人区](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L399)保存独立回执，[审核提交](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L183)会递增操作版本。[定位方案](../design/comment-experience-2026-12-15/visibility.md)只明确复核公开行与计数。本人区可能继续显示“审核中”，直接改稿或撤回还会携带旧版本。

**建议与验收**　本人列表、详情和回执按服务端当前公开条件提供逐版可见结论，分开审核状态、当前是否公开和可执行动作。无法判断时显示“状态待确认”。定位结束后使旧动作失效，按权限重读[心愿本人单条](../../liyuanci-backend-go/internal/httpapi/wish_comments.go#L64)或[本人暖评](../../liyuanci-backend-go/internal/httpapi/whisper_interactions.go#L155)。验证上表三种情况及其恢复，展开本人记录等待通过或驳回后直接改、撤。读者和帖主无权获取别人评论的私有结论。

### D2　根楼不可读时，回复仍计数却无法定位

[方案](../design/comment-experience-2026-12-15/service.md)沿用暖评可见规则。[改稿](../../liyuanci-backend-go/internal/modules/whisper/comment_commands.go#L165)会清空根楼公开时刻并保留 active。[子回复过滤](../../liyuanci-backend-go/internal/modules/whisper/comment_repository.go#L147)没有完整核验根楼的审核状态和昵称可见性。[占位逻辑](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L159)只处理符合条件的撤回根，[子回复定位](../../liyuanci-backend-go/internal/modules/whisper/comment_location.go#L74)还需要取得根楼。

**离线复现**　在[后页回复](../design/comment-experience-2026-12-15/index.html#older)选立即通过，向自己的根楼发回复，显示 5 条。改根楼为人工待审，再驳回。两次均显示 4 条，实际只可达 2 个根楼和 1 条子回复。另测撤回已公开根楼，原型仍可继续回复其子项，和[暖评](../../liyuanci-backend-go/internal/modules/whisper/comment_replies.go#L43)、[心愿](../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L134)同时核验根楼和目标的规则冲突。

**建议与验收**　为根楼改稿中、驳回、昵称失效、隐私隔离、撤回分别定义子回复可读、可写、计数和恢复规则。只有按现有规则可保留的撤回根才用无身份占位。其余不可达楼层建议同步暂停展示和计数。根楼恢复后重新计算。验证首屏、楼内分页、定位、本人状态和总数一致，攻略按本域规则单独核对。

### D3　另一个窗口的迟到响应可把已撤回内容带回来

[合并规则](../design/comment-experience-2026-12-15/visibility.md)核对发言目标和版本，但同一个窗口还会携带[相邻回复](../../liyuanci-backend-go/internal/modules/wish/comment_location.go#L95)。例如查 A 时读到了 B，以及引用 B 的 C。随后 B 已撤回，B 的关闭结果先回，客户端删除 B。A 的窗口后回，主目标依旧有效。如果只按 ID 合并，已移除的 B 已无本地版本可比较，旧头像和 C 的旧引用也可能被放回。[攻略回复](../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L16)甚至只有引用称呼，没有目标 ID。此为设计反例。

**建议与验收**　撤回、失权、换版时让同楼先前的窗口和图片回调失效，记录失效范围，重读相关公开区间。确认完整读过的区间允许删除缺失项，部分页不可清空其余楼层。无法识别具体引用时先清除该楼的旧引用。让包含 B 的旧窗口最后返回，验证 B 的正文、头像和引用均不复现，A 和后续有效新版本仍在。

### D4　仅返回升级错误会使部分旧包用户丢稿

[兼容建议](../design/comment-experience-2026-12-15/service.md)对不具备新能力的首次写入返回 `409 CLIENT_UPGRADE_REQUIRED`。用当前小程序仓的实际组件、API 和请求层模拟此响应。普通心愿评论、补充和改稿均清空输入并收起，提示刷新重提。攻略保留正文也只提示核对或刷新。四种场景均无升级通知。[心愿请求](../../liyuanci-miniprogram-uniapp/src/api/interactions.ts#L62)采用[静默处理](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L295)，[409 处理](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L426)触发[清空草稿](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L500)。另见[攻略错误处理](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L190)。

**建议与验收**　如采用强制升级，明确何时可开启拒写、存量客户端如何在输入前收到升级引导，以及过渡版本怎样保留草稿。已分发包的既有行为无法单靠新错误码改变。实测旧包和过渡包首发、改稿、补充、原键核实及撤回，不能静默换身份重发。

### D5　清理幸存回复时会违反身份列约束

[清理设计](../design/comment-experience-2026-12-15/service.md)需要覆盖历史版本。甲注销，乙曾以悄悄话昵称或半匿名回复甲。[幸存暖评清理](../../liyuanci-backend-go/internal/modules/privacy/whispers.go#L246)和[屏障下撤回函数](../../liyuanci-backend-go/internal/migration/sql/0008_functions.up.sql#L18)将身份密文改为匿名并清空昵称版本，同时保留原档位和字典版本。对 `named` 行违反[昵称版本非空约束](../../liyuanci-backend-go/internal/migration/sql/0005_whisper.up.sql#L76)，可能阻断[后续账号清理](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L557)。对 `semi` 行会保留字典引用。

**数据库复核**　在临时 PostgreSQL 18.6 空库使用该表原始建表语句执行等价更新。昵称行返回 `23514`，半匿名行仍保留测试字典版本 9。同步改为匿名并清空两类版本引用后两行均满足约束。仅验证了相关列的组合。

**建议与验收**　定义不可重新公开的清理结果，同一事务处理档位、两类版本、身份密文、审核候选和公开投影。覆盖全部历史版本、函数及[维护角色列权限](../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L484)。心愿新增字段同步验证。清理后不得按旧署名或固定码恢复身份。测试甲注销、乙多版回复、屏障期间撤回和清理重试。

### D6　审核候选不能直接认定为已脱敏

[设计](../design/comment-experience-2026-12-15/service.md)与[管理端原型](../design/comment-experience-2026-12-15/admin.html)承诺展示脱敏候选。现有[暖评审核](../../liyuanci-backend-go/internal/modules/moderation/whisper_worker.go#L233)取分析结果作为候选。[未命中](../../liyuanci-backend-go/internal/modules/moderation/screening_analysis.go#L32)时可原样保留输入，[实际装配](../../liyuanci-backend-go/internal/app/business_workers.go#L111)的[本地分析器](../../liyuanci-backend-go/internal/adapters/local/analyzer.go#L22)也可原样返回。即使只命中正文，资料昵称也可能未经替换。[命中区间](../contracts/wordlist-dual.v0.2.1-r2.md#L23)对应原串 UTF-16 位置，替换后[直接截取候选](../design/comment-experience-2026-12-15/admin.html)可能指向错误片段。

**建议与验收**　明确哪个环节产生同版可展示署名、如何判断脱敏处理完成。失败时不能把原文标为已脱敏，缺少必要依据时禁止决定。可复用[现有昵称命中处理](../../liyuanci-admin-vue/src/components/WordlistMatches.vue#L25)，只标注字段和原始区间。另有[旧审核端](../../liyuanci-admin-vue/src/services/moderation.ts#L19)丢弃署名却[仍能驳回](../../liyuanci-admin-vue/src/services/content-transport.ts#L80)的风险。涉及署名的首次通过与驳回建议都校验版本能力。检查正文单独命中、昵称单独命中、表情、替换改长、处理失败和旧决定重放。

### D7　旧头像地址缺少适合评论公开的判断条件

[头像设计](../design/comment-experience-2026-12-15/service.md)允许兼容有效的历史 HTTPS 地址。[现有格式检查](../../liyuanci-backend-go/internal/modules/studentauth/service.go#L400)无法排除路径含账号、查询中含私有参数或图片之后被替换的情况。[资料保存](../../liyuanci-backend-go/internal/modules/studentauth/service.go#L475)限制新增外部地址，但可能保留原值。外部链接也不具有[受控对象五分钟授权](../../liyuanci-backend-go/internal/adapters/gateway/tencent_avatars.go#L48)的保证。此项是条件风险，未核实存量数据分布。

**建议与验收**　保留三档个人头像，补充可公开来源与地址规则。确认归属、审核范围和无额外个人标识的旧图才可下发，无法确认的图先转为受控资源或使用非文字默认图。用合成的带标识地址、可变外图及正常签名头像分别验证列表、回复、定位和换图。

## P1 · 原型偏差

下列两项在本机 Chrome 离线复现，均偏离设计中已写明的操作规则。不能据此推断已发布小程序有同样行为。

| 编号 | 操作与实际结果 | 修订后怎样验收 |
| --- | --- | --- |
| X1 首次告知覆盖已选署名 | [首次告知](../design/comment-experience-2026-12-15/index.html#first)点“暂不发言”，重开编辑，输入正文，选“木棉”，发送，点“我知道了”。署名与设置均变为“小鲤鱼a3K7p2”，再发按新名字公开。[发送](../design/comment-experience-2026-12-15/prototype.js)重新执行了[样例初始化](../design/comment-experience-2026-12-15/prototype.js) | 单独控制告知弹窗。确认、暂缓或关闭后两板块草稿、正文、偏好和目标不变。最终发言与已选身份一致 |
| X2 未知请求无法核实 | [未知提交](../design/comment-experience-2026-12-15/index.html#unknown)回复本人公开根评，发送后撤回该根评，再核实。提示“请重新选择回复对象”，改选时又提示“请先核实本次发送”。[核实前先校验当前目标](../design/comment-experience-2026-12-15/prototype.js)，[锁定时禁止换目标](../design/comment-experience-2026-12-15/prototype.js) | 冻结请求优先核实，原键与载荷保持不变。若此前已受理，按当前有权读取的回执结束。明确未受理才解锁并保留正文供换目标。若仅失去发言资格，不将拒绝写入直接解释成此前未受理 |

## P2 · 其余修订建议

| 编号 | 证据与影响 | 建议的核对方式 |
| --- | --- | --- |
| D8 换版后空页不能识别父帖版本 | [逐行校验](../design/comment-experience-2026-12-15/visibility.md)对空页不起作用。[心愿游标](../../liyuanci-backend-go/internal/modules/wish/comment_location.go#L16)与[暖评游标](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L312)未绑定父帖版本。沿旧游标查新版空页可能保留旧楼和旧头像 | 新版列表空页也提供父版本或校验预期版本。验证旧版向前翻页遇新版空列表，丢弃旧区间并重读。只改开关代次和攻略整篇归属另测 |
| D9 同楼并发可能显示两条、计数为一 | [同版按请求发起顺序](../design/comment-experience-2026-12-15/visibility.md)不能代表数据库快照顺序。A 先发后到读到 A、B，B 后发先到只读到 B。[根楼回复数](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L199)独立计算，父帖总数无法纠正同版根楼的过期计数 | 同一轮并发结束后核对受影响根楼或使用服务端单调修订。调换返回次序，分别验证新增与撤回，不能只取较大值 |
| D10 版本回执与受限角色不匹配 | [拟复用的回执](../design/comment-experience-2026-12-15/service.md)会在[冲突更新](../../liyuanci-backend-go/internal/execution/command/engine.go#L323)中增加两个版本列。[测试授权](../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L856)只授给管理端角色。临时空库按相同列授权做最小复现，首次无冲突插入也报 `42501`，增加两列更新权后成功 | 明确受限角色的最小列授权或改用等效写法。受限身份验证首次写、改稿和同键重放。该[授权脚本仅用于隔离测试](../../liyuanci-backend-go/internal/testconfig/database_roles.go#L16)，不能推断生产授权情况 |
| D11 5 秒目标缺少高并发与限流条件 | [单页并发 3](../design/comment-experience-2026-12-15/visibility.md)，[心愿允许十分钟内最多 20 次版本提交](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L131)。合成 20 条持续待审、每次占用 800 毫秒，按到期次序调度，最近目标两次发起间隔可达 4.8 秒，再等响应已约 5.6 秒。此为算例 | 说明适用负载及优先保障最近目标的方式，测试 1、3、6、20 条和 429 恢复。[现有共享限流路由](../../liyuanci-backend-go/internal/httpapi/content_rate.go#L50)未列定位接口，[小程序错误对象](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L265)未透传等待头。明确等待值来源及缺失处理 |
| D12 较早的攻略评论失败没有本人反馈 | [攻略原型](../design/comment-experience-2026-12-15/index.html#guide)连发两条待审，第二条先通过、第一条后驳回。底栏待审消失，[只保留最近一条的结果](../design/comment-experience-2026-12-15/prototype.js)，又没有攻略个人评论列表 | 每条按 ID 保留尚未读到的结果，仅最近一条可自动滚动。只有 closed 时显示暂不可见 |
| D13 同文回复无法分辨操作对象 | 同一分钟分别回复两位读者相同正文。[本人记录](../design/comment-experience-2026-12-15/prototype.js)、[编辑标题](../design/comment-experience-2026-12-15/prototype.js)与[撤回确认](../design/comment-experience-2026-12-15/prototype.js)无法区别两条。原型还统一禁止待审修改，实际[暖评动作](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L123)由权限决定 | 记录、编辑和撤回确认显示可见回复对象或定位楼层。目标不可见不恢复旧称呼。按本人允许动作展示修改与撤回 |
| D14 攻略改稿提示需明确新旧规则关系 | [历史确认规则](community-optimization-2026-12-10.md#L67)和现有[列表卡](../../liyuanci-miniprogram-uniapp/src/components/GuidePreview.vue#L34)、[详情](../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L306)对读者显示“新版本审核中”。本轮[角色原型](../design/comment-experience-2026-12-15/status.html)已省略此提示 | 建议按本轮作者可见原则明确首页、列表、详情统一行为，并说明旧包的 `revision_pending` 兼容。区分“当前版本已公开”与“另一版正在审核”两个含义 |
| X3 长昵称垂直不居中 | [20 字昵称](../design/comment-experience-2026-12-15/index.html#long)下勾号独占一行，320、375、414、1410 窗宽下，三档文字中心相对框中心偏移分别约 0、0、+9 CSS 像素。[选项样式](../design/comment-experience-2026-12-15/prototype.css) | 勾号独立布局，按文字块本身居中。复测窄屏、长名、放大字体与微信设备 |
| X4 我的评论相对时间停止更新 | [我的评论](../design/comment-experience-2026-12-15/index.html#mine)推进 120 秒，同条公开行由 1 分钟前变为 3 分钟前，[本人卡片](../design/comment-experience-2026-12-15/prototype.js)仍为 1 分钟前 | 复用[共同时间更新机制](../design/comment-experience-2026-12-15/prototype.js)，覆盖停留与恢复前台 |

## 证据范围

- 评审基于现有 develop 工作区。小程序 `6420cbf8e726b7e5dfe93e3a784ba6dc2a153da9`，Go `3cd38b1619d20097afa3f8e1d08ff4f4680d96fd`，管理端 `06b56a670531b71a292797f3e70a6f331bcddf1e`。源码行号对应评审时的工作区。
- 三位评审人分别从原始要求、第一步产物、当前源码及对应原型取证。复核时对照跨端实现，使用 Chrome 与 Node 的合成输入，另行复核 X1、X2、根楼计数和 320 像素长昵称偏移。正常发言后开始下一条输入，原型保留输入并提供“查看刚发表”，这一行为符合预期。
- PostgreSQL 验证仅在一次性本地空库检查列约束及权限，未连接项目数据库，临时实例已停止并清理。未调用真实审核服务，未执行线上变更、微信真机测试或容量实测。历史评论追溯头像、强制升级和 5 秒预算仍属设计建议。本稿不修改原方案、现行契约或业务代码。
