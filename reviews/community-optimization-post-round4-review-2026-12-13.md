# 社区优化第四轮复审后的增量评审

2026-12-13 · develop · 建议暂缓整体验收。两项 P1 都能造成实际操作偏离用户意图。另有 14 项 P2 和 3 项 P3，按修复点合并同类入口。优先恢复审核重试、修正登录后的点赞方向，再处理两端的[操作结果提示](#两端的操作结果提示)和写入恢复。

对照[上次复审](community-optimization-round4-review-2026-12-13.md)、[第四轮验收要求](../design/community-optimization-2026-12-10/delivery-v4.md)、[本次增量契约](../contracts/community-optimization.v5.md)和随后确认的界面需求。三人分别复核管理端、小程序和后端跨端路径，主审独立复查关键调用链、运行测试及隔离浏览器复现。本文记录评审和建议，业务代码未修改。

## P1　优先处理

### A01　审核提交中断后，重试按钮被弹窗挡住

在「包分配 → 活动维护 → 报名审核」点「通过报名」，中断提交响应。Chrome 里弹窗仍开着，内部可用按钮为 0，按 Esc 无效，背后的「原样重试」被遮罩拦截。课程评论复核点「通过并公开」后中断，组件测试也复现同一状态。此时不能改判，也没有可用的核实入口。报名页站内跳转同样被拦截。

[报名弹窗](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L551)和[课程评论弹窗](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L421)把等待回执和正在发送都当作忙碌。[报名重试](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L193)与[评论重试](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L327)只放在背景页。[公共弹窗](../../liyuanci-admin-vue/src/components/WorkspaceDrawer.vue#L94)同时禁用关闭、遮罩和 Esc。

把「核实本次审核」放进当前弹窗。发送中防连点，等待核实时只锁定原决定和理由。用同一目标、正文和幂等键核实。断网后恢复、收到 5xx、原操作已成功但响应丢失三条路径都应能从弹窗完成核实，服务端只产生一次有效决定与审计。

### M01　游客点「点赞」，登录已有赞的账号会取消点赞

普通入口的游客看到未赞，点击后登录已经赞过该攻略的账号。详情重读得到 `liked=true`，随后递归调用点赞，反转成 `false`。页面脚本探针记录到取消指令，[接口映射](../../liyuanci-miniprogram-uniapp/src/api/guides.ts#L151)会发送 DELETE。另在模拟 A 登录重读较慢、B 切入先返回时，观察到 A 的续接由 B 发起写入。后者是人为安排的响应时序，尚未在微信前台复现自然切号。

[登录续接](../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L121)应在点击时固定攻略 ID 和期望状态，登录成功后立即绑定账号、会话代次和页面，再重读。读取失败、页面失效、换号或目标变化即停止。已经满足意图时零写入，未赞时只允许一次 PUT。补测登录取消、账号已赞、换号、延迟与离页。

## 两端的操作结果提示

### U01　P2　用户只看到「操作结果未确认」，无法判断原因和下一步

管理端在 Chrome 中断报名审核，提示要求「原样重试」，唯一入口在遮罩外。小程序用实际投稿页面、请求封装和状态管理，分别注入超时、连接异常、429、503、成功响应缺回执号，**五种情况均显示「提交结果未知，可用原请求核实上次提交。」** 五组第二次提交都沿用了首次请求键。仅凭这条提示无法判断用户当时遇到的具体故障。

- 管理端[报名审核](../../liyuanci-admin-vue/src/composables/useMatchmaking.ts#L414)会用固定文案覆盖已解析的限流等原因。[社区写入](../../liyuanci-admin-vue/src/composables/useCommunityWorkspace.ts#L134)也把多种不确定情况合并。[公共反馈](../../liyuanci-admin-vue/src/components/CommunityFeedback.vue#L20)再次输出笼统提示。
- 小程序[普通请求](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L144)丢弃平台失败类型，超时和连接异常都变成同一个错误。上传已有单独分类，可借鉴。[投稿](../../liyuanci-miniprogram-uniapp/src/pages/events/detail.vue#L80)、[攻略编辑](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L372)、[心愿](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L588)、[评论](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L193)还会覆盖部分可用信息。
- [管理端展示](../../liyuanci-admin-vue/src/components/FloatingNotice.vue#L13)与[小程序展示](../../liyuanci-miniprogram-uniapp/src/utils/notices.ts#L83)都靠匹配中文词句补判提示类型。仅替换文案会影响样式、持续时间和辅助提示。应由业务明确传入状态。

**建议第一句说明哪件事遇到了什么问题，第二句说明已有结果和下一步。** 以下为建议文案。超时秒数、已保存位置、可恢复范围都要有实际依据。

| 触发条件 | 用户可见提示 | 主操作 |
| --- | --- | --- |
| 管理端报名审核，发送后连接中断 | 审核时连接中断，暂时无法确认是否已通过。恢复连接后，请核实这次审核。 | 核实本次审核 |
| 小程序投稿，确实达到 15 秒超时 | 等待投稿回执已超过 15 秒。稿件可能已收到，请先核实，避免重复投稿。 | 核实本次投稿 |
| 服务返回 503，无法确定送审是否生效 | 服务暂时不可用，暂时无法确认攻略是否已送审。请稍后核实。 | 核实送审结果 |
| 服务明确限流 | 操作太频繁，请稍后再试。 | 已明确未受理时允许稍后重试。有上次待核实操作时继续核实该次操作 |
| 返回成功但缺有效回执 | 没有收到完整的投稿回执。请先核实这次投稿。 | 核实本次投稿 |
| 心愿草稿保存成功，下一步送审超时 | 心愿已存入草稿箱。送审响应超时，请核实是否已送审。 | 核实送审结果 |
| 轮播删除成功，随后读取列表失败 | 轮播已删除，列表暂时未更新。 | 自动重读列表，失败时仅重试读取 |
| 明确的版本冲突 | 这条活动已被其他人修改。请查看最新内容，再确认你的改动。 | 查看最新内容，保留本次输入 |
| 可确定请求未发出，如本地图片已不存在 | 这张图片已无法读取，尚未上传。请重新选择。 | 重新选图 |
| 仅查询失败 | 攻略列表暂时无法加载，请稍后再试。 | 重试加载，保留已有结果 |
| 没有更多可靠信息 | 未收到这次审核的有效回复，请先核实是否生效。 | 核实本次审核 |

**落地顺序和验收**

1. 两端传输层保留可确认的故障类别、阶段、状态码、业务码和可用的请求编号。区分发送前失败、发送后未取得有效回执、明确拒绝、写入成功后查询失败。普通连接失败不推断用户断网，收到 5xx 也不能断言写入失败。取消、离页、换号导致的过期回调不向新页面报错。
2. 业务层传入具体动作、已完成步骤、实际保留的数据和可用操作。对已经收到写入回执的流程只重读。其余先按业务支持的方式查回执，缺少查询能力时由用户触发同账号、同目标、同键、同正文的安全重试。可能补交时明确写「将用原内容再次提交，同一笔只处理一次」，仅在对应接口保证幂等时使用。没有这种保证时先查记录，不能直接新建一笔。不要把“原请求”“幂等键”当作用户操作名称。
3. 管理端沿用顶部居中公共提示，审核弹窗内保留原因和操作。小程序沿用现有提示组件，并在提交位置常驻简短说明和操作按钮。短提示关闭、定时重读或切换前后台都不应丢失待核实状态。正常查询成功保持静默，不恢复常驻手动刷新按钮。
4. 服务端优先复用现有业务码和回执。对确实缺失的场景补充稳定的可识别原因和可选的重试时间。排障信息按需提供「复制问题编号」，无编号不显示，不展示内部异常、凭据、文件路径或用户正文。
5. 两端分别注入上表场景，验证提示与实际原因相符、核实入口可达且不会产生第二条记录。特别验证首次超时后再次限流仍保留第一笔，确认成功后解除锁定，刷新失败不重复写入。关闭短提示后仍可从当前业务位置继续。

## 管理端其余问题

| 编号 | 复现、影响和定位 | 建议修复与验收 |
| --- | --- | --- |
| A02 · P2 | 报名审核输入意见，关闭并确认「放弃修改」，切到活动设置。取消原因已被填入这段意见。Chrome 拦截到取消活动请求也携带原文。[三个输入共用字段](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L499) · [请求组装](../../liyuanci-admin-vue/src/composables/useMatchmaking.ts#L527) | 报名审核、取消活动和解除配对分别保存原因，绑定当前对象。放弃后重开为空，三个操作交替时请求只带本次输入。 |
| A03 · P2 | 资料行内下架或详情「下架后编辑」填写理由，切走再切回窗口，表单未经确认退回详情，理由无法继续提交。行内路径还残留选中项。[刷新条件](../../liyuanci-admin-vue/src/views/ResourcesView.vue#L118) · [详情重读](../../liyuanci-admin-vue/src/composables/useResources.ts#L281) | 后台刷新只更新只读详情，发起与回填时都检查目标和编辑模式。切前台、跨 30 秒和先读后编辑三条路径均保留理由。 |
| A04 · P2 | [首页展示数量](../../liyuanci-admin-vue/src/views/community/GuideRecommendationsView.vue#L227)从 1 改为 6 后跳转或关闭页面无保护。[活动草稿](../../liyuanci-admin-vue/src/views/MatchmakingView.vue#L157)返回列表、[学习目录申请驳回理由](../../liyuanci-admin-vue/src/components/LearningApplications.vue#L705)离页、[词库新增和导入](../../liyuanci-admin-vue/src/views/WordlistsView.vue#L305)关闭也会丢输入。 | 接入公共未保存保护，覆盖按钮、关闭、Esc、同路径切换对象、离页和浏览器原生关闭。未改直接退出，继续编辑完整保留，放弃只清当前编辑。 |
| A05 · P2 | 固定首图选择器填写新素材名称和文件后，直接点库中图片会关闭弹窗并清空输入，点「收起上传」会丢文件并撤销离页保护。两条均未出现确认。[上传表单](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L112) · [直接关闭](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L210) | 收起时保留表单，真正丢弃前走统一确认。取消切换应保留原文件、名称及选图状态。 |
| A06 · P2 | [征集设置](../../liyuanci-admin-vue/src/views/community/EventConfigurationView.vue#L40)和[首页推荐](../../liyuanci-admin-vue/src/views/community/GuideRecommendationsView.vue#L57)加载更多后，窗口重新获焦使两批缩回首批。[词库](../../liyuanci-admin-vue/src/views/WordlistsView.vue#L165)搜索词被清空。攻略审核、治理、轮播和素材库也存在无游标替换首批的代码路径。 | 自动读取保留筛选、已加载范围和滚动位置，或暂停刷新直至回到首批。后续请求失败保留旧列表。逐页验证重新获焦及定时触发。 |
| A07 · P2 | 首次上传返回 503，原键核实返回素材已变更、已删除或需人工核对。首图、轮播、素材库三入口共 9 组均允许同一文件再次新建，三次 POST 的键为 A、A、B。[上传状态](../../liyuanci-admin-vue/src/stores/bannerUploads.ts#L152) · [选择器](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L183) · [素材库](../../liyuanci-admin-vue/src/views/community/BannerAssetsView.vue#L158) · [后端回执](../../liyuanci-backend-go/internal/modules/collectionevent/asset_images.go#L166) | 核实已有受理记录后，消费该表单对应的原文件，提示查看素材或重新选择。新选文件和另一张表单保持独立。实库核对无重复目录、图片和审计。 |
| A08 · P2 | 首图改标题后「审核并选用」中断，关闭选择器，在主页面核实上传成功。新图请求数为 0，此时点发布仍发送旧图 ID。再次打开选择器才触发新图验证并自动关闭。[页面外核实](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L304) · [回填依赖选择器挂载](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L137) | 由首图编辑页处理同一表单的核实结果，读图成功且目录未变后再允许按新图发布。若已另选，保留当前选择并明确告知新素材未套用。 |
| A09 · P2 | 主预览首次取图 503，修改标题后在库中重新选择已加载成功的原图，主预览仍不可用，裁切与发布保持禁用。[选择回填](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L210) · [图片监听](../../liyuanci-admin-vue/src/components/BannerAssetImage.vue#L15) | 相同路径重新选择也应触发失败预览重试，保留当前裁切和文案。前次失败迟到不能覆盖后次成功。 |
| A10 · P2 | 运营轮播删除已有成功回执，列表 GET 返回 503，确认弹窗仍在，点确认可再发不同键的 DELETE。[删除](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L174) · [关闭时机](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L99) | 参照[征集活动删除](../../liyuanci-admin-vue/src/views/community/EventConfigurationView.vue#L113)，成功即移除旧行并关闭确认框。列表恢复只读，不再发 DELETE。 |
| A11 · P3 | [稿件队列](../../liyuanci-admin-vue/src/views/community/EventSubmissionsView.vue#L41)追加后换筛选回首批，分页标记一直为真，定时和前台刷新不再运行。学习申请默认选首行也阻断自动读取，任务库与特质标签空闲切回未重读。 | 分开记录活动与稿件分页，回首批时复位。已有写后重读的页面满足原需求中的一种刷新方式，建议按多人协作需要补空闲重读。 |

## 小程序其余问题

| 编号 | 复现、影响和定位 | 建议修复与验收 |
| --- | --- | --- |
| M02 · P2 | 好友分享 `shared=1` 进入普通模式，游客能看到点赞、收藏和登录后评论。点点赞已请求登录，但页面隐藏了唯一登录弹层。[攻略入口](../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L250) · [弹层开关](../../liyuanci-miniprogram-uniapp/src/components/AppPage.vue#L58) | 仅微信仅浏览模式关闭登录，分享入口需要时单独隐藏引导。补好友冷启动、取消、完成登录和回首页。朋友圈仅浏览保持无凭据、无写入。 |
| M03 · P2 | 普通游客点收藏，登录更新会话后[攻略页清空详情](../../liyuanci-miniprogram-uniapp/src/pages/guides/detail.vue#L200)，条件渲染卸载[收藏按钮](../../liyuanci-miniprogram-uniapp/src/components/FavoriteButton.vue#L59)。Vue 生命周期探针中登录成功但续接失效，收藏请求为 0。 | 由稳定的页面持有收藏意图。账号复核与详情重读完成后，原目标未收藏才执行一次收藏。已收藏、取消、离页和换号不写。 |
| M04 · P2 | 点「生活」后请求延迟 900 毫秒，输入「图书馆」搜索再点「美食」。仅发初读和生活查询，界面输入与实际结果不符。[分类动作](../../liyuanci-miniprogram-uniapp/src/pages/guides/index.vue#L45) · [整页动作门禁](../../liyuanci-miniprogram-uniapp/src/utils/page-interaction.ts#L89) | 筛选与搜索允许后发请求替代前一次，翻页单独防重复。慢分类和慢翻页期间测试搜索、清空、切类，最终只显示最后选择。 |
| M05 · P2 | 新建心愿第一版已自动保存。下拉时个人信息读取短暂失败，再次验证同一账号成功，第二版点保存仍持续失败。选「不保存」退出，新建时第一版又出现。[账号绑定](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L161) · [草稿暂停](../../liyuanci-miniprogram-uniapp/src/composables/use-content-draft.ts#L85) · [返回](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L693) | 暂时无法验证期间暂停写入，同账号同会话恢复后重新绑定当前编辑。换号仍清除内存。放弃时确认本机删除成功，删除失败保留编辑并提示。 |
| M06 · P3 | 未输入任何内容，打开相册后取消，表单多出空的图片数组。直接比较序列化结果导致误保存空草稿，点底栏仍询问保存。[空表单比较](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L690) · [选图结束](../../liyuanci-miniprogram-uniapp/src/components/WishImageEditor.vue#L343) | 自动保存和退出共用规范化后的有效内容比较。取消选图、移除最后一张图、恢复全部默认值后不留空稿，直接回心愿池。 |

## 后端问题

**B01 · P3　首图裁切接受缺失、空值和重复坐标。** 用临时 Go 测试调用实际 HTTP 解析和业务校验。只传 `scale=2` 得到 `x=0,y=0`，`x=null` 也变成零，重复传入 22、77 时取后值。当前管理表单会发送完整坐标。[顶层字段检查](../../liyuanci-backend-go/internal/httpapi/admin.go#L227)和[裁切数值校验](../../liyuanci-backend-go/internal/modules/collectionevent/hero.go#L18)没有区分坐标缺省与显式零值。建议仅省略整个取景对象时使用 50、50、1。提供取景时校验三个字段各出现一次且为有效数值，合法 0 继续通过，无效输入不写版本。

## 上轮结论与本次验证边界

- 上轮四条已受理文件重复上传路径分别回测。上传明确成功后，素材库回读 503、他人改名、轮播取图 503、首图解码失败，均已阻止原文件直接重发。后两条显示了重新选择提示。A07 是核实返回业务终态的另一条路径，A08 是选择器关闭时的回填遗漏。
- 上轮多批慢图超过客户端总时限的风险仍在，[轮播读取](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L133)未变。本轮不重复计数，也未重做极端慢图实测。
- 相关存量风险单列。[攻略评论](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L86)提交丢回执后下拉重读会清掉未决命令，再提交相同正文使用新键。内存测试已复现，组件指纹与上轮一致。普通重读应保留待核实请求。攻略搜索翻页碰到 401 时，模拟中另见两次游客首批读取和一次原游标读取，建议合并会话切换与游客回退。两项均未计入增量缺陷。
- 暂未发现常规查询成功仍弹完成提示、页面显示「北京时间」或常驻「刷新列表」按钮的新增问题。部分错误文案仍要求用户刷新，应随 U01 改为实际可用的动作。「我的」认证标签位于昵称和箭头之间且背景透明，攻略详情四个操作与隐藏热度已落实。首图三端原图摘要一致。
- 既有本地 HTTP 记录覆盖首图取景、攻略标题搜索、删除活动后公开详情 404、回执重放和两端原稿件保留。既有微信主工程记录覆盖 320 像素首图、320 和 390 像素分类单行布局，320 实际横移，390 内容恰好铺满。376 像素有两广场换批、心愿编辑返回及攻略操作行记录。重算最终两广场截图与原型的文字和图标相对垂直偏差均约 0.48 CSS 像素。320 和 390 的换批命中验证来自浏览器隔离样式，不能据此确认最终微信页面手势。
- 仍需在最终微信主工程 320、390 像素补验两广场换批与发布按钮边界、草稿异常恢复、真实好友分享打开及登录后互动。管理端与后端需在同一隔离数据上核对断网核实、上传与删除的写入和审计次数。当前请求次数来自拦截记录，没有据此认定数据库已经重复写入。

## 评审范围和复查记录

沿用第四轮源码清单的路径、后缀和 SHA-256 口径，共 127 个变化文件，含测试及资源。三端提交与上轮一致，改动来自未提交的工作区。清单能定位变化文件，无法证明每个问题首次出现的提交。本文将修改路径上影响当前需求的问题与已知未改动的存量风险分开。

| 工作区 | HEAD | 上轮与本轮清单 | 本轮复查 |
| --- | --- | --- | --- |
| 后端 | `60114ee5cbb62f14034b8d7b169c89da9f03b231` | 901 → 904，改 17、增 3 | 征集活动、HTTP、迁移包无缓存测试通过。攻略模块无独立测试文件，本轮未重跑 PostgreSQL 集成。 |
| 管理端 | `4945753a4abe8b155b7c1c782e50feb80b7558ab` | 307 → 311，改 72、增 4 | 临时目录重新构建，禁用模块缓存后 Vitest 1145 项和工程检查 58 项通过。另跑 15 项组件缺陷探针，独立 JSDOM 场景和 Chrome 报名审核。 |
| 小程序 | `e611fc36635e19cb8db6a1b4330f14451c24b51e` | 424 → 426，改 29、增 2 | 582 项测试通过。检查现有发行产物的 58 页分享配置。补充页面脚本、Vue 生命周期、模拟传输和既有截图复核，本轮未重新构建或操作微信开发者工具。 |

本机临时证据位于 `/private/tmp/liyuanci-review-delta.jkPKjA`，包括清单、测试日志、`match-review.png`、`admin-evidence` 和 `mini-evidence`。裁切输入探针位于 `/private/tmp/liyuanci-cross-review.pDPgQG`。Chrome 使用当前构建与合成账号，网络全部拦截。组件和脚本使用模拟响应。复现探针通过表示观察到了所述异常。
