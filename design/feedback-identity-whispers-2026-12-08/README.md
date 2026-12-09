# 反馈建议、身份审核与悄悄话设计方案

2026-12-08 · 设计评审稿 v1 修订 3 · [已确认需求](../../requirements/feedback-identity-whispers-2026-12-08.md) · [初审与缺陷分析](../../reviews/feedback-identity-whispers-2026-12-08.md) · [开发与联调计划](delivery.md)

## 可点击原型

在浏览器打开原型，以样例数据查看布局、表单和状态变化。两端各有独立的样例数据，小程序的「模拟运营回复」用来走查接收端。微信原生分享、审核回调和业务写入由原型模拟。[双端原型总入口](index.html)

| 页面 | 走查重点 |
| --- | --- |
| [小程序](mini.html) | 从「我的」提交反馈，模拟运营回复，从「通知中心」打开。在悄悄话详情点「分享」后，分别点「转发给好友」和「朋友圈卡片」，检查两种弹窗和结果。发出样例卡后，在「接收者预览」点击打开原帖。改稿待审时查看失效，再切到「重审通过 · 新版已公开」，核对同一条旧消息打开新版。配图编辑可试选第 4 张、删除或重传。 |
| [管理端](admin.html) | 查看待处理反馈并回复办结。在身份审核切换两类队列，叠加片段、审核结果和排序。打开只读历史及带图片的树洞审核任务，预览对应版本的附件。 |

## 反馈建议

### 小程序与管理端

