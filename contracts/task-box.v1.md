# 任务盒增量契约 v1

2026-12-22 · [实施修订 v1.1](task-box.v1.1.md) · [跨端顺序及验收条件](../design/task-box-2026-12-22/delivery.md) · [请求与响应片段](task-box.v1.examples.json) · [校验入口](validate_task_box.py)

基础路径为 `/api/v1`。沿用心愿、评论、话题和媒体请求的认证与错误封装。专属端点要求 `X-Task-Box-Version: 1`，返回 `Cache-Control: private, no-store`。缺失声明时混合入口排除任务盒，专属端点返回 409 要求升级。未知或重复版本头返回 400。业务暂停返回 503。写入带 `Idempotency-Key`，核实接口直接使用请求体中的原键。样例省略响应外层、鉴权凭据和无关字段。

## 活动和心愿

| 请求 | 边界 |
| --- | --- |
| GET /task-box-events | 按数据库时间给出已启用且开始的期次。`server_time`、`starts_at`、`opens_at` 为带时区时间。首页展示收集中和已开盒的启用期次 |
| GET、POST /admin/task-box-events | `task_box_configuration` 有配置权，`task_box_history` 可列期次。写入 `name, description, starts_at, opens_at, category, tag, kinds`。创建默认关闭 |
| PUT /admin/task-box-events/{id}、PUT /admin/task-box-events/{id}/enabled | 编辑带完整配置和 `expected_version`，开关只带 `enabled, expected_version`。启用排期不得重叠。开始后时间、分类、标签和类别固定，名称和说明可更新 |
| POST /wishes、PUT /wishes/{id}/content | `category=task_box`，传 `task_box_event_id, expected_task_box_event_version`，编辑另带心愿 `expected_version`。无期限和报答，永久有效。活动标签由服务端补齐，普通同名话题不构成绑定 |
| GET /wishes、GET /wishes/{id} | 广场支持 `task_box_event_id` 筛选。沿用公开心愿 ID、分享和其他入口。扩展字段为 `task_box_event_id, task_box_event_version, task_box_category, task_box_tag, task_box_opens_at, task_box_phase` |

`draft` 为未启用，`scheduled` 为已启用未开始。S ≤ 当前时间 < T 且已启用时为 `collecting`，提前停收为 `paused`。T 起，入口打开为 `open`，关闭为 `closed`，两者都按既定时间公开合规任务。`version` 用于配置写入，`epoch` 区分收集代次。跨代次审核通过后须愿主在收集期再次确认。任务盒不走应愿、配对、匹配聊天和还愿。

## 任务、审核与反馈

| 请求 | 边界 |
| --- | --- |
| POST /wishes/{id}/task-box-tasks | `body, kind, expected_post_version, expected_task_box_event_version`，选填 `identity, expected_profile_version`。非愿主独立投稿，成功 202。每次主动投递换键，同键同文重放只返回原楼。无每人每盒总次数限制，保留发言频控 |
| POST /me/task-box-receipts/resolve | 只传 `wish_id, key`。受理后跨 T 可取原回执，未受理返回 `not_accepted` 并封闭原键。提交、重试和核实不回显正文 |
| GET /wishes/{id}/task-box-tasks | T 前 `items=[]` 且无 `total`。本人 `mine` 每项仅有 `id,status,version`，待审和早审通过统一 `submitted`。T 后按 `visible_from` 和 ID 排序，晚审以实际通过时间为准。撤回后仅在仍有可见回复时保留占位。普通讨论单独沿用原评论接口 |
| PUT /task-box-tasks/{id}、POST /task-box-tasks/{id}/replies | 开盒后传 `body, expected_version`。改稿重新审核，原版本的反馈、图片和回复不迁移。回复不增加任务数 |
| POST /task-box-tasks/{id}/feedback | 仅愿主对本版公开任务提交。`expected_version` 绑定任务，`body` 去空白后必填，原文最多 500 字符，`image_ids` 最多 3 个且去重。同一版仅一份有效反馈。仅公开反馈产生已完成标记 |
| POST /task-box-tasks/{id}/withdraw、POST /me/task-box-feedback/{id}/withdraw | 作者按相应对象的 `expected_version` 撤回。反馈撤回立即撤标，可按任务当前版本重提 |
| POST /task-box-tasks/{id}/report | `reason` 必填，目标可为当前可读任务、回复或反馈。按实际目标版本处置 |
| GET /admin/task-box-reviews、POST /admin/task-box-reviews/{id}/decision | `review_operator` 或 `super_admin`。按 `type,status` 筛选。仅显示已完成词库筛查的普通案件。危机隔离交危机岗，误报退回人工审核。决定带 `expected_version, decision, reason`，支持 `approve, reject, remove`，举报只可驳回或移除对应内容 |
| GET /me/task-boxes | `role=owner` 按心愿，`role=sender` 按投递，`event_id` 可选。封存期间返回所属公开心愿信息和本人回执 |
| GET /admin/task-box-events/{id}/history | 需历史授权，支持 `q` 和开盒后的 `completion=done/todo`。T 前不含楼、参与数、完成情况或评论。活动日志不含任务审核日志 |

专属列表按 `page` 和 `page_size` 分页，默认 1 和 20，最大每页 100。每次重算授权、阶段与公开范围。跨阶段、换号或切换筛选回到首页。页码不构成快照，旧版心愿列表仍用原游标。任务回执的版本可为封存稿版本，编辑、回复和反馈必须使用公开楼的当前版本。审核或配置冲突时重读，禁止以换键重试代替原键核实。

## 图片

沿用[上传框架](media-upload.v1.md)。用途 `task_box_feedback` 的预约值是 `任务ID:任务版本`。中转 POST /task-box-feedback-images，表单只接收 `file, task_id, expected_version`。扫描待定时返回 `409 MEDIA_REVIEW_PENDING`，保留原图、键、任务版本和账号重试。全部图片放行后方可提交反馈，人工审核通过后整份公开。

GET /task-box-feedback-images/{id} 需要 `feedback_id, expected_version`，版本指反馈版本。`variant` 可选 `original, preview, thumbnail`。接口复核心愿、任务、反馈、版本与图片归属。待审图仅愿主和有权审核人可读。移除、撤回、改稿后旧链接失效。暂存直传与最终读图分离，规范化图和展示规格由业务库加密存储。
