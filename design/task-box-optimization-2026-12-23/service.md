# 任务盒、心愿与署名的服务端设计

2026-12-23 · 第二步设计提案 · [需求与验收场景](../../reviews/task-box-optimization-requirements-2026-12-23.md) · [缺陷与依据](../../reviews/task-box-optimization-defects-2026-12-23.md)

**第二版适用范围**　请同时阅读[体验版增补](service-v2.md)。新卡通过后可公开类别及称呼，作者有独立私有读写入口。下文只列基础字段的样例不代表完整新响应。任务正文向其他读者公开的最早时刻、提醒和回复资格仍由原规则决定。类别按可见心愿跨期查询。关联心愿列表只返回摘要，点开一条才读取详情。署名在服务端按本次用途和当前隐私设置生成。

下文保留初版提案，最终增量见 [v1.4](../../contracts/task-box.v1.4.md)，基础版本包括 [v1](../../contracts/task-box.v1.md)、[v1.1](../../contracts/task-box.v1.1.md)、[v1.2](../../contracts/task-box.v1.2.md) 和 [v1.3](../../contracts/task-box.v1.3.md)。路径省略 `/api/v1`，示例只列标准响应信封中 `data` 的相关字段，标识为示意。R2 入口与 R4 工具栏沿用原接口和动作授权。

## 1. 新旧读取如何并存

