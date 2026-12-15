# 评论身份、定位与审核通知 v9

2026-12-15 · [三端合成样例](community-optimization.v9.examples.json) · [页面与角色](../design/comment-experience-2026-12-15/README.md) · [定位时序](../design/comment-experience-2026-12-15/visibility.md)

沿用 [社区增量 v8](community-optimization.v8.md) 及各域已有认证、审核、匿名声明、提示头和响应信封。以下路径省略 `/api/v1`。样例中的响应为 `data` 选定字段，标识和凭据仅为示意。

## 本人能力与选择

- 新版请求带单值 `X-Comment-Experience-Version: 1`，不接受其他版本或重复声明。响应禁止缓存。原包不带该头，保留原有字段和提交流程。新包不可通过去掉头来重试新版写入。
- 登录后读 `GET /me/comment-capabilities`，按 `wish`、`whisper`、`guide` 分别检查 `read/write/reconcile/min_write`。已装配板块在各运行环境直接支持新版写入，保留已有板块状态、发言资格和旧包兼容规则。不可写与结果未知分开处理。
- `GET /me/comment-identities` 只给本人。完全匿名使用固定署名。半匿名按 `profile_tags` 中真实有效的校区、年级、性别逐项开关，已认证和未认证一致。空资料时该档不可用，旧偏好也要重新核对。至少启用一项，携带当前 `dictionary_version`。昵称档只接受已生效的 `nickname_version`。三档均显示本人的有效个人头像，签名资源缺失时客户端显示默认图。
- 偏好由两处评论、回复和设置共用，按本机环境与账号隔离。本人有效标签之外的值即使属于字典也不能提交。公开端只用审核通过的署名和当前允许展示的标签。不发送原资料、身份输入、内部账号或审核凭据。本人记录按条读 `public_visible`，公开列表不贴发布标签。

## 发言与核实

| 请求 | 约束 | 成功 |
| --- | --- | --- |
| POST /wishes/{id}/comments 或 /whispers/posts/{id}/comments | 正文、父帖版本、评论代次。普通评论及回复带三档 identity 和 expected_profile_version。楼内带根评和目标 ID。心愿作者补充保留原署名 | 202，含 id 与 accepted_content_version |
| 更新 /me/wish-comments/{id} 或 /me/whispers/comments/{id} | 沿用原方法，另带 expected_version。重读原稿与本次候选，资料昵称变化须再次确认。不能将旧稿迁至不同父帖版本 | 202，受理版本独立于当前读取版本 |
| POST /guides/{id}/comments | body 和可选 reply_to_comment_id，不接三档 | 200，含 id、status 和可选 root_id |

普通写入携带 `Idempotency-Key`。结果未知时使用原路径、原方法、原键和冻结的原始对象，加 `X-Comment-Reconcile: 1` 并以 `original_request` 单层包装。缺少对应头或外层、异载荷均拒绝。已受理返回原受理标识，当前不可见不据此重发。未受理封键后返回 200 和 `command_outcome=not_accepted`，迟到的原键不可创建评论。只有这时才能更换目标并以新键提交。撤回和管理端决定沿用各自命令。

## 可见性与通知

- `GET /me/comment-locations/{kind}/{target_id}/{comment_id}` 只给本人。心愿和暖评要求唯一正整数查询项 `expected_content_version`，攻略不带查询项。受理后收起编辑器，`pending` 静默查询，`visible` 合并指定目标，`closed` 停止定位。关闭不能据此推断为驳回。429 按 Retry-After 退避。
- 在各域公开评论列表路径后追加 `/{root_id}` 做 GET，单个快照返回 root、replies 和可选 replies_after_cursor。心愿与暖评另返回 parent_content_version，列表、定位和楼层版本变动时丢弃旧窗口。只有曾公开且仍有可见子回复的安全撤回根楼可以匿名占位，整楼只读。隐藏根楼不保留可见子楼。
- 评论或回复确认驳回后，作者从 `/me/notifications` 收到对应的 `wish_comment_rejected`、`whisper_comment_rejected` 或 `guide_comment_rejected` 站内通知。按发言及版本去重，文案不含原文、姓名或审核证据。待审不提醒。昵称申请、原帖与应愿进度沿用原规则。

## 管理端

两类审核详情分别使用 `/admin/moderation-tasks/{id}` 和 `/admin/whispers/reviews/{id}`。按 kind 或 source.kind 区分评论。检查 requires_nickname_review、processing_status 和 nickname_result。ready 时按 unchanged、masked、absent 展示同版候选，unavailable 禁止决定。只有需要核对的详情返回处理后的 profile_nickname 与 candidate_token。长名称只在显示时省略。

对详情路径追加 `/decision` 并 POST。需要核对署名时通过、驳回都携带版本声明、任务版本、正文版本、候选凭据及原有决定字段。案件、审核人、版本或凭据不符拒绝，重新打开详情核对。决定结果未知沿用原键和冻结载荷，不套学生端核实头。旧端不能绕过候选确认。
