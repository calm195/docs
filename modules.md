# 模块文档总览

更新于 2026-12-23。本页集中模块范围与有效输入，实现、缺陷、计划在[三端入口](README.md)维护。固定设计和契约中的历史 `not-implemented` 不作为当前进度。

品牌页、内容分享页、微信卡片和六类单图海报见[分享体验 R1 确认稿](design/share-experience-2026-12-23/README.md)、[小程序原型](design/share-experience-2026-12-23/index.html#brand)、[管理端配置](design/share-experience-2026-12-23/admin.md)、[配置原型](design/share-experience-2026-12-23/admin.html#brand)和[后端方案](design/share-experience-2026-12-23/service.md)。全部分享取消学生认证限制，沿用非分享业务基准。见[增量契约](contracts/share-experience.v1.md)与[三端验收记录](design/share-experience-2026-12-23/acceptance.md)。

分享详情页导航、操作顺序与还愿故事转发见 [R2.2 确认稿](design/share-experience-2026-12-23/README.md#详情页-r22-确认稿)和[交互原型](design/share-experience-2026-12-23/detail-r2.html#wish)。以上详情以 R2.2 为准，其他场景沿用分享体验 R1。

《任务盒体验版优化建议》七张参考图对应的[小程序视觉原型 R2（用户已确认）](design/task-box-visual-2026-12-23/README.md)包括[首页活动卡](design/task-box-visual-2026-12-23/index.html#home)、[愿主详情](design/task-box-visual-2026-12-23/index.html#owner)、[封存列表](design/task-box-visual-2026-12-23/index.html#sealed)与[心愿广场](design/task-box-visual-2026-12-23/index.html#plaza)。新年文案仅用于当期样例，跨期沿用布局与交互，文案取各期配置。上述页面以 R2 为准。心愿广场、还愿墙和我的心愿共用页头与文字下方的选中短线，见[实页验收记录](design/task-box-visual-2026-12-23/acceptance.md)与[活动名读取契约 v1.6](contracts/task-box.v1.6.md)。

任务投递、回复和愿主完成反馈的自动审核及举报分流见[任务盒契约 v1.5](contracts/task-box.v1.5.md)。

任务盒体验版第二版涵盖一人一期一盒、首页进度、广场混流、两张额度、公开卡面、本人改稿与可编辑分类模板。见[新版需求与验收](reviews/task-box-optimization-requirements-v2-2026-12-23.md)、[合并设计](design/task-box-optimization-2026-12-23/README.md)、[开发计划与联合验收](design/task-box-optimization-2026-12-23/delivery.md)、[任务盒契约 v1.4](contracts/task-box.v1.4.md)、[服务端增补](design/task-box-optimization-2026-12-23/service-v2.md)、[小程序首页](design/task-box-optimization-2026-12-23/index.html#home)和[管理端模板](design/task-box-optimization-2026-12-23/admin.html#template)。

任务盒首版计数、跨期分类、心愿操作与署名优化见[需求评审](reviews/task-box-optimization-requirements-2026-12-23.md)、[缺陷分析](reviews/task-box-optimization-defects-2026-12-23.md)、[三端设计提案](design/task-box-optimization-2026-12-23/README.md)、[服务端方案](design/task-box-optimization-2026-12-23/service.md)、[小程序原型](design/task-box-optimization-2026-12-23/index.html)及[管理端原型](design/task-box-optimization-2026-12-23/admin.html)。

普通心愿与任务盒分入口新建、草稿隔离、换批及审核归属调整见[审核与送审契约](contracts/task-box.v1.3.md)、[原因与整改方案](design/task-box-remediation-2026-12-22/README.md)、[小程序原型](design/task-box-remediation-2026-12-22/index.html)、[管理端原型](design/task-box-remediation-2026-12-22/admin.html)和[开发计划](design/task-box-remediation-2026-12-22/delivery.md)。

2026-12-22 的任务盒界面方案涵盖首页倒计时、本期心愿列表、详情操作区、管理端独立导航与登录提示。活动同时只启用一期，小程序提供往期查看。[需求与缺陷评审](reviews/task-box-ui-review-2026-12-22.md) · [双端设计与原型](design/task-box-ui-2026-12-22/README.md) · [开发计划](design/task-box-ui-2026-12-22/delivery.md) · [活动开关与往期契约](contracts/task-box.v1.2.md)

任务盒基础规则涵盖永久有效、到点开盒和愿主逐条反馈。见[需求评审](reviews/task-box-requirements-2026-12-22.md)、[缺陷分析](reviews/task-box-defects-2026-12-22.md)、[双端设计稿](design/task-box-2026-12-22/README.md)、[数据与接口提案](design/task-box-2026-12-22/service.md)、[任务盒 v1 契约](contracts/task-box.v1.md)、[小程序原型](design/task-box-2026-12-22/index.html)、[管理端原型](design/task-box-2026-12-22/admin.html)及[开发计划与联合验收](design/task-box-2026-12-22/delivery.md)。独立的[每日任务库弹窗原型](design/task-box-2026-12-22/admin.html#daily)位于包分配模块。

账号注销、课程信息与短评、个人中心、评论回复和管理端控件的体验优化见[需求评审](reviews/experience-optimization-requirements-2026-12-17.md)、[缺陷分析](reviews/experience-optimization-defects-2026-12-17.md)、[三端设计评审稿](design/experience-optimization-2026-12-17/README.md)、[接口与数据设计提案](design/experience-optimization-2026-12-17/service.md)、[小程序原型](design/experience-optimization-2026-12-17/index.html)、[管理端原型](design/experience-optimization-2026-12-17/admin.html)、[增量契约与样例](contracts/experience-optimization.v1.md)及[开发计划与联合验收](design/experience-optimization-2026-12-17/delivery.md)。

管理端首页统计、业务导航、静默刷新、长窗口与关怀援助配置见[需求评审](reviews/admin-optimization-requirements-2026-12-16.md)、[缺陷分析](reviews/admin-optimization-defects-2026-12-16.md)、[交互与界面设计](design/admin-optimization-2026-12-16/README.md)、[接口与业务数据提案](design/admin-optimization-2026-12-16/service.md)、[增量契约 v1](contracts/admin-optimization.v1.md)、[管理端原型](design/admin-optimization-2026-12-16/index.html)及[开发计划与联合验收](design/admin-optimization-2026-12-16/delivery.md)。

评论身份、头像、审核后定位和作者公开状态见[需求评审](reviews/comment-requirements-2026-12-15.md)、[缺陷分析](reviews/comment-defects-2026-12-15.md)、[独立评审](reviews/comment-design-review-2026-12-15.md)、[修订对照](design/comment-experience-2026-12-15/README.md#评审修订对照)、[跨端设计稿](design/comment-experience-2026-12-15/README.md)、[三端开发方案](design/comment-experience-2026-12-15/delivery.md)、[评论接口 v9](contracts/community-optimization.v9.md)、[小程序原型](design/comment-experience-2026-12-15/index.html)、[读者与作者对照](design/comment-experience-2026-12-15/status.html)及[管理端复核原型](design/comment-experience-2026-12-15/admin.html)。

社区优化设计稿覆盖匿名昵称、运营可见性、广场与评论、校园攻略及活动投稿。可查阅[已确认需求](reviews/community-optimization-2026-12-10.md)、[三端详细方案](design/community-optimization-2026-12-10/README.md)和[可交互原型](design/community-optimization-2026-12-10/index.html)。

首页、广场换批、攻略管理与推荐、后台操作提示、轮播素材和固定首图见[第二轮需求和验收](design/community-optimization-2026-12-10/delivery-v2.md#范围与验收)。失效图片、重试、推荐、治理、授权、文章预览及广场恢复按[第三轮修复与验收](design/community-optimization-2026-12-10/delivery-v3.md)补充。接口见[原契约](contracts/community-optimization.v1.md)、[第二轮增量契约](contracts/community-optimization.v2.md)和[第三轮增量契约](contracts/community-optimization.v3.md)。

上传回执及编辑归属、推荐、失效对象、轮播和心愿公开卡片的复审修复见[第四轮修复及微信验收](design/community-optimization-2026-12-10/delivery-v4.md)和[第四轮增量契约草案](contracts/community-optimization.v4.md)。验收反馈里的原始首图与裁切、活动删除、攻略标题搜索见[社区验收反馈增量契约](contracts/community-optimization.v5.md)。

攻略首稿和改稿的自动通过条件、人工复核与审核回执见[攻略自动审核增量契约](contracts/community-optimization.v6.md)。

心愿详情、词库管理与管理端公共布局共用[分享心愿页与管理端界面调整需求](requirements/wish-share-admin-ui-2026-12-03.md)、[设计与开发方案](design/wish-share-admin-ui-2026-12-03/README.md)及[双端交互原型](design/wish-share-admin-ui-2026-12-03/index.html)。

增量协议：[图片展示](contracts/image-display.v1.md)、[内容治理查询](contracts/moderation-query.v1.md)、[特质驳回移除 v5](contracts/matchmaking.v5.md)。

两端 COS 上传、服务器中转及原键核实见[媒体直传增量契约](contracts/media-upload.v1.md)。

本轮设计：[心愿与内容互动改进v1](design/content-interactions-v1.md)，覆盖心愿发布与图片、解除活跃数量限制、匿名展示、评论楼中楼、收藏/浏览统计、未读角标及词库体验；增量协议见[内容互动v1](contracts/content-interactions.v1.md)，本地实现与验证边界见三端现状。

当前两端视觉与交互依据：[原型 v2 与开发参考](design/prototypes-v2/README.md)、[小程序路由映射](design/prototypes-v2/routes-mini.json)、[管理端路由映射](design/prototypes-v2/routes-admin.json)，实施顺序见[跨端计划](plans/README.md)。已有实现与字段追溯继续使用[页面与组件设计](design/client-experience-v1.md)、[全路由结构设计](design/client-page-families-v1.md)、[小程序全路由清单](design/client-pages-miniprogram-v1.md)、[管理端全路由清单](design/client-pages-admin-v1.md)、[样板接口边界](design/client-sample-api-v1.md)和[管理内容统计](contracts/admin-content-stats.v1.md)。原型合成数据不变更下列业务协议。

公开内容发现、学习平台举报与两端外壳本轮共用[体验优化需求](requirements/campus-improvements-2026-12-02.md)、[跨广场标签、短提示及导航设计](design/campus-improvements-2026-12-02/README.md)、[标签与课程举报接口](contracts/campus-improvements.v1.md)和[人工审核通过后的公开提示](contracts/reviewed-content-notices.v2.md)。小程序标签的视觉交互评审见[显示设计与可点击原型](design/hashtag-display/README.md)。 独立话题的输入、阅读和版本字段见[交互设计 v2](design/hashtag-display/v2/README.md)与[话题契约 v2](contracts/content-topics.v2.md)。

| 模块 | 当前范围 | 需求/设计 | 协议入口 |
| --- | --- | --- | --- |
| 包分配活动 | 公开活动浏览、活动报名、审核、个人与理想型标签、候选评分、全员自动分配、人工配对、结果发布和每日任务 | [需求v1](requirements/matchmaking-v1.md)、[设计v1](design/matchmaking-v1.md)、[自动分配设计v3](design/matchmaking-auto-pairing-v3.md) | [活动协议v1](contracts/matchmaking.v1.md)、[活动协议v2](contracts/matchmaking.v2.md)、[活动协议v3](contracts/matchmaking.v3.md)、[理想型特质v4](contracts/matchmaking.v4.md)、[个人特质与自动分配v6](contracts/matchmaking.v6.md)、[偏好与年级v7](contracts/matchmaking.v7.md)、[分类与结果状态v8](contracts/matchmaking.v8.md)、[公开活动v9](contracts/matchmaking.v9.md) |
| 展示字典 | 两端共用名称与排序、后台维护与版本审计 | 三端维护优化 | [展示字典增量](contracts/display-dictionaries.v0.2.1-r1.md) |
| 校园攻略 | 分类、推荐、作者编辑、审核和互动 | [Markdown 正文与插图](design/community-optimization-2026-12-10/guide-markdown.md)、[样式原型](design/community-optimization-2026-12-10/guide-markdown.html)、[其余攻略设计](design/community-optimization-2026-12-10/guides.md) | [图文契约草案](contracts/community-optimization.v8.md)、[自动审核](contracts/community-optimization.v6.md)、[作者待审版本](contracts/community-optimization.v7.md) |
| 随机个人资料 | 头像、形容词和名词维护，小程序候选预览与资料保存 | [跨端安排](plans/README.md#随机头像和昵称) | [随机头像和昵称增量 v1](contracts/random-profiles.v1.md) |
| 身份、学生认证与后台账号 | 微信会话、学生卡、人工审核、后台本地账号及角色 | [基础需求](requirements/baseline.md)、[身份与接口设计](design/api.md) | [学生会话](contracts/student-auth.v0.2.0.md)、[学生卡](contracts/student-card.v0.2.0.md)、[人工认证](contracts/verification.v0.2.0.md)、[审核历史增量](contracts/verification-history.v1.md)、[后台账号](contracts/admin-accounts.v0.2.0.md)、[头像](contracts/avatar.v0.2.1-r2.md)、[会话恢复与统计增量](contracts/trial-improvements.v0.2.1-r2.md) |
| 心愿、应愿与匹配 | 文字许愿、审核、主动上架、唯一匹配与生命周期 | [基础需求](requirements/baseline.md)、[领域/API设计](design/api.md) | [全站0.2.1](contracts/openapi.v0.2.1.json)、[基础语义](contracts/semantics.md)、[体验版增量](contracts/trial-experience.v0.2.1-r1.md)、[支持与热点](contracts/wish-support-hot.v1.md)、[许愿身份标签](contracts/wish-identity.v1.md) |
| 聊天、通知、还愿与分享 | 匹配会话、站内通知、故事、分享引用、公开主页 | [基础需求](requirements/baseline.md)、[架构](design/architecture.md) | [全站0.2.1](contracts/openapi.v0.2.1.json)、[聊天读取者增量](contracts/chat-viewer.v0.2.1-r1.md)、[本人阅读位置](contracts/chat-read.v1.md)、[通知与引导增量](contracts/trial-experience.v0.2.1-r1.md)、[分享增量](contracts/content-share.v0.2.1-r1.md) |
| 悄悄鲤与本人胶囊 | 文字、三档身份、昵称、暖评、抱抱、评论开关、本人胶囊与解忧入口 | [范围授权](approvals/2026-10-27-whispers-scope.md)、[需求](requirements/whispers-v1.md)、[详细方案](design/whispers-v1/README.md)、[验收边界](design/whispers-v1/delivery.md) | [whispers/1.0.0](contracts/whispers-v1-r2/README.md) |
| 审核、词库与安全治理 | 内置/自定义词库版本、试跑与恢复、内容复核、举报/处罚/申诉、opaque屏蔽 | [基础需求](requirements/baseline.md)、[安全设计](design/security.md) | [全站契约](contracts/openapi.v0.2.1.json)、[双词库增量](contracts/wordlist-dual.v0.2.1-r2.md)、[屏蔽增量](contracts/blocks.v0.2.1.md)、[树洞契约](contracts/whispers-v1-r2/README.md) |
| 内容发现与管理 | 公开列表搜索、累计热度、滚动周榜及后台内容查询和草稿导出 | 三端体验版改进 | [内容发现与管理增量](contracts/content-discovery.v0.2.1-r1.md) |
| 平台用户管理 | 用户列表/昵称搜索/详情/处罚历史，以及超管直接封禁/禁言 | [查询需求v1.1](requirements/admin-users-v1.1.md)、[直接处置v1.2](requirements/admin-users-v1.2.md)、[查询设计](design/admin-users-v1.1.md)、[处置设计](design/admin-user-restrictions-v1.md) | [admin-users/1.0.0](contracts/admin-users-v1/README.md)、[user-restrictions/1.0.0](contracts/user-restrictions-v1/README.md) |
| 资料广场与学习平台 | 认证查询、下载、反馈、分类与投稿，以及课程、教师、专题与分区。v2.2 涵盖课程学分、通选类别与任课信息，v2.3 覆盖学生对任课老师的授课体验评论 | [授课体验评论 v2.3（评审稿）](requirements/learning-platform-v2.3.md)、[v2.3 三端设计与交互原型](design/learning-platform-v2.3/README.md)、[课程学分与任课信息 v2.2（评审稿）](requirements/learning-platform-v2.2.md)、[v2.2 三端设计与原型](design/learning-platform-v2.2/README.md)、[教师、课程与任课关系新增申请 v2.1（评审稿）](requirements/learning-platform-v2.1.md)、[学习目录申请详细设计与原型](design/learning-platform-v2.1/README.md)、[学习平台与资料广场改造方案](requirements/learning-platform-v2.md)、[资料需求 v1.1](requirements/resource-plaza-v1.1.md)、[既有资料设计](design/resource-plaza-v1/README.md) | [资料投稿二维码](contracts/resource-submission-qr.v1.md)、[授课体验评论 v2.3](contracts/learning-platform.v2.3.md)、[课程学分与任课信息 v2.2](contracts/learning-platform.v2.2.md)、[名称预检与历史重提](contracts/learning-platform-name-review.v1.md)、[学习目录申请 v2.1](contracts/learning-platform.v2.1.md)、[学习平台与资料广场 v2](contracts/learning-platform.v2.md)、[resource-plaza/1.0.1](contracts/resource-plaza-v1-r2/README.md)、[文件与反馈汇总增量](contracts/trial-improvements.v0.2.1-r2.md) |
| 危机、关怀与隐私 | 危机隔离/限定证据、授权处置、账号注销、证据删除与恢复屏障 | [安全设计](design/security.md)、[树洞领域与隐私](design/whispers-v1/domain.md) | [全站0.2.1](contracts/openapi.v0.2.1.json)、[树洞契约](contracts/whispers-v1-r2/README.md)、[危机结案规则](contracts/review-remediation.v2.md#危机处置) |
| 基础设施与运维 | PG、Redis、独立worker、监控、开发与生产环境隔离 | [架构](design/architecture.md)、[数据库](design/database.md)、[性能](design/performance.md) | [后端运行说明](../liyuanci-backend-go/README.md)、[当前缺口](development/backend/defects.md) |

原始产品设想中的独立搭子、鲤币、语音/媒体等没有因本次整理进入已交付范围。需要扩展时按需求与授权流程新增有效版本。

需求v1.1对旧v1的引用、全站0.2.1对0.2.0的依赖、资料1.0.1对1.0.0的继承属于有效版本链；仍被契约输入指纹依赖的材料保留。旧计划与实现状态已合并至[跨端安排](plans/README.md)和各端三份文档。
