# 鲤源池体验优化增量契约 v1

2026-12-17 · [机器可读样例](experience-optimization.v1.examples.json) · [设计与实施顺序](../design/experience-optimization-2026-12-17/delivery.md)

以下路径省略 `/api/v1`。沿用现有 HTTP 响应信封，样例列出 `data` 或请求对象。时间用 RFC 3339。本人读写和管理操作均复核当前 Bearer 会话并禁止缓存。写入用单个 `Idempotency-Key`，超时重试须使用相同主体、路径、请求内容和键。字段或凭据格式错误返回 400，失效会话返回 401，岗位或资格不足返回 403，不可读对象返回 404，版本冲突返回 409。调用方先读错误码，依赖失败不作空数据处理。

## 退出与清理

- `POST /me/deletion-requests` 提交 `confirmation=delete_account` 和本人最新 `expected_version`。202 返回 `processing` 及 `deletion_receipt`。受理事务撤销全部会话并阻止后续业务访问。客户端立即清空本机会话、缓存与页面，无需继续轮询。普通退出不发注销请求。丢失响应时不能由 401 推定注销成功，禁止切换主体后补发。
- `GET /deletion-receipts/{receipt}` 不带登录令牌。状态为 `processing` 或 `completed`，前者可带 `retryable_error`。伪造或过期返回 404。禁止将回执、定位密文或凭据写入分析日志。
- 两接口通过 `Deletion-Completion-Scope` 标注范围。`online` 要求在普通数据库清理后核实应删线上对象、清单及关联残留，失败由系统自动续办。`database` 只描述既有数据库口径。缺头不推断文件已清完。限定证据及备份继续遵循既有留存和恢复规则。证据域的清理回执独立。

## 课程短评

只关联启用课程，允许无教师课程。已认证、未受禁止发言限制的学生可提交，每人每门课至多一条待审或已公开记录。沿用原学习权限和检测策略，独立于授课体验、投票、评论署名。无评分或推荐字段。

| 方法与路径 | 输入和结果 |
| --- | --- |
| GET `/learning/courses/{id}/comments` | `limit` 默认 20，范围 1–100，可传 `cursor`。返回 `items,total,next_cursor,my_comment,can_publish,can_withdraw`。只公开已发布内容。本人摘要与可写标志以首屏为准 |
| POST `/learning/courses/{id}/comments` | `body` 去首尾空白后 1–500 个 Unicode 码点。可用 `previous_comment_id` 指向本人同课程驳回项，新建独立记录。201 返回 `id,version,status,body,reason` |
| POST `/me/course-comments/{id}/withdraw` | `expected_version`，限本人待审、公开项。返回最新回执。已撤回和下架不返回本人原文 |
| GET `/report-types?target_kind=learning_course_comment` | 按排序值与代码读取已发布的专用原因。无可用原因时禁用提交 |
| POST `/reports` | `target_kind`、`reason_scope` 均为 `learning_course_comment`，另传 `id,type_code` 和可选 `description`。仅可举报他人可见项。受理返回 202，同一举报人和目标去重 |

旧任课接口 `/learning/offerings/{id}/comments` 和 `/me/learning-comments/{id}/withdraw` 保持原义。原举报目标为 `learning_offering_comment`。更改或停用课程不会把短评迁入任课记录。

## 运营处理

`GET /admin/learning/course-comments` 允许审核岗和超管。`GET /admin/learning/course-comment-reports` 另允许危机岗。复核用 `status=pending|all`，举报用 `status=open|all`。列表 `source=course|offering|all` 默认 `course`，`page` 默认 1，`limit` 默认 20，最大 100。服务端先授权，再按创建时间、来源及 ID 倒序分页。响应含 `items,total,page,page_size`。短评带 `course_id,course_name`，体验带 `offering_id,course_name,teacher_name,college_name`。举报的来源取内嵌 `comment`。

