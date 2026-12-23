# 任务盒、心愿与署名优化缺陷分析

2026-12-23 · 第一步 · [需求评审与 21 个验收场景](task-box-optimization-requirements-2026-12-23.md)

> 体验版变更依据见文末第五节及[新版合并需求](task-box-optimization-requirements-v2-2026-12-23.md)。以下四节保留首版评审当时的事实和规则。

**主要发现**　当前界面有两条容易误判发帖署名的路径。管理端复现了下架提示错误、窄屏字段名缺失、举报状态多余和待确认提示显示内部编号。另有一项需优先核实的隐私风险，半匿名投递者在开盒前开启隐藏后，旧称呼仍可能随任务公开。

原文没有填写具体 bug。以下区分合成复现、静态证据、规则变更与体验优化。高优先级涉及身份、隐私、统计正确性或可能误导审核决定的问题。中优先级涉及识别、查找和使用效率。均为评审判断，未在本轮修复。

## 一、已复现的界面和交互问题

### D1 · 高 · 配置昵称时显示的选中项与投稿身份不同

**复现**　用已登录且可发帖的合成账号，新建完全匿名的悄悄话，设置为无生效昵称。点“悄悄话昵称”进入配置，不保存昵称，填好标题和正文后触发送审。选择器此时 `nicknameOpen=true`、`displayedMode=named`，没有发出切换身份事件，编辑器的 `mode` 仍为 `anonymous`。捕获到的建稿请求也是完全匿名，随后发出了送审请求。

