# 注销清理、课程短评与本人记录的服务端设计

2026-12-17 · 设计评审稿 · [需求与确认范围](../../reviews/experience-optimization-requirements-2026-12-17.md) · [现状与缺陷](../../reviews/experience-optimization-defects-2026-12-17.md)

本文的新增字段、表和路径均为草案。接口统一省略 `/api/v1`，沿用现有响应信封。本人身份取自学生会话，运营身份和岗位取自后台会话。涉及本人或处理记录的响应禁止缓存。新增表沿用版本 SQL、中文表列注释、实体登记及现行应用账号权限规则。

## R1、M11　退出与清理完成

**受理即退出，完成另有核验。** [现有受理事务](../../../liyuanci-backend-go/internal/modules/privacy/service.go#L192)继续接收 `POST /me/deletion-requests`，只接受本人会话、`confirmation=delete_account`、`expected_version` 与 `Idempotency-Key`。未认证、禁言或封禁本人仍可用。普通退出登录不进入此流程。

| 节点 | 可观察结果与约束 |
| --- | --- |
| 确认前 | 以当前会话重读版本和允许动作。取消不发请求，主体或版本变化须重新核对。服务端发现版本过期返回 409，禁止自动替换版本 |
| 受理 | 先持久化加密删除意图，再在同一业务事务中锁定主体及关联资源，设置 `deleting`，递增会话代次，撤销全部会话，封闭普通访问、审核与投递，处理关系并登记任务。提交成功才返回原 202 和 `{status: "processing", deletion_receipt}`，不等待外部存储 |
| 回包正常 | 小程序立即清本机会话、私有缓存和在途页面，进入未登录态。不再用旧令牌补调退出，不强制保存或查询回执。其他设备旧令牌失效，旧链接不得读到被删除内容 |
| 超时、中断 | 同主体、同一有效会话内仅用原键和原参数核实。已取得回执可按原权限核查。401、丢包、无回执均不能证明结果，禁止跨账号重发或自动注册。账本已写而业务未提交时，按意图恢复并重建屏障，不能向用户断言未受理 |

沿用[六种匹配结果](../../requirements/baseline.md#L357)。对端自有内容先隐藏并去除注销人引用，需重审的内容保持隐藏。新注册只在旧身份已释放后由本人主动发起，不能继承旧资料、认证、投稿或评论。

### 怎样证明应删文件已清完

[现有完成检查](../../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L615)与[外部文件清理](../../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L670)分开运行。[学生卡草稿回收](../../../liyuanci-backend-go/internal/modules/studentcard/cleanup.go#L22)只查活跃账号已移出的草稿。直接删除资产行会丢失学生卡对象定位依据。新任务须在解除任何资产归属前取得清单。

1. **固定范围。** 受理后禁止新上传、换绑与安装。任务按原锁序核对账号和资产，收集非涉案学生卡各槽位和历史资产、头像、心愿及悄悄话图片含未装配上传。攻略图片三种规格随[数据库记录](../../../liyuanci-backend-go/internal/modules/privacy/guide_cleanup.go#L32)清理。排除限定证据副本、共享课程、管理员上传的资料和他人对象。对仍可写的预约或扫描，保留最晚写入期限及代次，待在途写结束或授权失效后再次枚举版本。已有回收器与本任务共享资产认领，同一对象只允许一个有效租约。
2. **保存清单。** 任务增加清理口径版本与清单封存标记。新增 `deletion_object_items`，按任务、受控存储域、对象键摘要和版本唯一，记录加密定位信息、可清理时间、状态、租约代次、重试时间和核验结果。只由服务端可信资产记录生成，外部调用前再核对归属与有效引用。先把带任务号、完整性摘要与条数的加密清单持久化到恢复账本配套存储，再在业务事务中登记清单并清除普通行。失败留在处理中，重放去重。零项也须明确封存，缺失清单不能当作零项。
3. **清数据库。** 扩展[账号清理](../../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L158)与[残留检查](../../../liyuanci-backend-go/internal/modules/privacy/matchmaking.go#L81)。按 R1 清单覆盖身份、认证、聊天与匹配、发帖与图片关联、活动、投稿、反馈、收藏、课程关联及票、五类评论、举报、通知、非涉案审计、回执与旧任务。删除前收集关联 ID，按归属及关联 ID 双向核验，不能只查账号行。事务失败保留屏障，重启可重做。
4. **清外部文件。** 短事务认领到期项，事务外按域删除并核对指定对象及应删版本均不存在。版本化存储须核对历史版本，仅有删除标记不算完成。超时、无权、未知归属、无法核验、缺少适配器均不算成功。按租约代次落结果，过期回包丢弃。已删但回执丢失时可根据权威的不存在结果结清。清理预约结束后再扫迟到写入，发现新版本补入清单并重验。
5. **完成。** 在 `verifying` 核对已封存清单与明细完整一致、待确认写入为零、所有应删项核验成功、普通残留为零。再确认恢复账本，最后置 `completed` 并清除业务库中的主体关联及外部定位密文。两次提交之间崩溃，依据原任务继续核验。明细失败按退避重试，监测待办数、最老等待时长、重试数及错误分类，持续失败告警。日志不写账号、对象键、照片、正文或回执。

### 历史回执与恢复

- `GET /deletion-receipts/{receipt}` 保留原高熵凭据、有效期、状态及通用重试提示。伪造或过期一律 404。旧包继续接收 202，管理端仍限本人主动提供完整凭据。建议用响应头 `Deletion-Completion-Scope` 区分 `database` 与 `online`，缺省按前者解释，避免改变既有严格响应体。旧任务不能因升级自动取得文件核验结论。能重建完整清单的可补验，其余仅保留原范围并登记核查缺口。回执过期不终止任务。
- 新任务只能由支持相同清理口径的账号清理进程领取。旧进程会直接执行原来的 `finish`，不能与新任务混跑。数据库对新版任务转完成增加约束，缺少清单封存或全项核验标志不得提交。回退时保留任务、清单和屏障，暂停不兼容的消费者。
- 恢复清单沿用[删除账本保护](../../../liyuanci-backend-go/internal/modules/privacy/file_journal.go#L19)，按任务分开保存，避免挤占意图账本的容量。保留至相关可恢复副本均已到期并核验，沿用 90 天备份规则。恢复时隔离普通读取及外发，重放含已确认项的账号和证据两域意图，合并恢复库重现的对象与清单，重新核验文件和普通残留。旧完成标识不能跳过本次核验。账本损坏、清单缺失或恢复介质覆盖不明时保持隔离。实际独立存储和恢复演练仍属[待验项](../../development/backend/defects.md#L120)。

## R3　课程短评独立于授课体验

只用有效 `learning_courses.id` 作为对象。不连接授课老师判断课程是否存在，不增加推荐、投票或楼层字段。[授课体验](../../contracts/learning-platform.v2.3.md)的表、路径、回包和计数均保留。

### 学生端读写

沿用[学习权限](../../../liyuanci-backend-go/internal/modules/resourceplaza/authorization.go#L115)。游客 401，未认证 403 并引导认证，封禁拒绝，禁言可读且可撤回本人有效记录，不能发表或举报。课程停用对学生返回 404。禁止通过本人历史、旧链接或幂等回放绕过当前授权。

| 接口 | 请求与响应 |
| --- | --- |
| `GET /learning/courses/{id}/comments` | `cursor`、`limit`。返回 `items,total,next_cursor,my_comment,can_publish,can_withdraw`。首屏本人摘要优先有效记录，否则取最近一次。后续页不覆盖首屏本人状态 |
| `POST /learning/courses/{id}/comments` | 仅 `body` 与可选 `previous_comment_id`。去首尾空白后 1–500 个 Unicode 码点，沿用原文本控制字符限制。重提须核实本人、同课且旧项已驳回，创建新记录。201 返回本人回执 |
| `POST /me/course-comments/{id}/withdraw` | `expected_version`。仅本人待审或已公开项可撤回。200 返回最新回执 |
| `GET /report-types?target_kind=learning_course_comment`、`POST /reports` | 按顺序获取已发布专用项。举报传 `id,type_code`、可选 `description`，`target_kind` 和 `reason_scope` 均为 `learning_course_comment`。仅允许他人当前可见短评，受理返回 202 |

公开项只含 `id,body,published_at,is_mine,can_report`，匿名展示。本人回执为 `id,body,status,reason,version`，撤回、下架不返正文。首页公开集合可包含本人，按 ID 与本人摘要识别同一条，不能重复计数。公开数与列表来自同一读快照，限课程启用、作者活跃、状态公开且无有效屏障的记录。以 `(published_at,id)` 倒序翻页，游标绑定课程及当前读取者。

### 数据一致性和并发

- 新表 `learning_course_comments` 含不可变的 UUID、课程及作者外键、可空的上一次驳回记录、按独立用途及记录 ID 绑定的正文密文、状态、原因、正整数版本、首次提交和首次公开时间。正文创建后固定。对 `(course_id,author_id)` 建仅覆盖 `pending,published` 的唯一索引，另建课程公开时间、作者提交时间、待审时间索引，各以 ID 断开同一时间的并列。
- 参照[现行提交与回执](../../../liyuanci-backend-go/internal/modules/resourceplaza/comment_write.go#L95)，先验会话、课程和原请求，在事务外做微信文本检查。写事务再验主体与发布权限，按统一顺序锁课程、评论和关联案件，同一事务核词库、有效名额、前次驳回关系，写短评、内容登记与回执。检测通过为 `published`，需复核为 `pending`。明确违规 409 `CONTENT_VIOLATION`，检测不可用 503，均不占名额。检测期间切号、资格变化、课程失效须拒绝。课程停用时暂停未决审核并推进待审项版本。重新启用后由运营重读再决定，旧批准不能生效。
- 所有写命令携带 `Idempotency-Key`，以主体、操作、目标和键定位，校验请求摘要。同键同请求返回同一对象的当前授权结果。同键异请求、旧版本、两设备不同键争抢名额分别返回 409 冲突，刷新本人或案件状态，禁止换键自动覆盖。超时保留原请求核实，回执过期且无法证明未提交时先展示本人历史，禁止自动重发。已受理命令不得因原因停用再建一案。

### 管理端审核与举报

新增 `learning_course_comment` 到内容登记、举报目标和举报类型范围约束。保留现有 `learning_offering_comment` 和旧包兼容策略。新范围拒绝通用和授课体验专用代码，停用或不匹配返回 400。原因沿用[字典版本与发布互斥](../../../liyuanci-backend-go/internal/modules/dictionary/report_types.go#L60)，由超管维护，新代码显式指定范围且不可跨范围修改。管理端读写举报类型时以 `include_course=true` 请求含新范围的列表，旧请求维持原两类，不允许旧请求误改新范围。未配置有效原因时明确提示并允许重读。

| 队列前缀 | 权限、筛选与处理 |
| --- | --- |
| `/admin/learning/course-comments` | 审核运营或超管。按 `pending/all` 查。待审可 `approved` 或 `rejected`，提交 `expected_version`，驳回必填原因。批准前复核作者、课程、版本及状态 |
| `/admin/learning/course-comment-reports` | 审核运营、危机处置或超管。按 `open/all` 查。决定为 `dismissed/offline`，提交案件 `expected_version` 与短评当前业务版本 `content_version`，下架必填原因 |

两组均提供 GET 列表（`status,page,limit`）、GET `/{id}` 详情和 POST `/{id}/decision`。详情展示课程 ID 与名称、短评状态、正文、可披露原因、版本和操作历史，举报详情额外含案件信息及对应短评。后台按岗位记录访问与决定，禁止从普通工作台读证据副本。

人工通过由 `pending` 转 `published` 并记录公开时间，驳回转 `rejected`，释放有效名额。举报按举报人和短评唯一，受理不改公开数。驳回举报只结本案。下架转 `removed`，撤回转 `withdrawn`，均在同一事务推进版本、更新登记、关闭其余未结案件并记录依据。旧批准和旧下架决定返回冲突。注销后立即停止普通展示和治理，清除短评、关联登记、举报、普通审计和命令引用。

## M06　我的评论

`GET /me/comment-history?source=all&limit=20` 支持 `cursor`，每页 1–50 条。来源为 `all,wish,whisper,guide,course,offering`。返回 `items,next_cursor,sources`，后者列出所选各来源的 `ok,disabled,forbidden,unavailable` 状态。每条含 `source,id,kind,submitted_at,version,status,body,reason,target,allowed_actions`，`kind` 为 `comment,reply,supplement`。敏感或不可见字段置空，动作逐条给出，禁止返回作者账号。来源、发言 ID 共同决定唯一性。

| 来源与排序依据 | 本人投影及回到原对象 |
| --- | --- |
| [心愿](../../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L56)、[暖评](../../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L66)的 `created_at` | 沿用本人当前版本与权限。作者补充单列。目标可读时返回目标、根楼、回复对象 ID 及所需正文版本，定位走原接口。原帖不可见时移除失效引用，仍可办理的本人动作保留。编辑回到原表单重读身份和正文 |
| [攻略](../../../liyuanci-backend-go/internal/entity/community_guide_comments.go#L7)的 `submitted_at` | 按本人作者引用查全历史，含待审、驳回。复核攻略及楼层可见性，隐藏或已擦除记录不补正文，无作者占位不收录。保持原撤回条件，无新增编辑 |
| 课程短评、[授课体验](../../../liyuanci-backend-go/internal/modules/resourceplaza/comment_query.go#L54)的 `created_at` | 按本人查每一次独立提交，不限首页摘要。课程目标含课程 ID、名称，体验另含任课 ID、教师与学院。按当前学习资格、课程或任课启用条件过滤。撤回和下架仅显示可读状态，不返回原文 |

状态按照本人可获知的结果区分待审、已公开、驳回、已撤回与当前不可见。没有原帖或失去定位权限时，不推断审核结论，不显露内部隔离原因。禁止从公共评论页倒查私有历史。心愿和暖评保留三档身份的既有范围，攻略和学习类不新增身份选择。

**翻页规则。** 由服务端在同一读快照中先验当前会话，再调用各来源的本人查询与授权投影，不新建正文副本。按 `(首次提交时间,固定来源序号,发言ID)` 全部降序，序号按上表五类次序固定为 1–5，时间保持数据库原精度。各源按作者和首次提交时间、ID 取数，先授权过滤再各取最多 `limit+1` 条候选，合并后截取前 `limit` 条。存在下一条才签发游标，以**实际返回的末条**为严格上界，未输出的候选留待下页。游标签名绑定本人、会话代次、筛选、首屏时间上界及参与来源。新发言刷新首页可见，改稿、审核和隐藏不会用更新时间挪动排序。权限变化优先于分页完整性。

**失败规则。** 以来源为单位隔离可恢复查询错误，数据库语句失败回滚至该来源保存点，丢弃该源整批，其他可读来源仍可翻页。后续游标记录缺失源并持续提示，恢复或重试从首屏重建完整顺序。账号失效、共同快照失败或全部依赖失败返回整页错误，不能报空。401、切号、注销清空全部，单源失权收起该源旧项。编辑、重提、撤回继续走原来源并重新鉴权，成功刷新历史和原详情。无权定位不可据此推断驳回。

## M04　资料渠道与活动回执

资料投稿沿用公开的 [GET /resource-submission-qr](../../../liyuanci-backend-go/internal/httpapi/resource_submission_qr.go#L48) 及版本图片，不生成记录。活动路径依照[本人稿件权限](../../../liyuanci-backend-go/internal/modules/collectionevent/submissions.go#L179)，只取本人已受理稿件，不依赖活动仍公开或开放。

- `GET /me/event-submission-groups` 返回 `items,next_cursor`。按 `event_id` 聚合，每组给出该账号最近一稿的受理活动名、最近受理时间、投稿数和分组凭据。按最近受理时间、活动 ID 降序分页，禁止先分页稿件再按名称分组。
- `GET /me/event-submission-groups/{event_id}/submissions` 携分组凭据，按 `accepted_at,id` 倒序，返回原稿件字段及下一游标。组与组内页均使用 `cursor,limit`，凭据和游标绑定本人、首屏截止时间、查询层级及适用的活动 ID。此后新投稿刷新首屏可见，更正处理状态不改变排序。建议增加 `(account_id,event_id,accepted_at DESC,id DESC)` 索引。
- 保留原平铺列表、`GET /me/event-submissions/{id}` 和原提交核实方式。每份显示受理时标题、原稿、编号、时间及最新状态。活动更名、结束或下线不改回执，未确认提交不计为已受理，跨账号查详情返回 404。

## 其他接口边界和验收反例

R2、M01–M03、M05、M07–M08 沿用原路由、字典代码和状态，服务端面向运营的课程信息提示同步更名。M09 复用 [警告显示、确认和申诉](../../../liyuanci-backend-go/internal/httpapi/safety.go#L60)，以首次显示及服务端时间判断 30 秒，按本人警告或处罚通知核验目标，写入再验归属。M10 将公开的 `/whispers/help` 与本人通知、`/me/care-cards/{id}` 独立读取。A1–A3 不改变写入或权限。B1 保留[原单楼与定位协议](../../../liyuanci-backend-go/internal/httpapi/comment_location.go#L16)，空回复页合法。

| 对应样例 | 服务端判定 |
| --- | --- |
| T1 | 同一任务仅学生卡对象核验失败，账号与旧链接均已失效，状态仍为处理中。重启重复领取、迟到上传、恢复旧库后都须重新核实，失败不误报完成 |
| T3、T8 | 一个无教师课程两设备并发发评，仅一条有效。撤回后旧批准不能成功。同课另外两条任课体验和票数不变。专用原因传错范围返回 400 |
| T4 | 五类同秒交错共八条，每页三条应为 3、3、2。翻页间批准或驳回不重复。单源故障仍可看其他来源，恢复后重读首屏可找全 |
| T6、T9 | 警告第 29 秒确认拒绝，他人的处罚和关怀引用不可用。同名活动各有两稿、一稿，组内每页一稿，仍分两组，改名和更正不改变原回执 |