原 `/admin/learning/comments` 和 `/admin/learning/comment-reports` 保持任课范围。四个列表均可用请求头 `X-Learning-Comment-Search` 传 `encodeURIComponent` 编码的关键词，去首尾空格后 1–50 个码点。课程名、老师名或完整正文忽略大小写做字面包含匹配。服务在授权快照内按需解密并筛选，再计数分页。不传入 URL，不记录关键词。限定对象及状态后候选超过 2000 条时，带关键词的请求返回 400，需缩小范围。无关键词不受此扫描限制。

- 详情在各自原队列后追加 `/{id}`。决定用 `POST …/{id}/decision`，按来源选择原路径。复核传 `decision=approved|rejected,expected_version`，驳回须有 `reason`。课程停用即使恢复也须重新读取待审版本。
- 举报传 `decision=dismissed|offline,expected_version,content_version`。前者版本对应案件，后者为当前评论业务版本。下架须填 `reason`。撤回或下架结束相关待办，旧决定不得重新公开。授权、状态及版本在写入时再次检查。
- 超管读取 `GET /admin/report-types?include_course=true`，写 `PUT /admin/report-types/{code}?include_course=true` 时带 `expected_version,label,published,scope,sort_order`。范围为 `general,learning_offering_comment,learning_course_comment` 之一，已建代码不可跨范围改写。旧请求继续过滤短评专用项。启用举报前先由超管发布专用原因。

## 本人记录与帮助

`GET /me/comment-history` 支持 `source=all|wish|whisper|guide|course|offering`、`cursor` 和 `limit`（默认 20，1–50）。响应列出 `items,next_cursor,sources`。每个所选来源为 `ok,disabled,forbidden,unavailable` 之一。来源失败回滚其查询并丢弃整批，翻页持续排除该源，刷新重试。共同授权或全部可用来源失败返回整页错误。

- 按首次提交时间、上述五类来源序号 1–5、发言 ID 全部降序。加密游标有效 30 分钟，绑定本人、会话代次、筛选、页长、首屏时间上界和参与来源，保持页长翻页。仅存在下一条才返回游标。
- 记录键为 `source,id`。`kind` 为 `comment,reply,supplement`。`status` 为 `pending,published,rejected,withdrawn,removed,unavailable`。`version` 是当前业务版本，`submitted_at` 是首次受理时间。`body,reason` 无可读内容时为空字符串。`target` 不可用时为 null，能定位时含 `id,title`，按来源附楼层、被回复记录、本人正文版本或任课信息。禁用的课程和任课不提供定位。`allowed_actions` 逐条给出 `locate,edit,withdraw,resubmit`，动作仍回原业务重验。
- `GET /me/event-submission-groups` 支持 `cursor,limit`（默认 20，1–50），按 `event_id` 分组，按最近受理时间、活动 ID 倒序。返回各组最新受理时活动名、时间、该稿当前状态、本人稿件数和 `group_token`。`GET /me/event-submission-groups/{event_id}/submissions` 必传该凭据，另用组内独立游标。两层返回 `items` 和可选 `next_cursor`。凭据限定本人、活动及上界。原平铺列表与单稿回执继续有效。资料二维码不生成稿件。
- `GET /whispers/help` 保持原响应体。不可用时 `Help-Directory-State` 为 `unconfigured,empty,unavailable`，无法区分时按暂不可用处理。个人关怀卡单独鉴权。警告确认依赖首次展示及服务端 30 秒判定。单楼回复列表允许为空。

## 迁移

依次应用 0066、0067、0068、0069。0066 增加任务范围、清单摘要和对象核验项，定位密文存入配套加密清单。0067 增加短评、专用举报范围和分页索引。0068 约束新任务入核验阶段前必须封存清单。0069 记录学生直传预约和账号恢复轮次。升级前按[后端切换步骤](../development/backend/plan.md#体验优化)核对旧直传暂存及未封存任务，停止旧清理进程，部署兼容进程后再受理新任务。禁止清空清单或将新任务交给旧进程。正式切换前复核真实存储权限和独立账本恢复。
