# 任务盒契约 v1.3

2026-12-22 · [v1.2 活动开关和往期](task-box.v1.2.md) · [联合验收](../design/task-box-remediation-2026-12-22/delivery.md)

## 送审和本人进度

沿用 `X-Task-Box-Version: 1`、身份校验及原命令的幂等键。新建 201、编辑 200、送审 202 的任务盒回执包含 `task_box_event_id`，普通心愿省略。重放沿用原命令。旧回执缺期次时只按原编号读取本人记录并核对版本、类型、期次和活动状态。明确错期、版本冲突或无法核实均停止送审。202 仅表示已受理。

`GET /api/v1/me/wishes/{id}` 和本人列表可返回 `review_stage`。初始值为 `processing`，图片等待为 `media_pending`，检测等待满五分钟或工单需关注时优先为 `delayed`，待人工为 `human_required`。无可展示阶段时省略。发布以心愿状态为准。公开读取不暴露审核阶段。

## 审核查询

`GET /api/v1/admin/moderation-tasks?kind=task_box_wish&status=processing&page=1&limit=10` 在审核权限内按期次归属分流。普通心愿和评论用 `wish`、`wish_comment`，任务盒心愿和讨论用 `task_box_wish`、`task_box_comment`。省略类型的普通列表排除任务盒。任务、任务回复、反馈及关联举报保留各自的业务接口。

- 默认状态 `human_required`。已处理用 `processed`。系统处理进度 `processing` 必须明确指定以上四种类型之一。进度列表不含原文、图片、作者和检测依据，不允许由此调阅或决定。
- 页码从 1 开始，与游标互斥。每页 1 至 100 条。页码查询按同一过滤条件统计总数，处理进度的 `delayed_total` 为跨页延迟数。页签待办数使用 `count_only=1` 查询待人工数量。
- 审核决定仍校验角色、内容版本、审核任务版本、媒体状态、隐私和危机限制。停收、跨轮次等发布条件仍独立生效。
