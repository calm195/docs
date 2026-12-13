# 社区优化 API 增量契约

使用 `/api/v1`、现有 Bearer 会话和 `{code,data,message,request_id}` 信封。写入沿用 `Idempotency-Key`。同一业务路径、主体及命令的同键重试须使用原载荷。版本冲突返回 409，当前会话或目标失去资格时按原有 401、403、404 反馈。带 `cursor` 的响应使用 `items` 和可选的 `next_cursor`，游标绑定原筛选及适用会话。

## 社区

| 请求 | 请求参数及响应 |
| --- | --- |
| `POST /me/whispers/anonymous-name` | 返回 `{display_name}`，预览显示最终名称。启用固定昵称后使用 `X-Whisper-Anonymous-Name-Version: 1` 表示新版匿名写入文案能力。 |
| `GET /me/wishes/:id` | 本人读取心愿，运营隐藏及受限改稿以详情的状态和允许动作投影为准。公开详情仍走 `/wishes/:id`。 |
| `GET /admin/content/wishes`、`/admin/content/whispers` | 审核岗读取列表及对应详情，可按 `visibility=all\|hidden\|listed` 筛选，结果含 `hidden`、`visibility_revision`。详情含 `visibility_reason` 和 `can_manage_visibility`。 |
| `PUT /admin/content/{wishes,whispers}/:id/visibility` | 提交 `{hidden, expected_revision, reason}`。运营可见版本独立于正文版本，使用当前会话和岗位授权。 |
| `PUT /admin/accounts/:id/community-permissions` | 超管提交 `{permissions, expected_version, reason}`，权限码为 `guide_recommendations`、`banner_configuration`、`activity_configuration`，由后端复核当前授权。 |
| `GET /me/comment-locations/{wish,whisper,guide}/:target_id/:comment_id` | 只为当前作者返回可定位目标的 `state`、`section`、`root_id`、`target_id`、`root`、`replies`。主楼与楼内窗口按 `before_cursor`、`after_cursor`、`replies_before_cursor`、`replies_after_cursor` 补载。待审、驳回、撤回或已失权的响应可用于清理定位意图。 |

换一批复用两个广场原有查询和页容量。客户端保留原筛选和未消费候选，公共读取继续复核当前公开资格。

运营内容详情可返回 `visibility_history`，包含最近的 `revision,actor_id,hidden,reason,at`。运营停写时 `can_manage_visibility=false`。权限仍在查询和命令重放前复核，显式社区权限可独立于旧岗位生效。旧包新送审触发的 `409 CLIENT_UPGRADE_REQUIRED` 应展示专用升级提示。

## 攻略

| 请求 | 请求参数及响应 |
| --- | --- |
| `GET /guides`、`/guides/:id`、`/guides/recommendations` | 公开攻略含 `id,public_revision,title,category,cover,author,author_unverified,revision_pending`。详情额外含 `body,images`、互动计数、`total_heat`、`liked,favorited`。支持分类 `life,competition,innovation,food,travel,other`。 |
| `GET /me/guides`、`/me/guides/:id` | 本人编辑投影含 `version,status,attempt_id,public_revision,rejection_reason,can_submit` 和有序图片。 |
| `POST /me/guides`、`PUT /me/guides/:id/draft` | 提交 `title,body,category,image_ids`，覆盖带 `expected_version`。 |
| `POST /me/guides/:id/submissions`、`POST /me/guides/:id/submissions/:attempt/withdraw`、`DELETE /me/guides/:id` | 提交 `expected_version`，撤回标识准确尝试，删除作用于整篇。 |
| `POST /guide-images`、`GET /guide-images/:id` | 使用 multipart 的 `file` 上传或查当前审核状态，返回图片 `id,status,thumbnail_url,preview_url,original_url`。规格路径 `/guide-images/:id/{thumbnail,preview,original}`。本人用会话头，审核岗附准确 `attempt_id`，已审公开图附 `guide_id`，服务端逐次核对成员资格。 |
| `GET /admin/guide-reviews`、`GET /admin/guide-reviews/:attempt`、`POST /admin/guide-reviews/:attempt/decision` | 返回送审和公开版各自快照，决定提交 `{decision,reason,expected_version}`，`decision=approve\|reject`。 |
| `GET /admin/guide-governance`、`PUT /admin/guide-governance/:id/visibility` | 原治理岗位提交 `{hidden,expected_version,reason}`。 |
| `PUT/DELETE /guides/:id/likes/me`、`PUT/DELETE /me/favorites/guide/:id`、`GET /me/favorites?kind=guide` | 点赞及收藏当前状态归属整篇攻略。旧通用收藏列表仍按原支持范围读取。 |
| `GET/POST /guides/:id/comments`、`GET /guides/:id/comments/:comment_id/replies`、`POST /guides/:id/comments/:comment_id/withdraw` | 发言提交 `body,reply_to_comment_id`，受理回执含 `id,status,root_id`。各条评论独立计热度，撤回根楼时保留仍有效的回复。 |
| `/admin/guide-comment-reviews`、`/admin/guide-comment-governance` | 按各自岗位读取攻略评论。审核 `POST /:id/decision`，治理 `PUT /:id/visibility`，采用期望版本并保存操作者和处理原因。 |
| `GET/PUT /admin/guide-recommendations`、`PUT /admin/guide-recommendations/:id` | 推荐项返回互动分、加分、总热度和版本。集合写 `display_count,expected_version`，单篇写 `recommended,expected_version`，启用加 100 分，取消归零。 |
| `GET /content-publishing-policy?version=2`、`GET/PUT /admin/content-publishing-policy?version=2` | 明确协商第四个字段 `guide_requires_verification`，与旧三个开关共享版本。旧协议写三个开关时保留攻略值。 |