**原因和影响**　[选择器](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L39)把“正在配置”当作选中和按下状态，[提交按钮](../../liyuanci-miniprogram-uniapp/src/components/WhisperPostEditor.vue#L136)不区分配置中。当前还有一行说明原身份仍生效，删掉说明后更容易用意外身份发言。[已有测试](../../liyuanci-miniprogram-uniapp/tests/whisper-pages.test.ts#L714)也明确允许显示值与已选值不同。

**关闭条件 · 13、15**　选中态和读屏状态只对应实际提交身份。无生效昵称时能进入配置并返回，配置期间不能误送，取消不改变原选择。新昵称获批也须本人选用。

### D2 · 高 · 固定匿名署名读取失败仍可送审

**复现**　在同一合成发帖环境设匿名署名为空、读取失败且重读未恢复。预览值为空，`canSave=true`，未要求重新确认。执行 `submitDraft()` 后各发出一次建稿和送审请求，均带 `X-Whisper-Anonymous-Name-Version: 1`。合成回执进入 `scanning`。只验证本地请求行为，未向真实平台发帖。

**原因和影响**　[读取时机](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L93)依赖当前显示档位，未选匿名时也可能尚无候选名。[身份转换](../../liyuanci-miniprogram-uniapp/src/utils/whisper-content.ts#L85)和[送审流程](../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-post-editor.ts#L228)未复核本人实际看到的名称。[客户端版本声明](../../liyuanci-miniprogram-uniapp/src/api/whispers.ts#L99)表达已支持固定署名告知，[服务端检查](../../liyuanci-backend-go/internal/modules/whisper/anonymous_name.go#L210)无法代替本人看到具体称呼。去掉常驻说明后还需保留跨帖可识别的知情环节。

**关闭条件 · 13–16**　未读到署名时有可辨状态，可保留输入、恢复读取或切换有效身份，不能以未确认的匿名署名新送审。重试已发请求保持原身份。换号后旧署名不得出现。

### D3–D6 · 管理端审核

使用当前管理端、临时本机 Vite、无头 Chrome 和合成接口。所有业务请求在测试侧拦截。下架只打开确认框，断网场景主动中断合成决定请求。

| 编号与优先级 | 复现步骤与结果 | 原因、影响和关闭条件 |
| --- | --- | --- |
| D3 · 高 | 在“任务回复 → 已通过”选择查看案件，点下架。确认框提示“任务关联的完成反馈也将停止展示” | [确认文案](../../liyuanci-admin-vue/src/views/community/TaskBoxReviewsView.vue#L485)复用于三类内容。[实际下架](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L556)只移除所选回复，[同版反馈](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L239)不因此失效。审核人会误判处置范围。场景 20 分别核对任务、回复、反馈及举报目标 |
| D4 · 中 | 在心愿和讨论页签各放入第 1 条案件，案件版本 3、正文版本 5。921 像素宽有表头，920 和 390 像素时只见孤立的 1、3、5 | [窄屏样式](../../liyuanci-admin-vue/src/views/community/task-box.css#L231)隐藏表头，依靠单元格标签补充名称。[嵌入表格](../../liyuanci-admin-vue/src/views/ModerationView.vue#L240)没有这些标签，实测伪元素内容也为空。场景 19 要求三种宽度都能区分数字含义 |
| D5 · 中 | 进入“关联举报”，状态筛选含“待处理、已通过、已驳回、已下架” | [共用状态列表](../../liyuanci-admin-vue/src/services/task-box.ts#L30)包含已通过，[举报决定](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L539)拒绝通过。该筛选没有对应的正常流程。场景 20 只提供有效条件，明确下架的是被举报对象 |
| D6 · 中 | 心愿页签打开合成案件，确认通过时模拟断网。待确认弹窗及取消处理后的页面均显示“案件 case-1 · 版本 3” | [页内提示](../../liyuanci-admin-vue/src/views/ModerationView.vue#L150)与[弹窗](../../liyuanci-admin-vue/src/views/ModerationView.vue#L395)直接显示内部编号，违反[既有 A2 约定](task-box-ui-review-2026-12-22.md#L15)。场景 21 要求能辨认待核实对象、版本和动作，保留原命令核实能力，界面省略内部编号 |

## 二、代码可查的差异与待验证风险

### D7 · 高 · 半匿名投递后再开启隐藏，旧称呼可能在开盒后出现

[普通评论身份](../../liyuanci-backend-go/internal/modules/whisper/comment_identity.go#L123)在读取时考虑当前全局隐藏。任务与回复在[写入时](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L589)取当时称呼，[保存内容](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L22)和[任务记录](../../liyuanci-backend-go/internal/entity/task_box_entry.go#L9)没有完整保留半匿名模式和标签。[开盒读取](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L146)直接返回保存的称呼，历史详情共用此逻辑。

**风险与验证 · 16**　甲以半匿名投递并通过审核，在 T 前开启隐藏。乙开盒时查看任务，历史岗查看关联心愿，再以回复重复。按本稿建议，均只应见“小鲤鱼”。再取消隐藏、改昵称、编辑、换号，核对旧记录不暴露未获准名称。不得根据“小鲤鱼”前缀猜身份。以上为静态风险，尚未在真实数据路径复现。

### D8 · 中 · 投递提示与开盒后实际展示的头像范围不一致

[任务投递](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxSubmission.vue#L132)和[非愿主回复](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxAction.vue#L161)会走[评论的首次告知](../../liyuanci-miniprogram-uniapp/src/stores/comment-identity.ts#L200)，其中写明三种身份都会展示个人头像。当前[任务读取](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L154)和[任务、回复展示](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxPanel.vue#L398)仅提供署名称呼。场景 13、15 分别以普通评论和投递作为第一次发言，确保用户能知道各场景实际公开哪些资料。

### D9 · 中 · 关联心愿详情可能误分类讨论或遗漏回复

[历史读取](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L498)只取通过的任务根楼，普通区查询没有按评论类型区分，返回值也未携带类型。[管理端解析](../../liyuanci-admin-vue/src/services/task-box.ts#L199)后统一列入[普通讨论](../../liyuanci-admin-vue/src/views/community/TaskBoxHistoryDetail.vue#L199)。作者补充会混入该分区，撤回楼下仍公开的回复却可能在历史详情缺席。

场景 04、18 需用包含作者补充和撤回占位的样本核对两端。有效回复仍能找到，撤回原文、旧反馈和图片不能恢复。历史列表的两列均不能直接用现有明细数组长度推算。

## 三、需求与现状的差距

### R1、R7 · 提前展示数量需要单独变更封存规则

[任务盒 v1](../contracts/task-box.v1.md#L25)、[v1.1](../contracts/task-box.v1.1.md#L17)及[上一轮关联页约定](task-box-ui-review-2026-12-22.md#L18)均在开盒前隐藏总数。本轮确认覆盖这条限制，保留其他封存约束。下列现象符合旧规则。

| 检查位置 | 现状及误用后果 |
| --- | --- |
| [审核通过](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L550)、[任务列表](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L161) | 早审通过时最早公开时间仍为 T。当前读取在 T 前直接结束，照搬已公开条件会一直算出零。提前移动公开时间又会影响正文、讨论、历史和通知。只允许汇总数提前可见 |
| [小程序解析](../../liyuanci-miniprogram-uniapp/src/utils/task-box.ts#L186)、[详情](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxPanel.vue#L381)、[卡片](../../liyuanci-miniprogram-uniapp/src/components/WishPreview.vue#L190) | 旧客户端丢弃封存期计数，开盒后才展示完成比例。本人序号、本人记录数、当前页条数和含撤回占位的分页总数均不等于任务数 |
| [心愿统计](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L396)、[公开统计规则](../contracts/admin-content-stats.v1.md#L17) | 开盒前不把投递计入评论数，开盒后才加可见任务和任务回复。不得将新增的提前计数再次加进评论或完成进度 |
| [既有反例](../contracts/validate_task_box.py#L22)、[小程序断言](../../liyuanci-miniprogram-uniapp/tests/task-box.test.ts#L990)、[后台历史断言](../../liyuanci-backend-go/internal/app/task_box_postgres_test.go#L342) | 当前检查明确排除封存期任务数。新旧语义须能区分，旧端保持原行为。后续契约修订须同时证明允许的数字能读、明细仍不能读。仅隐藏按钮不能证明封存成立 |

**验算**　按[现有后端用例](../../liyuanci-backend-go/internal/app/task_box_postgres_test.go#L381)，开盒后两条任务和一条任务回复，任务 2、评论 3。撤回带回复的任务后，任务 1、评论 2、分页总数仍为 2。再加一条普通评论才得到本轮场景 04 的撤回后数字。这里引用用例逻辑，本轮未执行该数据库用例。

### R3 · 同名类别能合并，现有筛选还缺跨期能力

[活动配置](../../liyuanci-admin-vue/src/views/community/TaskBoxEventsView.vue#L354)分别维护活动类别、标签和投递可选类别。[心愿已带出活动类别](../../liyuanci-backend-go/internal/modules/wish/task_box_wish.go#L48)，关联关系足以判定归类，建议保留。当前有三个缺口。

1. [心愿池分类](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L1636)和[普通发布](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L1507)共用[六类选项](../../liyuanci-miniprogram-uniapp/src/types/wish.ts#L3)。直接扩充会把筛选项带入普通发布。[返回复核](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L245)也只比较固定分类码。
2. [查询限制](../../liyuanci-backend-go/internal/modules/wish/query.go#L183)与[广场查询](../../liyuanci-backend-go/internal/modules/wish/discovery.go#L61)能选全部任务盒或指定单期。活动类别名与统一的 `task_box` 分类码不同。只扫当前页会漏掉其他页，只选一个期次会漏掉同类往期。需按同一类别覆盖全部匹配结果，统一排序和分页。
3. [当前活动与往期](../../liyuanci-backend-go/internal/modules/wish/box_event.go#L202)可能同时包含已开盒的同一期，提前停收但没到 T 的活动则两边都找不到。仅拼接这两份活动名单会重复或遗漏，详情还可能暴露不应展示的期次。按可见心愿确定类别范围，保持[活动页原有开放条件](../contracts/task-box.v1.2.md#L15)。

### 其余范围与回归风险

| 需求 | 已核对的现状 | 需避免的回归 |
| --- | --- | --- |
| R2 | [顶部按钮](../../liyuanci-miniprogram-uniapp/src/pages/task-box/mine.vue#L111)与[记录入口](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxHistory.vue#L15)独立 | 只去掉前者，保留管理、任务、回执三种定位及[个人中心](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L49)入口 |
| R4 | [工具栏](../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L1133)已含三项，[收藏](../../liyuanci-miniprogram-uniapp/src/components/FavoriteButton.vue#L124)有待核实状态。无正文时另有管理按钮 | 视觉优化，未实测出真机错位。检查文字变化、少项、只读分享、禁用与误触，不能因重排丢失待核实请求或评论定位 |
| R5 | [建账分支](../../liyuanci-backend-go/internal/modules/identity/store.go#L387)写入“新用户”，[登录](../../liyuanci-backend-go/internal/modules/studentauth/service.go#L279)还会独立分配匿名署名。[受限账号](../../liyuanci-backend-go/internal/modules/studentauth/repository.go#L182)可能不返回昵称 | 仅改首建默认值。客户端占位不代表已保存，不按“新用户”或空值回填。不能将[六位固定匿名码](../../liyuanci-miniprogram-uniapp/src/api/whispers.ts#L10)改成八位或将二者关联 |
| R6 | [发帖控件](../../liyuanci-miniprogram-uniapp/src/components/WhisperIdentity.vue#L139)与[评论控件](../../liyuanci-miniprogram-uniapp/src/components/CommentIdentity.vue#L143)不同。前者附独立预览，后者选中昵称时会用昵称替换选项名 | 两处都需保留档位名。[心愿别名](../../liyuanci-backend-go/internal/modules/wish/identity.go#L59)、[悄悄话标签称呼](../../liyuanci-backend-go/internal/modules/whisper/policy.go#L70)、[评论候选](../../liyuanci-backend-go/internal/modules/whisper/comment_identity.go#L36)分别核对，不能统一套用资料名 |
| R7 | [期次与子页](../../liyuanci-admin-vue/src/views/community/TaskBoxHistoryView.vue#L127)已有独立操作历史。[关联页](../../liyuanci-admin-vue/src/views/community/TaskBoxHistoryDetail.vue#L85)重复展示时段，只有完成比例，没有独立评论列 | [现有查询](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L480)把标题、空格和作者拼接，可能跨字段误命中。进度筛选还会在分页前装载任务及回复，大期次有耗时风险，未测得超时。精简列表仍须保留[分岗限制](../../liyuanci-backend-go/internal/modules/wish/box_event.go#L171) |
| R8 | [六类页签](../../liyuanci-admin-vue/src/views/community/TaskBoxReviewsView.vue#L298)中两类复用普通审核，其余四类使用任务盒审核 | 不把[系统处理进度](../contracts/task-box.v1.3.md#L13)当可办案件。心愿和讨论驳回需要原因与建议，各最多 2000 字节，独立任务等驳回或下架原因最多 500 字。视觉统一不能覆盖不同规则 |

## 四、复核范围

以 2026-12-23 本地 `develop` 工作区为准，含评审开始前未提交的任务盒代码和文档。以下为核对时的 HEAD，单独检出这些提交不能还原全部评审现场。

| 仓库 | HEAD |
| --- | --- |
| 后端 | `68c03cc92b70c52fcee75d9aaf225e7a9cc760ce` |
| 小程序 | `2b4e21c4d836ecdd9f1aee9421eda337c464fb70` |
| 管理端 | `9cdee2d7a426e0aae88d380742fe8075377226d2` |
| 文档 | `c02260375efd89bfb0f1a7ffd3ecd0c65a125f90` |

- D1、D2 用[小程序页面测试环境](../../liyuanci-miniprogram-uniapp/tests/support/whisper-pages-runtime.ts#L31)加载实际组件脚本和编辑器，替换平台与传输。D3–D6 用 Chrome 加载实际页面和合成接口，临时服务已关闭。
- 当前规则定向回归通过。小程序 26 项，管理端 [TaskBox.spec.ts](../../liyuanci-admin-vue/src/views/community/TaskBox.spec.ts) 27 项，后端 3 个顶层单测覆盖开盒阶段、业务暂停与身份输入边界。任务盒 v1 样例正例与 20 项反例通过。旧规则通过不能作为新需求验收结果。
- 未连接开发数据库或真实微信，未验证真实账号创建、跨端计数一致性、历史隐私切换、真机排版和线上表现。本轮只写评审材料，未修改原文、业务代码或现行契约。

## 五、体验版增补评审

下表以同一工作区的源码和 v1–v1.3 契约为依据。列出的差异来自本轮新增或改变的要求，不把原规则下的正常行为计为已复现缺陷。未检查数据库中是否存在重复发起或超额投递。

| 关联项 | 当前依据与影响 | 新方案的核对重点 |
| --- | --- | --- |
| R9 发起与重发 | [唯一索引](../../liyuanci-backend-go/internal/migration/sql/0075_task_box_single_enabled.up.sql#L27)约束全局启用期次。[创建](../../liyuanci-backend-go/internal/modules/wish/service.go#L160)和[审核后发布](../../liyuanci-backend-go/internal/modules/wish/publication.go#L34)没有同人同期唯一校验。[运营隐藏](../../liyuanci-backend-go/internal/modules/moderation/admin_content_visibility.go#L62)可以恢复 | 建稿、发布、撤下和恢复共同检查占用。覆盖两设备并发、旧待审稿迟到、下架后再发和恢复碰撞 |
| R10 首页 | [活动卡](../../liyuanci-miniprogram-uniapp/src/components/TaskBoxEntries.vue#L40)只读公开活动。[本人历史](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L445)不完整覆盖草稿、驳回和已通过待发布 | 仅凭列表为空会错误显示“去发起”。独立读取本人进度，保留登录、认证、受限、错误和续稿 |
| R11、R12 广场 | [旧单期页面](../../liyuanci-miniprogram-uniapp/src/pages/task-box/index.vue#L95)承载发起，[旧测试](../../liyuanci-miniprogram-uniapp/tests/wishes-page.test.ts#L1130)仍按原入口断言。[广场卡片](../../liyuanci-miniprogram-uniapp/src/components/WishPreview.vue#L147)缺少完整进度 | 先迁移发起资格和草稿逻辑，普通心愿发布保持独立。复核旧路由、混流、分享、换批和返回时卡片阶段 |
| R13 模板 | [管理端配置](../../liyuanci-admin-vue/src/views/community/TaskBoxEventsView.vue#L113)和[服务端校验](../../liyuanci-backend-go/internal/modules/wish/box_event.go#L77)已有有序类别及开始后锁定 | 套用只填投递类别，避免覆盖活动类别、标签、时间。新旧活动保留各自可选项，颜色随完整名称 |
| R14、R16 私有正文 | [任务页](../../liyuanci-backend-go/internal/modules/wish/box_query.go#L161)在开盒前不返楼层，[当前改稿](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L304)只允许已公开任务。[客户端解析](../../liyuanci-miniprogram-uniapp/src/utils/task-box.ts#L179)沿用旧限制 | 必须分开提供公开卡面与作者私有正文。不能复用带正文的楼层响应。新老卡判定、改稿失效、D7 隐藏切换提前到封存期验证 |
| R15 额度 | [基础契约](../contracts/task-box.v1.md#L23)允许多次主动投递。[现有频控](../../liyuanci-backend-go/internal/modules/wish/box_command.go#L277)按账号、动作和时间窗统计，不能替代每盒限两张 | 待审占位、改稿不新增、撤回等释放。覆盖并发第三张、同键重试、审核竞争和存量超过限额 |

本轮检查对象为设计文档和离线原型。前四节的应用验证属于首版，不能替代新增场景 22–45 的实际服务、数据库与微信端验证。
