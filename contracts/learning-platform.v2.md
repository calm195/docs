# 学习平台与资料广场 v2 接口增量

评审修订版。适用[学习平台与资料广场改造方案](../requirements/learning-platform-v2.md)。沿用 `/api/v1` 前缀、现有响应信封与[资料广场接口](resource-plaza-v1-r2/README.md)。文件上传、签名取链、收藏、审计沿用既有流程。客户端和服务端按同版部署。

## 学生查询与评价

| 请求 | 参数和结果 |
| --- | --- |
| `GET /learning/courses` | 按 `q` 匹配课程名或有效开课教师，`type` 可以叠加。一门课程只返回一次 |
| `GET /learning/courses/{id}` | 课程字段与 `offerings`。没有已启用开课时，`offerings` 为空数组 |
| `GET /learning/teachers` | 按 `q` 匹配教师或学院，可叠加 `college_id` |
| `GET /learning/teachers/{id}` | 教师字段与 `courses`。每门课附 `offering_id` 供客户端预选当前教师 |
| `GET /learning/entries`、`GET /learning/entries/{id}` | 启用的专题与快捷分区。资格说明未发布时 `guide` 为 `null` |
| `PUT /learning/offerings/{id}/style-vote` | `{ "style": "strict", "expected_vote_version": 0 }`。回执含 `offering_id`、`style_summary`、`my_style`、`my_style_version`、`can_vote` |
| `GET /resources` | 现有条件可叠加 `entry_id`、`course_id`、`offering_id`、`scope=common`、`kind`。入口包含的分类取并集，再与其他查询条件取交集 |
| `GET /resources/{id}` | 详情增加 `my_feedback_version`。从未评价为 `0`，取消以后版本仍保留 |
| `PUT /resources/{id}/feedback` | 写 `kind`、`expected_content_version`、`expected_feedback_version`。回执含 `resource_id`、`content_version`、`my_feedback`、`my_feedback_version`、`feedback_summary` |

学生列表返回 `{ "items": [], "next_cursor": null }` 形式，可传 `cursor` 与 `limit` 分页。入口映射更新后旧游标失效，客户端重新请求首页。课程和开课必须相互匹配，`scope=common` 与 `offering_id` 互斥。无结果返回空数组。课程期中、期末入口查询该课程的通用和各有效开课试卷，其用途应分别指定为 `midterm_exam` 与 `final_exam`。目录、资料与取链接口都复核学生会话。禁言保留读取，封禁拒绝读取。下架后学生列表移除该资料，旧详情与取链返回 404，原有收藏只显示可移除的失效引用。

带 `entry_id` 的资料列表在入口停用或不存在时返回 `404 NOT_FOUND`。入口有效但 `category_ids` 为空时返回空列表。入口启用时，已发布指南仍可通过入口详情读取。其他学生列表可继续按分类查同一份已上架资料。

`style` 和反馈 `kind` 字段必传，显式 `null` 表示取消。每个账号在同一个开课或同一资料内容版本下最多选一项。以现有选择再次提交同一目标不推进版本。同键同请求重放读取当前选择和当前计数，可能返回另一设备之后确认的选择。使用相同的幂等键重试超时请求，客户端用响应的实际版本和选择更新显示。资料换版后，新内容的本人反馈从版本 `0` 开始，旧内容的评价不计入新内容。

从未评价时以版本 `0` 提交 `null`，本人选择仍为 `null`，版本仍为 `0`，回执包含同次查询的计数。实际取消已投的评价会推进版本。该幂等键经另一设备首次评价后重放时，回执可包含新的当前选择。内容换版后提交旧内容版本返回 `409 VERSION_CONFLICT`。

以下是首次有效反馈被取消后返回的 `data` 示例。另一位学生仍选了“不全”。

```json
{
  "resource_id": "22fc4eee-b988-4762-92a4-cc7d619f3662",
  "content_version": 1,
  "my_feedback": null,
  "my_feedback_version": 2,
  "feedback_summary": {
    "content_version": 1,
    "valid": 0,
    "link_invalid": 0,
    "outdated": 0,
    "incomplete": 1,
    "total": 1
  }
}
```

当存在 `my_feedback` 时，保留 `resource_id`、`content_version`、`kind`、`version`、`updated_at` 字段。四项 `kind` 值分别为 `valid`（有效）、`link_invalid`（链接失效）、`outdated`（年代久远）、`incomplete`（不全）。

## 管理端

