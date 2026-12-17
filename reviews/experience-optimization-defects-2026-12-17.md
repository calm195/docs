# 鲤源池体验优化评审与缺陷分析

2026-12-17 · 第一步 · [需求、用户确认及验收样例](experience-optimization-requirements-2026-12-17.md)

**评审结论**　原清单的业务目标和入口范围已经明确。注销的完成依据、课程短评的独立归属、五类本人评论的历史与权限是三处主要差距。零回复的新评论误显“展开回复”已在三个场景用合成回包复现。管理端也有两处可测量的视觉问题。本次未改业务代码，以下均为评审结论，不代表修复或上线验收。

| 需求 | 本轮判断 | 风险与通过条件 |
| --- | --- | --- |
| R1、M11 | P1 · 完成条件有缺口 | 现有流程受理时已撤销会话。判定全部清理完成还需核实外部文件删除结果 |
| R2、M01、M03 | P2 · 名称与入口不一致 | 同一业务的标题、回链、异常提示要一致，保留学习平台、旧链接及历史申请 |
| R3 | P1 · 新增业务 | 现有“课程评论”绑定老师。整课短评须可独立审核、举报、撤回、计数和清理 |
| M06a、M06b | P1 · 本人历史覆盖不足 | 五类记录在本人授权下可查。不得遗漏非公开历史或借汇总泄露身份、已删除信息 |
| M02、M04、M05、M07–M10 | P2 · 入口调整与状态风险 | 原有业务路径、回执、受限本人申诉和关怀可达。私人内容泄露或误办他人事项均不可接受 |
| A1–A3 | P2 · 两项局部复现，一项体验改进 | 通用弹窗与词库都要核对，保留草稿保护和键盘可用性。下拉框按场景分别验收 |
| B1 | P2 · 已复现 | 零回复不出现展开入口，有回复仍能定位、收放和分页，无需手动刷新 |

优先级是本轮对影响的判断。P1 涉及隐私、内容归属或核心能力缺失，P2 涉及展示、操作和路径。下文分开列出实验结果、可从源码确认的现状和仍待验收的风险。

## D1　空回复列表被当成“可展开” · B1

