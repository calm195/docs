# 学习平台 v2.3 授课体验评论接口

2026-12-02 · 三端配套增量

接口使用 `/api/v1` 前缀和现有响应信封。下文写入均携带 `Idempotency-Key`。学生和管理端使用各自会话，评论相关响应按当前授权生成。既有学习目录与风格票继续使用 v2.2。评论与治理接口使用独立路径，原审核和举报队列继续返回旧客户端可识别的对象。[服务端设计](../design/learning-platform-v2.3/service.md) · [开发及验收](../design/learning-platform-v2.3/delivery.md)

## 学生读写

| 路径 | 请求与数据 |
| --- | --- |
| `GET /learning/offerings/{id}/comments` | 可传 `cursor`、`limit`。返回 `items`、`total`、`next_cursor`、`my_comment`、`can_publish`、`can_withdraw`。公开项含 `id`、`body`、`published_at`、`is_mine`、`can_report`。条数与列表采用同一可见性判定，按公开时间及 ID 倒序。本人回执和撤回能力从首页读取。 |
| `POST /learning/offerings/{id}/comments` | 输入 `body`，驳回重提可带 `previous_comment_id`。以去除首尾空白后的 Unicode 码点计，支持 1–500 字。成功为 201，数据是本人回执。 |
| `POST /me/learning-comments/{id}/withdraw` | 输入 `expected_version`，成功为 200，返回撤回的本人回执。 |
| `POST /reports` | 使用 `target_kind=learning_offering_comment`，另传评论 `id`、已启用的 `type_code` 和可选 `description`。成功为 202，返回举报摘要。举报前按当前会话复核目标为他人的有效公开评论。 |

本人回执含 `id`、`body`、`status`、`reason`、`version`。无记录时 `my_comment` 为 null。状态为 `pending`、`published`、`rejected`、`withdrawn`、`removed`。同键重试返回同一对象的当前授权回执，撤回和下架后的本人正文为空。学生公共响应省略作者 ID、昵称和主页引用。

认证学生可读。禁言学生可撤回本人评论，发表评论和举报按写权限限制。账号资格及开课的课程、教师、学院状态在服务端复核。每名学生在同一任课下最多一条待审或公开评论。检测通过返回已公开，需要人工复核返回待审，明确违规返回 409 `CONTENT_VIOLATION`，服务故障返回 503 `DEPENDENCY_UNAVAILABLE`。

## 管理端治理

| 路径 | 请求与数据 |
| --- | --- |
| `GET /admin/learning/comments` | `status=pending\|all`，支持 `page`、`limit`。返回 `items`、`total`、`page`、`page_size`。 |
| `GET /admin/learning/comments/{id}` | 返回评论、任课 ID、课程名、教师姓名、学院、正文、状态、原因、版本、提交及公开时间，还有按授权显示的处理记录。 |
| `POST /admin/learning/comments/{id}/decision` | `decision=approved\|rejected`，传 `expected_version`，驳回时必须填写 `reason`。成功返回最新评论详情。 |
| `GET /admin/learning/comment-reports` | `status=open\|all`，支持 `page`、`limit`。返回 `items`、`total`、`page`、`page_size`。 |
| `GET /admin/learning/comment-reports/{id}` | 返回 `id`、`status`、`version`、`created_at`、`type_code`、`type_label`、`description`、`decision`、`reason`、嵌套的 `comment` 及案件 `audit`。 |
| `POST /admin/learning/comment-reports/{id}/decision` | `decision=dismissed\|offline`，传案件 `expected_version`，将详情里的 `comment.version` 填入 `content_version`。下架时必须填写 `reason`。成功返回最新案件详情。 |

列表正文取摘要，详情正文按授权读取。审计项包含 `action`、`reason`、`operator_id`、`created_at`。收到版本冲突后重新读取，按最新状态复核。作者在复核期间撤回时，旧决定无法将评论公开。下架与结案一并生效，公开条数随评论移除。内容复核沿用审核运营及超管授权，举报处置同时沿用危机岗位授权。
