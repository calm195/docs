# 任务盒契约 v1.4 · 本人进度、投递确认与关联查询

2026-12-23 · [前一版](task-box.v1.3.md) · [第二版需求](../reviews/task-box-optimization-requirements-v2-2026-12-23.md) · [端到端验收](../design/task-box-optimization-2026-12-23/delivery.md) · [最小字段样例](task-box.v1.4.examples.json)

这里记录本地实现的增量接口，路径相对 `/api/v1`。未变部分沿用 v1 至 v1.3。开盒时刻 T 取本期服务端时间。数据库增量 0076，任何历史清理均独立于迁移。

## 版本与重放

- 基础声明 `X-Task-Box-Version: 1` 保持不变。新版 GET 同时带 `X-Task-Box-Read-Version: 2`，成功检查同名读取回显和 `Cache-Control: private, no-store`。写请求只带基础声明及原有身份和幂等要求。错误值、重复头、单独发送读取声明、写入附加读取声明均为 400。
- 旧读取不提前返回卡面或本人正文。旧客户端首次投递缺少明确确认返回 409 `CLIENT_UPGRADE_REQUIRED`。原幂等键重放和核实保持原命令摘要。新客户端遇到无回显、无权限或停读时禁止推测数值、放宽查询或另建新盒。
- 无有效登录 401，缺岗位 403，不可读或归属不符的对象 404，版本不符 409 `VERSION_CONFLICT`。状态未知先核实原请求。全局停读时专属入口 503。按职责独立暂停发起、本人读取、本人改稿与提前卡面，见[后端配置](../../liyuanci-backend-go/CONFIGURATION.md)。

## 本人首页和广场

| 请求 | 结果 |
| --- | --- |
| GET `/me/task-boxes/home` | 返回 `server_time,event,can_create,box`。无已开始且启用的活动时两对象为空且不可建。本人进度提供 `wish_id,title,current_state,allowed_actions` 和适用的审核阶段，受限占位只给不可用状态 |
| POST `/wishes` | 同账号、同一期以首次云稿占位。已存在返回 409 `TASK_BOX_ALREADY_CREATED`。删稿、整盒撤回或运营下架时在同事务移交或释放。恢复旧盒有其他占用也返回该冲突 |
| GET `/task-box-categories?q=运动&limit=20` | 可见活动类别按去首尾空白后的完整名称去重。返回 `items[].name,next_cursor`，按原范围续传 `cursor` |
| GET `/wishes` | `category=task_box&task_box_category=运动会` 跨期。旧链接只传 `task_box_event_id`，不得合用。沿用校区、关键词和排序。摘要给 `task_count,card_kinds`，开盒后加 `completed_count`。同一投递类别允许重复 |

## 新卡、旧卡和作者读写

1. POST `/wishes/{wish}/task-box-tasks` 传当期类别、正文、心愿与期次版本、三档身份及资料版本，并携带 `sealed_preview_version: 1`。只在已向本人说明公开范围并确认后发送。受理 202。原卡无确认版本保持旧规则。
2. 每个账号在同一心愿的待审和有效根任务共用两个名额，待筛查和隔离仍占。撤回、驳回、下架释放。第三张首次申请返回 409 `TASK_BOX_CARD_LIMIT`。公开数只计审核通过、筛查放行且合规可见的根任务。改稿重审不另占位。
3. GET `/wishes/{wish}/task-box-tasks?page=1&page_size=20` 在 T 前 `items=[]`，另有 `task_count,sealed_cards,legacy_sealed_count,has_more,list_version`。续页原样传列表版本，冲突回首批。每项只有类别与称呼。暂停提前展示时仍可返回总数。本人回执 `mine` 不附正文或称呼。已登录非愿主依权限取得 `quota`。T 起回原楼层规则，晚审以实际通过时间为准。
4. GET `/me/task-box-tasks/{id}` 只按投递作者和当前父愿权限返回新卡的 `id,wish_id,event,kind,label,body,revision,allowed_actions`。排队筛查可读，隔离、撤下、旧卡或他人不可读。PUT 同路径只传 `body,expected_revision,expected_task_box_event_version`。收集中修改即撤销旧卡面和发布时间，重走筛查与审核。提交未知时 POST 同路径加 `/resolve`，载荷仅 `key`，未受理封闭原键。正文不持久化在客户端。
5. 停收后不再私改。未公开撤回用正文代次，公开后撤回或编辑改用操作版本。半匿名按本版核准称呼和当前隐藏状态重新过滤，来源不明从严显示。任务和任务回复不展示个人头像。

## 管理端

- 模板在配置端只填 `kinds`。保留启用前校验及开期锁定。审核按两套既有接口分六个对象。新卡审核对象带提前展示版本，普通历史岗无案件调阅权限。
- 历史岗 GET `/admin/task-box-events/{id}/wishes`，参数 `page,page_size,q,completion`。按公开标题或公开称呼匹配，开盒后才允许 `done` 或 `todo`。部分完成可分别命中，零张均不命中。返回期次、名称、开盒时间、阶段、服务端时间、分页、匹配心愿总数及摘要。摘要只含 `wish_id,title,owner_label,task_count`，T 起加 `comment_count`。
- 同路径加 `/{wish}` 按需读心愿正文与版本。T 起按权限读 `/tasks`、`/tasks/{task}/replies?expected_version=…`、`/comments`。撤回楼有有效回复时只保留定位、版本与回复数。普通评论与作者补充按 `kind` 区分。评论数含任务、任务回复、普通评论与回复，排除补充、占位及反馈。操作记录仍走原历史入口。