- 小程序在「我的」常用入口加入「反馈建议」，沿用主动登录提示。表单只显示正文、最多 500 字的计数和提交按钮；空白和超限在输入区提示。提交中的按钮显示进度。结果未知时保留输入及本次提交键，用户可核实或重试。收到成功回执才显示「反馈已提交，回复将通过通知中心送达」。
- 「通知中心」加入「反馈建议已回复」，用现有未读标记和角标。点开后先读取自己的反馈详情，展示提交时间、反馈原文和运营回复。反馈复用原通知的版本化已读命令，但由详情可读触发，按回执刷新角标。对反馈通知提供「查看回复」，详情失败时保留未读和重试入口。退出、换号时清空页面中的私有内容。[个人中心](../../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue) · [通知中心](../../../liyuanci-miniprogram-uniapp/src/pages/inbox/index.vue#L208)
- 管理端在「用户管理」加入「反馈建议」。默认看待处理，按提交时间从早到晚；已处理按办结时间从晚到早。列表提供内容摘要、时间和查看操作，抽屉展示完整正文、回复框及「回复并办结」。已处理抽屉展示回复、处理时间和处理人，只读。并发冲突后刷新成已处理结果，失败时保留当前编辑内容。窄屏沿用工作台折叠菜单，筛选自然换行，抽屉占屏宽。[现有后台导航](../../../liyuanci-admin-vue/src/router/index.ts) · [运营权限判断](../../../liyuanci-admin-vue/src/stores/admin.ts#L101)

### 数据与处理事务

后端新增反馈记录，含提交账号、正文密文、状态、版本和提交时间；办结时写入回复密文、处理人和处理时间。正文和回复分别使用现有密文封装与独立绑定用途。通知表记录 `type=feedback_reply`、接收人和反馈 ID，通知列表通过授权投影显示固定摘要。反馈详情才返回完整回复；审计和幂等记录保存必要的动作、版本及引用。列表索引按状态、时间、ID 排序，需要按账号清理时走提交账号索引。[通知投影](../../../liyuanci-backend-go/internal/modules/chat/query.go#L375) · [现有加密封装](../../../liyuanci-backend-go/internal/platform/securedata/securedata.go)

提交走普通学生写权限，按 Unicode 码点校验去首尾空白后的 1–500 字，并以现有幂等键返回稳定回执。处理前在事务内重验运营岗位、当前账号生命周期及记录预期版本，按现有命令锁序锁定反馈主体和记录。状态由待处理改为已处理，同一事务持久化回复、审计及唯一一条反馈通知。相同命令重放复用回执；另一个处理人拿旧版本办结时收到冲突并回读。通知按反馈 ID 限制一次，仅约束新增类型。

通知列表、未读汇总、反馈详情和标为已读遵循同一账号范围。有效封禁期间该通知暂时不可见，禁言用户仍可查已收到的回复。注销屏障生效后两端都不再读取。注销清理覆盖反馈与对应通知，删除或脱敏普通审计关联，和办结共用生命周期锁，阻止注销后重建通知。后台运营、仅危机处置岗位、超管及另一学生账号分别核对权限。[通知范围](../../../liyuanci-backend-go/internal/modules/chat/notification_summary.go#L19) · [通知已读校验](../../../liyuanci-backend-go/internal/modules/chat/query.go#L589) · [账号清理](../../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L128)

| 建议接口（统一前缀 `/api/v1`） | 用途 |
| --- | --- |
| `POST /me/feedback` | 纯文本 `body`，用原幂等键重试，返回该反馈的 ID、状态和时间。 |
| `GET /me/feedback/{id}` | 只返回当前账号可读的原文、回复和时间。未获授权的目标按不可访问处理。 |
| `GET /admin/feedback` 与 `GET /admin/feedback/{id}` | 运营岗位及超管读取分状态分页或明细。输出版式按通用信封并设置 `Cache-Control: no-store`。 |
| `POST /admin/feedback/{id}/resolve` | `reply`、`expected_version` 及幂等键。在事务内办结并产生站内通知。 |

## 管理端身份审核

### 工作台

继续使用既有「待审核」「已处理」。待审核按首次申请时间升序，不加搜索表单。已处理默认审核时间倒序，展示姓名、学号、审核结果、首次申请时间、审核时间与查看入口。独立的姓名和学号输入、结果选择、主排序选择、查询和重置共用同一工具区。审核时间为空显示「未记录」，在按审核时间升、降序时均放到末尾。任一时间相同时按申请 ID 升序。

表格上方显示当前排序条件和方向，窄屏保留排序选择。查询、筛选、排序和重置回到第一页。文字输入的条件在按回车或「查询」后生效，切换选择项时立即查询；连续切换页或筛选时取消或丢弃旧回包。无命中时给出清空条件入口，读取失败时保留已生效条件供重试。详情继续按工作区区分「待审材料」和「已处理只读结果」。[现有身份工作台](../../../liyuanci-admin-vue/src/views/IdentityView.vue) · [只读历史契约](../../contracts/verification-history.v1.md)

### 检索与分页

新管理端采用只读语义的 `POST /api/v1/admin/identity-reviews/query`。请求体传 `view,page,limit`，已处理可传 `name,student_number,decision,sort_by,sort_order`。其中排序字段为 `created_at|reviewed_at`，方向为 `asc|desc`，结果为 `all|approved|rejected`。姓名和学号分别去两端空白，按连续片段字面匹配，组合取交集。学号按字符串保留前导零，接受部分数字，无需满足完整学号的位数。查询词不进 URL、埋点、代理日志或浏览器持久化；响应 `no-store`。

服务端先授权并按当前申请状态、账号活跃状态、材料可读性、审核结果构造候选集合。无片段条件时走数据库计数和取页；有片段时，在同一数据库快照中按选定时间和稳定第二排序键分批读取候选行，仅解密匹配所需的材料，遍历完整候选集合，计数并只保留所请求页。对响应页沿用明文读取审计。为此路径设置查询期限与并发预算，超时返回可重试错误，避免把不完整的计数当成功结果。输出前用短事务复核岗位、当前会话、入页申请版本及账号生命周期，再完成审计；发现变化时让该页重新查询。以短片段广泛命中、多页、同时间记录、大批量存量以及重提/注销并发测量延迟、锁等待和一致性。首版保持申请字段加密，既有全值学号摘要继续用于查重。

新响应沿用工作台 `items` 和页码元数据。旧 GET 和旧 ID 游标继续服务原调用方。当前历史没有可重复使用的时间游标，换页之间由正常的列表刷新处理审核决定、重提等新增变化。空页带准确总数，前端按当前页码规则回到最近有效页。历史详情、学生卡和审核决定入口沿用原授权。[旧查询授权及快照](../../../liyuanci-backend-go/internal/modules/verification/read.go#L79) · [旧 ID 查询](../../../liyuanci-backend-go/internal/modules/verification/repository.go#L179) · [全值学号校验](../../../liyuanci-backend-go/internal/modules/verification/student_number.go)

## 悄悄话详情与分享

- 详情保留原公开布局。标题与正文下方放有图才出现的缩略图行，按保存顺序排列，点图全屏查看。抱抱、评论和收藏组之后提供「分享」，参照心愿详情在原位展开「转发给好友」「朋友圈卡片」。点击任一选项打开对应弹窗，取消或发送后保留当前路由与阅读位置。草稿、编辑、审核中和不可见状态收起入口。游客在完整小程序主动点分享才引导登录，认证返回后复核帖子再展开同一块区域。[心愿详情的内嵌分享区](../../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L967)
- 两种卡面取当前已审标题、正文开头最多 60 个可见字符及仍适用的「未经证实」提示。按字素簇截取摘要，画布按消息卡面宽度换行。生成前重新读取公开版本，卡面按页面、账号、帖子、版本绑定。离页、换号、待审或不可用时清理临时文件和分享选项，生成失败可在原位重试。详情接管全局默认分享选项，原生回调读取已经准备且仍有效的卡面。[现有原生分享接入](../../../liyuanci-miniprogram-uniapp/src/composables/use-content-share.ts) · [公开内容提示规则](../../contracts/reviewed-content-notices.v2.md)
- 好友和朋友圈卡片的打开路径只携带帖子目标和分享来源，落在现有悄悄话详情。朋友圈由同一详情按微信场景渲染匿名只读状态。该状态展示当前公开正文、图片和提示，关闭写评论、抱抱、收藏、举报和编辑，不触发登录或浏览次数写入。通过微信进入完整小程序后重读同一帖子，按当前资格展示动作。

### 转发给好友

按钮用 `open-type="share"`，单击后由微信弹出原生会话选择，用户选好友或群聊并确认，收到的是指向原帖的小程序消息。回调 `onShareAppMessage` 提供已审 `title`、已准备的 `imageUrl` 和 `path=/pages/whispers/detail?id={post_id}&shared=1`。摘要绘在 5:4 的好友卡片封面，选择会话和发送由微信完成。取消或结束转发保留原详情，小程序只提示可确认的准备或错误状态。[心愿转发按钮](../../../liyuanci-miniprogram-uniapp/src/components/ShareActions.vue#L184) · [uni-app 分享回调参数](https://uniapp.dcloud.net.cn/api/plugins/share.html#onshareappmessage)

### 朋友圈卡片

点击后按心愿分享卡片的交互在详情上直接弹出分享面板，展示方形卡面、生成状态及微信分享入口提示。关闭弹窗回到原位置。正式小程序准备好卡面后，在微信右上角原生菜单确认「分享到朋友圈」，由 `onShareTimeline` 返回 `title`、`imageUrl` 和同一帖子对应的 `query`。原型在同一弹窗模拟确认发送。[心愿卡片点击入口](../../../liyuanci-miniprogram-uniapp/src/components/ShareActions.vue#L184) · [微信朋友圈原生分享指引](https://cloud.tencent.com/document/practice/1301/107818)

### 旧卡回流

| 当前帖子状态 | 微信对话消息与朋友圈旧卡打开结果 |
| --- | --- |
| 当前版本已审且公开 | 展示同一帖子当前公开标题、正文和图片。 |
| 改稿待审、驳回、撤回、隔离、下架或账号处于隐私屏障 | 展示「这条心事暂时无法查看」，清空旧正文、图片和交互入口。 |
| 同帖重审通过并重新公开 | 同一条微信对话消息或朋友圈旧卡打开新版详情。已发送的卡面可能继续保留旧摘要。 |

服务端继续复用现有公开详情的版本判断，分享来源参数只影响客户端呈现。参数只携带帖子 ID 和来源。广场既有 `id + shared=1` 好友卡片继续解析同一帖子。[公开投影](../../../liyuanci-backend-go/internal/modules/whisper/query.go#L102) · [改稿撤下公开版本](../../../liyuanci-backend-go/internal/modules/whisper/commands.go#L267)

## 悄悄话配图与审核

### 编辑与审核界面

编辑器在正文后放「图片 0/3」区，依选择顺序显示缩略图和删除操作。上传中显示进度，失败图标明可重试的原因；删除失败项或重传成功后恢复提交。已保存草稿回显实际绑定图；第 4 张用剩余选择数量及服务端上限共同约束。沿用心愿 JPEG/PNG、单张原始与规范化后均不超过 4 MiB、宽高大于 20 像素、总像素不超过 16,777,216 的规则。媒体提示分别对应超限、格式错误、安全审核未通过和服务暂不可用。[现有悄悄话编辑器](../../../liyuanci-miniprogram-uniapp/src/components/WhisperPostEditor.vue) · [心愿图片限制](../../../liyuanci-backend-go/internal/modules/wish/images.go#L101)

树洞审核工作区沿用现有任务详情，在正文下显示当前任务版本的有序图片与媒体审核状态。审核员可点图大图检查姓名、学号、人像或其他可识别信息。带图版统一经过人工确认。机器审核有未完成或明确拒绝项时禁用通过操作，违规图提示作者删除或替换后重新提交。切换任务、账号或权限状态时清理预览。[现有树洞审核页面](../../../liyuanci-admin-vue/src/views/WhisperReviewsView.vue) · [任务详情授权](../../../liyuanci-backend-go/internal/modules/moderation/whisper_review.go#L224)

### 媒体与发布状态

新增悄悄话专用媒体记录和有序挂载表，以不可变图片 ID、上传者、规范化摘要和私有对象引用定位文件，以帖子 ID、内容版本、位置关联。上传按幂等键预约、完整解码并重新编码去除 EXIF 等元数据，走私有密文对象存储与现有媒体审核适配器。返回稳定的媒体 ID 和上传结果。草稿允许保留已上传的待检图。提交事务冻结该内容版本的关联清单，把仍待检的图片和文字审核排入现有持久任务机制。图片回调结论须匹配送检引用、规范化摘要和本轮任务版本，后端持久化结果以供回读。

发布使用同一个资格检查与写入点，复用树洞现有审核任务。带图版等图片结论齐全后才进入人工核对，确认后再按现有隐私和发布条件一次写入同版的文字和图片。普通审核队列增加「图片需人工核对」的入队条件，让文字无命中的带图帖也能进入现有工作台，危机场景继续走现有隔离。微信要求人工复核的图片随任务展示；明确拦截或技术故障均不能自动放行。纯文字仍走现有流程。只改图、删图或更换顺序产生新内容版本，旧版本立即停止公开；旧任务的反馈只能更新其对应的技术记录，不得改变当前公开版本。[现有媒体检测适配器](../../../liyuanci-backend-go/internal/app/wechat_media.go#L86) · [树洞审核队列](../../../liyuanci-backend-go/internal/modules/moderation/whisper_review.go#L103) · [树洞发布写入](../../../liyuanci-backend-go/internal/modules/moderation/whisper_worker.go#L447)

| 读取端 | 接口设计与边界 |
| --- | --- |
| 小程序本人编辑 | 新增 `POST /api/v1/me/whispers/images` 上传和本人媒体状态、预览读取，校验发帖资格和所有权。新客户端保存时明确传有序的 `image_ids`，`[]` 表示清空。旧版本更新省略该字段时，继承当前版本绑定，随新稿重新审核。 |
| 审核端 | 使用任务 ID、图片 ID 与任务关联的内容版本读取图。沿用当前任务授权、普通/危机隔离和访问留迹，再从私有对象取图。列表与审计避免输出对象键、实名信息或明文图片。 |
| 小程序公开详情 | 新小程序通过媒体能力版本获取新增 `images` 投影，旧包仍收到原有对象结构。公开媒体以帖子 ID、内容版本和图片 ID 取对应缩略图/大图，每次取图重新检查当前公开版本和挂载，使用受控源与 `no-store`。旧卡回流可进新版，旧版媒体地址仍受版本约束。 |

孤立上传、取消后的任务以及生命周期结束的对象纳入回收，重试延续同一引用。撤回和注销首先切断公开与普通管理读取，后续再按既有清理约定移除关联、任务和对象。仅在当前会话保留临时图片，上下文失效即丢弃。媒体只进入有权的详情与审核投影，分享卡预览继续使用已审文字。[私有媒体授权参考](../../../liyuanci-backend-go/internal/modules/wish/images.go#L267) · [现有悄悄话注销处理](../../../liyuanci-backend-go/internal/modules/privacy/whispers.go)

## 设计验收边界

| 验收对象 | 必须验证 |
| --- | --- |
| 原型 | 桌面和窄屏均可走查页面、表单、空态、回复/筛选、卡片状态和图片预览。原型里的场景控制用于切换样例账号、网络和审核状态。 |
| 后端契约 | 同键重试和并发回复只产生一条通知；已读不越权；片段可跨页且总数正确；存量和旧包兼容；图片任务、回调及读取不可跨版本。 |
| 微信真机 | iOS、Android 检查微信会话弹窗、发给好友及群聊、朋友圈卡片弹窗、卡面裁切及回流。用两个接收者打开分享，检查失效和重审回流。另验证真实图片送检、迟到回调和撤回后读图。 |

**离线浏览器走查。** 已走查管理端反馈回复、身份审核的跨页片段组合和四种时间排序、只读历史、树洞审核图预览，以及小程序反馈和配图流程。分享修订已用 Chrome 复核两种弹窗直接打开、取消、发送、摘要和同一原帖回流，包含待审与重审状态。原型中的联系人、会话和发送结果为本地样例。

## 原型素材

配图样例使用内置 ImageGen 生成，保存为 [campus-photos.jpg](campus-photos.jpg)。四张照片组成一张本地素材，用于帖子、编辑器及审核预览。

<details>
<summary>配图样例的生成提示词</summary>

> Photorealistic candid mobile-phone reference photography for a student wellbeing app prototype, no people. Make a single square contact sheet with an exact two-by-two layout of four separate full-bleed square photographs, adjoining cleanly with no gutters, frames, text, logos, geography identifiers, or watermark. Each photo is a different casual view of the same quiet lush subtropical Chinese university garden at golden hour in early winter. Top left: tree-lined curved pedestrian path, low sunlight through dense green canopy and long shadows. Top right: lily-pad pond, soft reflections from distant indistinct trees. Bottom left: close-up of yellow leaves over a stone path, slight natural grain. Bottom right: blurred tree silhouettes and early evening warm sky. Muted real-life colors, classic smartphone camera realism. Composition of each quadrant should work as a standalone square. No buildings with text and no human personal data.

</details>