| 请求 | 参数和结果 |
| --- | --- |
| `GET /admin/learning/{colleges,teachers,courses,offerings,entries}` | `page`、`limit` 分页，返回 `items`、`page`、`page_size`、`total`。教师支持 `college_id`，课程支持 `teacher_id` 与 `type`，开课支持 `course_id` 与 `teacher_id` |
| `GET /admin/learning/{collection}/{id}` | 读取资源及其有效版本 |
| `POST /admin/learning/{colleges,teachers,courses,offerings}` | 直接提交对应可写字段，成功返回 201 |
| `PUT /admin/learning/{collection}/{id}` | 提交对应可写字段与 `expected_version`，成功返回 200 |
| `PUT /admin/learning/entries/{id}` | 可写字段为 `name`、`category_ids`、`sort_order`、`enabled`、`draft_guide`，附 `expected_version`。`category_ids: []` 显式解除全部映射，启用和停用的入口均可使用 |
| `POST /admin/learning/entries/{id}/publish`、`POST /admin/learning/entries/{id}/withdraw` | 仅传 `expected_version`。发布使用当前已保存草稿，撤下清除公开指南 |
| `POST /admin/resources`、`PUT /admin/resources/{id}/content` | 增加 `course_id`、`offering_id`、`kind`。课程类必须关联课程及用途，`offering_id=null` 表示通用，非课程类省略这三项或传 `null` |
| `GET /admin/resources` | 继续按 `category_id`、`status`、`q` 组合筛选并分页 |

目录和资料写入使用一个 `Idempotency-Key` 请求头。管理端仅审核运营与超级管理员可用。写入冲突使用既有错误信封，常见状态为 400（参数无效）、401（会话失效）、403（岗位或资格不足）、404（目标不可用）、409（引用、版本或幂等冲突）。

目录停用因活动引用被拒时，`409 STATE_CONFLICT` 的错误信封可带顶层 `blocking_references`。`total` 是符合阻断条件的引用总数。`items` 最多返回 20 项，按类型和 ID 稳定排序。`kind` 可取 `teachers`、`offerings`、`resources`，每项含对应记录的 `id` 和用于定位的 `name`。其他状态冲突沿用原错误信封。示例为在架资料阻止开课停用。

```json
{
  "code": 409,
  "message": "资料请求未完成",
  "error_code": "STATE_CONFLICT",
  "request_id": "local-example",
  "blocking_references": {
    "total": 1,
    "items": [
      {
        "kind": "resources",
        "id": "22fc4eee-b988-4762-92a4-cc7d619f3662",
        "name": "数据结构期末卷"
      }
    ]
  }
}
```

草稿和已下架资料保留原分类、课程、开课及用途时，可以修改标题、简介或来源。创建、变更归属和重新上架要求归属满足当前的启用及一致性条件。已上架内容须先下架再改稿。

## 字段与样例口径

| 对象 | 字段 |
| --- | --- |
| 学院 | `id`、`name`、`enabled`、`version` |
| 教师 | 学院通用字段，另有 `college_id` 与只读 `college_name` |
| 课程 | 学院通用字段，另有 `type`，值为 `general_elective`（通选课）、`professional_required`（专业必修课）、`professional_elective`（专业选修课） |
| 开课 | `id`、`course_id`、`teacher_id`、`enabled`、`version`、`style`、`classroom_weeks`、`lab_weeks` 与 `grading`。只读关联字段为 `course_name`、`teacher_name`、`college_id`、`college_name`；学生投影另有 `style_summary`、`my_style`、`my_style_version`、`can_vote` |
| 入口 | `id`、`code`、`name`、`group`、`entry_type`、`category_ids`、`sort_order`、`enabled`、`version`、`guide`。管理端另有 `draft_guide` |
| 指南 | `academic_year`、`audience`、`source`、`body`、`updated_date`、`source_url`，末项允许 `null` |
| 资料摘要与详情 | 新增可空的 `course_id`、`offering_id`、`kind`、`course_name`、`teacher_name`、`college_name`。分类投影含 `is_course`，作为内置课程分类的稳定标记 |

开课的登记风格与学生评价使用 `strict`、`balanced`、`relaxed`，分别展示严格、平和、放松。登记风格与学生选择独立。`classroom_weeks`、`lab_weeks` 为非负整数或 `null`，实验填 `0` 代表没有实验，`null` 代表待补充。`grading` 可为 `null`，已知时须完整提供 `regular`、`exam`、`paper`、`lab`，均为整数百分比且合计 100。例如林澄填 `30/50/0/20` 与 `12/4` 周，周宁的计分填 `null`、周数分别为 `16/0`。

资料用途使用 `courseware`、`notes`、`midterm_exam`、`final_exam`、`other`。把期末卷绑定林澄的开课，分别以课程与开课筛选、课程与 `final_exam` 筛选、标题关键字搜索，返回同一个 `resource_id`。用另一个课程的开课 ID 保存同一份试卷，接口应拒绝。

入口分组值为 `award`、`postgraduate`、`civil_service`、`quick`，类型为 `guide`、`list`、`quick`。内置专题代码为 `award_eligibility`、`award_materials`、`recommendation_eligibility`、`postgrad_materials`、`national_exam`、`provincial_exam`。快捷分区代码为 `cet`、`postgrad`、`civil_service`、`enlistment`。客户端读取服务返回的 ID 及映射。