送审及撤回返回当下的本人编辑投影，并通过 `command_attempt: {id,status}` 标识原请求对应的尝试。`attempt_id` 仍指向当前稿件的尝试。`submissions_paused=true` 表示暂停新增送审。`POST /guide-images/:id/retry` 由本人对审核失败的原资源重试，返回同一图片 ID 及当前审核状态。

## 活动与轮播

| 请求 | 请求参数及响应 |
| --- | --- |
| `GET /home/banners`、`GET /home/banners/:id` | 返回运营项 `id,title,image_asset_id,image_url,target,position,online,version`。点击时重新确认单项。目标为 `{kind:"event",event_id}`、`{kind:"article",article_url}` 或 `{kind:"profile",original_id}`。 |
| `GET /events/:id`、`GET /events/:id/external-target` | 已发布详情含 `mode,phase,can_submit,opens_at,closes_at`，三模式为 `internal,external,info`。外部目标只在当下可用且域名仍获准时返回 `external_url`。 |
| `GET/POST /admin/home/banners`、`PATCH /admin/home/banners/:id` | 轮播岗维护素材、标题、目标、顺序和上下线，更新带 `expected_version`。 |
| `GET /admin/home/banner-assets`、`GET /admin/home/banner-events` | 轮播岗读取可选素材和已发布活动。游客只通过 `/home/banner-assets/:id` 读准许展示的目录素材。 |
| `GET/POST /admin/events`、`PATCH /admin/events/:id` | 活动岗维护 `title,intro,mode,opens_at,closes_at,published`，外部模式使用 `external_url`，更新带 `expected_version`。 |
| `POST /events/:id/submissions`、`GET /me/event-submissions`、`GET /me/event-submissions/:id` | 站内提交 `title,body`。回执含 `id,event_id,receipt_no,accepted_at,event_title_at_accept,status,version`。同键同载荷核实保留原受理事实，返回最新进度。 |
| `GET /admin/event-submission-events`、`GET /admin/events/:id/submissions`、`GET/PATCH /admin/events/:id/submissions/:sid` | 所有有效运营人员可读跨活动目录和已停收稿件。队列支持 `status` 筛选，详情含处理 `history`。按 `{status,expected_version}` 更正，状态码为 `pending,processing,accepted,rejected`。 |

活动配置、轮播活动候选和稿件处理目录支持 `cursor` 与 `limit`。开放期内暂停站内收件时，详情返回 `phase=paused` 和 `can_submit=false`。已受理原键先按当前会话和本人回执读权核实，新键及尚未受理的原键继续检查当下投稿资格。公众号主页上线提交 `profile_eligibility_confirmed=true`，由有权运营在微信平台核对主体关系后勾选，确认与本次配置一起审计。

[详细设计](../design/community-optimization-2026-12-10/README.md) · [三端开发计划](../design/community-optimization-2026-12-10/delivery.md)
