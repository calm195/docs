# 攻略 Markdown 与正文插图增量契约草案

2026-12-13 · 攻略首次上线的三端接口 · [开发计划](../design/community-optimization-2026-12-10/guide-markdown.md) · [三端共享样例](community-optimization.v8.examples.json)

路径相对 `/api/v1`。沿用 [v1](community-optimization.v1.md) 至 [v5](community-optimization.v5.md) 的权限、信封、幂等和未列字段，保留 [v6 自动审核](community-optimization.v6.md) 与 [v7 作者双版本](community-optimization.v7.md)。本稿只替换攻略正文和下列投影。攻略首次上线只存一种 Markdown，不设格式开关、历史迁移或旧包兼容。评论仍是纯文字。

## 正文与渲染块

`title` 是单行纯文字，裁去两端 Unicode White_Space 和 BOM，标题内部不接受制表符。`category` 仍取 `life,competition,innovation,food,travel,other` 之一。`body` 将 CRLF 和单独 CR 统一为 LF，保留首尾空格、缩进、尾部换行及连续空行。禁止对整个正文或单行调用 `trim`。使用有效 Unicode。正文允许换行和文字内的制表符，其余控制字符及 U+2028、U+2029 无效。

按 LF 分行，每行对应 `body_blocks` 中一块，行尾 LF 产生末尾空块。空串是唯一例外，返回 `[]`。仅含空格的行是保留原空格的段落。以下前缀均从第一个字符起，标记后恰好消耗一个 ASCII 空格，余下空格归文字。

| 规范源文 | 块的必填字段 |
| --- | --- |
| 空行 | `type=blank` |
| 普通文字 | `type=paragraph,spans` |
| `## ` 或 `### ` 加文字 | `type=heading,level,spans`，`level` 为 2 或 3 |
| `> ` 加文字 | `type=quote,spans` |
| `- ` 加文字 | `type=list_item,ordered=false,spans` |
| `1. `、`2. ` 依次加文字 | `type=list_item,ordered=true,number,spans`，连续步骤从整数 1 逐项递增，遇其他块重新起算 |
| `![说明](guide-image:图片ID)` 独占一行 | `type=image,image_id,caption`，说明为解转义后的单行纯文字，未填为 `""` |

- `spans` 为有序的 `{text:string,bold:boolean}` 数组。仅 `**文字**` 产生加粗，不嵌套、不跨行。合并相邻同样式片段，去掉空片段。标记后的文字未填可暂存为 `spans: []`。步骤数字无前导零。图片 ID 是带连字符、非全零的小写 UUID，必须在本版 `image_ids` 内。
- 普通输入、粘贴和图注一律按文字逐字符编码。下列 ASCII 字符在文字中各前置一个反斜线，反斜线本身也转义。唯有排版命令生成上述标记，图片目标不参与文字转义。回填时解一次，重存时编码一次。

