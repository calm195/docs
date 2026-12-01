# 学习目录申请接口 v2.1

2026-12-01。学生可以申请新增教师、课程和任课关系，或补齐已有开课的教学信息。审核通过后，学生继续通过 v2 教师、课程详情和目录搜索读取正式条目。迁移编号为 `0039`。[学习目录申请需求](../requirements/learning-platform-v2.1.md) · [详细设计](../design/learning-platform-v2.1/README.md) · [学习目录与开课 v2](learning-platform.v2.md)

## 调用约定

路径均以 `/api/v1` 为前缀。学生读请求要求账号存续、认证有效且未封禁，禁言学生可读，提交与投票还要求当前允许发言。管理端使用审核运营或超级管理员的后台会话。申请归属与岗位按请求复核。私有响应使用 `Cache-Control: no-store`，成功信封的 `data` 为下文投影，失败信封含 `error_code` 和 `request_id`。

写请求使用 JSON 和单一 `Idempotency-Key`。提交键使用 1–128 个非空白可见 ASCII 字符。同一主体重试同一命令复用原键与原请求体。结果不明时客户端保留原命令。幂等冲突、目录版本冲突及申请已由他人处理都要求核对当前状态。ID 使用 UUID，版本取自服务端。命令拒绝未知字段、重复键以及不适用于当前类型或动作的字段。

## 学生端

| 请求 | 输入与结果 |
| --- | --- |
| `GET /learning/colleges` | 可按 `q` 查询并用 `cursor/limit` 分页。返回启用学院，含尚无教师的学院。选择器读取 `id/name`。 |
| `GET /learning/teachers`、`GET /learning/courses` | 新增精确条件 `name`，与 v2 的模糊条件 `q` 互斥。去首尾空白、折叠 ASCII 大小写，按学习目录可见性分页返回同名项。教师以学院、课程以类型区分。 |
| `GET /learning/offering-context?teacher_id=…&course_id=…` | 返回 `teacher/course` 摘要、公开 `offering` 或 null、`my_pending_application_id` 或 null，以及 `can_apply`。公开开课含 ID、目录版本、教学值及本人的票值和票版本。学生不可查看的目录对象返回 404。 |
| `POST /learning/applications` | 首提及重提均成功返回 201 和本人申请。每张申请只提交一种类型。申请事实和可选票在同一次提交中受理。 |
| `GET /learning/me/applications` | 按 `type/status/cursor/limit` 查询本人申请，返回 `items/next_cursor`。支持 `pending/approved/rejected/all`，默认查询全部。按提交时间、ID 降序。 |
| `GET /learning/me/applications/{id}` | 返回本人送审快照、说明、此次选票的生效状态及处理结果。其他人的申请编号返回 404。 |

三类提交都有 `type/facts`，可选 `note`（最多 200 个 Unicode 码点）及 `resubmits_id`（本人同类型、已驳回的原申请）。重提产生新申请，重新选择风格才提交新的投票意图。

| type | facts | 顶层版本与票字段 |
| --- | --- | --- |
| `teacher` | `name/college_id`，学院须启用 | 无 |
| `course` | `name/type`，类型取 `general_elective/professional_required/professional_elective` | 无 |
| `offering` | 必填 `teacher_id/course_id`。可选 `grading/classroom_weeks/lab_weeks`，空缺可省略或为 null | 必填 `expected_offering_version`。新关系传 0，已有公开开课传当前版本。可传 `vote_choice`，取 `strict/balanced/relaxed`。仅为已有公开开课提交明确投票时，另须传 `expected_vote_version` |

教师和课程名称去首尾空白后为 1–100 个码点。两类周数各自接受 0–2147483647 的整数。实验 0 周表示无实验。计分整组允许空，填写时必须完整提供 `regular/exam/paper/lab` 四个整数百分比，每项 0–100，合计 100。新关系可只申报教师与课程。已有公开开课至少提交一项仍缺失的教学事实。已登记的值发生冲突时重新读取上下文。

例如为尚无任课记录的组合送审，两类周数独立填写。以下 UUID 为合成样例。

```json
{
  "type": "offering",
  "facts": {
    "teacher_id": "15000000-0000-4000-8000-000000000001",
    "course_id": "15000000-0000-4000-8000-000000000002",
    "grading": { "regular": 30, "exam": 50, "paper": 0, "lab": 20 },
    "classroom_weeks": 12,
    "lab_weeks": 0
  },
  "expected_offering_version": 0,
  "vote_choice": "balanced"
}
```

### 申请回执与风格票

