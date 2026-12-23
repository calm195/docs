# 分享配置、素材与小程序码服务提案

2026-12-23 R1 设计已确认。实施以[增量契约](../../contracts/share-experience.v1.md)为准。用户已明确“全部分享取消认证限制”。原生卡片、朋友圈、带码单图、保存和转发均取消对分享者的学生认证要求。现有登录与公开可读限制继续生效。下文保留方案评审时的示例及基线分析。

## 分享者资格

普通学生会话指已登录、有效、账号活跃且未被禁言或封禁。四种[学生认证状态](../../../liyuanci-miniprogram-uniapp/src/types/api.ts#L2) `unverified`、`pending`、`rejected`、`verified` 在相同会话、内容和开关条件下得到相同分享结果。不得在后台配置里重新引入学生认证开关。

| 入口 | 游客 | 已登录用户 | 服务端边界 |
| --- | --- | --- | --- |
| 普通心愿、任务盒、还愿故事详情 | 可读公开内容。发起需登录的分享时只处理登录，原生回调无有效目标时沿用品牌回退 | 普通会话可分享原生卡、取码及生成海报。故事的只读回流页仍保持只读 | [创建引用](../../../liyuanci-backend-go/internal/modules/wish/story_query.go#L186)已用 `command.Ordinary`，[命令守卫](../../../liyuanci-backend-go/internal/execution/command/locks.go#L339)仅对 `Verified` 校验认证。[取码](../../../liyuanci-backend-go/internal/modules/wish/share_code.go#L43)已核会话及禁言、封禁。保持现有授权，不改通用守卫 |
| 悄悄话详情 | 可读公开帖。分享详情卡或海报仍需登录 | 普通会话可使用详情分享和帖码 | 仅删除[帖码业务方法](../../../liyuanci-backend-go/internal/modules/whisper/share_code.go#L47)中对 `viewer.Verification` 的限制。保留 [Bearer 请求校验](../../../liyuanci-backend-go/internal/httpapi/whisper_share_code.go#L15)、[reader(..., false)](../../../liyuanci-backend-go/internal/modules/whisper/repository.go#L22)、`viewer.Restricted`、取码前后两次公开版本复核 |
| 悄悄话广场、校园攻略、品牌通用卡 | 保留现有公开分享，攻略和品牌新海报在完整小程序中也可由游客主动生成 | 携带会话时复核有效性和限制，禁止在失败后删掉令牌自动重试 | [广场](../../../liyuanci-miniprogram-uniapp/src/pages/whispers/index.vue#L47)仅沿用当行好友转发。攻略、品牌新取码允许无令牌。提供令牌时，校验普通会话，不能把非法令牌视作游客 |
| 已下载资料的文件转发 | 资料获取按学习模块授权 | [本地转发](../../../liyuanci-miniprogram-uniapp/src/pages/resources/detail.vue#L209)调用微信文件菜单，无新增认证 | 不新建资料分享链接，不改查询、下载和提取码权限 |

分享者资格与作者的发布资格分开。保留[悄悄话公开投影](../../../liyuanci-backend-go/internal/modules/whisper/query.go#L136)对作者状态、发布时豁免记录、审核、隐私与下架的判断。心愿处于待审、已撤下、过期或受限时继续禁止传播。应愿、投递、评论、举报等操作独立校验。任务盒开盒前只分享公开心愿，任何登录或认证状态都不能因此取得封存正文。

### 小程序调用方同步

- [心愿动作分流](../../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L627)在登录复核后让 `share` 独立通过，不再走学生认证回跳。覆盖[任务盒愿主入口和通用工具栏](../../../liyuanci-miniprogram-uniapp/src/components/TaskBoxArticle.vue#L101)。同步移除[原生目标](../../../liyuanci-miniprogram-uniapp/src/composables/use-content-share.ts#L18)、[还愿按钮](../../../liyuanci-miniprogram-uniapp/src/components/StoryWall.vue#L191)、[海报生成](../../../liyuanci-miniprogram-uniapp/src/components/ShareActions.vue#L93)中的认证判断，保留会话复核、离页清理和公开目标校验。
- [悄悄话详情](../../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L144)保留登录后续接，移除分享专用认证跳转和回跳意图。[准备封面、刷新、好友回调及海报](../../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-share.ts#L114)同步清除 `verified` 依赖。登录取消或换号不得续接，登录成功只恢复原分享选项，不自动发送。
- 保留 `user.validated` 对会话的判断。原生分享回调仅使用已准备、匹配当前会话的公开投影。账号已有[限制提示](../../../liyuanci-backend-go/internal/modules/studentauth/repository.go#L177)时阻止对应受限动作，不把认证状态、能否应愿或能否投稿当作分享授权。原生回调无法代替取码与扫码时的服务端复核。

## 配置范围

后台可以维护品牌文案、栏目顺序、封面和各类海报的展示选项。真实帖子仍由各模块决定是否可读、返回哪些字段。禁止配置任意跳转、模板代码、用户身份、二维码图片或替换公开内容。

| 对象 | 拟开放配置 | 固定边界 |
| --- | --- | --- |
| 品牌预览 | 副标语 1–16 字、简介 1–48 字、首页按钮 1–10 字、主图 | 名称“鲤愿池”。首页使用固定站内路径。微信只读单页仅展示进入小程序的提示 |
| 四个栏目 | 顺序、显示开关、各 1–24 字说明，至少显示一个 | 心愿广场、悄悄话、校园攻略、还愿墙。键、名称及对应入口固定，配置不授予访问权限 |
| 原生卡片 | 通用品牌标题 1–32 字，封面选主图或包内封面 | 内容卡仍取当前公开标题和允许的素材，不把正文写进心愿、故事的原生分享标题 |
| 单图海报 | 品牌、心愿、还愿、悄悄话、任务盒、攻略分别开关。普通心愿与还愿可选公开摘录 | 页脚引导和小程序码固定。开关只影响对应海报的生成，保留原生分享和旧码回流 |

文案按去首尾空白后的 Unicode 码点计长，限定单行纯文本，拒绝控制字符、网址、占位表达式、未知字段、重复键和重复栏目。发布前检查文本及图片，超长或违规定位具体字段。只有普通心愿和还愿的海报拟新增正文摘录，未经确认前默认关闭。静态图片离开小程序后无法撤回，生成前需能预览实际入画内容。

## Go 模块与权限

| 代码落点 | 职责 |
| --- | --- |
| `internal/modules/collectionevent/share_config.go`、`share_publish.go`、`share_media.go`（拟增） | 沿用[首图发布](../../../liyuanci-backend-go/internal/modules/collectionevent/hero.go)的素材与命令依赖。分别处理配置读写、发布历史与回滚、品牌真码与公开图。品牌配置不与首页首图共用数据行 |
| `internal/httpapi/share_config.go`、[攻略路由](../../../liyuanci-backend-go/internal/httpapi/guides.go)、[限流分组](../../../liyuanci-backend-go/internal/httpapi/content_rate.go#L54) | 显式注册下表路由，校验 JSON、请求头和唯一查询参数，映射错误。公开配置、图和全部取码端点纳入读限流，按账号或 IP 分桶，取码另限供应商并发 |
| [服务组装](../../../liyuanci-backend-go/internal/app/services.go#L183)、[路由注册](../../../liyuanci-backend-go/internal/app/routes.go#L153)、[攻略装配](../../../liyuanci-backend-go/internal/app/routes_guides.go) | 从 `d.ShareCodes` 注入取码适配器。将“按场景读取线上开关及版本”的只读函数注入心愿、悄悄话和攻略。各域只读自身公开目标，避免相互导入。组合和独立悄悄话入口都应受同一策略约束 |
| [运营授权](../../../liyuanci-backend-go/internal/modules/adminauth/community_permissions.go)、[数据库权限集合](../../../liyuanci-backend-go/internal/migration/sql/0071_task_box_entries.up.sql#L1) | 拟增 `share_configuration` 供查看、保存草稿、查阅发布历史，`share_history` 只读线上版和发布历史。超管独享授权、发布和回滚。轮播、审核、任务盒权限不自动获得分享权限，新增岗位也不继承投稿收件权 |

读、写及重放均复核当前会话、账号状态和权限。授权变更传账号版本、完整授权集及原因，沿用账号授权审计。管理员文本校验使用运营文案规则与词库，禁止将后台账号冒充学生调用依赖学生身份的检查。

## PostgreSQL 候选结构

在实施时的最新迁移之后追加 SQL，不改历史迁移。下表省略 `public.`。数据库记录运营配置和技术引用，不存用户正文快照、生成的海报、签名地址或凭据。

| 表 | 建议字段、约束和查询 |
| --- | --- |
| `share_config_state`（新） | `id uuid` 主键且限定唯一预置 UUID，迁移初始化一行。草稿 `draft jsonb`、`draft_version bigint` 从 1 开始、基线 `base_revision` 及当前 `live_revision` 均可空且引用发布表，空值对外表示 0。基线不得高于线上版本。用 `updated_at timestamptz` 记录变更。主键锁定即可，无需按状态另建索引 |
| `share_config_releases`（新） | `revision bigint` 正数主键，在状态行锁内按上一版加一。必填 `schema_version`、不可变 `config jsonb`、`published_at timestamptz`、`action_id uuid UNIQUE` 引用审计行。回滚时填 `source_revision` 自引用，必须小于新版本。按主键倒序做游标分页。应用仅有查询和追加权限 |
| 两张表的主图 | 从各自 JSON 的 `hero.image_asset_id` 派生可空 `text` 存储列，引用[不可变图片版本](../../../liyuanci-backend-go/internal/migration/sql/0059_banner_asset_library.up.sql#L17)。约束 `hero` 只能是内置枚举或非空图片版本之一。删除检查只查状态行的草稿及其线上版，不扫描全部历史。素材目录沿用逻辑删除，历史外键只保留元数据，不保证对象仍可读 |
| [collection_configuration_actions](../../../liyuanci-backend-go/internal/migration/sql/0053_collection_events.up.sql#L91)（复用） | 扩展现有目标类型约束为兼容 `share_config`，保留原枚举。目标 ID 固定为状态行 ID。前后快照记录动作、草稿与线上版本、变更配置、发布或回滚原因和来源版，沿用操作者与时间字段。增加 `(target_id,changed_at DESC,id DESC)` 的分享配置局部索引 |
| [command_receipts](../../../liyuanci-backend-go/internal/migration/sql/0004_execution.up.sql#L3)（复用） | 沿用主体、方法与路径、键摘要的唯一作用域。三类命令设 `RetainReceipt`，`result_ref` 指向该次审计 UUID。重放从审计结果还原原提交版本，再由管理端刷新当前状态，避免把后续版本误报为本次结果 |

数据库检查 JSON 对象类型、四个栏目、非空且互斥的主图字段、合法版号，强制拒绝字段缺失产生的空判断。应用再校验枚举、字符上限、栏目唯一性及开关组合。新表按工程规则补 RLS、最小授权、中文对象注释、`internal/entity` 独立模型及[迁移模型注册](../../../liyuanci-backend-go/internal/migration/models.go)。图片逻辑删除与分享绑定要共用目录锁。混合部署期间旧实例尚不能识别分享引用，禁止开启自定义素材绑定。

## 草稿、发布和并发

| 动作 | 前置条件 | 事务结果 |
| --- | --- | --- |
| 初始化或读取 | 未发布时 `revision=0` | 使用随版本提供的默认值，草稿与默认值一致，历史为空。公开读取只取当前线上快照 |
| 保存或比对后重存 | 草稿、线上两个期望版本均匹配。若原基线过时，须明确携带 `rebase_from` 等于旧基线 | 更新草稿，草稿版本加一，基线设为当前线上版。其他读者仍读原发布版 |
| 发布 | 超管、双版本匹配、基线等于线上版，首次发布或有实际差异 | 新增线上版，将草稿基线指向新版，草稿版本加一。品牌、原生卡和六类海报设置一次切换 |
| 回滚 | 超管比对后确认，目标为较早的有效发布版，双版本匹配，按当前规则重验来源版 | 复制历史快照生成新版本，保留全部历史。无未发修改则同步草稿并递增草稿版本。有未发修改则保留草稿及其版本和旧基线，`stale=true`，需比对重存后发布 |

按[命令引擎](../../../liyuanci-backend-go/internal/execution/command/engine.go#L272)先授权，再找同键回执。保存走 `AdminPermission`，发布和回滚走 `AllowedRoles=[super_admin]`。新请求先按[首图预检流程](../../../liyuanci-backend-go/internal/modules/collectionevent/hero.go#L169)读候选快照，事务外检查素材和文案。正式写事务再次校验权限及回执，按管理员、素材目录（多个按 ID 排序）、配置行顺序加锁，锁内复核候选版本、对象绑定与可用性。版本比较放在 `Apply` 内，避免已成功重放被新版本拒绝。

同一事务顺序为追加审计、写发布版（仅发布和回滚）、更新状态、写命令回执。扩展[审计写入](../../../liyuanci-backend-go/internal/modules/collectionevent/events.go#L165)使其返回审计 UUID。任何一步失败则全部回滚。预检失败仍先核实并发提交的同键回执。超时、响应丢失时锁定原请求核实，不另发新命令。

## 接口示例

下表统一省略 `/api/v1`。管理接口使用后台会话，写入带 `Idempotency-Key`。发布、回滚原因限 1–100 字。成功沿用[通用封装](../../../liyuanci-backend-go/internal/httpapi/admin.go#L275)，配置与取码返回 `Cache-Control: no-store`。图片读取直接返回校验后的图片字节。

| 拟新增接口 | 主要输入与结果 |
| --- | --- |
| `GET /admin/share-config` | 线上版、调用者权限、允许查看的草稿及版本。只读岗不返回草稿 |
| `PUT /admin/share-config/draft` | `expected_version` 对应草稿版本，`expected_revision` 对应比对过的线上版，另传完整 `config`。保存后草稿版本递增 |
| `POST /admin/share-config/publish` | 合成请求 `{"expected_version":9,"expected_revision":6,"reason":"更新校园分享介绍"}`，成功产生线上第 7 版 |
| `GET /admin/share-config/history` | `limit` 默认 20、最大 50，`cursor` 绑定操作者与查询范围。按版本倒序分页，返回 `items,next_cursor`，每项含版本、操作人、时间、原因、变更项及可恢复状态 |
| `GET /admin/share-config/history/:revision` | 读取不可变配置用于比对，返回历史版本、来源版和素材有效性。历史查询权限不授予私有图预览权限 |
| `POST /admin/share-config/rollback` | 合成请求 `{"expected_version":10,"expected_revision":7,"source_revision":5,"reason":"恢复上一期品牌介绍"}`，成功产生第 8 版 |
| `GET /share-config` | 只下发已发布、无账号关联的公开配置。无运营历史、草稿或内部对象路径 |

发布成功的合成 HTTP 200 响应如下。保存、回滚分别返回 `action=save_draft` 和 `action=rollback`，回滚另有 `source_revision`。管理读取另带 `published`、`capabilities`，编辑岗可见 `draft` 和基线版本。写入请求超时后使用原身份、路径、方法、载荷与键核实，未确认前锁定本次提交。

```json
{
  "code": 0, "message": "成功", "request_id": "demo-publish",
  "data": {
    "action": "publish", "draft_version": 10, "revision": 7,
    "base_revision": 7, "stale": false
  }
}
```

以下为第 7 版公开读取的合成 `data`。栏目数组顺序即展示顺序。与首次发布默认值一致，摘录关闭。两项均改为 `true` 并发布后，新生成的心愿、还愿海报才可在允许范围内显示摘录。

```json
{
  "schema": 1, "revision": 7,
  "slogan": "在校园里，遇见同路人",
  "intro": "找个搭子、说说心事，读一篇同学写的校园攻略。",
  "home_label": "进入鲤愿池",
  "hero": {"builtin": "pond"},
  "native_title": "鲤愿池 · 在校园里，遇见同路人",
  "native_cover": "hero",
  "sections": [
    {"key":"wish","enabled":true,"description":"找搭子、发心愿，回应同学的期待"},
    {"key":"whisper","enabled":true,"description":"说说心事，给彼此一个抱抱"},
    {"key":"guide","enabled":true,"description":"看同学整理的生活与学习经验"},
    {"key":"story","enabled":true,"description":"读一读心愿实现后的故事"}
  ],
  "posters": {"brand":true,"wish":true,"story":true,"whisper":true,"box":true,"guide":true},
  "excerpts": {"wish":false,"story":false}
}
```

自定义图对外返回 `hero={"image_asset_id":"59a00000-0000-4000-8000-000000000019"}`，由客户端拼固定同源路径。`native_cover` 只接受 `hero` 或 `builtin`。禁用栏目的文案不下发到公开端，仅保留键和关闭状态。

## 素材和冷启动

1. 主图二选一。包内图用 `pond` 或 `pavilion`。自定义图绑定已审不可变的 `image_asset_id`，换图须显式改绑。选库、上传和后台原图预览另需 `banner_configuration` 或超管。沿用[轮播素材](../../contracts/community-optimization.v2.md#轮播素材与删除)及[直传与中转](../../contracts/media-upload.v1.md)，允许 JPEG、PNG，原图大于 2 KiB 且不超过 4 MiB，规范化后不超过 4 MiB，长宽均至少 21 像素且总像素不超过 16,777,216。校验真实字节、类型、对象版本、扫描结果和实际裁切效果，禁止以外链代替素材或在图中夹带引流二维码。
2. [现有公开取图](../../../liyuanci-backend-go/internal/modules/collectionevent/asset_images.go#L255)只认预置图、已上线轮播或固定首图。拟新增 `GET /share-config/images/:image_asset_id?revision=7`，只允许当前发布版绑定的已审图片。事务外先验证对象，事务内按素材目录、分享配置顺序加锁复核。草稿和线上引用均阻止删除，素材详情用独立 `share_references` 列出，历史记录不永久占用素材。绑定或删除冲突返回 409。
3. [原路由品牌预览](../../../liyuanci-miniprogram-uniapp/src/utils/weixin-page-share.ts#L27)配合[应用前台判断](../../../liyuanci-miniprogram-uniapp/src/App.vue#L103)，只读本地品牌数据。在正常小程序前台刷新公开配置，整套验证通过才切换本地版本，按 API 来源、AppID、环境和结构版本隔离。仅可保存非敏感品牌文本、包内素材键与展示开关。自定义图仅本次正常运行预取并临时使用，品牌冷启动使用包内图。首次启动、配置过期（建议 24 小时）、损坏、版本不兼容均用包内默认。
4. `brandShare=1` 预览不初始化来源页，不发配置、图片、字典、登录、轮询、取码或统计请求。只读单页不生成海报。用户进入完整小程序后再刷新。**零请求冷启动无法保证立即看到新文案或自定义图**。如需首次打开即展示指定运营图，可随新小程序包更新默认素材。海报生成时须在线重查最新配置，不能靠旧开关继续生成。

## 海报生成与扫码

复用[取码适配器](../../../liyuanci-backend-go/internal/adapters/gateway/wechat_codes.go#L49)及[微信图片菜单](../../../liyuanci-miniprogram-uniapp/src/utils/share-poster.ts#L127)。所有取码接口只接收单个 `env_version=develop|trial|release`，服务端校验可用环境并固定目标页和 32 位十六进制场景值。客户端不提交路由、账号、正文或二维码内容。攻略和品牌须扩展现有三页白名单。新接口复用限流、无缓存响应、供应商凭据和 PNG 校验。

| 场景 | 取码和回流 | 海报可补充的信息 |
| --- | --- | --- |
| 心愿、任务盒、还愿 | [现有引用](../../contracts/content-share.v0.2.1-r1.md)。普通会话取码。心愿和任务盒同走 `wish`，还愿走 `story`。码中仅放去连字符的引用 UUID，回原详情解析 | 普通心愿可展示校区、类别、话题、报答、截止时间和允许的摘录。还愿使用公开标签、故事发布时间和允许的故事摘录，禁止借用原心愿图及计数。任务盒只取公开标题、开启时间和阶段邀请语，海报按阶段加固定规则说明，不读任务卡正文 |
| 悄悄话 | `GET /whispers/posts/:post_id/share-code` 改为普通会话可取码，取码前后复核 `content_version`，扫码按帖 ID 读取 | 公开标题、最多 60 个可见字符的已审摘要、适用提示、按暖评开关提供的阅读引导，保持匿名，不延伸到个人资料 |
| 校园攻略 | 拟增 `GET /guides/:id/share-code`，允许游客获取。返回 `image_base64` 和 `public_revision`。场景值为攻略 UUID 去连字符，扩展[原页参数解析](../../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L263)，按分享入口重读 | 公开标题、分类、首图、阅读与收藏提示。遵守[攻略取图规则](../../contracts/community-optimization.v8.md#配图与取图权限)，不加摘要、源文或第二张替补图 |
| 品牌 | 拟增 `GET /brand/share-code`，普通小程序中允许游客获取。服务端按 AppID、环境、固定首页和专用固定场景复用真码，返回 `image_base64` 和配置 `revision`。扫码进入干净首页，沿用 `fromShare=1` 语义 | 品牌介绍、可见栏目和扫码引导。无来源页参数和分享人标识 |

### 取码与版本校验

1. 新客户端先读取线上配置及目标的当前公开版。取码采用 `X-Share-Config-Revision` 传配置版号，另用 `X-Share-Content-Version` 传内容版号（攻略为 `public_revision`，品牌省略）。新端点要求相应版本，旧端点只在成套携带时使用新版校验，不改变唯一查询参数规则。缺项、重复头或版号非法返回 400。
2. 服务端在取码前、供应商响应后各读一次新快照。按上表复核会话和当前公开资格，由心愿实际所属期次区分 `box` 与 `wish`，再核对开关、配置与目标版本。攻略使用[公开投影](../../../liyuanci-backend-go/internal/modules/guide/public.go#L47)检查作者、当前获批版和可见性。攻略与品牌取码仅在收到令牌时调用[会话复核](../../../liyuanci-backend-go/internal/modules/studentauth/repository.go#L91)及[账号限制检查](../../../liyuanci-backend-go/internal/execution/command/locks.go#L364)，通过应用层注入。外部取码不占数据库事务。品牌码只可缓存码图本身，命中也要复核会话、开关和配置。内容码不跨请求缓存。配置读取故障时暂停取码。
3. 新版响应在 `data` 中返回 `revision`、`image_base64` 及适用的 `content_version` 或 `public_revision`。例如攻略取码的结构为 `{"revision":7,"public_revision":3,"image_base64":"<PNG 的 Base64，此处省略>"}`。未传新版头的旧请求保留原响应字段，也受取码开关与前后复核约束。场景关闭时不返回码图，保留原生分享、原引用解析和已有扫码入口。
4. 小程序校验当前页面、会话代次和返回版本后合成单张 PNG。交给微信前重读配置和公开目标。心愿、故事沿用同一引用复核类型、ID、正文版本、标签、任务盒阶段与入画字段。攻略首图 404 先隔离旧图文并重读，原版仍可见才允许无图排版。换版、撤权、离页、超时和旧回调不得沿用旧图。直接调图片菜单不预先申请相册权限，保存时另行授权。无真码保留原生分享与重试，不用品牌码替代内容码。
5. 校验只能保证最后一次读取时有效。切换后无法撤销已交给微信的图片、用户相册副本或旧包先前收到的字节。摘录开关约束新版客户端排版，公开详情仍按原权限返回正文，不能据此承诺阻止用户截图或改图。扫码始终重读当前可见版。

### 失败处理

合成冲突响应为 HTTP 409，`{"code":409,"error_code":"VERSION_CONFLICT","message":"版本已变化，请重新读取","request_id":"demo-conflict"}`。不在错误中附带旧目标正文、账号或供应商原始响应。

| HTTP 和错误码 | 调用方动作 |
| --- | --- |
| 400 `VALIDATION_FAILED` | 指明错误字段，修改后作为新请求提交。校验失败不写入 |
| 401 `UNAUTHENTICATED`、403 `FORBIDDEN` | 401 处理缺失或无效会话，403 提示账号或岗位受限。清空受限数据和预览，换号后不得自动重放。分享失败不引导学生认证 |
| 404 `NOT_FOUND` | 目标下架、隐藏、撤回或已失效，清空公开内容。单图失效按所属目标重读 |
| 409 `VERSION_CONFLICT`、`STATE_CONFLICT`、`BANNER_IMAGE_INVALID` | 版本变化先读取当前值并人工比对。无差异、素材失效或删除冲突时调整配置。海报换版后重新生成 |
| 409 `IDEMPOTENCY_CONFLICT`、`SHARE_POSTER_DISABLED`（拟增） | 同键异载荷时停止改写并核实原命令。开关关闭时清除未发海报、保留原生分享 |
| 429 `RATE_LIMITED`、503 `DEPENDENCY_UNAVAILABLE`、异常中断 | 按 `Retry-After` 或退避重试读取。写入结果不明时只核实原请求，无法确认前不展示已发布 |

## 契约影响和旧版兼容

- [心愿分享旧需求](../../requirements/wish-share-admin-ui-2026-12-03.md#L14)中的“分享进入认证”和[悄悄话旧要求](../../requirements/feedback-identity-whispers-2026-12-08.md#L33)中的“登录且学生认证有效”由本次用户指令替代。其他动作和公开内容边界继续沿用。普通会话要求与[创建引用](../../contracts/openapi.v0.2.1.json#L12452)、[心愿故事取码](../../contracts/content-share.v0.2.1-r1.md)一致，创建引用路径、幂等键、公开解析、旧码场景格式保持兼容。
- 实施前另发分享增量契约，明确悄悄话帖码由“已认证”放宽为“普通会话”，补上攻略、品牌游客取码、配置读写和管理授权、版本协商及错误码。延续[任务盒](../../contracts/task-box.v1.md)、[攻略](../../contracts/community-optimization.v8.md)、[公开提示](../../contracts/reviewed-content-notices.v2.md)的字段限制，提出[素材引用](../../contracts/community-optimization.v2.md)增量。无需更改学生认证接口、发帖策略或通用命令访问级别。
- 服务端改完后，旧包仍可能在本地拦截未认证用户，须更新小程序才能消除旧提示。新版连接旧后端时，悄悄话帖码仍可能返回 403。此时停止生成、保留可用的原生分享并提示暂不可用，不转去学生认证，不自动匿名重试。原生转发、扫码打开和图片取码三条链路分别测试。

## 上线顺序、回退与监控

1. 先冻结增量契约与合成样例，在隔离测试库演练向前迁移、旧接口读取及权限检查。上线时先迁移，再更新所有提供 API 的实例。首次保留原有取码能力和原生卡，新增功能按实际后端能力开放。没有真码依赖或策略装配时拒绝相应新取码。
2. [旧管理端](../../../liyuanci-admin-vue/src/types/admin.ts)拒绝未知授权，[旧素材解析](../../../liyuanci-admin-vue/src/services/event-operations.ts#L194)只认两类引用。先兼容权限解析及独立的分享引用，再开放授权和发布。新小程序携带新版头，旧包保留旧卡、旧路由和原始响应。未识别配置或响应不含请求版本时保留原生分享，停止按新模板出图。
3. 发布异常时先关闭受影响海报，或将可用历史配置重新发布。程序需回退时先停配置写入、新授权变更和素材删除，保留能校验取码开关及素材引用的兼容服务。回退到无此逻辑的服务前在入口禁用取码及相关写入。保留已发布数据、审计、授权和回执，不自动执行破坏性降级。恢复后核对线上版本、草稿基线、素材及旧码回流。
4. 按场景和结果统计取码次数、延迟、供应商错误、限流、换版丢弃、发布冲突及素材不可用。监测连续 503、真码失败突增和发布后回流错误。排查时使用请求标识、操作、结果与耗时。[分享引用](../../../liyuanci-backend-go/internal/entity/share.go)和[浏览事件](../../../liyuanci-backend-go/internal/contentquery/stats.go#L61)无送达回执。生成、调起菜单、保存与明确扫码打开若需统计，应另行约定匿名事件。无渠道标识归为未知，不推断实际送达、独立人数或转化，不记个人轨迹、内容、链接、码值及图片。

## 实施验收用例

| 复现条件 | 必须验证的结果 |
| --- | --- |
| [悄悄话 HTTP 集成测试](../../../liyuanci-backend-go/internal/app/local_postgres_test.go#L371)扩展四种分享者认证状态，固定同一条可读公开帖 | 四种普通会话都返回 200，原帖页、场景与内容版本相同。游客和过期会话 401，禁言、封禁 403，目标失效 404。首次拒绝不调用供应商，供应商等待期间撤权不返回码图 |
| [心愿与还愿 HTTP 测试](../../../liyuanci-backend-go/internal/modules/moderation/story_integration_test.go#L1094)、[任务盒集成测试](../../../liyuanci-backend-go/internal/modules/wish/task_box_wish_test.go#L135)用未认证非作者回归 | 创建 201、同键重放同引用、匿名解析和普通会话取码 200。分享者认证状态改变不影响结果。作者失去公开资格仍拦截，应愿按自身条件校验，未开盒正文不可读 |
| 新增攻略、品牌 HTTP 取码用例，并复测悄悄话广场和已下载文件 | 无令牌与四种普通会话均可取码，非法令牌 401、受限令牌 403，游客限流生效。广场好友转发、资料文件本地转发均无新增门槛 |
| [原生分享测试](../../../liyuanci-miniprogram-uniapp/tests/content-share.test.ts#L76)、[心愿动作](../../../liyuanci-miniprogram-uniapp/tests/wish-detail.test.ts#L489)、[故事墙](../../../liyuanci-miniprogram-uniapp/tests/story-wall.test.ts)、[悄悄话](../../../liyuanci-miniprogram-uniapp/tests/whisper-share.test.ts) | 将旧的“审核中退回品牌”断言改为普通会话保留目标。覆盖任务盒两个入口、游客登录续接、四种状态的好友卡、适用朋友圈、海报、拒绝相册及换号。分享全程无认证页面、轮询或认证回跳。原有应愿认证测试仍通过 |
| 新库首次读取，两个编辑基于相同版本同时保存 | 默认第 0 版、无发布记录。一次成功、一次 409，重读只有胜出草稿，线上不变 |
| 发布成功但断线，另一人又发布新版，首次操作者重放 | 只返回首次提交的版本，历史、审计和回执各一次。同键改载荷 409，撤权后重放 403 |
| 强制审计插入失败或写回执失败，随后重试 | 草稿、线上指针、发布记录均无部分写入。恢复后只成功一次 |
| 线上第 7 版有未发草稿，回滚至第 5 版 | 新增第 8 版。草稿原样保留并过时，发布被拒，人工比对重存后才能发布。第 5 版素材失效则保持第 7 版 |
| 素材删除与发布并发，上传替换后重放旧请求 | 绑定与删除不能同时成功。已绑定版本不随素材目录换图改变。失效对象不返回任意地址 |
| 模拟取码延迟，在等待时关闭场景、撤回帖子、改稿或换号 | 分别拒绝或丢弃旧图，旧请求也不能新取码。另测仅关任务盒不影响普通心愿，扫码仍按真实权限打开 |
| 冷启动、失效缓存、错误环境、缺图、长文、旧包与新版并存 | 品牌预览业务请求为零。真机核对开发、体验、正式环境码去向。双账号实测原生卡、单图转发、取消、拒绝相册、扫码与原帖撤回后重读 |

以上属于待执行验收。实现时分别记录 Go 单测、真实 PostgreSQL 并发与回滚验证、供应商测试、微信开发者工具及真机结果。