**复现范围**　用小程序已有的[页面测试工具](../../liyuanci-miniprogram-uniapp/tests/support/page-runtime.ts#L9)执行实际定位逻辑、心愿与攻略列表脚本及暖评回复组件。替换会话、网络和平台边界，暖评按详情页的转交规则传入定位结果。读取三个原模板的展开条件和计数，编译公共操作栏模板，检查按钮文字。没有真实发帖或调用微信审核。

1. 从本人根评论受理后开始。模拟当前版本已公开，目标是根评本身，首次定位不带回复。等待随后同一楼的自动核对。
2. 对照两组同版本回包。第一组根评可见回复数为 0，回复列表为空。第二组为 1 且返回一条可见回复。两组均无后续页。
3. 定位结束后，心愿与攻略重新读取列表，暖评重置楼内状态。以同一根评的相同计数重新检查按钮，模拟刷新后缓存清空的效果。

| 场景 | 零条，首次定位 | 零条，自动核对后 | 零条，清空楼内状态后 | 一条，对照组三个时点 |
| --- | --- | --- | --- | --- |
| 心愿 | 无 | **展开回复** | 无 | 展开 1 条回复 |
| 悄悄话 | 无 | **展开回复** | 无 | 展开 1 条回复 |
| 攻略 | 无 | **展开回复** | 无 | 展开 1 条回复 |

**原因**　[服务端单楼结果](../../liyuanci-backend-go/internal/contentquery/comment_thread.go#L8)允许返回空的回复数组。小程序[定位到公开评论](../../liyuanci-miniprogram-uniapp/src/composables/use-comment-location.ts#L401)后会[重新核对根楼](../../liyuanci-miniprogram-uniapp/src/composables/use-comment-location.ts#L251)，即使回复为空也会把结果标成最新快照。随后三处将“取到过数据”当成“有数据可展开”。

| 场景 | 触发条件与误判 |
| --- | --- |
| 心愿 | [合并快照](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L342)产生空的回复页对象。[操作栏判断](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L947)在条数为零时仍因该对象存在而成立 |
| 悄悄话 | [详情传递定位结果](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L341)后，[空页也会标为已读](../../liyuanci-miniprogram-uniapp/src/components/WhisperReplies.vue#L53)。[操作栏判断](../../liyuanci-miniprogram-uniapp/src/components/WhisperReplies.vue#L207)把已读或出错也视为可展开 |
| 攻略 | [合并快照](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L102)同样写入空页，[操作栏判断](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L413)只需存在该页即可成立 |

[公共操作栏](../../liyuanci-miniprogram-uniapp/src/components/CommentActionBar.vue#L62)收到允许展开但没有正数的组合时恰好显示“展开回复”。清空楼内状态后误判消失，与用户描述一致。没有证据表明审核多生成了一条回复。只删文案仍可能留下箭头和可点空区域。停止自动核对还会破坏[已有的发言定位与计数要求](../contracts/community-optimization.v9.md#L24)。

**仍需核对**　真正发出回复时的自动展开、最后一条撤回或不可见、失败重试、连续发评、分页和切后台。特别区分“已确认零条”和“还没有可靠结果”。现有[定位测试](../../liyuanci-miniprogram-uniapp/tests/comment-experience.test.ts#L102)断言了刷新事件，[操作栏测试](../../liyuanci-miniprogram-uniapp/tests/comment-controls.test.ts#L6)检验传入的权限，未覆盖这里空快照与实际按钮文字的组合。

## D2　账号失效与清理完成发生在不同时间 · R1、M11

| 核对点 | 现有证据 | 评审判断 |
| --- | --- | --- |
| 最终确认和退出 | [小程序确认与受理提示](../../liyuanci-miniprogram-uniapp/src/pages/deletion/index.vue#L53)、[受理后清除会话](../../liyuanci-miniprogram-uniapp/src/stores/deletion.ts#L89)、[本机登录态](../../liyuanci-miniprogram-uniapp/src/stores/user.ts#L19) | 受理成功已经调用清除会话。页面还提示“请保存删除回执并查询清理进度”，提供复制、查询，容易让用户认为还需办理。应确认用户能直接回到未登录状态，无需再操作 |
| 服务端受理 | [注销入口](../../liyuanci-backend-go/internal/httpapi/privacy.go#L40)、[持久化注销意图](../../liyuanci-backend-go/internal/modules/privacy/service.go#L192)、[关联关系处理](../../liyuanci-backend-go/internal/modules/privacy/activation.go#L139) | 已有会话撤销和阻断旧内容访问的机制。返回 202 和 `processing` 说明已受理。即便清理执行进程暂时不可用，受理后也不能恢复原权限 |
| 完成判据 | [清理任务范围](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L465)、[完成前核查](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L615)、[头像](../../liyuanci-backend-go/internal/modules/privacy/avatar.go#L19)、[心愿图片](../../liyuanci-backend-go/internal/modules/privacy/wish_images.go#L19)、[悄悄话图片](../../liyuanci-backend-go/internal/modules/privacy/whisper_images.go#L19) | 当前 `completed` 核验普通数据库残留和恢复日志，外部对象另行回收。外部删除失败时“全部完成”缺少依据。此处为完成范围差距，未实测有文件残留 |
| 旧回执与未知结果 | [旧包受理校验](../../liyuanci-miniprogram-uniapp/src/utils/deletion.ts#L25)、[异常分支](../../liyuanci-miniprogram-uniapp/src/stores/deletion.ts#L110)、[管理端匿名查询](../../liyuanci-admin-vue/src/views/DeletionReceiptsView.vue#L160) | 旧包只接受处理中回执，受理时直接返回完成会被判为异常。会话已撤销且回包丢失时，目前无法凭旧登录补取回执。后台查询也依赖本人提供完整回执，不能据此要求新流程的用户自助善后 |

**反例**　用户确认后立即关闭小程序，清理数据库成功，头像存储暂时不可用。此刻账号必须已经不可用，任何端都不能据数据库回执声称所有普通文件已删除。待失败项实际清完才满足新口径。若因网络断开用户未收到结果，服务器也不得依赖用户再次提交。另按[基础需求六种匹配组合](../requirements/baseline.md#L357)分别检查存活方权限和额度，覆盖旧备份恢复后数据不可重新出现。既有[外部对象与恢复验收缺口](../development/backend/defects.md#L120)仍需独立验证。

## D3　“课程评论”的历史含义与新需求不同 · R2、R3、M03

**现状**　[12 月 2 日的需求](../requirements/campus-improvements-2026-12-02.md#L11)把“课程评论”用于一位老师讲授某门课的体验。[课程详情](../../liyuanci-miniprogram-uniapp/src/pages/resources/course.vue#L304)将评价和授课体验放在选中老师的内容中，[服务端读写范围](../../liyuanci-backend-go/internal/httpapi/learning_comments.go#L29)也绑定任课记录。用户本次确认要写整门课的短评，且不设置推荐选项。

**评审反例**　同一门课有两位老师，把课程短评记到第一位老师名下，换老师就会消失。把两位老师的评论拼成整课评论，则会改变历史发言对象和计数。没有老师的课程更无法靠任课记录发表。验收时再加一门同名课程，四处结果必须可区分。现有任课级匿名、投票和历史评论不迁移。

- [学习平台权限](../../liyuanci-backend-go/internal/modules/resourceplaza/authorization.go#L115)与[社区评论认证策略](../contracts/content-publishing-policy.v1.md#L3)有区别。建议课程短评继承学习资格。不能因“我的评论”汇总或社区允许未认证评论而扩大权限。
- [课程专用举报原因](../contracts/campus-improvements.v1.md#L20)目前只适用于授课体验，[管理端现有名称](../../liyuanci-admin-vue/src/views/system/ReportTypesView.vue#L17)却叫“课程评论专用”。须能识别举报的是整课短评还是某位老师的体验，不能把新举报记到历史对象。旧版[授课体验数据校验](../../liyuanci-miniprogram-uniapp/src/api/learning-comments.ts#L16)拒绝额外字段，旧包仍能查看、撤回和举报体验也是验收边界。
- 名称存在多处差异。小程序[导航栏](../../liyuanci-miniprogram-uniapp/src/pages.json#L307)为“我的学习目录申请”，[页内](../../liyuanci-miniprogram-uniapp/src/pages/resources/applications.vue#L52)为“我的学习申请”。管理端[侧栏](../../liyuanci-admin-vue/src/router/navigation.ts#L33)为“目录申请审核”，[路由](../../liyuanci-admin-vue/src/router/index.ts#L34)、[页面标题](../../liyuanci-admin-vue/src/components/LearningApplications.vue#L369)和[未确认提示](../../liyuanci-admin-vue/src/components/LearningApplications.vue#L308)仍含“学习目录申请”。[导入核对提示](../../liyuanci-backend-go/internal/modules/resourceplaza/import_plan.go#L324)也直接呈现给运营。保留“学习平台”和四类申请，不把“我补充的课程信息”限制为新增课程。

## D4　“我的评论”现有覆盖面不足 · M06a、M06b

[悄悄话设置](../../liyuanci-miniprogram-uniapp/src/pages/whispers/settings.vue#L66)先校验悄悄话开关，再在“我的评论”下仅读取暖评及其回复。直接把这个入口外移会漏掉四个来源，且一个模块停用可能挡住整页。

| 来源 | 当前可查范围 | 会漏掉或混淆什么 |
| --- | --- | --- |
| 心愿 | [后端本人列表](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L281)允许不指定心愿，含本人评论和补充。[小程序调用](../../liyuanci-miniprogram-uniapp/src/api/interactions.ts#L112)当前带单一心愿 | 仅看某条心愿会漏其他心愿。作者补充须明确类型，不能让它冒充根评论或改为评论身份 |
| 悄悄话 | [本人跨帖列表](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L367)和[原有处理动作](../../liyuanci-miniprogram-uniapp/src/pages/whispers/settings.vue#L278)已存在 | 外移后仍要保留回复目标、原帖失效、编辑与撤回权限。[旧驳回通知](../../liyuanci-miniprogram-uniapp/src/utils/chat.ts#L65)及[昵称设置回流](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L113)的目的不同 |
| 攻略 | [逐攻略公开读取和撤回](../../liyuanci-backend-go/internal/httpapi/guide_interactions.go#L16)、[已知目标定位](../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L267) | 遍历公开列表不能找回本人待审和驳回记录。[公开时间](../../liyuanci-backend-go/internal/modules/guide/comment_read.go#L73)不能充当首次提交时间 |
| 授课体验 | [任课首页](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_query.go#L124)仅返回一条本人记录，优先待审或已公开，否则取最近一条 | 先撤回再发表、驳回后另行提交都会遗漏更早记录。本人可看到历史状态不等于可重新读取已清空的正文 |
| 课程短评 | 当前只有[授课体验契约](../contracts/learning-platform.v2.3.md#L11)覆盖学习评价文字 | 新短评需要在整门课和本人记录中一致可查。原课程停用、资格失效时不能从汇总页绕过限制 |

**判断标准**　以本人实际发表且当前获准读取的记录为准。两个来源同文同秒各发一次，应保留两条。审核先后顺序改变，不能导致翻页重复或漏记录。某类数据失败应能知道缺了哪类，其余记录仍可操作。旧稿、已删除的内容和失权目标不可通过汇总补回。三档身份只覆盖原适用范围。

## D5　“我的”其余入口与权限 · M01–M05、M07–M11

| 核查项 | 证据与影响 | 评审意见 |
| --- | --- | --- |
| 名称 | [个人中心](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L64)的“通知中心、我的攻略、我的应愿”进页后分别可见[消息](../../liyuanci-miniprogram-uniapp/src/pages/inbox/index.vue#L291)、[草稿与发布](../../liyuanci-miniprogram-uniapp/src/pages/guides/mine.vue#L22)、[应愿记录](../../liyuanci-miniprogram-uniapp/src/pages/applications/index.vue#L487) | 同一列表名称一致。保留从具体心愿进入的申请动作、通知详情及会话切换，返回时核对状态 |
| 删入口 | [会话切换](../../liyuanci-miniprogram-uniapp/src/pages/inbox/index.vue#L291)、[首页活动](../../liyuanci-miniprogram-uniapp/src/pages/index/index.vue#L130)、[广场本人入口](../../liyuanci-miniprogram-uniapp/src/pages/whispers/index.vue#L65)独立存在 | 仅删个人中心三项。覆盖原[包分配需求](../requirements/matchmaking-v1.md#L7)中的个人中心活动入口约定，原报名、会话与发帖管理保留 |
| 资料与活动投稿 | [二维码](../../liyuanci-miniprogram-uniapp/src/api/resource-submission-qr.ts#L4)是公开配置。[文件所有人](../../liyuanci-backend-go/internal/entity/resource_file.go#L8)为上传管理员。[本人活动列表](../../liyuanci-miniprogram-uniapp/src/pages/events/mine.vue#L102)与[回执详情](../../liyuanci-miniprogram-uniapp/src/pages/events/receipt.vue#L74)才有可归属到学生的稿件 | 用户已选两类。资料侧仅展示现有投稿渠道。活动侧按[所属活动与本人受理记录](../../liyuanci-backend-go/internal/entity/collection_submissions.go#L6)分组。同名活动不能混在一起，活动改名后旧回执可认，跨页同一活动不能丢稿 |
| 认证 | [头部快捷入口](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L45)仅未认证可点，[普通菜单](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L76)始终列出。现有[测试](../../liyuanci-miniprogram-uniapp/tests/profile-verification.test.ts#L6)依赖原头部入口 | 仅去掉菜单会让待审、驳回用户不易续办。已认证隐藏办理入口，不能丢失其他业务中的身份验证和返回路径 |
| 黑名单 | [当前页面](../../liyuanci-miniprogram-uniapp/src/pages/blacklist/index.vue#L340)含“屏蔽管理”、常驻说明、目标屏蔽、列表及失败恢复 | 只删常驻说明，避免连带移除解除、确认和重试。普通列表不显示额外身份或原内容来源 |
| 警告与申诉 | [当前标题与切换按钮](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L396)为“账号安全与申诉”等，当前栏目不明显。[处罚通知](../../liyuanci-miniprogram-uniapp/src/utils/chat.ts#L88)带处罚引用但没指定申诉页，[页面默认进警告](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L29)，[目标核验](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L174)在申诉分支 | 有从通知进入后看不到对应操作的风险，尚未真机复现。明确目标和切换状态，保留[30 秒限制](../requirements/baseline.md#L173)、本人核验以及申诉未知结果保护 |
| 合并援助 | [公共目录](../../liyuanci-miniprogram-uniapp/src/pages/whispers/help.vue#L27)已有通往本人关怀的链接。[关怀卡](../../liyuanci-miniprogram-uniapp/src/pages/care/index.vue#L58)需要本人登录，[通知](../../liyuanci-miniprogram-uniapp/src/utils/chat.ts#L85)可直接进入 | 两者有独立的可见性。公共目录无配置时仍要能读本人关怀，游客不能看到他人通知。旧通知直达本人卡的能力不能丢 |
| 账号注销 | [个人中心](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L89)、[设置页](../../liyuanci-miniprogram-uniapp/src/pages/settings/index.vue#L1286)仍称“账号注销与删除进度”，[内页](../../liyuanci-miniprogram-uniapp/src/pages/deletion/index.vue#L150)称“注销账号” | 同步核对两个来源和返回行为，完成条件见 D2 |

## D6　管理端现有视觉问题和交互保护 · A1–A3

**局部实测**　用管理端现有依赖在内存中加载项目样式、每页数量组件和通用放弃修改确认框。离线运行 Chrome 159.0.8154.59，1280 × 720，浅色，输入内容为合成示例。未登录运营账号。

| 操作 | 实测结果 | 评审判断 |
| --- | --- | --- |
| 打开通用“未保存的修改” | 可见“继续编辑”“放弃修改”。关闭按钮为 40 × 40 像素的紫色实底，图标宽 18 像素，图标中心相对按钮中心右偏 6 像素。Esc 返回保留修改的结果 | [全局按钮样式](../../liyuanci-admin-vue/src/assets/styles/main.css#L99)排除了普通对话框关闭按钮，仍作用于消息框关闭按钮。实测有偏移，且关闭动作具有与主操作相似的底色。美观结论仍需实际界面评审 |
| 仅悬停文本框，再用鼠标点击输入框和每页数量选择框 | 悬停输入框时无实线。鼠标点击输入框及选择框均出现 3 像素实线，距控件 4 像素。用 Tab 到达选择框时也有相同外圈 | 两种操作都命中[全局可见焦点规则](../../liyuanci-admin-vue/src/assets/styles/main.css#L120)。只改悬停无法消除点击后的外圈，全部消除又会失去键盘定位依据 |
| 下拉框范围盘点 | 源码中 32 个 Vue 文件共 76 处原生选择控件声明。包含[每页数量](../../liyuanci-admin-vue/src/components/PageSizeSelect.vue#L9)、[课程学分](../../liyuanci-admin-vue/src/components/LearningCreditSelect.vue#L29)等，另有[筛选与弹窗样式](../../liyuanci-admin-vue/src/assets/styles/experience.css#L47) | 这是静态覆盖面。未逐项证实遮挡、裁切或选值错误。按 A3 分开核对内容可读、值不变和选择动作，不能凭静态截图验收展开状态 |

**容易漏掉的第二条路径**　[通用确认框](../../liyuanci-admin-vue/src/components/confirmDiscardChanges.ts#L7)使用“放弃修改”。[词库内部切换](../../liyuanci-admin-vue/src/views/WordlistsView.vue#L607)另有同标题的弹窗，按钮为[放弃并继续](../../liyuanci-admin-vue/src/views/WordlistsView.vue#L767)。二者共享部分内容但取消和确认各有入口。词库尚未做本次浏览器实测。另有[浏览器原生离开保护](../../liyuanci-admin-vue/src/composables/useUnsavedChanges.ts#L18)，应独立验收。鼠标外围线与[窗口重新聚焦的权限复核](../../liyuanci-admin-vue/src/App.vue#L27)无关。

## 评审依据与验证限制

使用本地 `develop`。以下提交标识对应本次阅读的源码及修改前的文档。原文件按 SHA-256 区分同名历史输入。

| 来源 | 版本 |
| --- | --- |
| 《liyuanci优化.md》共 43 行 | `3872e63fe0755c766eff8942e178d8c26be8995a3320b901b654a63199013375` |
| 主仓库 | `b7fe2fcceaa996ee751f4aead5dfaa883eaa7d8a` |
| 文档 | `351c8090e671b30eea7ae4e99229ed9bc047842d` |
| Go 后端 | `6506a0215c9a0695c687e208f712c7524589090d` |
| 管理端 | `2cc16383ea69a1294fafa127bfe304a7a272b992` |
| 小程序 | `71516ed99444778e0a6a7e588580fba83b987d99` |

- 小程序运行现有注销、授课体验、警告与申诉、关怀、个人中心认证、评论定位与操作栏、暖评与心愿回复、攻略详情共 10 个测试文件，77 项通过。另做 D1 六组合成对照，复现零回复异常。
- 管理端运行通用放弃修改、工作区抽屉、词库页面 3 个测试文件，29 项通过。另做 D6 离线浏览器核查。既有测试通过仅说明当前受测行为，未覆盖新增需求。
- 后端、授权、历史兼容、外部清理为静态核对。没有注销任何账号，未操作数据库或外部存储，未做真实服务联调、微信真机、全量浏览器或线上验收。课程短评的资格、长度和限额、本人记录排序等建议仍属于评审稿，不构成人工审批。