所有申请包含 `id/type/status/version/submitted_at/facts/resubmits_id/decided_at/result`。事实附适用的学院、教师或课程名称及课程类型快照。本人及后台详情的 `note/rejection_reason` 返回相应说明与驳回原因。列表不返回这两项的原文。通过结果含 `outcome/target_id/available/filled_fields`，任课另有 `teacher_id/course_id`。已通过的关系后来停用，`available=false`，原审核结论保留。

本人投影额外含 `vote_choice/vote_state`。未选为 `none`。已有公开开课在申请提交时落实本人票并标记 `applied`，提交回执可附 `vote_receipt`。教学信息被驳回后，此票继续依学生本人后续操作生效。尚无关系时标记 `deferred`，通过时连同正式关联在同一事务落实。若本人已有更新的投票或取消，标记 `superseded`。待生效票随申请驳回标记 `discarded`。同一学生对同一开课最多一票，跳过风格保留原票。课程详情的 `my_style/my_style_version/style_summary` 提供当前选择和计数。

## 管理端

| 请求 | 输入与结果 |
| --- | --- |
| `GET /admin/learning/applications` | `page/limit/type/status/q`，默认第 1 页、每页 20 条、状态 `pending`。状态 `all` 查询全部，类型采用三类申请编码。按教师或课程名称筛选，返回 `items/page/page_size/total`。申请列表每页最多 100 条。 |
| `GET /admin/learning/applications/{id}` | 返回申请与 `candidates/offering/combination_status/comparisons/allowed_actions/blocking_reasons/review_token/text_review_state`。授权后台投影排除私人票。 |
| `POST /admin/learning/applications/{id}/decision` | 请求含 `action/expected_version` 及下表字段，使用新的决定键。成功 200 返回已提交的后台详情。 |

教师与课程的同名候选含正式 ID、名称、对应学院或类型、启停状态及 `can_adopt`。只有归属相符且当前可用的对象可采用。任课按教师与课程 ID 精确匹配，组合状态为 `absent/enabled/disabled`。逐项对照元素含 `field/submitted/current/state`。可比字段为 `grading/classroom_weeks/lab_weeks`，状态为 `empty/same/fill/conflict/skipped`。任何一项冲突都阻止整单收录。前端以 `allowed_actions` 判断按钮，决定提交时服务器重新核对快照和资格。

| action | 附加字段 | 成功效果 |
| --- | --- | --- |
| `create` | `review_token`。存在同名候选时显式确认 `confirm_distinct: true` | 发布并启用正式记录，`status=approved`、`outcome=created`。新开课运营登记风格为空。 |
| `fill` | `review_token` | 仅补齐申报且仍为空的教学项，保留同一开课 ID、已登记值和运营风格。`outcome=filled`，`filled_fields` 给出已修改项。 |
| `adopt` | `review_token/target_id` | 采用已有教师、课程或相同开课，`outcome=existing`。已有开课仍有可补项时须用 `fill`。 |
| `reject` | `reason`，去首尾空白后 1–500 个码点 | 记录驳回原因并转为 `rejected`，保持已登记的教学信息。 |
| `approve_text` | `review_token` | 对微信要求人工复核的公开名称单独确认合规。申请仍为 `pending`，版本递增，`text_review_state=approved`。再按最新详情做事实决定。 |

文本状态为 `none/required/approved`。微信明确要求复核时，本次发布返回 `409` 并提示 `text_review_pending`，刷新可见 `required`。审核员可对照原名称，单独记录文本结论或填写原因驳回。新建或采用教师、课程时，服务端复查提交人资格及公开文本安全。依赖不可用时保留待审。确认违规或本地规则阻断时禁止发布。正式开课提交和审批都复核课程、教师、学院和组合是否启用。

## 并发、错误及清理

- 同键同体重放返回当前授权范围内的结果。重审、超时重试及新的本人操作都不能重复计票。审核令牌绑定申请版本与目录快照，审核期间新出现同名候选、组合新增、规则依赖失效或开课版本变化时需重新核对。
- 申请字段或版本语义无效返回 400，会话失效 401，资格或岗位不足 403，不可访问 404。版本、幂等、状态冲突返回 409，外部依赖不可用返回 503。结构化冲突可有 `details.reason`、`details.fields`；同一学生同组合已有待审时可返回 `details.application_id`。例如 `review_changed` 要求刷新，`teaching_conflict` 标明教学值冲突，`unsafe_text` 阻止公开。
- 学生输入的教师或课程名称、核对说明和驳回原因按申请绑定加密存放。账号进入注销清理时移出审核队列，旧页面无法继续处理。清理申请、关联留痕、本人风格票和顺序记录，保留共享目录档案。
