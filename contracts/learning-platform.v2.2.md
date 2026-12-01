# 学习平台 v2.2 接口增量

2026-12-01。路径均以 `/api/v1` 为前缀。鉴权、写请求的 `Idempotency-Key`、响应信封、状态码、资料相关接口及学生风格投票沿用基线。[学习目录 v2](learning-platform.v2.md) · [学习目录申请 v2.1](learning-platform.v2.1.md) · [服务端设计](../design/learning-platform-v2.2/service.md)

## 版本

学习目录、任课上下文、课程与开课维护、投票、申请与审核接口通过单值请求头 `X-Learning-Version: 2.2` 选择本增量，响应回显版本并设置 `Vary: X-Learning-Version`。无版本头采用基线投影。客户端恢复等待确认的命令时，必须保留原协议版本、请求体与幂等键。私有响应沿用 `Cache-Control: no-store`。

## 课程目录和维护

课程及其摘要增加 `credits` 和 `credit_category` 两个可空键。已填写的学分为 1 至 2147483647 的整数。只有通选课可设置类别，编码为 `humanities`、`science`、`arts`。新版的课程详情、教师详情开设课程、任课上下文及后台课程列表、详情和同名候选均使用相应新增字段。

学生端和管理端课程列表可增加 `credits`、`credit_category` 两个查询条件，按精确值匹配，与原有关键词、类型等条件取交集。数字为空的课程不匹配学分筛选。只传类别时查询通选课，专业课类型与类别同时传入时拒绝请求。游标绑定查询条件与协议版本。教师学院查询继续使用 `college_id`，学院选项来自 `GET /learning/colleges`。

管理端新建和更新课程使用这两个字段，版本校验沿用 `expected_version`。将通选课改为专业课时以空类别保存。

## 课程申请与审核

新增课程申请 `type=course` 可带 `facts.credits` 和 `facts.credit_category`。审核新建时发布申请值，采用已有课程时关联其 ID 并保留该课的正式值。历史申请按原提交事实显示。

完善已收录课程使用 `POST /learning/applications` 的 `type=course_credit`。下面这次提交只改学分。目标由 `facts.course_id` 固定，`expected_course_version` 取课程详情。

```json
{
  "type": "course_credit",
  "expected_course_version": 7,
  "facts": {
    "course_id": "15000000-0000-4000-8000-000000000002",
    "changes": { "credits": 3 }
  }
}
```

`changes` 省略某键表示本次未改，具体值表示补充或更正，键值为 null 表示申请清空。至少一项与正式值不同。回执的 `facts` 含 `course_id/course_name/course_type/course_version/base/changes`，`base` 是服务端送审时读取的学分和类别。重提参考本人的同类型、同目标、已驳回申请，在当前版本重新送审。

后台详情为该类申请返回 `course` 以及 `comparisons`。每项对照含 `field/base/requested/submitted/current/state`。其中 `requested` 区分未改和清空，`state` 取 `skipped/same/fill/change/changed`。有效审核动作由 `allowed_actions` 给出。批准用 `action=apply_credit`，并带 `expected_version/review_token`。审核依据过期时服务端返回冲突，审核员重新读取对照并确认后方可提交。课程已经转为专业课且申请包含类别修改时，整单不可批准。

通过后结果引用同一课程 ID。实际改动以 `result.applied_fields` 返回，`outcome=updated`。所有申报字段均已一致时，`outcome=existing`、`applied_fields=[]`，课程版本保持原值。处理结果与正式数据及审计同事务提交。

本人及后台申请列表新增 `type=course_credit`。新版按现有状态和分页规则返回四类申请。旧版在统计与分页前仅选原三类，历史记录沿用原投影。

## 任课补充与登记风格

已有开课使用 `GET /learning/offering-context?offering_id=…`。新组合继续使用成对的 `teacher_id/course_id`。两种查询方式互斥。新版已有开课补充请求在 `facts` 带 `offering_id/teacher_id/course_id`，并带正数 `expected_offering_version`。审核与重提复核同一任课记录。新组合的版本为 0，省略任课 ID。

新版课程详情、任课上下文、后台开课和申请审核投影退役运营登记 `style`。学生投票的 `style`、票数、本人选择与版本、随申请的即时或延后投票沿用基线。无版本头的开课投影保留旧解析器需要的字段，历史登记值不转入学生票。
