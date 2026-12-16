# 管理端优化 · 接口与业务数据设计

[设计方案](README.md) · [交互原型](index.html) · [需求与验收场景](../../reviews/admin-optimization-requirements-2026-12-16.md) · [现状依据](../../reviews/admin-optimization-defects-2026-12-16.md)

2026-12-16 · 第二步评审稿。下文区分现行行为与接口提案。示例省略 `/api/v1` 前缀和统一响应外层。后台请求沿用 Bearer 会话与 `Cache-Control: no-store`。本稿未改动正式契约。

## 首页怎样同时读到总量和新增

**现状。** [首页查询](../../../liyuanci-backend-go/internal/modules/adminauth/dashboard.go#L87)按创建时间汇总资料和心愿，注册、认证曲线返回累计人数。`new_users` 在卡片中指过去 30 × 24 小时新增。[旧客户端](../../../liyuanci-admin-vue/src/services/dashboard.ts#L22)校验六项指标及 `history_note`，[旧接口](../../../liyuanci-backend-go/internal/httpapi/admin_dashboard.go#L22)也限制查询参数。

**提案。** 保留 [原接口与字段语义](../../contracts/trial-improvements.v0.2.1-r2.md#首页统计)。新首页单独读取 `GET /admin/dashboard/overview?range=month`，有效后台会话即可访问。只返回汇总，查看个人资料、正文或案件另行鉴权。全部卡片和两张图共用一次数据库读取快照，以服务端统计时刻 `generated_at` 为截止时间 T。

| 返回位置 | 字段 | 界面含义 |
| --- | --- | --- |
| 顶层 | `range`、`generated_at` | 请求范围与含时区的 RFC 3339 截止时间 |
| `summary` | `registered_users`、`verified_users`、`today_registered_users`、`today_verified_users` | 当前注册、当前认证、今日注册、今日首次认证人数 |
| `summary` | `wishes`、`whispers`、`guides`、`resources` | 曾公开或上架且仍留存的四类内容数 |
| `series[]` | `date` 和下例六个计数 | 同一期用户图两条线、内容图四条线，全部为当期新增 |

例如 T 为 `2026-12-16T15:30:00+08:00`，日图最后一期可返回

```json
{"date":"2026-12-16","new_registered_users":18,"first_verified_users":7,
 "new_wishes":3,"new_whispers":9,"new_guides":0,"new_resources":4}
```

此时两张当日卡必须分别显示 18 和 7。两图共用北京时间，默认 `month` 从今天前 29 日开始，共 30 个自然日。`year` 从本月前 11 个月的月初开始，共 12 个自然月，月点以当月 1 日标识。上例日图从 11 月 17 日开始，年图从 1 月开始。每期从首日零点开始，到下期零点和 T 中较早者为止，含起点、不含终点。切换年图后当日卡仍从今天零点算起。

### 每个对象只进入一个期间

先按 T 时的留存资格筛出业务对象，再取每个对象的首次时间。总量统计所有符合资格且已发生的对象，趋势只按首次时间落在窗口内的对象分组。先在各自表中去重，再汇总，避免关联图片、分类或版本放大计数。

| 对象 | 去重与时间依据 |
| --- | --- |
| 学生 | 按生命周期正常的存续账号 ID 计注册，时间取 `created_at`。排除后台账号和已注销账号，禁言不影响资格。认证总数与新增认证都限定为 T 时生命周期正常且仍已认证的账号。仅对此集合按账号取全部通过记录中最早的 `reviewed_at`，之后再按时间筛选，避免历史通过者复审时重复计数 |
| 心愿、攻略 | 以原心愿或攻略 ID 为单位，沿用[心愿首发](../../../liyuanci-backend-go/internal/modules/wish/publication.go#L34)与[攻略首发](../../../liyuanci-backend-go/internal/modules/guide/review.go#L74)的 `first_published_at`。还愿、发布改稿均沿用首次时间 |
| 悄悄话 | 仅计主帖 ID。[重提、撤回](../../../liyuanci-backend-go/internal/modules/whisper/commands.go#L357)会清空最近公开时间。建议在[主帖实际公开](../../../liyuanci-backend-go/internal/modules/moderation/whisper_worker.go#L525)的事务中首次写入 `first_published_at`，排除暖评、昵称和胶囊 |
| 资料 | 按资料条目 ID 计。[重新上架](../../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L365)仍更新最近上架时间，建议另存 `first_published_at`。单条和批量都在每条首次成功上架时写入，更换文件或分类不变 |

首次时间为空时不计入内容统计。草稿、仅通过审核但未公开的对象保持为空。发布事务仅在字段为空时赋值，撤回、重试和再次发布不改写。建议曾公开后过期、隐藏、撤回或下架的对象仍计入。删除、作者注销或隐私清理按所属业务剔除，参考[内容留存资格](../../../liyuanci-backend-go/internal/modules/moderation/admin_content_repository.go#L12)。例如昨天有 100 条，今天首发 3 条并删除 2 条旧记录，当前总量为 101，今天新增 3，原首发期相应扣减。

**读数与失败。** 服务端按日历补齐确定为零的期间。客户端核对范围、日期顺序、30 或 12 个连续期间及非负整数值。若缺期、缺字段或新接口不可用，显示读取失败并提供重试，禁止把旧累计值或空响应填入新图。切换时整组替换，失败则恢复上次成功范围并标明截至时间。忽略已过期的切换请求。[两份近七天热点榜](../../../liyuanci-backend-go/internal/httpapi/admin_hot.go#L29)独立读取、独立重试，沿用公开资格。

## 还愿故事从列表回看原心愿

**现状。** [当前公开故事](../../../liyuanci-backend-go/internal/modules/wish/story_query.go#L25)校验当前版本、审核结果、隐私和限制状态。[后台发布素材](../../../liyuanci-backend-go/internal/modules/wish/admin_publication.go#L15)可把该故事与原心愿已审内容一起读取。

**提案。** 审核运营和超管可读。列表与详情都复核上述条件、作者存续、运营隐藏和当前岗位。先筛出两者均可展示的记录，再搜索、计总数和分页。

- `POST /admin/content/stories/search` 是只读检索。请求体示例 `{"keyword":"毕业","page":1,"limit":10}`。关键词只匹配原心愿已审标题和故事公开正文。每个心愿只取当前公开版本，按该版公开时间、心愿 ID 依次倒序。返回 `total`、`page`、`page_size` 和 `items`，每项只含 `wish_id`、`story_version`、`published_at`、`wish_title` 和公开摘要 `excerpt`。
- `GET /admin/content/stories/{wish_id}?expected_story_version=3` 同次返回已审原心愿与公开故事，沿用公开身份和图片规则。已不可见返回 404，仍可见但版本变化返回 409。前端清除过期正文和摘要，重新读取当前页。失权返回 403 并清空列表。
- 返回列表时以心愿 ID 恢复行位置。关键词、页码和滚动位置只保留在当前会话内存中，检索内容不进日志。原行已消失时停留在可用页并提示。审核操作仍在心愿审核管理中进行。

## 关怀援助一次发布，两处分别读取

**现状。** [公共目录与关怀卡](../../../liyuanci-backend-go/internal/config/values.go#L21)分别配置。[公共目录](../../../liyuanci-miniprogram-uniapp/src/pages/whispers/help.vue#L27)允许游客读取。[投递任务](../../../liyuanci-backend-go/internal/modules/moderation/crisis_delivery.go#L143)把当时的资料写入卡片，[本人查询](../../../liyuanci-backend-go/internal/modules/chat/care.go#L21)逐张校验接收人。

**提案。** 仅超管可读取和发布配置。首次归并时并列核对两份资料，逐项确认差异，确认前各端沿用原有效资料。发布后以统一版本为准。原型展示两类必备渠道，其他已核验的公共渠道按原用途保留，不能因提交表单而丢失。

1. `GET /admin/care-resources` 返回当前版本、核验日期、渠道和卡片文案。每个渠道记录类型、名称、联系方式、HTTPS 来源及用途。明确指定一条经核验全天可用的热线和一条校心理中心预约渠道。普通热线不能自动充当全天渠道。另存 `notice` 供新卡使用。
2. 编辑时分别预览公共目录、本人卡片。旧卡预览取历史配置生成只读示例，不查询实际收件人。发布确认列出变更前后版本、两份预览及影响范围。要求确认来源、时段和全天服务。缺少必备渠道、文案、有效来源或核验日期，或核验日晚于今天，均禁止发布。
3. `PUT /admin/care-resources` 携带 `Idempotency-Key`，提交 `expected_version`、`verified_on`、`channels`、`notice` 和全天核验确认。服务端重新鉴权并按两端格式校验。事务内比对生效版本、写入不可变新版本、记录操作者和发布时间、切换生效版本。任一环节失败保留原版本。发布本身不创建投递任务。
4. 两人从第 7 版开始编辑，先提交者生成第 8 版。后提交者收到 409，保留本地修改，对照新版本重新核对再提交。网络中断时显示“发布结果待核实”，用原键和相同请求重试。服务端复核权限后先查本次提交记录，已成功则返回上次发布的版本，避免重试与自身冲突。修改内容后须重新确认并使用新键。

| 读取场景 | 兼容方式 |
| --- | --- |
| 游客打开 `GET /whispers/help` | 沿用[目录格式](../../../liyuanci-backend-go/internal/modules/whisper/policy.go#L134)，只含对外渠道的 `kind/label/contact/source_url`、整数版本和核验信息。核验日按当日 UTC 零点编码为现有秒级时间串。无有效资料返回 `unavailable` 与空列表 |
| 系统发出关怀卡 | 在写入卡片的事务内读取生效版本，固定 `hotline_24_hours`、`appointment`、`notice`、两条来源组成的 `source`、字符串版本与日期 `verified_at`。无有效资料保留待重试。仅改文案时渠道内容不变，公共目录永远不返回文案 |
| 本人打开 `GET /me/care-cards/{id}` | 仅返回投递时保存的资料。即使当前版本已变，原卡仍显示原文和原版本。其他账号持链接也不能读取。配置权限不授予卡片读取权 |

## 导航变动后的权限与旧链接

旧地址先识别业务来源、合法分页筛选和记录标识，再按目标页与操作校验当前权限。[路由校验](../../../liyuanci-admin-vue/src/router/index.ts#L380)与服务端复核都要保留。撤权、停用、退出或换号时关闭受限弹窗，清空私有内容并取消读取。响应返回时再次核对会话、来源、记录和请求顺序。

- **改密与退出。** 顶栏改密置于退出左侧，旧改密地址仍允许有效后台会话进入。`POST /admin/password` 沿用原幂等键规则，旧密码错误 403 保留会话，成功 204 撤销该账号全部旧会话并重新登录。[退出](../../../liyuanci-admin-vue/src/stores/admin.ts#L214)先清本地，再以 `DELETE /admin/session` 撤销当前会话。撤销未确认时明确提示。
- **危机与清理。** 危机岗和超管按常规、悄悄话分别核对案件版本、动作及限定证据，胶囊证据限获授权案件。投递与人工接手分别记录，结案不自动解除隔离。仅超管能从案件内选中具体证据发起删除，收到任务编号时显示“已受理”。按[清理任务的来源和编号](../../contracts/admin-governance-workspaces.v1.md#证据删除任务列表)回查，只有 `completed` 显示已完成，`processing` 显示清理中。列表不含身份、证据正文、理由和回执。旧混合入口缺少有效上下文时提示两处新位置。
- **注销回执。** 管理端仅超管可进入。凭本人主动提供的完整匿名回执调用 `GET /deletion-receipts/{receipt}`，省略后台令牌，保留用户免登录自查。输入掩码显示，仅在请求时使用完整值。网关和应用日志需隐藏该路径参数，禁止写入页面地址、历史或存储。离页、清空、换号即销毁。过期、无效或读取失败均不显示已完成。
- **举报。** 审核运营、危机岗及超管进入列表，举报类型仅超管维护。常规、悄悄话、授课体验评论分别校验来源与处置资格。[常规举报处置](../../contracts/admin-governance-workspaces.v1.md#普通举报处置前读取内容对象版本)先读对象版本，再提交 `expected_version`、`report_id` 与 `report_version`。发生冲突先重读再决定。旧案件或处罚历史链接不得凭同号跳到其他来源。

源码核对基线为管理端 `f2658cf37d9caed06513a6df6f1aeaa9b154cbeb`、后端 `b65dd24327fca55a44d7b6572174e6eb1a0ee3fe`、小程序 `71516ed99444778e0a6a7e588580fba83b987d99`。本稿依据静态阅读，新增接口均为提案。
