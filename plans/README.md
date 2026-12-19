# 跨端后续安排

更新于 2026-12-19。本页维护跨端依赖和执行顺序，各端滚动文档记录源码、验证和缺口。

## 三端评审修复

按[评审修复顺序](../reviews/three-client-code-review-2026-12-19.md#联合验收与发布顺序)先只读核对两域删除账本和数据库任务，核实清理进程可续办，再用兼容旧包的 API 验证[危机终态、评论与直传](../contracts/review-remediation.v2.md)。管理端与小程序可随后并行验收。启用前分别核对[后端](../development/backend/plan.md#三端评审修复)、[管理端](../development/admin/plan.md#三端评审修复)和[小程序](../development/miniprogram/plan.md#三端评审修复)的目标环境条件。

## 体验优化

[增量契约](../contracts/experience-optimization.v1.md) · [开发计划与联合验收](../design/experience-optimization-2026-12-17/delivery.md) · [后端 B56–B65](../development/backend/plan.md#体验优化) · [管理端 A56–A64](../development/admin/plan.md#体验优化) · [小程序 M48–M59](../development/miniprogram/plan.md#体验优化)

部署顺序为[核实旧版直传暂存和占位清单任务](../development/backend/plan.md#体验优化)、停止旧账号清理进程、迁移至 0069、切换清理与恢复进程、启用 API、配置专用举报原因、更新两端。各端上线条件见对应缺陷与计划。

1. B56 约定增量样例，A56、M48 固定现状。M49 独立修复零回复，A57、A58 并行，A59 接 A58。M50 整理入口，B64、A60、M51 统一课程信息名称。
2. B57 → B58 负责注销清理，A63、M58 联验退出和回执。B59 同期建立短评存储和注销关联，再并行 B60、B61、B62。B61 接 A61、A62，B60 和 B61 接 M55。M53 后由 M54 对接 B62 和 M55。
3. M52 接 B63 的活动分组，M56、M57 接 B64 的申诉及援助。B65、A64、M59 汇合，先验证旧包与新功能，再用含本轮数据的测试账号验证注销和隔离恢复，按功能分别启用。

## 管理端优化

[开发计划与联合验收](../design/admin-optimization-2026-12-16/delivery.md) · [管理端 A43–A55](../development/admin/plan.md#管理端优化) · [后端 B49–B55](../development/backend/plan.md#管理端优化) · [小程序 M46–M47](../development/miniprogram/plan.md#管理端优化)

1. A43 留存三项复现对照后，A44 修刷新与周期，A45 修窗口，A46 整理公共界面和路由。B49 同期交付统计、故事和关怀接口样例。
2. B50 补首次时间，B51 交付统计后接 A47。B52 与 A51 核对公开故事并接 A50 的审核入口。B53、B54 依次交付关怀版本和兼容读取，A54 与 M46 核对两种用途。目录和两类投递都能读统一版本后再开启首次归并。
3. A48–A50、A52、A53 按 A46 的导航与权限约定并行迁移，M47 核对学生端结果。A55、B55 汇合两项小程序回归，按 16 项场景联验各自可启用范围及回退路径。

## 鲤愿池社区优化

### 评论身份与审核后定位

[三端开发方案与验收](../design/comment-experience-2026-12-15/delivery.md) · [后端 B41–B48](../development/backend/plan.md#评论身份与审核后定位) · [管理端 A39–A42](../development/admin/plan.md#评论身份与审核后定位) · [小程序 M38–M45](../development/miniprogram/plan.md#评论身份与审核后定位)

1. B41 先交付分板块能力、新旧版本读写、原请求核实及署名审核样例。M38、A39 同步核对传输和版本差异。
2. B42 与 B43 并行。M39–M40、M42、A40–A41 按样例开发。B44–B46 共用整楼读取条件，B47 在 B44 和 B46 后接定位。M41 接 B44，M43 接 B46，M44 在 M41–M43 后接 B47，管理端接 B45。
3. 先跑通一条半匿名心愿楼内回复，再由 B48、A42、M45 联合核对三域。兼容读写、清理与审核先就绪，按旧包草稿保护和实际兼容能力分板块开启新写入。

### 攻略正文排版

[开发总计划与验收](../design/community-optimization-2026-12-10/guide-markdown.md) · [交互样式](../design/community-optimization-2026-12-10/guide-markdown.html) · [后端 B35–B37](../development/backend/plan.md#攻略正文排版) · [管理端 A35–A36](../development/admin/plan.md#攻略正文排版) · [小程序 M29–M32](../development/miniprogram/plan.md#攻略正文排版)

1. M29 与 B35 同时启动。以[v8 草案](../contracts/community-optimization.v8.md)及[共享样例](../contracts/community-optimization.v8.examples.json)验证输入与图片回填，先确定保存版本、上传未决和人工审核缺图三项处理规则。M29 给出选型结果，B35 完成三端契约定稿。
2. 两项完成后，B36 做服务端解析、回执与授权，A35 做人工通过前的图文核对和双栏展示，M30 做阅读、预览和版本切换。三端可并行，按同一批样例对齐。
3. M31 在 M29、M30、B36 后接通编辑与保存恢复。B37 在 B36 后备好联调数据，A36 在 A35、B36 后完成审核浏览器用例，M32 在 M31 后重建主工程。
4. B37、A36、M32 共同验收同篇攻略。按[13 项矩阵](../design/community-optimization-2026-12-10/guide-markdown.md#联调验收)先测多窗口重试、慢上传、缺图审核，再测首稿、改稿、权限、撤回与公开切换。

### 攻略 Markdown 实现复审修复

[修复总计划](../design/community-optimization-2026-12-10/guide-markdown-repair.md) · [后端 B38–B40](../development/backend/plan.md#攻略-markdown-实现复审修复) · [管理端 A37–A38](../development/admin/plan.md#攻略-markdown-实现复审修复) · [小程序 M33–M37](../development/miniprogram/plan.md#攻略-markdown-实现复审修复)

1. B38 与 M33 对齐原键回执和写入次数，M34 并行关闭撤销迟到回填。两个小程序任务合并后复验三项 P1。
2. A37 接 B38 的回执定义，B39 与 M35 接通语义校验和独立仓共享样例，M36 接 M34 补编辑、原图和检测状态。
3. B40 准备同一篇双版攻略与真实 API 断言，A38 与 M37 用最终构建联合验收。微信主工程分别实测 320 × 692、390 × 844，再按修复计划记录真机及实际供应商结果。

### 第五轮修复

按[第五轮修复计划](../design/community-optimization-2026-12-10/delivery-v5.md)先由 B30 联动 A27、M23，分别修复审核中断后无法核实及登录后点赞反转。B31 交两端操作提示与恢复样例，A28、M24 接入。管理端分线处理编辑保护、自动刷新和素材回执，小程序并行处理分享、搜索及本机草稿。B32、B33 对齐首图与轮播，B34、A34、M28 在完整后台和最终微信主工程联调。[后端 B30–B34](../development/backend/plan.md#社区优化第五轮修复) · [管理端 A27–A34](../development/admin/plan.md#社区优化第五轮修复) · [小程序 M23–M28](../development/miniprogram/plan.md#社区优化第五轮修复)

### 第四轮修复

[第四轮修复计划](../design/community-optimization-2026-12-10/delivery-v4.md)先处理上传误报与原表单归属，再并行补回执、推荐、轮播、公开心愿卡片及管理端反馈。跨端接口对齐后，用最终源码重建主工程，在微信开发者工具验证 320／390 像素页面、可见首图、实际选图和审核链。[后端 B24–B29](../development/backend/plan.md#社区优化第四轮修复) · [管理端 A22–A26](../development/admin/plan.md#社区优化第四轮修复) · [小程序 M19–M22](../development/miniprogram/plan.md#社区优化第四轮修复)

### 第三轮修复

本轮按[第三轮修复计划](../design/community-optimization-2026-12-10/delivery-v3.md)先补复现和接口样例，再并行处理轮播回执、素材发布、上传恢复、旧卡复核和攻略大图。其后接通推荐快照、授权与提示、版本审计、首图与文章预览、广场轮次，最后在完整后台与微信开发者工具联调，补旧包、媒体和真机验证。[后端 B16–B23](../development/backend/plan.md#社区优化第三轮修复) · [管理端 A14–A21](../development/admin/plan.md#社区优化第三轮修复) · [小程序 M14–M18](../development/miniprogram/plan.md#社区优化第三轮修复)

### 第二轮修复

[第二轮修复计划](../design/community-optimization-2026-12-10/delivery-v2.md)先按后端治理权限修正管理端，再并行推进全局提示、小程序首页和广场、攻略管理与排行、轮播扩库。素材上传和版本绑定共用一套服务，完成后并行接入运营轮播、固定首图，最后用同一后台与微信开发者工具联调。[后端 B10–B15](../development/backend/plan.md#社区优化第二轮修复) · [管理端 A07–A13](../development/admin/plan.md#社区优化第二轮修复) · [小程序 M10–M13](../development/miniprogram/plan.md#社区优化第二轮修复)

### 首轮开发与修复

先按专题定版公开、本人、运营接口与角色样例，再并行推进社区、攻略、活动。社区先补匿名与隐藏读链，攻略先建版本与审核，活动先建轮播及活动配置。两端可按契约同步开发，随后分别走通隐藏与旧链接、稿件审核与推荐、活动投稿与回执。各线汇合到实际首页和个人中心，完成旧包、开发库及微信真机验收后按兼容顺序交付。[开发顺序与十组验收](../design/community-optimization-2026-12-10/delivery.md) · [后端任务](../development/backend/plan.md#社区优化开发计划) · [管理端任务](../development/admin/plan.md#社区优化开发计划) · [小程序任务](../development/miniprogram/plan.md#社区优化开发计划)

12 月 12 日三端联调评审后，先修复独立运营授权、旧包升级提示及退役码恢复，再分线修复社区、攻略、活动，合包验证分阶段放行和停写回退。[缺陷与遗漏修复计划](../design/community-optimization-2026-12-10/delivery.md#缺陷与遗漏修复计划)

## 发布认证限制

目标环境先应用 0050，再同步更新 API、内容和悄悄话审核 worker，随后更新管理端与小程序。默认开启悄悄话和心愿发布认证限制，评论仅要求登录及发言资格。开关切换前在体验版核对旧包拒绝、已受理版本继续审核和已公开内容可读。[发布认证限制契约](../contracts/content-publishing-policy.v1.md)

## 资料投稿二维码与三端发布

生产账本当前为 0037。备份并核对账本后，顺序应用 0038 至 0047，核验话题回填。随后发布配套 API 与五类 worker、初始化课程举报原因，再发布管理端。运营在「资料管理 → 资料列表 → 投稿二维码」上传首张正式图片。微信体验版验收通过后再放量，后续换图实时生效。[三端上线复核](../reviews/release-readiness-2026-12-06.md) · [投稿二维码协议](../contracts/resource-submission-qr.v1.md)

## 跨广场话题与课程评论体验

目标环境先发布兼容场景识别的后端，完成四项原因初始化和存量公开内容回填，再开放话题入口。配套小程序覆盖旧版本后按需结束通用原因兼容期，手机导航随管理端构建复验。[开发计划与完成条件](../design/campus-improvements-2026-12-02/README.md) · [交互原型](../design/campus-improvements-2026-12-02/index.html) 独立话题上线时先应用 0044 至 0046，升级 API 与审核 worker 并配套审核台，最后开放小程序编辑入口。[独立话题契约](../contracts/content-topics.v2.md)

## 学习平台 v2.3 授课体验评论

先对齐评论、内容复核和举报处置契约，再由小程序与管理端按双端原型并行开发。首次联调从同一条待审评论走到公开、举报和下架。数据库、API 与相关 worker 先就绪，治理端具备处理能力后开放学生写入口。[开发计划与逐页验收](../design/learning-platform-v2.3/delivery.md) · [双端原型](../design/learning-platform-v2.3/index.html)

## 学习平台 v2.2 课程学分与任课信息

三端先对齐增量契约与样例，小程序、管理端按修正后的原型并行开发。首次联调走通课程学分更正、后台审核与个人中心回执。发布按扩库、兼容后端、管理端、小程序的顺序进行。[开发计划与逐页验收](../design/learning-platform-v2.2/delivery.md) · [双端原型](../design/learning-platform-v2.2/index.html)

## 教师、课程与任课关系申请

按[接口契约 v2.1](../contracts/learning-platform.v2.1.md)准备配套版本。部署时先核对数据库账本，应用尚未执行的迁移，更新 API 和账号清理 worker，再交付管理端和小程序。联调用一张带计分、周数和风格票的新开课申请跑通提交、审核及双向可见，再验证已有开课补齐、即时投票、冲突和注销。具体任务与交付条件见[开发计划](../design/learning-platform-v2.1/delivery.md)，交互可在[双端原型](../design/learning-platform-v2.1/index.html)走查。

## 学习平台与资料广场

先对齐契约和样例，随后并行开发后端目录与资料归属、管理端录入、小程序检索。首次联调用同一张期末卷走通上架、三入口读取和下架，专题与两类评价在各自依赖就绪后接入，最后合并做真机验收。[开发计划](../design/learning-platform-v2/delivery.md) · [需求与验收样例](../requirements/learning-platform-v2.md)

## 小程序与管理端体验改进

先核对已公开帖的本人读取与编辑，再并行交付学生卡续办、悄悄话互动和后台列表。材料续办须先提供本人查询与预览，服务端游标列表须先支持准确计数和按页查询，导航、浮窗及文案可并行推进。逐项交付条件与跨端用例见[实施计划与设计](../design/client-improvements-2026-11-25/README.md)及[交互原型](../design/client-improvements-2026-11-25/index.html)。

## 随机头像和昵称

先升级数据库并核对三个初始池，再接入管理端和小程序。联调时用后台启用和停用合成配置，确认当前小程序抽取结果随之更新。微信开发者工具验证换一组保留弹窗、候选撤销、头像下载与资料保存。正式交付时按数据库、后端、管理端、小程序顺序更新，并配置小程序 API 主机的下载域名。 [随机资料契约](../contracts/random-profiles.v1.md)

## 原型 v2 后续交付顺序

视觉与交互依据为 docs 提交 `9a08aec58f1ff0686a9c6eaf016b2b3b026bdf52` 的[原型说明](../design/prototypes-v2/README.md)、[两端原型入口](../design/prototypes-v2/index.html)及路由映射。原型覆盖37个小程序展示页面、登录弹窗和详情内回复，以及33个管理端入口；旧设计用于业务追溯，真实权限、数据规则和写入语义继续遵守有效契约。

| 顺序 | 依赖与协作 | 关闭标准 |
| --- | --- | --- |
| 1/P1 固定配套版本 | 核对三端源码提交与制品指纹；子仓库在develop按模块归档，主仓库main记录子模块引用。管理端依赖身份历史增量API；视觉改造本身不要求新增SQL | 源码、构建制品及有效契约对应，原素材与原型保留；提交不是部署 |
| 2/P1 目标后端 | 核对目标账本，仅补尚未应用的0032/0033，目录严格连续；不同SQL的旧原型账本先形成兼容方案；API与必要worker同版本 | 历史投影、六态结果、公开统计及原有协议同时可用，无隐式清库或主密钥替换 |
| 3/P1 正式账号及外部链 | 管理端岗位与小程序A/B微信配套，连接真实COS/CI、合法域名和专用材料 | 真实登录、学生卡、审核历史、内容/任务/模块说明完整跨端链及权限负例通过 |
| 4/P1 设备与发布 | iOS/Android、双主题、键盘/安全区、弱网和双设备复验；生产部署、微信上传/提审/发布按对应授权执行 | 本地、模拟器、物理设备和生产结论分别记录，制品固定，恢复与观察窗口明确 |

各端实现与已执行检查分别见[管理端现状](../development/admin/README.md)、[小程序现状](../development/miniprogram/README.md)、[后端现状](../development/backend/README.md)，本页不复制状态台账。后续两端仍可并行，接口变更先核对契约与授权，再由调用端接入。

## 本轮开发条件与协作

用户已允许启用子代理、启动本地服务、使用本地数据库且无需备份。执行可分为管理端、小程序、后端三个工作范围；主代理维护共享契约、文档、整体验收和集成。各端共享外壳、路由、状态库和样式由该端同一执行者统筹，避免同时覆盖；数据库迁移与共用测试数据由后端统一安排。

本机可启动 API、前端预览、微信开发构建和场景所需 worker；启动前核对已有进程、端口和数据库目标，复用适合的服务。按本机迁移账本显式升级、准备合成账号与业务数据，备份不作为本轮本地开发前置步骤。“无需备份”不意味着自动清库；现有主密钥、迁移账本和非本轮数据继续保留。数据库集成套件使用自身临时实例，避免并行用例改写共享联调数据。

服务命令与配置以各源码 README 和[后端开发者指南](../../liyuanci-backend-go/DEVELOPER_GUIDE.md)为准，旧记录中的端口和迁移状态在实施时重新核对。任务结束停止本轮启动且不再需要的进程，保留原有服务；专用合成联调数据可保留供复验，隔离集成套件的临时数据库自行清理。提交、推送、生产部署和微信上传按对应任务授权执行；本计划记录本地实施条件，不把这些条件扩展为生产操作授权。

## 变更交付依赖

| 范围 | 顺序与兼容要求 | 有效依据 |
| --- | --- | --- |
| 原型 v2 落地 | 按本页后续顺序交付；已定义的身份历史投影API须先于管理端只读视图上线。原型示例不直接改写业务协议 | [原型与开发参考](../design/prototypes-v2/README.md)、[管理端计划](../development/admin/plan.md)、[小程序计划](../development/miniprogram/plan.md)、[后端计划](../development/backend/plan.md) |
| 已有页面配套接口 | 核对账本后显式应用尚缺的0032/0033→API/worker→两端，目录严格连续；不同SQL的旧原型账本依校验和或未知版本拒绝并单独处理。视觉改造不直接要求新SQL | [包分配v8](../contracts/matchmaking.v8.md)、[公开内容统计](../contracts/admin-content-stats.v1.md) |
| 既有维护与安全修复 | 固定源码与安全依赖，三端检查/构建及后端隔离集成通过后，结合小程序MP-09剩余上游风险按授权交付API/worker和两端；该历史维护批次未新增SQL迁移 | [全仓审核](../reviews/full-code-review-2026-11-13.md) |
| 心愿图文与互动 | 核对各环境迁移账本，仅应用尚未执行的0029/0030；更新API/审核与隐私worker后交付两端。保留1–90天、默认7天及解除活跃数量限制的语义，旧二进制回退须兼容已有数据 | [互动协议](../contracts/content-interactions.v1.md) |
| 图片规格 | 后端先支持thumbnail/preview，再交付管理端展示图及小程序按需缩略图；所有规格同等鉴权，无新增迁移 | [图片协议](../contracts/image-display.v1.md) |
| 包分配 | 按账本补齐0019–0023、0025–0028相关结构，更新API/内容及隐私worker，再更新两端。旧算法未应用预览重新生成，资料/标签/教育/半分评分与报名快照一致 | [活动协议v7](../contracts/matchmaking.v7.md)、[自动分配](../design/matchmaking-auto-pairing-v3.md) |
| 支持和榜单 | 0024结构→API→两端，验证同一数据的支持/取消/周榜与后台权限 | [支持与榜单](../contracts/wish-support-hot.v1.md) |
| 字典及举报类型 | 对齐0018与API，更新两端；显示名称不驱动权限或状态，版本冲突与原键重试保持一致 | [字典协议](../contracts/display-dictionaries.v0.2.1-r1.md) |
| 资料、身份和树洞 | 按实际账本核对基础结构及对应API/worker；原生分享、下载、匿名身份、胶囊与危机治理同时纳入验收 | [有效契约入口](../contracts/README.md) |

首版包分配不导入旧数据。若另行迁移历史，须核对用户/报名映射、既有Taskids及查看记录；不能重算分数或重新随机分配任务作为历史。

## 联合验收顺序

| 阶段 | 协作与关闭标准 |
| --- | --- |
| 正式输入 | 按[后端主清单](../development/backend/defects.md#需要用户提供或协调开通的清单)核对资源、资料和权限；依赖不足只阻塞相关场景 |
| 核心业务 | 同一配套版本和隔离账号，管理端按真实岗位、小程序按A/B微信走通认证、心愿/聊天/还愿、树洞/胶囊、资料、安全及包分配；含拒绝、旧版本与重复操作 |
| 权限与恢复 | 三端验证撤权/换号/迟到响应；后端验证并发、清理、两域恢复前重删与失败门禁，数据库回执不扩大为外部全副本删除证明 |
| 设备与交互 | iOS/Android、双主题、弱网、原生选图/预览/分享/下载；管理端窄屏、键盘与错误恢复 |
| 容量与交付 | 固定负载下分别验证图片、分页和配对/发布成本、积压恢复与告警；生产部署、微信上传/体验版/提审/正式发布按授权分别记录 |

各端后续事项：[后端](../development/backend/plan.md)、[管理端](../development/admin/plan.md)、[小程序](../development/miniprogram/plan.md)。启动和部署命令集中在[后端开发者指南](../../liyuanci-backend-go/DEVELOPER_GUIDE.md)，不在计划中复制易失效的命令。
