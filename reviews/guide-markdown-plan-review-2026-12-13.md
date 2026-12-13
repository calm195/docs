# 攻略 Markdown 编辑与正文插图交叉评审

2026-12-13 · develop 当前工作区（含未提交文件）· **建议先修订计划，再开展三端联调。** 共 3 项 P1、8 项 P2、2 项 P3。编号按修订点合并，优先级按对作者发布意图和审核结果的影响排序。

三名空白子代理分别独立检查后端与授权、小程序与样式、管理端与三端交付。主审对照源码复核，并用现有小程序页面脚本和模拟响应检查关键时序。本文评审计划与样式，Markdown 尚未开发。正常接口未发现已发生越权取图或错误发布的证据。

**评审依据**　[正文方案](../design/community-optimization-2026-12-10/guide-markdown.md) · [样式原型](../design/community-optimization-2026-12-10/guide-markdown.html) · [总顺序](../plans/README.md#攻略正文排版) · [后端 B35–B37](../development/backend/plan.md#攻略正文排版) · [管理端 A35–A36](../development/admin/plan.md#攻略正文排版) · [小程序 M29–M32](../development/miniprogram/plan.md#攻略正文排版) · [自动审核](../contracts/community-optimization.v6.md) · [作者双版本](../contracts/community-optimization.v7.md) · [攻略管理权限](../contracts/community-optimization.v2.md#L11)

**可保留的设计**　作者无需输入语法。正文按稳定图片 ID 引用本篇配图，最多 10 张不同图片，首张当封面，引用顺序与配图顺序独立。文末只追加未引用图。送审冻结图文，通过后才切换公开版。继续使用单一 Markdown 正文，不增加历史迁移或旧包兼容。原型只承担样式说明。

## P1　先解决误送和误审

### 01　保存回执丢失后，原窗口可能送审另一窗口的新稿

**依据和风险**　[计划第 22、72、93 行](../design/community-optimization-2026-12-10/guide-markdown.md#L22)分别要求核实原稿、同键重试和并发保护。[命令重放](../../liyuanci-backend-go/internal/execution/command/engine.go#L294)会按原引用重新查询，[保存回执](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L251)返回查询时的当前稿。[小程序保存后续送](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L325)只核对 ID 和版本类型，就用返回版本发起送审。甲保存 v2 后响应丢失，乙仅更换配图顺序并保存 v3，甲核实可能送审 v3。符合自动通过条件时可能直接公开。仅保存时也可能把新版本号留给旧表单。

**修订 B35、B36、M31**　回执区分本次实际保存版本与当前版本，可复用[命令结果版本](../../liyuanci-backend-go/internal/execution/command/types.go#L300)。只有稿件、保存版本、规范化标题、分类、Markdown、配图 ID 及顺序都对应同一份冻结请求，才允许继续送审。发现变更时保留甲稿，提示比较差异，禁止拿乙的版本覆盖。

**验收 B37、M32**　同时覆盖首次创建、修改、仅换封面、仅改图注。无并发时原键核实只续送一次。发生上述交错时甲对 v3 的送审和覆盖均为零。已送审回执重放仍区分原尝试与当前状态。

### 02　保存和上传交错时，可能提示已保存或送审缺图稿

**依据和风险**　[插图规则](../design/community-optimization-2026-12-10/guide-markdown.md#L46)区分无 ID 与检测中，但未写等待上传时能否保存。[保存](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L437)过滤尚无 ID 的图，[续送](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L341)却检查此刻的配图。正常前台有[页面操作锁](../../liyuanci-miniprogram-uniapp/src/utils/page-interaction.ts#L67)，切后台会解除。若保存发出后上传完成，就可能用新图的就绪状态放行不含该图的保存版本。

**修订 M29、M31、B36**　明确选图中、上传未获 ID、已获 ID 检测中、可用及失败五类状态。选图或上传未决时等待完成，失败时保留输入并允许重试或明确移除。取得 ID 后可存检测中草稿，未全部可用时不得续送。保存前一次性确定正文、插图位置、配图清单和顺序，续送只核对这份内容。取消、删图、切稿、撤销后的迟到回执不得补回原图。

**验收**　前台、切后台返回、断网后重试各测一次。交换上传和保存响应顺序，再测失败后点保存、十图中最后一张失败。重新打开后核对图片 ID、位置和封面，未完成时无误导性成功提示，无缺图送审。

### 03　审核员能否在送审图缺失或未解码时通过，计划缺少明确判定

**依据和风险**　A35 要求阻止异常结构误审。当前[审核按钮和提交](../../liyuanci-admin-vue/src/views/community/GuideReviewsView.vue#L36)主要依据任务状态，[版本组件](../../liyuanci-admin-vue/src/components/GuideVersionSnapshot.vue#L21)未向审核页转发图片就绪状态。[图片组件](../../liyuanci-admin-vue/src/components/ContentImages.vue#L97)取得图片数据后即报告就绪，浏览器仍可能解码失败。[后端批准](../../liyuanci-backend-go/internal/modules/guide/review.go#L206)复核的是图片检测状态。三者不能互相替代。

**建议 A35、A36、B36**　人工通过前确认本次送审版正文可解析、全部应有图片可用且预览已解码，包含文末配图。无图稿直接满足图片条件。按钮和提交函数共同核对当前任务及版本，换任务重置。加载失败支持重试，不能自动驳回。公开对照栏单独失败应标明缺图，建议仍允许处理完整的送审版。已发出审核命令后丢回执，保留原键核实入口。自动审核继续依照服务端检测结果执行。

**验收**　延迟图、损坏图、未引用图失败、首稿无公开版、同图多处复用、失权和重试均检查实际请求次数。送审内容不完整时通过请求为零，恢复后一次生效。治理端沿用[失效图保留原序号](../../liyuanci-admin-vue/src/views/community/CommunityOperations.spec.ts#L661)，已授权运营仍可查看及下架，失权时清空。

## P2　补齐三端交接与边界

| 编号与任务 | 遗漏或冲突 | 修订与通过条件 |
| --- | --- | --- |
| 04 · B35、M29 | [总顺序](../plans/README.md#L9)按样例让两端并行，B35 没有把可供三端直接使用的增量契约列为交付物。[现行作者契约](../contracts/community-optimization.v7.md#L7)对列表、详情、回执和快照有不同要求。 | B35 将增量契约和读写样例列为交付物。明确每个接口是否含源文、正文块、摘要、图片、审核标识、错误和可送审状态。定义首尾空行、换行、转义、图注、数量与超限反馈，核对[双端](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L447)[去空白处理](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L216)。本地预览、服务端、后台对相同样文逐块比较。M29 验证后定稿。 |
| 05 · B35、B36、A35、M30 | [后台两栏](../../liyuanci-backend-go/internal/modules/guide/review.go#L79)各自拼接审核尝试地址，但[快照](../../liyuanci-backend-go/internal/modules/guide/review.go#L29)无本栏独立尝试标识。[审核解析](../../liyuanci-admin-vue/src/services/guide-operations.ts#L42)与[小程序通用图片函数](../../liyuanci-miniprogram-uniapp/src/utils/guide-images.ts#L5)不足以单独验证图片归属。 | 明确审核两栏各自的尝试 ID 或等价绑定，按角色核对图片 ID、规格和作用域。作者按本人身份，公开按攻略 ID，审核按对应尝试，治理按专用路径。两版共享 A、各有 B/C，测试错栏、错图、外部地址、撤权、慢响应。错误地址零请求，同图在不同版本独立呈现，推荐岗无审核权限。 |
| 06 · B35、B36、M31 | [方案第 71 行](../design/community-optimization-2026-12-10/guide-markdown.md#L71)规定仅图和说明不可送审。[可送审状态](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L120)和[提交入口](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L341)目前看原文非空，客户端主要按认证解释不可提交。 | 分开定义正文有效文字、含全部图注的审核文字、可见摘要。统一服务端可送审判断与拒绝原因，M31 显示对应操作。覆盖空列表、纯图注、不可见字符、第二次引用的说明命中、跨加粗边界命中、文末图未就绪和[长文分段超时](../../liyuanci-backend-go/internal/app/wechat_content.go#L20)。不得误自动通过，摘要不含引用标记或 ID。 |
| 07 · B35、B36、M31 | 要求指出[具体插图位置](../design/community-optimization-2026-12-10/guide-markdown.md#L69)，但[命令错误归类](../../liyuanci-backend-go/internal/execution/command/engine.go#L453)与[响应](../../liyuanci-backend-go/internal/httpapi/admin.go#L324)无位置字段，[编辑器](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L398)把全部 409 当成版本冲突。 | 约定业务码、正文块位置、同图第几处、配图序号，服务端到页面贯通。检测中可等待，失败可重试，失效引用可原位替换，只有真正版本冲突才要求重读。测第二处同图和文末图异常，提示准确且不泄露他人图片信息。 |
| 08 · M29、M31、M32 | [插图移除与文末规则](../design/community-optimization-2026-12-10/guide-markdown.md#L47)叠加，移除或替换最后一处引用后，原图会出现在文末，甚至仍作封面。[样式稿](../design/community-optimization-2026-12-10/guide-markdown.html#L65)只显示「更换 · 移除」。 | 最后一处明确提供「仅移出正文，保留在文末」与「从本稿删除」。更换时也说明原图去向、封面和检测状态。用仅引用一次的封面 A 换 B，分别验证保留、删除、取消和撤销，预览、文末与最终封面符合作者选择，已审版不提前变动。 |
| 09 · M30、M31、A35 | 图片 ID 只标识资源，不能区分同图两次插入。[现有大图查看器](../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L213)使用完整图集下标。图片全部引用时，单看正文可能看不出封面被换。 | 每处引用独立定位、保存各自说明，按本版图片 ID 复用资源。大图按 ID 映射回去重图集。作者双版和审核双栏标原序号与封面。正文 B、A、B，两处 B 图注不同，仅改后一处。再只交换配图顺序，核对正文不变、封面变化及大图滑动。 |
| 10 · M31、M32 | [原稿恢复要求](../design/community-optimization-2026-12-10/guide-markdown.md#L93)未写冲突和离页边界。[重读](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L152)成功会覆盖当前表单，失败会清空，待核实命令仅存在页面内。 | 区分本地输入、已保存稿和待核实操作。重读先保留本地副本再提供对照，明确退出重进、失权和换号的保留范围。测冲突重读失败、下拉、保存回执丢失后离页。保证不丢当前编辑、不跨账号恢复、不重建已删稿。 |
| 11 · M29、M32 | [M29](../development/miniprogram/plan.md#L9)把验证重点放在插图与回填，跨配图区撤销、光标精确还原和粘贴外图的验证标准仍不明确。若等到 M32 才验证手机输入法，编辑器选型返工风险较高。 | 在 M29 用相同文字前后段、表情、同图不同说明做选区、选图取消、预览返回和粘贴验证。一次撤销恢复文字、图片、顺序、说明与封面，不倒退检测状态。验证外图未发起请求。提前抽测 iOS、Android，候选方案均过同一组用例，未测设备单列。 |

## P3　样式与文档入口

12. **原型缺少几个关键状态。** [工具栏与图片选中态](../design/community-optimization-2026-12-10/guide-markdown.html#L109)可看见插图效果。建议补两张静态局部样式，一张展示键盘上方工具栏、配图选择及处理状态，另一张展示修改图注、最后一处移除与双版封面标识。窄屏撤销、重做图标实测为 15 × 17 像素，开发时扩大点击区域，必要时横滑。无需制作可工作的编辑器原型。
13. **旧设计入口仍写纯文本。** [模块映射](../modules.md#L27)、[专题总览](../design/community-optimization-2026-12-10/README.md#L66)、[B05](../development/backend/plan.md#L95)及[M06](../development/miniprogram/plan.md#L105)仍可能把开发人员引向旧说明。在可更新的索引和计划入口标明本次替代范围，指向新计划与后续增量契约。保留历史记录。

## 建议执行顺序

1. M29 与 B35 并行验证编辑器和拟订契约，共同确定图文样例、保存版本、图片状态及审核判定。先锁定 01–03 的预期行为。
2. B36 实现服务端校验、回执和正文解析，A35 与 M30 按同一份样例并行开发。M31 接入编辑保存、续送、冲突恢复与图集撤销。
3. B37、A36、M32 先分别准备数据和端内用例，再共同执行首稿、自动发布、人工改稿、仅换封面、驳回重提、撤回和运营隐藏。两版同图、异图都要测。首稿暂无公开版，隐藏时作者仍能看获批快照并见不可见标识。通过后复核公开详情、分享、收藏、推荐与互动归属。

## 本次复核证据

| 方法 | 结果及适用边界 |
| --- | --- |
| 小程序脚本与模拟回执 | 用[已有测试工具](../../liyuanci-miniprogram-uniapp/tests/support/page-runtime.ts)加载实际编辑页脚本。模拟首次保存响应丢失，同键两次提交保存请求的期望版本均为 1，模拟核实返回另一窗口的 v3 后，页面调用了送审 v3。模拟仅含图片语法、回执不可送审且无认证限制时，现有页面仍调用送审。 |
| 慢上传与页面切换 | 加载实际页面操作锁，使用模拟选图、上传与保存。前台持续上传时保存被锁住。模拟隐藏再显示，保存时图片 ID 列表为空，若上传先于保存响应完成，页面调用送审 v2。另测上传失败后保存，传空图片清单并提示「草稿已保存」。所有送审调用都停在模拟接口，未实际发布。 |
| 无头 Chrome 静态检查 | 对本次 HTML 在 320、390、960 像素视口各测深浅主题。两栏示例段落一致，图在首段与下一标题之间，加载成功，无横向溢出或外部请求。手机示意框实宽分别为 296、366、390 像素。示例为静态 HTML，无法证明 Markdown 解析或微信输入能力。 |

本次仅新增评审报告。没有更改计划、原型、三端代码或开发数据，没有向真实后端提交稿件。微信开发者工具主工程、真机输入法、实际图片检测、数据库并发和管理端审批仍需在开发阶段验证。