在[现有版本校验](../../../liyuanci-backend-go/internal/httpapi/wish_images.go#L31)旁增加独立的读取能力。仅支持本提案的 GET 请求同时发送以下两行，服务端采用新语义时在成功响应中回显第二行。写入、核实、图片和其他模块不附加新头。现有心愿身份、评论体验等声明独立生效。

```http
X-Task-Box-Version: 1
X-Task-Box-Read-Version: 2
```

| 实际请求与服务 | 行为 |
| --- | --- |
| 没有基础声明 | 混合入口沿用旧端过滤，专属入口要求升级。单带新头、版本值错误、重复声明均返回 400 |
| 仅基础声明 | 老接口及封存期字段不变。[旧样例和反例](../../contracts/validate_task_box.py#L14)继续成立。访问新增专属入口或要求跨期类别查询时返回 409 `CLIENT_UPGRADE_REQUIRED` |
| 双声明且服务支持 | 返回下述字段。任务盒读取暂停时专属查询和显式任务盒筛选返回 503，普通混合入口按原规则排除任务盒。客户端不得自行放宽筛选 |
| 新客户端遇旧服务或回显缺失 | 旧服务可能忽略新头，拒绝新参数或找不到新路径。保留能核实的原内容，缺数显示暂不可用。类别和新版关联列表提示不可用，保留条件供重试。不能据此认定没有任务或改查全部 |

沿用 `Cache-Control: private, no-store`，响应头按名称忽略大小写校验。游客无令牌，已附令牌但失效返回 401。客户端切换身份后从首批重查，不合并不同会话、条件、期次或协议的数据。岗位不足返回 403，跨期、已撤下或当前不可读的单项返回 404。新参数按路由显式列入白名单，拒绝重复项、非法组合和无效分页。新读能力不授予身份或岗位。若管理站与 API 跨域，网关须允许新请求头并向浏览器暴露响应中的版本头。无回显时不采纳任何可能被旧服务忽略的筛选结果。

## 2. R1、R7 共用计数

在[心愿公开统计](../../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L379)和[任务楼层查询](../../../liyuanci-backend-go/internal/modules/wish/box_query.go#L117)共用一套按心愿分组的可见性条件。每次读取在同一可重复读事务中取一次数据库时间 `now`，取该愿绑定期次的 `opens_at` 为 T，先验心愿当前公开版本、作者资格、治理、隐私和读者屏蔽关系。历史岗只统计获准公开范围，无审核特权。未公开的本人进度仍走本人查询，不补统计。

| 字段 | 判定 |
| --- | --- |
| `task_count` | 限 `type=task`、`status=approved`、`screening=clear`，复用 `boxAudience` 的作者、处罚、昵称版本及双向屏蔽条件。T 前要求 `visible_from=T`，T 起要求 `visible_from≤now`。空值不计。每个当前根楼计一次 |
| `comment_count` | T 前普通公开心愿结构保留原评论数 0，任务不混入，前端隐藏评论入口。新后台关联列表在 T 前省略此字段。T 起按可见普通评论及其回复、可见任务根楼、可见任务回复合计。排除作者补充、反馈及占位。保留原公开统计，不能再加一次任务数 |
| `completed_count` | 只在 T 起统计当前可见根任务中存在一份同版有效公开反馈的任务数。未过审反馈、过期版本和旧图均不算完成 |
| 任务页 `total` | T 起提供分页根楼条数，包含保留公开回复的撤回占位。本人投递序号 `ordinal`、本人历史总数、管理端心愿总数各自独立 |

[审核写入](../../../liyuanci-backend-go/internal/modules/wish/box_command.go#L550)仍设置 `visible_from=max(审核通过时刻,T)`。任务计数和新卡公开卡面使用上表的提前判定。面向其他读者的正文、评论历史、定位、通知、图片和完成筛选仍受原时刻约束。提前停收不清零，发布入口关闭后照常开盒。提交受理、重试、原键核实均不在客户端累加。审核、撤回、下架、改稿、屏蔽或恢复后由下一次成功读取给出真实值。

### 返回位置

| 读取 | 新语义 |
| --- | --- |
| `GET /wishes`，含指定期次、跨期类别及普通混排 | 可见任务盒心愿返回 `items[].task_count`，开盒后再带 `completed_count`。普通心愿省略。保持 `items` 和 `next_cursor` 原形状 |
| `GET /wishes/{id}`，含 `?projection=plaza` 和 `?view=1` | 公开投影在 `public.task_count` 返回。卡片复核只用 `projection=plaza`，不增加浏览次数。愿主本人管理视图缺少公开投影时，任务区以同一心愿已授权的任务页为准 |
| `GET /wishes/{id}/task-box-tasks` | 顶层 `task_count` 开盒前也给出，`event` 保留阶段和服务器时间。T 前 `items=[]`，本人 `mine` 只含原回执，省略 `total`、`completed_count`。T 起维持原分页和进度。详情任务数与完成比使用同一次任务页结果 |
| `GET /me/task-boxes?role=owner` | 仅已公开可读的记录含 `items[].task_count`。`role=sender` 仍按本人逐次回执和已公开任务查，不改成本人汇总 |

同一条心愿在提前停收后还剩一条有效任务。T 前投递人读取任务页时，可收到以下片段。待审和早审通过仍统一为 `submitted`，本人回执不包含投递正文、所选类别或署名。额外卡面和本人读取见[第二版](service-v2.md)。

```json
{
  "event": {"id":"e1","phase":"paused","server_time":"2026-12-23T17:59:59+08:00","opens_at":"2026-12-23T18:00:00+08:00"},
  "items":[], "mine":[{"id":"t1","status":"submitted","version":1}],
  "task_count":1, "page":1, "page_size":20
}
```

到 T 且入口仍关闭，阶段为 `closed`。若没有其他变化，`task_count=1`、`total=1`、`completed_count=0`，心愿评论数变为 1。跨阶段重新读取首屏，丢弃旧阶段迟到响应。数字须为非负安全整数，明确的 0 才是零。T 起校验 `completed_count ≤ task_count ≤ total`，T 前不补造这组字段。小样本可从数量变化推测过审进展，不提供按人、类别或时间分组的统计。

### 同一版内容的归属

按 `wish_id` 隔离。任务回复、反馈须同时匹配 `parent_id` 和根任务 `revision`，并通过自身可见性检查。曾公开的任务撤回且有有效回复时，保留无原文、类别、署名或图片的只读占位，回复仍计评论。下架、失权、换版则隐藏失效的关联内容。普通讨论用 [visibleWishComments](../../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L77)，只计 `kind=comment`。分别聚合各类记录再按心愿合并，避免一楼多回复与反馈相乘。

例如两条任务、一条任务回复、一条普通评论，任务数为 2，评论数为 4。撤回带回复的任务后，任务数变为 1，评论数变为 3，任务页 `total` 仍为 2。最后一条任务回复撤回后，评论数变为 2，任务页 `total` 变为 1。

## 3. R3 跨期类别与心愿池分页

沿用[活动配置](../../../liyuanci-backend-go/internal/modules/wish/box_event.go#L75)的 `category`。读取时以相同的 Unicode 首尾空白集裁剪名称，保留内部空格、大小写及字符原形。数据库比较和去重使用确定性精确比较，历史配置原文、标签、投递可选项 `kinds` 不变。

```http
GET /api/v1/task-box-categories?q=期末&limit=20
GET /api/v1/wishes?category=task_box&task_box_category=期末挑战&campus=wushan&keyword=周末&sort=time&limit=20
```

```json
{"items":[{"name":"期末挑战"}],"next_cursor":null}
```

首个响应示例对应类别查找。实际查询值按 UTF-8 编码。两个查询都可传各自的 `cursor`，`limit` 缺省 20，范围 1–100。

1. **选项来源**　从已发布心愿按 `task_box_event_id` 关联期次。仅当至少一条心愿通过与公开列表一致的当前读者资格复核时输出该类别。按完整名称去重、升序继续翻页。可选 `q` 对类别名做字面包含查找，不筛标题。无期次编号、活动配置、命中数量或非公开名称。包含提前停收但仍有公开心愿的期次和已关闭的往期。不能拼接首页与往期接口，两者有交集且都遗漏未开盒的停收期次。
2. **选中类别**　`task_box_category` 要求同时带 `category=task_box`，与 `task_box_event_id` 互斥。类别参数与类别查找词裁剪后均须为 1–40 个 Unicode 码点。清空时省略相应参数。普通同名分类按原分类码单独选，旧单期链接在广场只传原期次 ID。类别失效与从未存在都返回空页，客户端按精确名称重新核对选项，不能降级到无筛选查询。
3. **排序分页**　在[公开发现查询](../../../liyuanci-backend-go/internal/modules/wish/discovery.go#L61)中先限定全部匹配期次，再叠加校区和[标题或正文关键词](../../contracts/content-discovery.v0.2.1-r1.md)。全部结果按原时间或热度统一排序，同分按上架时间和 ID 倒序。用同一游标在候选中继续取数，跳过失效项并补足本页。不在每期取一页后本地拼接，换批和返回复核都验证所属类别。
4. **防止串页**　类别目录和心愿结果使用不同游标用途。沿用服务端签发和校验，绑定协议、读者范围、归一化查询条件及排序。目录位置取末个名称，心愿结果取原排序位置。绑定范围不在游标中暴露个人编号。改条件重读第一页，拒绝跨用途或条件不符的游标。连续读取并非跨请求快照，列表按心愿 ID 去重，热度或可见性变化时刷新首批。

## 4. R7 关联心愿按需读取

沿用[历史权限](../../../liyuanci-backend-go/internal/modules/wish/box_event.go#L171) `task_box_history`。配置岗可列期次，不能借此查心愿。历史岗按公开范围查看，不能决定案件或反查用户。旧 `/admin/task-box-events/{id}/history` 保留既有兼容用途及独立操作历史。新关联页不加载它。

```http
GET /api/v1/admin/task-box-events/e1/wishes?page=1&page_size=10&q=周末&completion=todo
```

```json
{
  "event_id":"e1","phase":"open","server_time":"2026-12-23T18:10:00+08:00",
  "items":[{"wish_id":"w1","title":"给我的周末出个任务","task_count":2,"comment_count":4,"owner_label":"小鲤鱼00370126"}],
  "page":1,"page_size":10,"total":1
}
```

**列表**　 按期次、公开资格、关键词及完成条件过滤，再计心愿总数和分页。按现有创建时间倒序、ID 升序稳定排列。页码从 1 起，`page_size` 缺省 10，上限 100。`q` 建议最多 80 个码点，分别匹配公开标题或[公开作者称呼](../../../liyuanci-backend-go/internal/modules/wish/identity.go#L59)。禁止把两个字段拼接后匹配。半匿名按该愿别名查，不能用普通昵称命中。T 前不传 `completion`，传入则返回 400，响应省略评论数。T 起 `done` 要求已完成数大于 0，`todo` 要求任务数大于已完成数。部分完成两者都能命中，零任务均不命中。列表不带正文、楼层、日志和图片。

**详情**　 下表路径相对 `/admin/task-box-events/{id}/wishes/{wish_id}`。基路径及子路径均为 GET，各自校验会话、岗位、期次归属和当前可见性。集合沿用 `items,page,page_size,total`，每次重新核对阶段及目标版本。

| 路径 | 返回范围 |
| --- | --- |
| 基路径 | 列表摘要加 `body,version,phase,opens_at`。T 前只给公开心愿和任务数，明细子路径不可读。T 起另给 `completed_count` |
| `/tasks` | T 起按任务页顺序返回可见根楼、有效反馈及其图片引用、`reply_count`。撤回占位只保留定位、状态和可读回复数 |
| `/tasks/{task_id}/replies?expected_version=…` | 复核本楼读取版本及当前正文代次后分页读回复，允许上表中的撤回占位。版本变化重读根楼 |
| `/comments` | 返回可见记录的 `id,kind,body,root_comment_id,reply_to_comment_id`。按 `comment`、`author_supplement` 区分讨论与补充，撤回根评仅留必要关系。该页条数不替代公开评论数 |

反馈图继续走[逐图授权](../../../liyuanci-backend-go/internal/modules/wish/box_query.go#L566)，绑定反馈 ID、反馈版本、同楼同版和引用关系。历史岗无待审图片权限。失权、失效或切期即清空详情及图片，不能沿用上个请求的可读结论。

## 5. R5 首次建账与 R6 署名

**普通昵称**　 [ResolveOpenID](../../../liyuanci-backend-go/internal/modules/identity/store.go#L336)在原身份锁内查完已有绑定，只有确定要创建账号时才调用服务端随机源均匀取 `[0,100000000)` 整数，按 `小鲤鱼%08d` 格式写入 `accounts.nickname`。允许全零和重名。账号、微信身份绑定和会话保留原事务边界，随机源失败则整笔回滚。并发登录、请求重放或设备更换复用已保存值。`POST /auth/wechat-sessions` 的 `me.nickname` 与 `GET /me` 的 `nickname` 一致，例如 `小鲤鱼00370126`。不回填旧账号或受限账号，不改变手动随机资料、六位匿名码、认证资料和悄悄话昵称。

| 场景 | 数据与提交约束 |
| --- | --- |
| 普通及任务盒心愿 | 公开用本人资料昵称。半匿名已公开时用服务端本愿 `author.nickname`，未取得本愿别名时显示“发布后生成”。不在客户端推算。首次公开后仍锁定身份，隐藏只去掉标签 |
| 悄悄话发帖 | 固定名沿用空请求体 `POST /me/whispers/anonymous-name` 返回的 `display_name`。未读到不得以匿名新送审。`X-Whisper-Anonymous-Name-Version: 1` 只声明支持。半匿名按选中标签及字典生成，不拼资料名。昵称从 `GET /me/whispers/nickname` 取当前生效版本，配置或待审不自动选用 |
| 评论、回复、设置及非愿主投递 | 复用[本人候选和发言规则](../../contracts/community-optimization.v9.md)。`GET /me/comment-identities` 给出固定名、有效标签、资料昵称、全局隐藏、字典及生效昵称。按实际选择带 `identity` 与 `expected_profile_version`。标签档显示本版资料昵称，缺昵称才按有效标签生成，隐藏时显示“小鲤鱼”。服务端锁内重验版本、资格、字典及标签，失效重选，不静默换档 |

候选只供本人，名称省略仅在界面发生。匿名首次发言的可识别性告知与头像范围分场景处理。普通评论用有效个人头像，任务及回复只公开称呼。愿主的任务回复和反馈沿用愿主身份，作者补充沿用本愿署名。未设置、未读到、已有生效名另有待审候选分别处理。资料变更确认只针对新提交，已发请求核实原命令。

### 半匿名任务与回复的隐私边界

- **保存**　在[现有加密载荷](../../../liyuanci-backend-go/internal/modules/wish/box_command.go#L22)内增加可选 `Identity`，记录格式版本、实际模式及必要的已选标签、字典版本。昵称版本继续用 `nickname_version`。原 `Label` 保留送审时确实允许使用的称呼，供[内容筛查](../../../liyuanci-backend-go/internal/modules/moderation/task_box_screening.go#L89)和有权审核人核对。提交时已隐藏就只送审“小鲤鱼”。改稿复制原身份信息并对新版本重新审核，不允许换档。没有身份输入的兼容写入记录原通用署名来源。
- **读取**　分开生成审核候选与公开称呼。公开详情、本人历史、关联详情及所有旧客户端的任务和回复共用同一读取规则。批量取得当前隐藏开关。半匿名开启隐藏或原标签已失效时只给“小鲤鱼”，关闭隐藏最多恢复本版已获准且仍有效的 `Label`。绝不补写新资料昵称。固定匿名与有效审核昵称保持各自规则，昵称被撤销后继续按原可见性排除整条。公开响应不含模式快照、原标签或个人头像。
- **历史**　旧记录没有模式时只采信可靠的版本关联和角色证据。无法区分固定匿名与半匿名的旧称呼统一显示“小鲤鱼”，不按前缀、位数或当前昵称猜测。解密失败不得原样透出。隐藏开关读取失败时半匿名从严展示。旧服务直接返回 `Label`，不具备该保护，兼容旧客户端必须保留修正后的服务端。若不得不退回旧服务，应利用[读取暂停](../../../liyuanci-backend-go/internal/execution/command/task_box.go#L24)隔离相关入口。

## 6. R8 审核权限与命令

仅 `review_operator` 或 `super_admin` 处理职责内案件。每个请求都复核授权、危机隔离、当前版本和父项。待办数沿用两类查询各自的 `count_only=1`，限定待人工状态，不复用当前筛选总数。六个页签使用两套既有接口。

| 对象 | 查询和命令 |
| --- | --- |
| 心愿、普通讨论 | `GET /admin/moderation-tasks` 按 `kind=task_box_wish` 或 `task_box_comment` 及 `status=human_required/processed/processing/all/approved/rejected` 过滤，使用 `page,limit`。系统处理中仅返回安全进度，不提供调阅和决定。人工案件按 ID 调阅，[决定](../../../liyuanci-backend-go/internal/modules/moderation/review.go#L234)带 `expected_version`、正文版本及适用的候选凭据。决定值为 `approved` 或 `rejected`。驳回的 `reason`、`revision_suggestion` 分别必填且各不超过 2000 字节。回执区分 `content_decision`、`business_outcome` 和 `version` |
| 任务、任务回复、完成反馈、关联举报 | `GET /admin/task-box-reviews` 按 `type=task/reply/feedback/report`、`status`、`page,page_size` 查询。按已授权案件投影核对，沿用 `POST /admin/task-box-reviews/{id}/decision`。待审内容可 `approve/reject`，已通过内容可 `remove`。举报只可驳回或下架目标，状态不提供“已通过”。驳回、下架原因必填，最多 500 个 Unicode 码点。核对回执 `id,type,status,version` 后重读 |

例如下架已通过的任务回复，原请求携带 `Idempotency-Key`。示例中的 2 为回复操作版本。

```json
{"decision":"remove","expected_version":2,"reason":"回复包含不宜公开的信息"}
```

[实际作用域](../../../liyuanci-backend-go/internal/modules/wish/box_command.go#L499)决定确认文案。下架回复只减该回复，下架反馈只取消对应完成和图片展示，下架任务连带隐藏回复与反馈。处置举报须核对目标类型和当前关联版本。反馈先核对全部图片，不能确认时不得通过。危机记录不得进入普通待办。

决定沿用原锁序、审计与幂等回执。操作中冻结当前管理员、对象、路径、版本、键和载荷。超时或回执异常只核实原命令，不能切换目标、重组载荷或借学生评论核实头重投。明确冲突重读后重新决定。界面只显示可识别的业务摘要、版本、动作和状态，内部编号用于请求关联。撤岗、换号清空旧数据，禁止以新身份重放。

## 7. 查询成本与数据影响

- **公开列表**　沿用[候选排序与复核](../../../liyuanci-backend-go/internal/modules/wish/discovery.go#L219)，只对当页已授权 ID 批量统计。类别目录按名称分组后逐批验证是否至少有一条可见心愿，未通过的候选不占名额。只读取必要字段，不解密任务、不逐卡请求任务详情。读者相关数量不做跨会话缓存。
- **关联页**　避免[旧历史查询](../../../liyuanci-backend-go/internal/modules/wish/box_query.go#L441)逐愿展开全部楼层。按期次批量读取必要的当前版本和作者字段，在服务层复用公开资格与别名计算。需要进度筛选时对候选批量核对同版任务与反馈是否存在，按匹配心愿累计精确总数，只保留当前页 ID。无进度筛选仅聚合当页计数。别名匹配可能需要遍历本期候选，分批处理以限制内存，禁止用私有昵称预筛。超时返回可重试错误，不能交付半页统计或伪造总数。
- **基础统计存储**　发起占位及新卡版本另见[增补](service-v2.md)。不新增计数表、昵称唯一约束、明文署名列或历史回填。复用 [wish_task_box_list](../../../liyuanci-backend-go/internal/migration/sql/0070_task_box_wishes.up.sql)、[task_box_reveal 与 task_box_parent](../../../liyuanci-backend-go/internal/migration/sql/0071_task_box_entries.up.sql)。在跨期同名、多页投递、大期次别名检索和部分完成样本上检查执行计划、查询次数、解密量与延迟，再判断是否需要新增索引。不得改写已应用迁移。密文扩展随原记录清理，日志不记令牌、投递正文、昵称或身份快照。

设计尚未联调，以上均为目标行为。核对时同时覆盖新旧响应、T 前后边界、跨期同名、隐私开关、账号切换及多岗并发。原契约校验通过只能说明原基线有效。
