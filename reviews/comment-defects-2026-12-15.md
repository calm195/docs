# 小程序评论缺陷分析

2026-12-15 · 第一步 · [需求评审稿与验收条件](comment-requirements-2026-12-15.md)

**审核通过后，页面可能仍然显示提交时的旧列表。** 心愿、悄悄话和攻略都能在首次查询时定位已经公开的回复。若第一次查询早于审核完成，或恰好遇到临时错误，当前页不会主动再次查询。另有两个需要一起处理的问题，分别是匿名署名尚未显示时仍能发送，以及直接截取日期可能把北京时间凌晨的评论显示成前一天。

原始清单的“bug”栏为空。下文区分用户在 UI 栏报告的现象、用合成输入复现的行为、代码可确认的差距和变更风险。P1 表示影响发言、公开身份或列表可用性，P2 表示影响判断与阅读。优先级是本次评审建议。

## 1. 发送后必须刷新才能看到评论

**D1 · P1 · 用户反馈，页面数据层已复现。** [上轮要求](community-optimization-2026-12-10.md#L108)约定刷新时找回本人最近一条发言。这次增加了留在原页也能看到审核结果的要求。现有“受理后读一次”和“刷新后能定位”分别成立，仍会出现用户报告的现象。

### 如何复现

1. 在登录且可写的详情页，对已有的公开根楼发送回复。模拟服务端先返回有效受理回执，第一次定位返回 `pending`，公开列表暂不含该回复。
2. 将后续读取结果切换为 `visible`，提供相同根楼及新回复。页面保持前台，不下拉、不重进，推进虚拟时间 60 秒。
3. 检查列表读取、本人定位读取、写入次数及对应楼层是否含目标 ID。再触发一次等价于主动刷新的读取作对照。

| 入口 | 首次受理后至静置结束 | 再刷新一次 |
| --- | --- | --- |
| [心愿评论](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L398) | 根列表累计读 2 次，定位 1 次，楼内无目标 | 根列表 3 次，定位 2 次，命中目标 |
| [悄悄话暖评](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L59) | 根列表累计读 2 次，定位 1 次，楼内无目标 | 根列表 3 次，定位 2 次，命中目标 |
| [攻略评论](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L177) | 根列表累计读 2 次，定位 1 次，楼内无目标 | 根列表 3 次，定位 2 次，命中目标 |

根列表只统计进入合成场景后的读取，含发送前的一次基线读取。三处各只写入 1 次。首次定位改成 `visible` 时三处都立即命中。改成 `closed` 后再次刷新均不再追踪旧目标。首次返回模拟 503 后恢复可读，与首次待审相同，静置期间没有第二次定位。60 秒是实验观察窗口，未测量审核耗时。

### 为什么会发生

- **触发条件。** [心愿](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L199)、[悄悄话](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L277)和[攻略](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L71)在受理后记住 ID 并重读。三处共用的[定位处理](../../liyuanci-miniprogram-uniapp/src/composables/use-comment-location.ts#L37)遇到待审就返回，临时异常也不会自行再次确认。目标仍在，下一次页面读取才有机会命中。若首次列表读取就失败，甚至可能还未走到定位。
- **审核边界。** [心愿](../../liyuanci-backend-go/internal/modules/wish/comment_location.go#L49)、[悄悄话](../../liyuanci-backend-go/internal/modules/whisper/comment_location.go#L49)、[攻略](../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L236)均核对本人和目标归属。待审不下发公开正文。`closed` 还可能表示撤回、换版或当前不可展示，不能统一解释为驳回。只有可公开时才有可展示的楼层和回复。
- **定位边界。** [当前目标记录](../../liyuanci-miniprogram-uniapp/src/composables/use-comment-location.ts#L18)对同一会话、同类内容和同一父帖只保留最近一条。[滚动校验](../../liyuanci-miniprogram-uniapp/src/components/CommentThread.vue#L23)发生在目标已进入渲染数据之后。此次复现中，目标尚未进入楼内数据，无法据此判断微信端实际滚动是否还存在问题。

**关闭条件**　按需求稿 R6 和 A7–A10，在不主动刷新、首次待审或首次读失败的情况下，公开后能找到目标本身。验证后页根楼、后页回复、作者补充、连续同文、重新输入与失权。待审、撤回和无权时不公开目标正文，不重复写入。

**相关风险 · P2 · 待联调。** 心愿详情顶部[取详情中的评论数](../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L334)，正常受理后[子区自行重读](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L399)，没有同时触发[父页刷新](../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L1202)。可能看到楼层已更新、总数仍旧的情况。[后端分开统计](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L276)普通评论与作者补充。验收分别比较总数、楼内回复数和补充数，不按本地提交次数加一。

## 2. 署名、时间与编辑体验

| 项目 | 证据与影响 | 关闭条件 |
| --- | --- | --- |
| D2 · P1 · 匿名署名为空仍可提交，合成复现 | 将匿名署名设为空并模拟读取失败，[预览](../../liyuanci-miniprogram-uniapp/src/utils/whisper-content.ts#L41)返回空串，[编辑逻辑](../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-comment-editor.ts#L73)仍允许提交。输入正文后捕获 1 次匿名写入，模拟回执为扫描中。[发送校验](../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-comment-editor.ts#L200)检查身份档位和版本，未要求已看到本人的固定署名。 | A2、A4。删除专用重读按钮后仍能恢复。有效预览出现前不以未知署名发送，错误不清草稿。 |
| D3 · P2 · 时间缺失及跨日偏差，代码与样例确认 | [评论行](../../liyuanci-miniprogram-uniapp/src/components/CommentThread.vue#L64)截取原时间前 10 位。[暖评返回 UTC](../../liyuanci-backend-go/internal/modules/whisper/types.go#L265)。对 `2026-12-14T16:05:00Z` 实算，现有截取结果为 12 月 14 日，按[项目时间规则](../../liyuanci-miniprogram-uniapp/src/utils/time.ts#L52)是 12 月 15 日 00:05。页面会少显示一天，并丢失时分。 | A6。北京时间、分钟边界、跨年、异常时间、后台恢复逐项核对。 |
| D4 · P2 · 选项文字未垂直居中，用户反馈 | [选项样式](../../liyuanci-miniprogram-uniapp/src/styles/identity-editor.scss#L22)定义高度、内边距和行高，未像上方标题一样明确垂直居中。单凭样式无法认定微信各端的偏移量及唯一原因。 | A1。窄屏、默认与大字号、长昵称、选中和不可用状态均在 iOS 和 Android 微信核对。 |
| D5 · P2 · 昵称高亮与实际选择不同，合成复现 | 无有效昵称时点第三项，[选择逻辑](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L104)仅打开设置。[显示档位](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L38)已是昵称，实测生效档位仍为完全匿名。现有说明能解释差异，删掉后容易误以为已切换。 | A2。区分正在配置与已生效。未通过的候选值不进入选中项、默认值或发言。 |

## 3. 已确认需求与现有行为的差距

2026-12-15 用户已确认[评论三档身份、个人头像及共用偏好](comment-requirements-2026-12-15.md#用户已确认的规则)。下列内容评估这些变化的影响，未据此判定线上已经发生隐私或兼容故障。

### 公开个人头像的影响

- **完全匿名也可通过头像识别。** 心愿与悄悄话的三档评论和回复都直接显示发言者的个人头像。切换档位只改变署名与标签。半匿名用户开启全局隐藏时，仍可通过头像被认出。新规则下不应承诺“完全匿名”会隐藏头像或保证无法识别。
- **愿主身份可能被认出。** [原心愿半匿名规则](../design/content-interactions-v1.md#L78)使用本愿别名和默认头像。愿主在评论中带[帖主标识](../design/content-interactions-v1.md#L101)且展示个人头像，读者便可能将原心愿与头像联系起来。原帖本身的身份规则不变。验收时分别看原帖、本人普通评论、回复和独立补充，避免因展示头像而额外公开账号或主页。
- **新发言会影响旧内容的可识别性。** [仍公开的完全匿名旧帖和旧评](../design/community-optimization-2026-12-10/community.md#L13)已共用固定署名。即使旧内容不补图，读者也可能通过同名新评论的头像认出旧帖作者。若历史评论也直接显示当前头像，过去发言会进一步关联到当前个人资料。三档展示个人头像已确认，历史内容追溯范围属于 R4 的评审建议。

### 现有实现与验收风险

| 事项 | 当前可核对的事实 | 评审判断 |
| --- | --- | --- |
| 心愿评论可选身份 · P1 | [编辑与写入](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L373)、[服务端受理字段](../../liyuanci-backend-go/internal/httpapi/wish_comments.go#L86)均无评论身份。[心愿作者规则](../../liyuanci-backend-go/internal/modules/wish/identity.go#L81)按原帖决定资料昵称或本愿内的“心愿友…”；[评论与引用](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L117)各按作者和心愿计算。 | 新能力跨小程序和后端。仅改选中态会让预览与实发不一致。同一人可在两条评论用不同身份后，引用必须跟随原评论。带“帖主”标记的发言尤其可能把半匿名原帖和账号联系起来。 |
| 两板块共用偏好 · P1 | [原有偏好](../design/client-improvements-2026-11-25/whispers.md#L45)仅用于暖评与回复，[读取与保存](../../liyuanci-miniprogram-uniapp/src/utils/whisper-comment-preference.ts#L8)按本机环境和账号区分。心愿评论现无偏好读取和选择。 | 心愿、暖评和设置页中的有效选择必须互相生效。验证已有暖评偏好首次用于心愿、反向修改、半匿名单项、切号和昵称换版。设置变化不替换其他已打开草稿、旧评或结果未知请求的原身份。 |
| 头像与旧包 · P1 | [评论行](../../liyuanci-miniprogram-uniapp/src/components/CommentThread.vue#L64)只取署名首字符。小程序[心愿类型](../../liyuanci-miniprogram-uniapp/src/types/interactions.ts#L30)虽有可选头像，实际[心愿评论](../../liyuanci-backend-go/internal/modules/wish/comment_types.go#L16)、[暖评身份](../../liyuanci-backend-go/internal/modules/whisper/types.go#L87)、[攻略作者](../../liyuanci-backend-go/internal/modules/guide/public.go#L19)均无评论头像字段。 | 个人头像可能跨帖认人，不能按昵称找人或套用当前登录者头像。合成一页合法昵称暖评，现有校验通过。仅给 `identity` 或评论顶层增加 `avatar_url`，两种输入均被拒绝。要验收旧包仍能读列表，见[响应检查](../../liyuanci-miniprogram-uniapp/src/api/whispers.ts#L101)、[身份字段约束](../../liyuanci-miniprogram-uniapp/src/utils/whispers-contract.ts#L1483)和[额外字段规则](../../liyuanci-miniprogram-uniapp/src/utils/whispers-schema.ts#L116)。 |
| 半匿名点选即存 · P1 | 已认证样例第一次选择半匿名，实际带入五山、大一、女三项。关闭年级后预览只剩资料昵称、校区和性别。全部关闭后[校验](../../liyuanci-miniprogram-uniapp/src/utils/whisper-content.ts#L95)拒绝保存。选择其他档后[本机偏好](../../liyuanci-miniprogram-uniapp/src/utils/whisper-comment-preference.ts#L48)只保留当前身份。 | 若把现有初选直接保存，会持久化用户没逐项点过的资料。必须区分可选项与已公开项，排除空选择、失效字典和已关闭项被重新勾选。 |
| 半匿名改稿与预览 · P1 | [预览](../../liyuanci-miniprogram-uniapp/src/components/WhisperCommentEditor.vue#L36)使用本机个人资料昵称。[后端每版取名](../../liyuanci-backend-go/internal/modules/whisper/comment_commands.go#L193)，[与正文一起审核](../../liyuanci-backend-go/internal/modules/moderation/whisper_worker.go#L233)。[对外读取](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L255)用该版获准名称，[隐藏或失效](../../liyuanci-backend-go/internal/modules/whisper/policy.go#L70)后按普通“小鲤鱼”处理。 | 原档位不变仍可能因换设备改名导致新稿署名变化。需核对本次送审预览和历史公开版本，不能拿当前资料覆盖旧署名。 |
| 删除说明及按钮 · P1 | [收起态和调整态](../../liyuanci-miniprogram-uniapp/src/components/WhisperCommentEditor.vue#L125)、[共用选择器](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L234)都有匿名提示。旧规则要求告知固定署名可跨帖辨认，[客户端声明](../../liyuanci-miniprogram-uniapp/src/api/whispers.ts#L89)与[服务端判断](../../liyuanci-backend-go/internal/modules/whisper/anonymous_name.go#L210)有关联。另有[通用重读和结果核实](../../liyuanci-miniprogram-uniapp/src/components/WhisperCommentEditor.vue#L198)。 | 按要求去掉指定区域的说明和匿名重读按钮。固定码知情、页面故障恢复、未知结果核实是三个独立问题，不能随按钮一并取消。 |
| 编辑器与设置联动 · P2 | [原暖评入口](../../liyuanci-miniprogram-uniapp/src/pages/whispers/comment-editor.vue#L14)中转到详情。[根评](../../liyuanci-miniprogram-uniapp/src/components/WhisperCommentPanel.vue#L97)与[楼内](../../liyuanci-miniprogram-uniapp/src/components/WhisperReplies.vue#L214)都能编辑。编辑器与[设置页](../../liyuanci-miniprogram-uniapp/src/pages/whispers/settings.vue#L214)仍需手动保存。选择器也用于[发心愿](../../liyuanci-miniprogram-uniapp/src/components/WishIdentityEditor.vue#L86)与[发悄悄话](../../liyuanci-miniprogram-uniapp/src/components/WhisperPostEditor.vue#L114)。 | 仅调整中转页会遗漏实际输入区。设置中的评论偏好、新昵称送审和“我的评论”互相独立。共享选择器改动需确认发帖与评论不会互改设置。 |

## 4. 证据边界

本地 `develop` 核对版本为小程序 `6420cbf8e726b7e5dfe93e3a784ba6dc2a153da9`、后端 `3cd38b1619d20097afa3f8e1d08ff4f4680d96fd`、文档 `0a9c2c722de74c653e9d97f313645dac5c386628`。原输入《liyuanci优化.md》的 SHA-256 为 `2d315752ca7954d62b8cb97179849719447ff96942ce99b2f93668f290de22b3`。

使用 Node 22.19.0 和仓内[页面测试环境](../../liyuanci-miniprogram-uniapp/tests/support/page-runtime.ts)、[暖评测试环境](../../liyuanci-miniprogram-uniapp/tests/support/whisper-pages-runtime.ts)执行现有页面、选择器、定位及校验逻辑。额外场景使用内存合成数据和模拟传输，未写入开发库。下列 4 个既有测试文件共 49 项通过，可在小程序仓库复查。前文的新增反例独立于这 49 项。

```sh
node --experimental-strip-types --test tests/whisper-comment-preference.test.ts tests/whisper-interactions.test.ts tests/wish-detail.test.ts tests/guide-detail-interactions.test.ts
```

未连接真实审核服务、生产环境或微信设备。涉及实际审核延迟、跨页滚动、键盘遮挡、文字垂直对齐和头像加载的结果均待验证。上述复现能解释反馈中的一种触发路径，无法判定现场的唯一原因。
