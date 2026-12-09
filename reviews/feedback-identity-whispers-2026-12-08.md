# 反馈建议、身份审核与悄悄话需求评审及缺陷分析

2026-12-08 · develop · [需求 v1 修订 4](../requirements/feedback-identity-whispers-2026-12-08.md)

身份审核两类列表均已复现排序差异。反馈闭环、详情单帖分享、朋友圈摘要卡片和悄悄话配图属于增量能力。下列评审结论和验收重点已按用户确认的首版口径更新。

## 需求评审

| 事项 | 现有能力与评审结论 |
| --- | --- |
| FB 反馈建议 | 小程序个人中心和后台导航无建议入口。已有 `/resources/:id/feedback` 只保存对单份资料的评价，按用户和资料版本写入。新反馈需要独立处理记录，可通过现有通用通知中心送达回复。运营成员授权映射到现有审核运营岗位，验收使用仅具备该岗位的后台账号。[个人中心](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L52) · [管理端路由](../../liyuanci-admin-vue/src/router/index.ts#L40) · [资料评价](../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L383) · [后台岗位说明](../requirements/baseline.md) |
| ID 身份审核 | 已处理是当前处于通过或驳回状态的申请集合。现有「首次申请时间」对应 `created_at`，重提复用同一申请记录并回待审。补齐时间升降序、姓名和学号片段匹配、组合筛选、跨页计数及旧记录空时间口径。姓名和学号属于现有授权解密字段。[历史协议](../contracts/verification-history.v1.md#列表首次申请时间) · [重提逻辑](../../liyuanci-backend-go/internal/modules/verification/service.go#L318) · [授权读取](../../liyuanci-backend-go/internal/modules/verification/read.go#L79) |
| WS 悄悄话分享 | 广场已有好友分享按钮，以通用标题和品牌图片打开指定帖子。详情页沿用通用分享默认值。悄悄话参照心愿详情的原页操作方式，转发给好友时弹出好友或群聊选择，点朋友圈卡片时直接弹出卡片预览。两种卡片都展示已审标题和正文摘要，打开时复核同帖当前公开版本。[心愿转发和卡片入口](../../liyuanci-miniprogram-uniapp/src/components/ShareActions.vue#L184) · [心愿分享协议](../contracts/content-share.v0.2.1-r1.md) · [广场分享](../../liyuanci-miniprogram-uniapp/src/pages/whispers/index.vue#L26) |
| WI 悄悄话配图 | 悄悄话原范围为纯文字。当前编辑器、严格请求解析及正文版本结构都无图片关联，故新增范围横跨编辑、上传、版本审核和公开读图。心愿已有图片校验、元数据清理和审核底座；悄悄话需要按自身内容版本与匿名、隔离规则判断访问和发布。[既有范围](../requirements/whispers-v1.md) · [发帖编辑器](../../liyuanci-miniprogram-uniapp/src/components/WhisperPostEditor.vue#L82) · [请求解析](../../liyuanci-backend-go/internal/httpapi/whisper.go#L291) · [内容版本](../../liyuanci-backend-go/internal/entity/whisper_post_versions.go#L9) · [心愿图片处理](../../liyuanci-backend-go/internal/modules/wish/images.go#L65) |

## 已复现缺陷与功能差距

### DEF-01 身份审核按 ID 排序

两个工作区共用的查询固定以 `identity_reviews.id` 升序读取，旧游标也按 ID 向后取数。待审无法保证先申请先显示，已处理无法保证最近审核在前。[排序和分页查询](../../liyuanci-backend-go/internal/modules/verification/repository.go#L179)

在本机开发库对可见队列做只读聚合，按现有的活跃账号和材料有效性条件筛选，再计算每条记录在现行排序和需求排序中的位置。待审 3 条，2 条位置不同。已处理 3 条，2 条位置不同，审核时间均有值。另用四条不落库的合成记录分别构造 ID 顺序与申请时间、审核时间相反的场景，两组均得到相反顺序。查询未解密和输出身份材料。

关闭条件是管理端和后端均按需求默认时间排序，跨页稳定，覆盖同一时间、审核时间缺失和驳回重提。旧 ID 游标与新排序参数的兼容行为需要在接口设计中明确。

### GAP-01 已处理列表没有组合查询

已处理页目前提供刷新及分页。管理端未传姓名、学号、审核结果和排序参数，后端严格查询解析也只接受现有工作区和分页参数。新增查询必须由服务端作用于完整授权集合，命中项和分页总数要一致。[列表控件](../../liyuanci-admin-vue/src/views/IdentityView.vue#L127) · [管理端请求](../../liyuanci-admin-vue/src/services/identity-transport.ts#L50) · [后端参数解析](../../liyuanci-backend-go/internal/httpapi/verification.go#L194)

### GAP-02 反馈、详情分享与配图

三个缺口均能从现有入口和接口契约确认。验收时分别以完整反馈闭环、原页弹窗转发小程序消息并回到同一公开帖、带图帖子完成审核并在撤回后停止读图为判断依据。现有广场转发和纯文字帖子是回归路径。

## 风险与验收重点

| 优先级 | 风险 | 验收重点 |
| --- | --- | --- |
| 高 | 姓名和学号保存在申请密文中。全值等值查询无法匹配任意片段，按页解密再由前端匹配会漏掉跨页结果。片段本身也可能通过浏览器地址、日志和缓存泄露。 | 在授权的服务端查询范围内匹配片段、计数和取页，保留存储加密、当前访问留迹和同一快照的一致性。实测短片段命中多条、跨页命中、前导零、无权限、撤权、注销及日志脱敏。[密文字段](../../liyuanci-backend-go/internal/migration/sql/0001_accounts.up.sql#L183) · [授权解密和审计](../../liyuanci-backend-go/internal/modules/verification/read.go#L79) · [分页快照回归](../../liyuanci-backend-go/internal/modules/verification/integration_test.go#L289) |
| 高 | 对反馈的状态、回复和通知分开写入时，失败与并发可能造成已处理却无回复、重复通知或注销后重新投递。现有通知查询和已读都对有效封禁使用受限范围。 | 对同一反馈重试、双人并发及注销并发只产生正确的最终业务结果。让本人的通知列表、未读汇总、详情、已读与当前账号状态一致。通知保持最小目标引用，完整回复经授权读取。[通知表](../../liyuanci-backend-go/internal/migration/sql/0004_execution.up.sql#L57) · [通知访问范围](../../liyuanci-backend-go/internal/modules/chat/notification_summary.go#L19) · [已读权限](../../liyuanci-backend-go/internal/modules/chat/query.go#L630) · [注销清理](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L128) |
| 高 | 悄悄话在改稿、撤回、隔离或注销后会失去公开资格，生成中的画布和此前已读的页面可能仍持有旧正文。仍带公开提示的版本如果只截取原文，也可能把提示丢掉。 | 生成前和回流时复核当前公开状态。换号、离页、改稿或验证失败时停止使用晚到结果。用同一张卡验证改稿待审期间失效、重审后直达新版。旧版媒体地址继续受原版本权限约束。单页展示当前版本的公开提示，朋友圈已发布的卡面可能保留原摘要。[公开校验](../../liyuanci-backend-go/internal/modules/whisper/query.go#L102) · [改稿清除公开投影](../../liyuanci-backend-go/internal/modules/whisper/commands.go#L267) · [公开提示协议](../contracts/reviewed-content-notices.v2.md) |
| 高 | 图片多一步上传与媒体审核，迟到回调、跨账号引用、旧包省略字段或未清理的元数据都会影响匿名和发布语义。 | 图片所属账号、帖子及审核版本均可校验；部分失败不放行整帖；原图、缩略图随公开资格失效。带姓名、学号或人像的画面进入相应审核，审核岗位按任务访问。使用真实回调和多张图片做端到端验收。[现有图片归属与审核参考](../../liyuanci-backend-go/internal/modules/wish/images.go#L65) · [体验媒体核验记录](same-host-preview-services-2026-12-07.md) |
| 中 | 朋友圈单页的导航和会话能力与完整小程序不同。使用现有详情中的登录、收藏、抱抱或编辑动作会破坏只读回流。 | 在第二账号的 iOS、Android 微信客户端完成发起、取消、收卡、开帖、失效回流及卡面裁切检查。单页能匿名看公开详情，需完整小程序的动作经完整页面重新校验。[现有详情操作](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L281) · [腾讯云微信小程序分享指引](https://cloud.tencent.com/document/practice/1301/107818) |
| 中 | 微信会话卡片支持自定义标题和封面，摘要需要按微信卡面尺寸排版。转发由原生弹窗完成，页面无法把触发回调当作发送成功。 | 在好友对话和群聊分别发送并核对标题、摘要与裁切。取消选择或确认前返回时，原详情仍可读，聊天内没有新增消息。点击消息通过现有详情回流。[uni-app 小程序分享回调](https://uniapp.dcloud.net.cn/api/plugins/share.html#onshareappmessage) |

## 初审核对范围

- 本地开发库只读验证了身份审核排序差异。未修改数据库或启动业务服务。
- 管理端身份审核页面、服务及请求层 4 个测试文件共 49 项通过。小程序分享、悄悄话页面、通知和图片相关 4 个测试文件共 38 项通过。后端身份查询解析、队列游标、学号格式、悄悄话请求与鉴权、纯文本边界的定向测试通过。已有小程序制品通过 49 页分享回调和单页隔离检查，检查使用模拟微信宿主。
- 测试核对的是当前实现基线。真实微信收发、朋友圈渲染、媒体回调和新增功能端到端验收仍待后续阶段。

| 仓库 | 核对版本 |
| --- | --- |
| 主仓库 | `a9db89675f6e127b9e54c7d1c948d8b6437d4957` |
| 文档 | `a6cbf31cedf434475c71558c6bab1b3baeedbad6` |
| 管理端 | `7d36ffea3bc20f0107cada0cfe568cc98b4ee981` |
| 后端 | `3ee0bb3bcb61b67e42fa8a4e89052e30ca0c6819` |
| 小程序 | `487b4d6bb9653c6a713279a2f258994d8bf056d9` |
