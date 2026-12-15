# 评论署名、头像与审核的服务端设计

2026-12-15 · 第二步修订稿 · [需求与确认范围](../../reviews/comment-requirements-2026-12-15.md) · [独立评审](../../reviews/comment-design-review-2026-12-15.md) · [自动更新与定位](visibility.md)

**同一人可以在两条评论里使用不同署名，读者看到的都是这个人当前的个人头像。** 每条发言按其送审版本决定署名，按读取时的权限决定能否显示，按发言者当前资料决定头像。评论偏好留在本机，服务端只接收这次发言的选择。

本文以 Go `develop` 的 `3cd38b1619d20097afa3f8e1d08ff4f4680d96fd` 为基线。以下接口增量、数据约束和版本处理均为设计建议，示例使用合成数据，只列业务字段，头像地址省略签名参数。现行[互动契约](../../contracts/content-interactions.v1.md#评论作者补充与楼内回复)、[暖评修订](../../contracts/review-remediation.v1.md#半匿名暖评)和[社区契约](../../contracts/community-optimization.v1.md#社区)保持原样。

## 一条评论使用哪份身份

| 场景 | 署名与编辑规则 | 头像 |
| --- | --- | --- |
| 新心愿普通评论、暖评及两处楼内回复 | 完全匿名、半匿名、悄悄话昵称三选一。愿主同样可选。按评论版本保存，改稿回显本条选择 | 三档均展示当前发言者个人头像 |
| 已有暖评 | 保留原版本和当前生效的固定署名、半匿名及已审昵称规则 | 建议按当前有效头像展示 |
| 旧心愿评论及其改稿 | 保留[原心愿上下文规则](../../../liyuanci-backend-go/internal/modules/wish/identity.go#L81)。公开心愿按原规则取资料昵称，半匿名心愿取本愿别名。不推断历史档位 | 建议按当前有效头像展示 |
| 心愿作者补充 | 仅愿主，沿用原愿署名，单独显示和计数 | 建议展示愿主当前头像 |
| 攻略评论和回复 | 沿用[攻略作者投影](../../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L61)的资料昵称，保留原有撤回能力 | 建议展示当前发言者个人头像 |
| 已删除、已隔离、失权、不可见 | 省略记录及其引用中的署名。只有符合[整楼读取条件](#根楼和回复)的撤回根可留无身份占位 | 不下发原头像或地址 |

**长昵称和名称只在显示时省略。** 接口返回对应权限下完整的可展示值，界面空间不足时仅显示开头和「…」。昵称录入、字数校验、存储、送审快照、命中位置、签名、幂等摘要和版本比较均使用完整值。禁止把截短文本回传为新名称、定位回复或识别用户。两人名称省略后相同仍按评论 ID 区别。

**可识别范围。** 三档个人头像已经确认。追溯仍可见的历史发言、覆盖作者补充和攻略属于本稿建议。头像相同、固定署名相同或带有“帖主”标记都可能使读者把不同内容与同一人联系起来。即使旧帖不补头像，新评论也可能通过[既有同一固定名](../community-optimization-2026-12-10/community.md#L13)关联到旧帖。半匿名愿主的补充或评论还可能暴露主愿作者。这是对[原心愿默认头像边界](../content-interactions-v1.md#L78)在评论区的调整。原帖、还愿故事、分享、主页和账号查询权限不随之扩展。

## 本人预览与跨板块复用

建议新增 `GET /api/v1/me/comment-identities`，随当前学生会话和 `X-Comment-Experience-Version: 1` 读取，响应禁止缓存。只查本人，不接受目标账号、昵称、帖子等参数。示例中该账号有一个有效的悄悄话昵称，校区和年级均是**可选项**。

```json
{
  "profile_version": 41,
  "profile_nickname": "木棉树下",
  "hide_identity_tags": false,
  "avatar_url": "https://media.example.test/avatar.png",
  "profile_tags": {"campus": "wushan", "grade": "undergraduate_1"},
  "grade_dictionary": {"version": 8, "items": [{"code": "undergraduate_1", "label": "大一"}]},
  "anonymous": {"state": "ready", "label": "小鲤鱼a3K7p2"},
  "semi": {"state": "ready"},
  "named": {"state": "ready", "active": {"nickname_version": 3, "label": "木棉"}}
}
```

- `profile_version` 取[本人资料版本](../../../liyuanci-backend-go/internal/modules/studentauth/service.go#L69)。资料候选与本人资料读取共用同一套年级计算、有效校区及性别筛选。所有账号仅可提交本人有效资料的非空子集，无资料时半匿名不可用。省略无效项，不能用“不限”“保密”充当唯一公开标签。服务端不代选任何一项。
- `ready` 表示该档依赖就绪。半匿名还需用户选出合法标签。有安全的生效昵称时才返回 `named.active`。无已审昵称时 `named.state=unset`。候选和审核进度仍由本人昵称接口提供。单项依赖异常时相应档位为 `unavailable`，不输出未核定的值。字典不可用时版本为空、选项为空。本人会话或资料主体无法核实时整次读取失败。
- 现有[本机暖评偏好](../../../liyuanci-miniprogram-uniapp/src/utils/whisper-comment-preference.ts#L8)按环境和账号隔离，升级后两板块共读。只恢复仍有效的原选择。无偏好默认完全匿名，取名成功才可用该档发送。偏好损坏、版本变化、某项失效或与资料不符时保留原选择供核对，不替换成其他身份。隐藏设置只改变公开预览，保留本人已选项。点选不调用写资料、改昵称或发评论接口。
- `/me/whispers/nickname` 的查审、送审与 `/me/whispers/anonymous-name` 的旧客户端读取继续保留。新昵称仍需独立送审。昵称未通过或候选被驳回时，原有效昵称可继续使用。

**悄悄话关闭时。** 当前[固定码初始化](../../../liyuanci-backend-go/internal/app/services_whisper.go#L62)依赖悄悄话开关，[登录预分配](../../../liyuanci-backend-go/internal/app/services_identity.go#L52)也依赖其服务实例。建议在完整业务装配中为评论单独接入同一套账号固定码、年级字典和已审昵称读取。使用现有独立清册、水位、恢复检查和登录预分配，预览 GET 只核验已分配值。缺码通过原有账号分配流程补齐，不能现场拼名。清册异常遵守原恢复限制，不能旁路发行新码。

心愿评论资格继续由心愿判断。关闭悄悄话发帖或昵称送审不影响心愿读取已核验固定码、受控标签和仍安全的已审昵称。缺少某档依赖只暂停该档新选择和写入，其他可用档仍能使用。三档均不能核实时保留草稿，恢复后重读。此处不开放已关闭板块的列表、暖评或新昵称送审。候选读取与旧稿展示分开，单一档位暂不可选不会把历史发言改名。

**Go 边界。** 在 `internal/app` 装配共享读取与校验能力。心愿和暖评各自保留权限、审核任务与事务，使用同一份身份输入定义和规则。把现有[三档校验](../../../liyuanci-backend-go/internal/modules/whisper/commands.go#L515)、[公开名称计算](../../../liyuanci-backend-go/internal/modules/whisper/policy.go#L69)抽为共用规则，由各域注入需要的账号、字典、昵称和固定码读取。复用原事务句柄和账号锁。避免心愿调用悄悄话 HTTP 接口或直接依赖完整悄悄话服务，[现有模块依赖](../../../liyuanci-backend-go/internal/app/architecture_test.go#L125)中悄悄话经安全模块已依赖心愿。

## 写入与回执

下文路径均以 `/api/v1` 为前缀。下例为在心愿里回复同楼另一条回复。头部另带当前登录凭证和本次请求唯一的 `Idempotency-Key`。

```http
POST /api/v1/wishes/10000000-0000-4000-8000-000000000001/comments
X-Comment-Experience-Version: 1
Content-Type: application/json

{
  "kind": "comment",
  "body": "我也可以帮忙。",
  "expected_post_version": 12,
  "expected_comments_epoch": 2,
  "expected_profile_version": 41,
  "root_comment_id": "20000000-0000-4000-8000-000000000002",
  "reply_to_comment_id": "30000000-0000-4000-8000-000000000003",
  "identity": {"mode": "semi", "tags": {"campus": "wushan"}, "dictionary_version": 8}
}
```

| 操作 | 约束 |
| --- | --- |
| 心愿 `POST /wishes/:id/comments`、暖评 `POST /whispers/posts/:post_id/comments` | 新普通评论与回复必传 `identity` 和 `expected_profile_version`。暖评不带 `kind`。根评省略两个楼层引用。回复同时传根楼和目标，服务端复核同帖、同根、目标仍可回复。 |
| 心愿 `PUT /me/wish-comments/:id`、暖评 `PUT /me/whispers/comments/:comment_id` | 另带 `expected_version`。不可变更原种类、楼层或目标。已有三档的评论将本人读取的 `identity_input` 原样作为 `identity` 提交，另传本次核对的 `expected_profile_version`。旧心愿普通评论改稿继续省略身份及资料版本，禁止借改稿转为三档。服务端根据原记录决定适用规则。 |
| `kind=author_supplement`、攻略 `POST /guides/:id/comments` | 不接收三档身份和资料版本。作者补充保留心愿版本、评论代次及本人改稿版本。攻略保留正文和可选 `reply_to_comment_id`，由服务端确定根楼。 |

在[心愿传输层](../../../liyuanci-backend-go/internal/httpapi/wish_comments.go#L86)和[暖评传输层](../../../liyuanci-backend-go/internal/httpapi/whisper_interactions.go#L169)按版本严格校验。正文沿用各域既有非空、最多 500 个 Unicode 码点的校验。拒绝额外字段、组合越界、客户端代传作者、头像、显示名或“帖主”标识。三档互斥。

| `identity` | 首次写入时的核验 | 审核通过后的可见结果 |
| --- | --- | --- |
| `{"mode":"anonymous"}` | 核对账号已分配的固定码及清册，暖评保留原 `X-Whisper-Anonymous-Name-Version: 1` 声明 | 两板块同账号同一“小鲤鱼”加六位区分大小写的字母数字混合码，无标签 |
| 示例中的 `semi` | 复核字典版本及每一项。只从锁内本人资料取当时有效昵称，连同所选标签保存并送审 | 已审昵称与标签分开返回。确无有效昵称时用获准标签组成称呼。全局隐藏或标签失效时返回普通“小鲤鱼”、空标签，省略固定码 |
| `{"mode":"named","nickname_version":3}` | 当前账号的生效版本须完全匹配且仍获准使用，禁止拿候选或他人版本提交 | 展示该版已审昵称，无标签。单纯启用更新昵称不改变旧版署名 |

**版本与权限。** 先按[命令引擎](../../../liyuanci-backend-go/internal/execution/command/engine.go#L247)发现参与者、锁账号与资源、复核会话及本人权限并匹配回执。首次执行再核对父帖、评论代次、评论版本及本人资料版本，重新判断评论开关、发布资格、禁言封禁、双向屏蔽、频率、有效期及撤回、隔离与隐私限制。改稿不能把旧楼层移到新版原帖。仅允许所属域现有动作。首次写入和审核落地均复核[心愿回复上下文](../../../liyuanci-backend-go/internal/modules/wish/comment_repository.go#L85)或[暖评回复上下文](../../../liyuanci-backend-go/internal/modules/whisper/comment_replies.go#L32)。

资料换版建议返回 `409 PROFILE_VERSION_CONFLICT`，与父帖或评论的 `VERSION_CONFLICT` 区分。字典变更、依赖未就绪、昵称失效分别采用 `DICTIONARY_CHANGED`、`MODE_UNAVAILABLE`、`NICKNAME_NOT_READY`。心愿也需映射昵称错误。只读故障可重读，明确版本冲突时重新确认后提交。旧稿的原版昵称已无法使用或标签不再合法时，禁止自动换档，仍可退出和按权限撤回。

**半匿名改稿。** 仅向仍有原稿读取权的本人，在新版评论记录中返回 `compared_profile_version` 和 `profile_nickname_changed`。服务端按送审规则比较该版昵称快照与当前资料昵称，旧稿原本没有昵称时按空值比较。新增、清空或改名都算变化，不下发旧昵称原文。资料版本必须与本人预览的 `profile_version` 一致，若不一致则保留草稿，重读后再确认。变化时明确展示本次送审昵称，已清空则展示本次使用的标签称呼。全局隐藏时另列实际公开预览。即使在其他设备改名也可核对。读取或解密失败时禁止把缺失结果解释为“未变化”。

**回执与重放。** 心愿和暖评首次受理返回 HTTP 202 及本人结果，攻略沿用 HTTP 200 的受理记录。新三档心愿本人响应增补 `identity_input`，字段同提交值，暖评沿用同名字段。只在本人仍有权读原稿时返回。心愿补充与旧心愿评论没有这份输入。私有回执不能直接作为公开楼层。下例为上文回复的受理结果节选。

```json
{
  "id": "40000000-0000-4000-8000-000000000004",
  "status": "pending_scan",
  "version": 1,
  "content_version": 1,
  "accepted_content_version": 1,
  "public_visible": false,
  "identity_input": {"mode": "semi", "tags": {"campus": "wushan"}, "dictionary_version": 8}
}
```

同会话主体、方法、路径和幂等键下，摘要覆盖原正文、身份、各版本及楼层引用。旧格式保持原摘要。未确认请求保留原载荷、键和能力声明，不重新取当前偏好。同键异载荷返回 `409 IDEMPOTENCY_CONFLICT`。同键同请求已受理时按原评论 ID 返回当前仍有权取得的本人状态，不重复扣额度、送审、计数或通知。

对可改稿的心愿评论、作者补充和暖评，以[命令版本回执](../../../liyuanci-backend-go/internal/execution/command/types.go#L310)绑定首次受理的评论 ID 和该次评论内容版本。新版新增与改稿的本人写入回执返回 `accepted_content_version`，同键重放保持原值。若与当前评论的 `content_version` 不同，原命令仍已受理，但不再为原版发起定位。历史回执缺失受理版本时只反映当前状态，不推算原版或要求重发。攻略沿用不可改稿的评论 ID。

### 核实未确认的请求

当前命令引擎在[找回执前执行发现和授权](../../../liyuanci-backend-go/internal/execution/command/engine.go#L226)。新协议要单独处理核实，避免原回复目标撤回、父帖关闭或发言资格变化使本人无法核实。核实保留原方法、路径、幂等键、能力和完整业务载荷，另带 `X-Comment-Reconcile: 1`。传输层只在外面包一层 `{"original_request": …}`，摘要仍按原请求计算。头和外层必须成对，旧节点无法把它解析为普通评论。核实路径绝不创建、改写或重新送审评论。

1. 校验学生会话、作用域、载荷格式及本人核实权，与普通写入共用同一账号串行锁。锁内重新读取本人、方法、资源路径、键哈希对应的回执。不要先加载仍可回复的目标或复用首次发言资格检查。异载荷冲突不得解锁重发。
2. **已有回执**时按当前本人读取权限解析原结果，沿用原受理 ID、受理版本及最新本人投影。仅失去写入资格不抹去受理事实。若已无法获授权读取结果，不返回私有内容，不能把拒绝读取解释成未受理。
3. **明确未受理**仅适用于服务端能证明回执记录完整的命令。锁内确认尚未执行，先以同一作用域、键哈希和请求摘要持久登记该键不再受理，提交成功才返回 HTTP 200 和 `{"command_outcome":"not_accepted"}`。收到这一结论后解锁正文，新回复可重选有效目标，改稿仍绑定原条目。本人再次确认发送才生成新键。首次写入在同一锁内查此记录，迟到的原请求和重复核实只得到原结论，不能再进入写入。若写入先提交，核实必然读到回执。
4. 封闭记录与原回执按相同主体生命周期保留和清理，不存正文、署名或令牌。旧数据缺失、清理后无法证实、授权不足、超时或服务故障均不下发未受理结论。未知时保留原核实入口，失权按权限清除内容。普通写入的 403、404、409 均不能单独证明此前未受理。

**最小授权。** [命令回执的冲突更新](../../../liyuanci-backend-go/internal/execution/command/engine.go#L323)即使首次插入也检查更新列。确认环境已有[版本回执两列](../../../liyuanci-backend-go/internal/migration/sql/0061_versioned_command_receipts.up.sql#L1)，保留原查询、插入及必要的列更新权，给学生接口角色 `liyuanci_api` 增补 `public.command_receipts` 的 `UPDATE(result_version_ref, result_version)`，将评论 ID 与正整数内容版本同时写入。历史两列均空可读，单列缺失或与结果 ID 不符时不得据此定位。新封闭记录仅需学生接口按键查询、插入及隐私维护按主体清理权限，唯一键与原回执作用域一致。独立核对环境授权与[隔离测试脚本](../../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L856)，后者只给管理端两列更新权，不能证明线上权限。用实际受限角色覆盖首次写、改稿、同键重放、异载荷冲突、核实与迟到写入两种顺序。

## 本人记录与公开结论

新版本人列表、单条详情和写入回执在获准返回的每个版本上区分三个问题。审核或流程状态来自该版的 `status` 与获准返回的审核结果。**当前能否公开阅读**由服务端按同一快照的公共查询条件给出 `public_visible`。**现在能做什么**取本域的 `allowed_actions` 或攻略已有 `can_*`，改撤使用当前操作版本 `version`。不把作者可读原稿、曾经公开、审核通过或具备编辑权等同于公开。

| 本人数据 | 可见性和权限 |
| --- | --- |
| 心愿、悄悄话原帖及有本人状态展示的相关内容 | 逐条按作者和内容版本取公共条件，核对有效发布版本、账号、时间、下架、隐藏、治理与隐私屏障。公共卡片不携带私有结论。申请进度仍按申请权限处理，愿主没有他人留言或评论的私有审核权。 |
| 心愿评论、补充和暖评 | [心愿本人查询](../../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L79)和[暖评本人查询](../../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L44)须另核[整楼读取条件](#根楼和回复)。只关闭新评论不使已公开行变为不可读。父帖被隐藏、根楼暂停展示或该条已审昵称失效时，仍有权读取的本人记录为 `false`，恢复后重新计算。回执中的结论指当前返回的 `content_version`，不套用到已被替换的受理版本。 |
| 攻略本人稿件 | 将[待审详情已有的可见标志](../../../liyuanci-backend-go/internal/modules/guide/drafts.go#L137)扩至列表、详情和回执。存在 `public_revision` 时，配对的 `public_visible` 只说明该已审版是否仍符合[公共攻略条件](../../../liyuanci-backend-go/internal/modules/guide/public.go#L48)。当前编辑稿的 `status`、审核尝试和动作独立返回，按审核尝试与发布版本的实际关联区分新旧稿，不能用操作版本猜测。同版只显示一次。无已发布版本则省略这对字段，按当前稿状态说明尚未公开。列表不增加原稿或审核快照。 |
| 攻略评论 | 不增设个人列表。按本人回执 ID 与本次定位状态独立反馈每条，回执可附该条当前 `public_visible`。只收到 `closed` 时显示“暂不可见”，不推断驳回。较早的未读结果不因后发通过而被覆盖。 |

结论 `true` 表示该版能通过普通读者的公开筛选，`false` 表示确认当前不可公开。仅在有权告知且知道原因时才具体说明隐藏、撤回或驳回。应有结论但字段缺失时显示“状态待确认”，不得按假值、旧缓存或历史公开时间推算。查询失败先重读，归属未知或失权则不显示本人区。隐私屏障下不得为补状态而解密、返回原稿或暴露失效关联。

**操作和上下文。** 定位结束、审核完成、改撤或版本冲突后立即停用旧动作，按权限重读 [`GET /me/wish-comments/:id`](../../../liyuanci-backend-go/internal/httpapi/wish_comments.go#L64) 或 [`GET /me/whispers/comments/:comment_id`](../../../liyuanci-backend-go/internal/httpapi/whisper_interactions.go#L155)，整条替换本人区的状态、版本、身份和动作。读取失败不沿用旧操作版本。待审仍按服务端许可决定能否改撤，执行时再次校验。记录、编辑标题和撤回确认复用当前可见的 `reply_to_label`、楼层指引及本人评论 ID，目标不可读时去除原称呼。若同文同名或无法定位，提供本次列表内按 ID 区分的记录序号，操作绑定原 ID 和版本。

**攻略读者。** 本轮作者可见规则替代[此前向读者提示改稿审核](../../reviews/community-optimization-2026-12-10.md#L67)的设计。首页、列表、搜索卡和详情只呈现允许阅读的版本。新版公共响应不提供 `revision_pending`，新包读取旧响应也忽略它。旧包依赖该布尔字段，兼容响应固定返回 `false` 以关闭提示，不能据此推断稿件审核结果。作者仅在本人区查看新稿进度及原版可见性。

## 数据、审核和清理

在[心愿评论版本表](../../../liyuanci-backend-go/internal/entity/wish_comment_version.go)上追加可空字段，采用下一份连续版本 SQL 并同步实体和列注释。心愿主表与主愿身份保持原值。暖评沿用[已有逐版结构](../../../liyuanci-backend-go/internal/entity/whisper_comment_versions.go)。不增设跨设备评论偏好表。

| 字段 | 约束和用途 |
| --- | --- |
| `identity_mode` | 空值用于旧心愿规则和作者补充。三档写入只接受 `anonymous`、`semi`、`named`，不对存量批量赋值 |
| `identity_cipher` | 三档保存本条输入及必要的半匿名昵称快照。密文绑定独立用途 `wish_comment_identity`、评论 ID、内容版本。公开查询不用原始密文 |
| `dictionary_version`、`nickname_version` | 分别仅半匿名、悄悄话昵称使用正整数版本。与档位互斥约束一致。昵称按本条作者和版本共同解析 |
| `public_identity` | 仅在审核通过时与 `public_body` 同事务写入允许公开的最小快照。完全匿名只留档位，读取时解析固定名。无明文原始资料、头像地址、账号 ID 或审核候选 |

为支持[分板块切换](#旧包和混合版本)，三域在受理时由服务端记录该版适用的评论展示规则版本。心愿和暖评记在发言版本，攻略记在不可改稿的评论上。缺失按旧范围处理。该标记不依赖档位、读取端版本或日期猜测，也不保存头像地址。

### 审核候选和人工决定

[心愿普通审核](../../../liyuanci-backend-go/internal/modules/moderation/worker.go#L187)当前只解密评论正文。三档心愿仍走原 `wish_comment` 任务。创建评论版本、注册审核对象、排入持久工作与写回执同事务。每次改稿保留评论 ID，增加内容版本，取消旧待审任务并移除旧版公开资格。已有无身份快照的待审稿仍按旧署名规则完成。

**谁生成候选。** 心愿和暖评审核工作进程读取同一送审版本的正文、身份输入及半匿名资料昵称快照。沿用[逐字段检查](../../../liyuanci-backend-go/internal/modules/moderation/whisper_worker.go#L233)，以同一词库快照分别扫描正文和昵称，合并普通、涉校和危机命中，危机优先隔离。标签不能扩展或替换送审选择。[未命中路径](../../../liyuanci-backend-go/internal/modules/moderation/screening_analysis.go#L32)及[现有分析器](../../../liyuanci-backend-go/internal/adapters/local/analyzer.go#L22)可能原样返回输入。因此另由受控的候选处理环节逐字段执行公开内容检查和必要替换，记录所用策略版本、来源版本、输入摘要、处理结论、最终候选及其摘要。与词库证据绑定同一任务和审核轮次后加密保存。缺少这一步的在审旧任务按原送审快照补做，禁止直接给历史候选补上“已脱敏”。

| 授权详情中的结果 | 产生依据与处理 |
| --- | --- |
| `processing_status=ready`，`nickname_result=unchanged` | 原快照确有昵称，检查明确判定无需替换，候选与输入一致。可显示经检查的 `profile_nickname`，标明“无需替换”。仅正文命中时也需取得昵称自身结论。 |
| `ready`，`nickname_result=masked` | 处理器确已替换，复核输出安全、非空、格式及长度合法，候选与输入有变化。只显示替换后的 `profile_nickname`。 |
| `ready`，`nickname_result=absent` | 送审记录明确没有资料昵称。省略该字段并走原审核流程。完全匿名和引用既有已审昵称版本的评论不新取资料昵称。 |
| `processing_status=unavailable` | 缺少必要检查、输出不合法、原快照无法核验、处理失败或证据错版时不给候选和凭据。保留可恢复任务，禁止自动通过及普通人工通过、驳回。不能把处理失败当成原本无昵称。 |

**管理端。** 仅[有权的心愿](../../../liyuanci-admin-vue/src/components/ModerationCaseDetail.vue#L33)与[暖评案件详情](../../../liyuanci-admin-vue/src/components/WhisperReviewDetail.vue#L54)返回相应字段，不增加入口、岗位或决定类型。命中只标 `field=body|nickname` 及该原始字段从零起算的 [UTF-16 半开区间](../../contracts/wordlist-dual.v0.2.1-r2.md#L23) `[start,end)`，不按原位置截取替换后候选、另一字段或界面省略后的名称。列表、日志、导出及普通读者接口均不增加候选、命中证据或凭据。失权、案件变化或进入隔离后清除旧详情。

**决定校验。** 服务端从原送审快照判定是否涉及资料昵称，不依赖调用方是否提交该字段。涉及署名的同版 `ready` 详情提供不透明的 `candidate_token`，绑定审核人、案件及操作版本、内容版本、审核轮次、处理策略和候选证据摘要。首次人工**通过与驳回**均须 `X-Comment-Experience-Version: 1`、当前版本及对应凭据。沿用原岗位、会话与证据授权，在锁内复核版本、权限、处理结论和凭据，失效则拒绝并要求重读。旧审核端遗漏候选也不能直接驳回。已受理同键同载荷决定先按当前权限核实原回执，不用新凭据重做决定。新请求摘要包含凭据，旧请求保留原摘要。

[自动通过](../../../liyuanci-backend-go/internal/modules/moderation/worker.go#L577)与[人工决定](../../../liyuanci-backend-go/internal/modules/moderation/review.go#L328)均由服务端取同版候选，交给[评论审核落地](../../../liyuanci-backend-go/internal/modules/moderation/repository.go#L297)。再次核对任务、内容版本、父帖及回复资格、昵称安全性和隐私状态。通过时同事务保存获准的正文与身份、公开时刻及去重通知。驳回、失效、撤回和隔离均不能留下可读的公开署名。迟到审核不能恢复旧版或补发通知。

### 注销及屏障下撤回

取消、撤回、危机隔离和[注销屏障](../../../liyuanci-backend-go/internal/modules/privacy/content_interactions.go#L13)同步关闭身份与头像读取。清除公开正文时同步清除公开身份。注销按原范围删除本人及父帖关联数据。甲注销而乙曾回复甲时，先保持屏障，再在原清理事务内复核乙的评论操作版本，锁定并处理**该评论的全部历史版本**。以下规则同样用于屏障期间本人撤回。

1. [暖评幸存回复](../../../liyuanci-backend-go/internal/modules/privacy/whispers.go#L246)和[屏障下撤回函数](../../../liyuanci-backend-go/internal/migration/sql/0008_functions.up.sql#L18)使用同一更新组合。每版一次性写入 `identity_mode='anonymous'`、重新按该版用途加密的匿名输入 `{"mode":"anonymous"}`、`nickname_version=NULL`、`dictionary_version=NULL`，同时清空 `public_identity`、`public_body`、`candidate_cipher`、`review_result_cipher`，按原规则重写正文密文。这样逐行满足[档位与两类版本约束](../../../liyuanci-backend-go/internal/migration/sql/0005_whisper.up.sql#L76)。函数仍校验会话、本人及屏障，输入版本集合须完整且无重复，核对实际更新行数。
2. [心愿幸存回复](../../../liyuanci-backend-go/internal/modules/privacy/wish_comment_redaction.go#L60)中三档使用心愿独立密文用途，采用相同的档位、身份密文、两类版本和公开字段组合。旧规则行保持空档位，不创建新身份。两域均取消待审任务，清除普通扫描、候选、旧引用和审核片段，使处理凭据失效。独立受限证据沿用既有权限及期限。本人可恢复的脱敏正文仅走原私有读取路径，撤回时清除。
3. 清理后的回复保留不可公开的取消状态及隐私屏障，禁止通过普通改稿、重试审核、旧署名回退或解析固定码恢复公开。匿名输入只为满足存储约束。被注销账号固定码按原规则永久退役。中途失败回滚且屏障继续生效，重试只处理尚未完成的数据，不重复入队或递增已清理版本。

**维护角色和受限函数。** 以下依据隔离测试脚本拟定，需要另核各环境的实际授权。所有变更仅通过新迁移及配套授权实施。

- [隐私维护角色](../../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L484) `liyuanci_privacy_maintenance` 对暖评版本已有昵称版本、各密文及公开列更新权，需补齐 `UPDATE(identity_mode, dictionary_version)`。核对[心愿版本表](../../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L666)现有整表授权覆盖新列的范围，按读取、插入、更新用途收窄。维护角色须能清理新增身份列和普通审核副本，审核端不因新增字段取得原始身份读取权。
- 在新迁移替换 `public.clear_held_whisper_comment(bytea,uuid,jsonb)`，保留[原受限执行授权](../../../liyuanci-backend-go/internal/testconfig/sql/restricted_roles.sql#L490)及[逐版绑定密文](../../../liyuanci-backend-go/internal/modules/whisper/comment_privacy.go#L15)。[心愿撤回](../../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L193)在有屏障时增加同等受限的逐版清理函数，校验本人、屏障、版本集合和密文，统一清理普通扫描及替换身份。两函数限定所有者及查找路径，撤销公共执行，只授 `liyuanci_api` 必要执行权，不给学生接口新增直接删除扫描或改写历史身份的权限。
- 用受限账号验证甲注销、乙多版 `named` 和 `semi`、中途回滚重试及屏障中撤回，逐版检查引用、约束、公开列表、计数及恢复路径。非本人、无屏障、错版或缺版输入均不得清理。

## 列表、引用与定位读法

[心愿](../../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L117)、[暖评](../../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L178)、[攻略](../../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L61)各域共用自己的一套可见性判断。首屏、翻页、楼内回复、定位窗口和公开计数使用相同条件。先判父帖、版本、治理和读者权限，再取允许展示的正文与署名，最后附加头像。

### 根楼和回复

先计算每条自身的公开资格，再判断它的根楼。心愿与暖评要求同帖同一父正文版本，攻略按整篇归属。根必须是顶层普通评论。父帖可读、评论本版已审核公开、公开内容齐全、账号和署名仍有效、无适用的隐藏、处罚、治理或隐私限制是基础条件。仅关评不改变已发布行的公开资格。判断占位时只统计自身合格、同帖同根且通过全部适用限制的子项，避免根楼与子项互相依赖。

| 根楼当前结果 | 公开读取与计数 | 可写边界 |
| --- | --- | --- |
| 真实根行可读 | 根计一条，逐项计算可读子回复。根的 `reply_count` 只含这些子回复。父帖 `comment_count` 取可读普通根行与子回复总数，心愿补充只进 `supplement_count`。 | 同时复核父帖、根、同楼直接目标、评论开关、双方关系与发言资格。 |
| 根改稿待审、驳回、昵称失效、隐藏、隔离、受隐私限制或无法安全确认 | 根及整楼子项暂停公开、定位和计数，不泄露子项数或引用。子项审核结果不因此改为驳回。根恢复后，按当前条件重新计算，不复原被撤回、换版、清理或仍失权的子项。 | 不能回复根或任一子项，禁止在此上下文发布待审回复。原作者修改根稿、撤回等本人操作分别按当前授权判断。 |
| 曾公开的根已撤回，仍有合格子项 | 只有保留该楼不会绕过账号、治理、隐私或父版本限制时才返回无身份占位。只保留必要的楼层定位、排序、占位类型和楼内数，不含旧正文、署名、帖主、头像和引用。占位本身不计数，合法子项可展开、定位及计数。最后一条子项失效即撤下占位。 | 全楼只读，不能向占位或其子项发新回复、靠改子项重新送审。已有发言者仍可依权限撤回。 |

首次写入、改稿和审核落地均按锁内最新状态复核。攻略无评论改稿，须同步调整[现有占位读取](../../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L41)、[只核直接目标的写入](../../../liyuanci-backend-go/internal/modules/guide/comment_write.go#L75)、[审核通过](../../../liyuanci-backend-go/internal/modules/guide/comment_admin.go#L148)与[评论计数和热度](../../../liyuanci-backend-go/internal/modules/guide/interactions.go#L40)。隐藏根不能转成撤回占位继续暴露整楼。攻略更换允许阅读的文章版本不清空同篇合法评论。

### 署名与引用

同一人以“木棉”和“小鲤鱼a3K7p2”发过两条评论。别人分别回复时，服务端按两条**目标评论**的当前有效投影返回对应的 `reply_to_label`。目标已删除或不可读时省略原称呼或使用原域无身份占位。不能根据账号最新昵称、被回复者头像或“帖主”标记猜测。已审昵称后来被撤销、限制或进入隐私屏障时，相关评论依照[现有暖评可见规则](../../../liyuanci-backend-go/internal/modules/whisper/comment_repository.go#L138)退出公开结果和计数。资料全局隐藏只使半匿名名称与标签降级，不移除头像。解除隐藏后仍须复核原审核结果和标签有效性。

公开区、本人记录、通知回流及定位复用当前有权读取的目标称呼。直接目标为其他子项且已不可见时，是否仍可读该回复另按本域限制判断。心愿和暖评沿用获准的目标引用，攻略的旧行只有称呼时按整楼失效处理。客户端收到撤回、失权或换版时，先使同楼较早窗口、引用和图片请求失效，按 [区间重查规则](visibility.md#窗口合并与失效)恢复新结果。局部窗口里的相邻行不代表整楼完整快照。

下例为其他读者读取上述心愿回复的公开结果节选。回复者“木棉树下”仅选择了校区，回复目标的可见称呼是“木棉”。评论行顶层的头像属于回复者。

```json
{
  "id": "40000000-0000-4000-8000-000000000004",
  "root_comment_id": "20000000-0000-4000-8000-000000000002",
  "reply_to_comment_id": "30000000-0000-4000-8000-000000000003",
  "reply_to_label": "木棉",
  "identity": {"mode": "semi", "label": "木棉树下", "tags": {"campus": "wushan"}, "is_author": false},
  "avatar_url": "https://media.example.test/avatar.png",
  "published_at": "2026-12-15T06:21:00Z",
  "body": "我也可以帮忙。"
}
```

### 头像来源

- 本人预览、首屏、翻页、楼内、单根复核与定位使用同一规则。按已获准展示的发言者内部 ID 批量查当前头像，单次响应内按账号和资源版本复用。禁止按显示名匹配。只对[归属相符、已安装且未移除](../../../liyuanci-backend-go/internal/modules/studentauth/service.go#L534)、内容与已核准的[受控图片版本](../../../liyuanci-backend-go/internal/modules/studentauth/avatars.go#L157)一致且允许公开用于评论的对象签发地址。核验受控 HTTPS 域、随机对象路径及签名参数，排除账号、学号、原文件名、私有访问参数和外部重定向。使用[五分钟只读授权](../../../liyuanci-backend-go/internal/adapters/gateway/tencent_avatars.go#L39)。
- [可能留在旧资料的外部地址](../../../liyuanci-backend-go/internal/modules/studentauth/service.go#L475)即使格式合法也不直接返回，不在读取评论时访问外链。只有经过归属核验、图片规范化、公开范围审核并转为受控版本后才可用。未能确认、已移除、签名失败或缺图时省略 `avatar_url`，该行用非文字默认图，不影响其他行。三档、全局隐藏及历史评论均适用相同门槛。
- 地址不持久化，不进入日志、通知或分享。授权到期、换图或移除后重读当前投影，迟到回调核对会话、楼层、行版本和图片请求。撤回或失权后立即停止下发并清空界面。已签发地址在过期前仍可能可用，无法收回已传出的图片。用带标识地址、可变外图、已替换对象、合法签名图与同名用户交叉核验。

### 分页和单根复核

新版心愿、暖评的公开根列表、补充、楼内分页、单根复核与 `visible` 定位响应均在顶层返回 `parent_content_version`，取同一读取快照中的父帖正文版本，即使 `items=[]` 也返回。它与用于写入校验的父资源操作版本、开关代次 `comments_epoch`、评论自身的 `content_version` 分开。双向游标签名绑定能力、读者范围、父帖、父正文版本、区域、根和方向。父帖仍可访问但游标已跨版时返回 `409 VERSION_CONFLICT`，禁止套用旧边界读取新版。调用方复核父帖再重建对应区间。仅开关变化时复核写入资格，不清空合法行。攻略游标绑定文章及读者、根、方向，沿用整篇归属。

新版增加以下公开 GET，沿用各域公开列表的可选登录、主体复核和同一读取权限，不支持以评论作者或管理员身份绕过公开条件。

| 路径（相对 `/api/v1`） | 响应 |
| --- | --- |
| `/wishes/:id/comments/:root_id`、`/whispers/posts/:post_id/comments/:root_id` | 同一快照返回 `parent_content_version`、`root`（含 `reply_count`）、首批 `replies` 和可选 `replies_after_cursor`。续查使用已有楼内分页，按回复时间及 ID 升序。 |
| `/guides/:id/comments/:comment_id` | 路径参数取根 ID，响应同上但无父正文版本。后续沿用[攻略楼内分页](../../../liyuanci-backend-go/internal/httpapi/guide_interactions.go#L19)。 |

根不属于该帖、是补充或子项、不可读且无安全占位时统一按本域未找到处理，不返回任何楼内数据。父帖访问受限沿用本域授权错误。新增、撤回、改稿或并发窗口冲突后，等同轮在途读取结束或失效，再按根复核楼内数和受影响区间，同时按父帖重读总数。复核期间再有变化则串行补查。不得按返回顺序、请求序号或最大值选择同版计数。后台复核不创建浏览事件。

### 本人定位与限流

保留[单条定位入口](../../../liyuanci-backend-go/internal/httpapi/comment_location.go#L13) `GET /api/v1/me/comment-locations/{wish|whisper|guide}/:target_id/:comment_id`。只接受当前本人及正确父目标，心愿和暖评核当前父版本，攻略核整篇归属。私有查询不扩大公开读取权。

现有入口拒绝所有查询参数。建议仅对携带新版声明的心愿和暖评定位要求一项正整数查询参数，如 `?expected_content_version=2`。值取本人回执的 `accepted_content_version`，对应本次评论正文版本。重复、越界、缺失及额外参数均拒绝。旧包和攻略继续无参数读取。服务端先核对本人及父帖权限，再在同一数据快照中比较目标评论版本并生成窗口。若不匹配只返回 `{"state":"closed"}`，不透露当前版本或改稿详情。受理版本、资料比较结果和预期版本不进入公开行或 `visible` 窗口。

| 状态 | 数据范围 |
| --- | --- |
| `pending` | 只返回状态。待审不计入公开总数、楼内数或补充数 |
| `visible` | `section` 为 `comments` 或 `supplements`。按[原窗口结构](../../../liyuanci-backend-go/internal/contentquery/comment_location.go)返回根楼、目标 ID、必要的同楼回复及前后游标，目标只出现一次。头像及署名遵守同一公开读取规则 |
| `closed` | 终止定位，只返回状态。被撤回、换版、被拒或当前不可展示都可能进入此状态。未授权、父帖不可读仍沿用所属域错误，不据此推断具体审核原因 |

**读取限流。** [共享读取限流表](../../../liyuanci-backend-go/internal/httpapi/content_rate.go#L50)已覆盖定位。三域本人定位按账号共用独立读取额度，身份解析失败时按来源地址计量，单根复核按所属公开读取额度处理，限制范围与请求类型固定对应。不得用读取消耗评论写入额度。超限返回 `429 RATE_LIMITED` 和 `Retry-After` 正整数秒，取该桶剩余等待时长向上取整，缺少精确剩余量时取配置窗口向上取整。客户端透传并按同一范围暂停，头缺失或非法则按 1、2、4、8、15 秒退避，正常等待值不得截短。按[前台查询预算](visibility.md)分别验证 1、3、6、20 条和解除限流。正常前台 1–3 条时最近目标 5 秒入屏为建议目标，限流及高负载单列，未作容量承诺。

计数由原详情及楼层的权威查询提供。心愿和暖评使用本版 `published_at`，攻略继续用代表公开时刻的 `created_at`。客户端自行计算北京时间和相对时间，服务端不把送审时间或读取时间当作公开时刻。

**同秒顺序。** 现有[暖评时间输出](../../../liyuanci-backend-go/internal/modules/whisper/types.go#L265)截断至秒，[游标](../../../liyuanci-backend-go/internal/modules/whisper/cursor.go#L20)仍保留原始时刻。新版暖评公开行的 `published_at` 在首屏、翻页和定位窗口均按数据库原精度返回 UTC，整秒或带 1–6 位小数。仅该字段按新版校验格式与日历有效性，避开[现有日期校验](../../../liyuanci-miniprogram-uniapp/src/utils/whispers-schema.ts#L95)将值转成毫秒再比较原文导致的误拒。旧包继续使用整秒格式。

例如按先后公开的两条回复时间为 `06:21:00.120003Z` 和 `06:21:00.120009Z`，即使前者 ID 较大，也应排在前面。只有完整时刻相同才按 ID 排序。[客户端合并](../../../liyuanci-miniprogram-uniapp/src/utils/comment-order.ts)始终在对应父帖内按评论 ID 去重，按内容版本拒绝旧数据。时间、正文和昵称都不能作为去重键。详见[审核后定位与合并](visibility.md)。

## 旧包和混合版本

**旧包不能靠一个升级错误保护草稿。** [独立评审 D4](../../reviews/comment-design-review-2026-12-15.md#L49)复现旧心愿组件将 409 走入[刷新与清空](../../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L426)，[攻略组件](../../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L190)只给通用错误。以下是建议的切换条件，尚未验证已分发包能被引导升级。

心愿、暖评和攻略分别控制写入及公开范围。具备兼容能力的板块可独立启用，无需等待全部存量包下线。板块内若分批开放，服务端必须可靠区分适用范围，所有读者按**发言版本**执行相同的展示权限。尚未获知新规则的旧包写入仍按旧身份与头像范围展示，不能因读者升级而扩大公开。无法区分的范围继续按旧规则处理。跨板块评论偏好仍只有一份，未开放入口不能改写它。

| 阶段 | 服务端与小程序的行为 |
| --- | --- |
| 兼容期 | 先使处理该板块新数据的读取、写入、审核、清理进程和网关兼容新旧协议。旧包仍按原规则读写，该范围内暂不开启新增写入、评论头像公开及强制拒写。核实只路由到能识别专用头和外层的节点。核实头丢失、重复、畸形、能力不匹配时拒绝进入业务写入。 |
| 过渡包 | 建议启动、恢复前台以及打开评论、回复、补充、改稿入口前读取服务端的最低评论写入能力和可用协议。未达要求时在输入前提示“请更新小程序后再评论”，仍允许阅读、核实和撤回。原链接、我的评论、详情深链和返回历史页面均覆盖。首次告知、暂缓或关闭只改变告知状态，不能初始化身份或草稿。 |
| 已经打开的编辑器 | 若规则在编辑中变化，过渡包在发送前复查。遇升级要求优先处理专属错误，保留原页面及会话内正文、目标、身份、版本和未确认命令，不触发清空或自动重启。可延后升级，在原页核实或由本人主动复制未发正文，明确提示重启会结束会话。不能默认把草稿写入剪贴板、磁盘或云端。 |
| 拒写条件 | 仅对能在输入前引导更新、且已打开页面和未确认请求能安全结束的范围启用拒写。无法识别升级提示的旧包需实测分发端或既有入口拦截效果。禁止对仍有输入的旧实例强制重启。新版发布、覆盖率或一段时间未见旧请求均不足以证明这一点。未验证范围保留原写入路径，不对其打开拒写。 |
| 启用后 | 用户获知头像和跨板块关联范围后再开启新写入。对旧格式先沿原摘要、权限和作用域匹配既有回执。仅在已启用拒写的范围，对尚未受理且缺少能力的首次评论、回复、补充和改稿返回 `409 CLIENT_UPGRADE_REQUIRED`。旧键核实、已有记录读取和授权撤回不要求重新选身份。新包遇旧服务或响应不完整时保留草稿，不得去掉身份降级重发。原帖和其他模块仍用各自协议。 |

**混用设备。** 在旧写入仍开放的范围，旧包本人记录不下发它无法表达的新规则稿件的修改动作，始终保留获准的查询与撤回。若旧入口忽略动作或已有旧编辑器会因跨端版本冲突而清稿，该范围暂不混开不兼容的改稿。禁止按旧格式覆盖新署名。

**读兼容。** 新版请求显式声明 `X-Comment-Experience-Version: 1`。评论列表、本人记录、读写回执与定位仅向新版返回新增字段。旧版心愿保持原有 `label/is_author` 形状，值取该条当前可见的准确署名。暖评保持[严格字段校验](../../../liyuanci-miniprogram-uniapp/src/utils/whispers-contract.ts#L1483)。攻略读者按[本人记录与公开结论](#本人记录与公开结论)处理。按能力区分响应，评论及本人数据均使用 `Cache-Control: no-store`。能力声明不替代会话、本人及内容授权。

**数据兼容与回退。** 已有记录与待审任务不批量改署名、正文、时间或审核结论。历史发言补当前头像仍属单独建议，开放前核验可追溯范围。新三档心愿的已公开正文必须具有同版有效公开身份，缺失时不能按原愿规则补名。数据库约束禁止单独写入公开正文。新数据不得流向不识别三档和核实协议的旧节点。回退只关闭新提交入口，保留新数据的兼容读、核实、审核、撤回及清理能力。

**切换验收。** 分别用实际旧包、过渡包和新版测试冷启动、深链、编辑中切换、后台恢复、首次评论、楼内回复、改稿、补充、原键核实及撤回。交叉验证旧管理端两种决定、新旧审核任务和入口失权。核对输入前提示、原稿保留、无误投、无重复受理及无旧身份泄漏。静态原型无法验证分发、微信重启、真实授权、数据库事务或容量。