```text
\ * # > - + . ! [ ] ( ) ` _ < | ~
```

- 例子见样例中的 `literal`。未转义的保留符、未知转义、未闭合加粗、跳号、嵌套、外链、HTML、行内图片或非本协议目标均拒绝。粘贴的纯文字即使看起来像图片也只显示文字。富文本中的外图、脚本、样式、跳转行为不得导入或请求。只用固定组件显示白名单字段，不运行通用 HTML 渲染。

**容量限制**　按 Unicode 码点计，规范标题最多 120，规范正文最多 12 000，含转义、引用和 LF。单处解码后图注最多 120。正文最多 500 块，含空块，最多 30 处插图，重复引用逐处计。达到上限允许保存，超过时定位首个超限点，保留输入供修改。每稿最多 **10 张不同配图**、单图 4 MiB 和像素限制沿用 [v3](community-optimization.v3.md)。

## 请求与返回

`POST /me/guides` 传 `{title,category,body,image_ids}`，`PUT /me/guides/:id/draft` 再传 `expected_version`。`image_ids` 是完整、有序、无重复的本人图片 ID 数组。无图也传 `[]`。仅保存源文、标题、分类及有序清单，服务端从同一版本派生块、摘要和权限。写入拒收客户端自报的块、审核结论或地址。

| 接口或对象 | 本稿约定的字段和省略规则 |
| --- | --- |
| `GET /me/guides` 每项 | 作者状态和当前稿 `excerpt`。省略 `body,body_blocks`、快照和命令结果。 |
| `GET /me/guides/:id` | 作者状态及当前稿 `body,body_blocks`。仅待审时增加 `submission_snapshot`。有获批版时同时增加 `public_snapshot,public_visible`，运营隐藏仍返回获批版且可见位为 `false`。首稿省略后二者。非待审三个字段全省略。 |
| 作者每份快照 | `revision,title,category,body,body_blocks,image_ids,images`，不含 `attempt_id` 或送审资格。首稿无公开版时不造空对象。 |
| 创建和保存回执 | 作者状态及当前稿 `body,saved_version`。创建 HTTP 201，更新 HTTP 200。 |
| `POST /me/guides/:id/submissions` 及 `…/submissions/:attempt/withdraw` | 传 `{expected_version}`。返回作者状态、当前稿 `body` 和原请求对应的 `command_attempt`。全部作者写回执省略快照、`public_visible,body_blocks,excerpt`。进入待审后重读作者详情。 |
| `DELETE /me/guides/:id` | 传 `{expected_version}`，回执只保留 `id,version,status=deleted`。 |
| `GET /guides`、`/guides/recommendations`，`GET /guides/:id` 及分享 | 卡片按当前公开版返回标题、`public_revision` 及可选 `cover`，只搜标题。详情追加 `body_blocks,image_ids,images`。`cover` 仅取本版原清单首项且必须可用，缺图省略，禁止以第二张补位。卡片无清单，由后端确定首项，页面按 `cover.id`、攻略 ID 和规格校验地址。无源文、摘要、尝试 ID 或作者动作。 |
| `GET /me/favorites?kind=guide` | `items[].content` 只取当前可见获批版的 `title,excerpt`。不可见时 `available=false,content=null`。 |
| `GET /admin/guide-reviews` | 列表 `id` 为任务尝试 ID，`guide_id` 为攻略 ID，`version` 为任务版。无稿件图文，保留标题、状态和可选 `automatic`。 |
| `GET /admin/guide-reviews/:attempt` 及 `POST …/:attempt/decision` 回执 | 列表字段及 `submission,public`。无公开版时 `public=null`。每栏独立返回 `attempt_id,revision,title,category,body_blocks,image_ids,images`。送审栏 `attempt_id` 必须等于任务 `id`，对照栏取本次读取时的获批尝试。驳回时带 `rejection_reason`。审核投影不含 `public_visible`，不据此推断是否隐藏。 |
| `GET /admin/guide-governance/:id` | `id,version,hidden,first_published_at,public_revision,title,category,body_blocks,image_ids,images`。含已下架的获批版。管理列表、可见性回执及后台推荐均不返回正文、清单或审核快照。 |

作者状态含 `id,title,category,status,version,image_ids,images,can_submit,submit_blockers,submissions_paused,can_edit,can_withdraw,can_delete,updated_at`，有值时保留 `attempt_id,public_revision,rejection_reason`。作者顶层 `attempt_id` 指当前关联尝试，仅供状态比对及撤回。只有管理端审核两栏各带取图用的 `attempt_id`。版号与 `revision` 均为正整数，不互相代用。未列出的新增图文字段省略。所有带图文的投影无图时显式返回 `image_ids: [], images: []`，省略封面。

## 配图与取图权限

按 `image_ids` 第一项确定封面，未引用的图按清单顺序追加文末。`images` 只提供本版授权资源，常规项含 `id,status,thumbnail_url,preview_url,original_url`。客户端按 ID 对应，不能用返回数组下标猜缺图或改换封面。每次引用靠 `block_index` 定位并独立保存图注。点图按 ID 找到去重清单的原序号。两版各标封面与原序号。正文 B、A、B 只有两种资源，两处 B 可有不同说明。

| 用途 | 地址必须完整匹配 |
| --- | --- |
| 本人编辑、上传回执和作者双版 | `/api/v1/guide-images/:image_id/:variant`，本人会话，无查询参数。 |
| 公开、分享和封面 | 同一路径只带 `?guide_id=:id`。逐次核对当前可见获批版。 |
| `review_operator` 或超管审核 | 同一路径只带 `?attempt_id=:本栏尝试ID`。按该次快照核对归属。 |
| `crisis_operator` 或超管治理 | `/api/v1/admin/guide-governance/:id/images/:image_id/:variant`，无查询参数。仅 `preview,original`。返回项按 [v2](community-optimization.v2.md) 含 `id,position,preview_url,original_url`。 |

前三类规格仅限 `thumbnail,preview,original`，URL 字段和规格一一对应。先按授权 API 来源、身份、本版清单、ID、规格与作用域逐字校验相对路径。错栏、错图、外站、额外参数或异常编码均零请求。服务端每次独立复核，单有推荐权限不能审核或治理。换号、失权、换稿或换栏后作废旧请求与缓存，同图只在本次同一授权版本内复用。无权时清空内容。

审核页面必须将每个地址与本栏尝试 ID 比对，即便两份快照都用同一张图。服务端不知道画面中的栏位，只核请求身份、指定尝试、有效攻略和图片归属。共享图对两次有权读取的尝试均可用，独有图传另一尝试时不可用。仍有审核权限可按有效历史尝试查阅当次快照，已删除或作者已注销时不可读。换版后公开和治理路径不能再取旧版独有图。隐藏后公开路径失效，有权的作者、审核和治理仍可按各自范围查看。

治理可跳过失效资源，但 `image_ids` 保持原序，`images[].position` 指向原清单。缺图和解码失败原位标记，仍允许有权人员按 `PUT /admin/guide-governance/:id/visibility` 提交 `{hidden:true,expected_version,reason}` 下架。不得为缺图借用其他地址。

详情已知的单图缺失与取图返回 404 分开处理。后者可能意味着整篇已失效。两端先隔离旧图文并暂停相关新决定和下架，按原权限重读所属详情。对象有效、同版次则按该栏单图缺失处理，不反复自动发起失败的图片请求。版本变化丢弃旧结果并重载。详情 404、失权或注销立即清空，重读失败继续禁止操作并提供重试。迟到响应仅能影响发起时的同一任务和加载批次。

## 保存、核实和续送

1. 选图中或上传未获 ID 时等待，上传失败后重试或明确移除，不能过滤掉未完成项再保存。取得本人 ID 后允许保存检测中、失败或未通过的图并标记状态。读取最后一次输入，一次冻结会话、稿件或新建表单标识、编辑窗口标识、保存意图、标题、分类、规范正文及有序清单。迟到的上传不能修改已冻结请求。窗口标识和意图只用于本地恢复，不进 API。每个窗口按操作阶段与命令键分别存取待核实记录。
2. 在同一事务绑定原稿 ID 和本次 `saved_version` 到命令回执，可复用 [SetResultVersion](../../liyuanci-backend-go/internal/execution/command/types.go#L300)。创建为 1，更新为 `expected_version + 1`。重放复核当前权限，返回原 `saved_version` 和现在的 `version` 及当前稿件。已删返回 404，不重建。保存、送审、撤回及审核各用独立 `Idempotency-Key`，结果未知仅用同主体、方法、路径、原键和原载荷核实。
3. 仅在原操作明确要求送审、同一前台会话和编辑未变、稿件 ID 对应、`saved_version = version` 且符合本次预期、四项规范内容逐项相同、冻结时和回执中的图片均完整可用、`can_submit=true` 且阻断数组为空时，才可用 `saved_version` 续送一次。新建时先将回执 ID 绑定原表单。核实同一操作不得生成第二个送审键。仅保存、检测后来完成或页面重新进入都不自动送审。
4. 甲保存 v2 后乙改为 v3，即使只换封面、图注或内容已改回，也保留甲稿并提示对照。不得拿 v3 更新甲的编辑基线或送审。缺字段或回执矛盾时停止续送，保留原键。送审回执的 `command_attempt.id,status,automatic?` 追踪原尝试，顶层状态反映当前稿，原尝试已结束时不可把新任务视作该次成功结果。
5. 同一份详情或回执中，稿件、快照、当前及原尝试按一致的读取时点组装，含命令重放。可在只读快照中一次投影，写事务内按既有锁序先锁攻略后重读尝试。若仍是同一尝试，不能混用审批前的尝试与审批后的稿件。不同尝试可以有不同状态，按各自 ID 解释。

## 送审与审核

- 同一块内按原顺序直接拼接 `spans[].text`。正文有效性只看段落、标题块、列表项和引用的文字。送审要求标题和正文各至少有一个可见码点，建议判为 Unicode 字母、数字、标点或符号，剔除默认可忽略字符及 U+2800。标题或正文空缺、空列表、孤立零宽字符、仅图片及图注均可暂存。块数、图注字数和摘要不决定正文有效性。
- 摘要只用非图片块的文字，块间换行，连续 Unicode 空白折叠为一个空格，去两端空白后取前 120 个码点，不加省略号。无有效文字时 `excerpt=""`。作者列表用当前稿，收藏的两条读取路径均用当前公开版。
- 词库与微信均检测规范标题和全文。全文逐块按顺序取文字或本处图注，空块取空串，以 LF 拼接，不能只取摘要或首处图注。排版标记、编号、资源 ID 和取图地址不进入检测或摘要。长文沿用[共享时间预算及重叠分段](../../liyuanci-backend-go/internal/app/wechat_content.go#L20)，任一段异常不得自动通过。
- 送审时重新校验版本、资格、正文和全部图片，含文末图。以同一事务冻结标题、分类、正文及清单。按 v6，微信全通过、词库无命中、全部图片 `ready` 且自动检测能力齐备才自动批准，返回 `published` 与 `command_attempt.status=approved,automatic=true`。命中或要求复核走人工队列，缺少自动检测能力沿用人工路径，明确违规或依赖异常保留草稿和旧公开版。通过才切换整份公开内容，撤回或驳回可续编。隐藏与互动归属不变。
- 人工决定传 `{decision,reason,expected_version}`，使用任务版。按钮和提交函数都核对当前待审任务、版本、送审栏块结构、清单及每张预览图的实际解码成功状态，含文末图。无图直接满足图片条件。缺图、加载中或解码失败时禁止新发通过请求，允许重试，不自动驳回。公开对照栏单独失败应标明，建议不阻断完整送审栏。换任务重置，已发决定丢回执仍可原键核实。服务端批准时独立复核任务、版本、快照和全部图片。自动审核不依赖浏览器解码。
- 人工决定仅在成功信封、数据结构、`id = submission.attempt_id = 请求任务`、`guide_id` 与目标一致、任务 `version = expected_version + 1` 且决定终态匹配时确认。通过对应 `approved`，驳回对应 `rejected` 且 `rejection_reason` 与请求原因去首尾空白后相同。人工回执不得标自动。已通过时 `public` 可与送审栏相同，后续换版再核实也可不同。不得用当前获批版判断原命令是否成功。空回执、错任务、版本或结论异常时不提示成功，不清原键。核实仍校验权限，禁止以核实为由新发另一决定。

## 阻断原因与错误

作者投影必返 `submit_blockers` 数组，每项含 `error_code` 和适用的位置。`can_submit` 当且仅当数组为空。按下表前五行从上到下列出当前已知原因，同类按块或配图原序排列。送审时服务端重查，先核权限和版本，再按同一顺序返回首个阻断。此字段不预判第三方检测结论。客户端缺字段、未知原因或两字段矛盾时停止续送。

| HTTP 与业务码 | 处理 |
| --- | --- |
| 409 `REVIEW_PENDING` | 已有待审任务，查看或撤回。 |
| 409 `MODE_UNAVAILABLE` | `submissions_paused=true`，等待恢复。 |
| 403 `VERIFICATION_REQUIRED` | 按现行策略完成认证。 |
| 422 `GUIDE_TITLE_REQUIRED`、`GUIDE_BODY_REQUIRED` | 补标题或有效正文。 |
| 409 `GUIDE_IMAGE_INVALID`、`GUIDE_IMAGE_SCANNING`、`GUIDE_IMAGE_FAILED`、`GUIDE_IMAGE_REJECTED` | 不在清单、失效、非本人或不存在统一报第一种，原位更换或移除。`scanning` 等待，`failed` 按原 ID 重试检测，`rejected` 更换或移除。 |
| 400 `GUIDE_MARKDOWN_INVALID`、`GUIDE_IMAGE_TARGET_INVALID`、`GUIDE_IMAGE_LIST_INVALID` | 修正语法、目标写法或清单中的非法、重复 ID。 |
| 422 `GUIDE_TITLE_LIMIT`、`GUIDE_BODY_LIMIT`、`GUIDE_BLOCK_LIMIT`、`GUIDE_CAPTION_LIMIT`、`GUIDE_REFERENCE_LIMIT`、`GUIDE_IMAGE_LIMIT` | 分别缩短标题、正文、块数、图注、插图次数或清单张数。 |
| 409 `VERSION_CONFLICT`、`IDEMPOTENCY_CONFLICT` | 仅版本冲突提示保留本地稿后重读比较。同键异载荷核对原命令。 |
| 422 `CONTENT_VIOLATION`、503 `DEPENDENCY_UNAVAILABLE` | 违规修改内容，依赖异常保留原键核实。401、403 失权及 404 不可见沿用原处理。 |

错误信封在 `code,error_code,message,request_id` 同层按需附 `block_index` 和 `image_position`，两者均从 0 起。前者是规范正文的行号，含空行，后者是本版 `image_ids` 的原位置。图注或引用写法问题指向具体一处。资源整体问题按图报一次，附第一处引用块，文末图只给清单位置。未知位置省略，0 不能省。端上据块序统计同图第几处，展示序号加一。不得返回他人图片信息。命令错误转换、HTTP 信封与两端请求层均保留业务码和位置。

## 样例用法

[共享 JSON](community-optimization.v8.examples.json) 中的用例独立运行，带 `replay_of` 的样例只复用前例服务端首次写入成功的状态，首次响应在到达客户端前丢失，未执行前例的客户端续送断言。各分支从此状态独立开始。`before_replay` 表示重放前的变化，无变化时仅在同一前台窗口核实。重放的意图、请求与原键固定，续送次数只计本分支。审核全文、预期次数和本地判定只作断言，不增加 API 字段。

- `documents` 对照本地预览、服务端解析和管理端渲染。`source` 是规范化前源文，`editor_text` 是普通输入。`expect.review_body` 是另配标题送检的全文。
- `projections` 提供接口 `data` 或其中一项。`writes` 的 `key` 对应幂等头，`input` 是请求体，`response` 是完整信封。`errors` 的 `expect` 是错误信封。
- `decisions` 以 `projections.review_revision` 为待审任务，按 `writes` 的格式独立模拟正常决定、核实和错误回执。`expect_confirmed` 表示可向操作员确认结果，未确认须保留原键。对照栏变化仅影响当前展示。
- `limits` 以标题「入馆路线」、分类 `life`、正文「出发」、配图 `[]` 为基础，按用例替换清单和生成字段。将 `repeat` 指定的字符串重复 `count` 次，再加可选的 `prefix,suffix`。
- `access` 校验发图请求次数，`approval` 校验人工通过，`moderation` 校验自动审核。除用例点明的异常外，假定身份、版本和检测条件均满足。定稿前由 M29 验证输入往返，B35 核对长度、块数、授权、版本和长文审核预算，再交给 M30、A35、B36。
