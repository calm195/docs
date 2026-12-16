# 管理端优化 · 需求评审与缺陷分析

2026-12-16 · 第一步 · [需求、范围与验收条件](admin-optimization-requirements-2026-12-16.md)

**复现了三类问题。** 常用屏幕高度下，“新建资料”可能看不到保存按钮。自动刷新会移动首页内容、清空列表。另有一处统计误读风险，切换到“最近一年”失败后，界面仍会用年范围展示原来的日数据。前两项来自附件第 79–80 行，第三项是本次复查新增的发现。附件末尾的空白 bug 项不另计。

| 编号 | 评审建议 | 用户影响 | 关闭条件 |
| --- | --- | --- | --- |
| D1 | P1 · 已复现 | 部分长弹窗的末尾字段、保存或取消操作被裁掉 | A08、A09，原失败尺寸能操作，现有可滚动弹窗和抽屉仍可用 |
| D2 | P2 · 已复现 | 页面在后台读取时跳动，操作人员会丢失正在看的行 | A06、A07，相同数据刷新全过程位置稳定，失权时仍清除数据 |
| D3 | P1 · 已复现 | 切换统计周期失败后，所选周期与读到的数据不一致 | A05，重试、失败、迟到响应均不会混用两个周期 |

优先级按是否妨碍完成任务或造成统计误读评定。以下保留改动前的复现结果，修复及复测范围见[管理端现状](../development/admin/README.md#管理端优化)。

## D1　长弹窗有内容却滚不到底

进入“资料列表 → 新建资料”，保持默认表单，鼠标移至弹窗正文，向上滚至顶部再向下滚到底。比较最后一项和“保存草稿”的位置，并用按钮中心的实际命中元素复查。用“课程管理 → 新增课程”重复操作。测量单位为 CSS 像素。

| 浏览器视口 | 新建资料 | 新增课程 |
| --- | --- | --- |
| 1440 × 900 | 末项与保存可达 | 末项与保存可达 |
| 1366 × 768 | 末项可达，保存被裁掉 | 末项与保存可达 |
| 1280 × 720 | 末项和保存均被裁掉 | 末项与保存可达 |
| 1280 × 540 | 末项和保存均被裁掉 | 保存仅露出一部分，中心无法点中 |
| 844 × 390 | 末项和保存均被裁掉 | 末项和保存均被裁掉 |
| 390 × 844 | 末项可达，保存被裁掉 | 末项与保存可达 |

**定位。** 1366 × 768 下，“新建资料”弹窗可见下边界约为 730，按钮位于 786–826。内容需要 800 高，容器可用高度只有 689，超出部分被隐藏。正文虽然允许滚动，实际可见高度与内容高度同为 612，滚轮前后滚动距离一直为 0。外层遮罩也没有可滚动余量。

[居中弹窗样式](../../liyuanci-admin-vue/src/assets/styles/learning-workspace.css#L119)规定纵向弹性布局和最大高度。[共用窗口](../../liyuanci-admin-vue/src/components/WorkspaceDrawer.vue#L82)同时带页面样式，[页面网格规则](../../liyuanci-admin-vue/src/assets/styles/experience.css#L9)也命中了弹窗。本次构建中最终布局为网格，行间距 22，正文被撑开，底部操作溢出。直接核对[新建资料](../../liyuanci-admin-vue/src/views/ResourcesView.vue#L296)和[新增课程](../../liyuanci-admin-vue/src/components/LearningCatalog.vue#L616)可再次观察。

**对照。** 在 1280 × 540、844 × 390 和 390 × 640 下，[创建后台账号](../../liyuanci-admin-vue/src/views/AccountsView.vue#L375)可随遮罩滚动，[新建征集活动](../../liyuanci-admin-vue/src/views/community/EventConfigurationView.vue#L202)抽屉正文可滚动，均可触达最后一项和主按钮。管理端有 48 处共用窗口引用和 4 处直接对话框声明。上述 4 个样本只说明对应页面、内容和尺寸，不能把所有窗口都列为已复现，也不能只按是否显示滚动条判断。

## D2　自动刷新时插入提示或清空内容

1440 × 900 下先等首屏加载完成，滚动位置为 0。首页两个热点榜各带 10 条合成数据。给业务读取增加 950 毫秒延迟，模拟窗口重新聚焦，刷新前、请求中、返回相同数据后分别测量。另以 10 个合成后台账号复查列表。

| 观测对象 | 刷新前 | 请求中 | 同一批数据返回后 |
| --- | ---: | ---: | ---: |
| 首页统计卡顶部距视口顶端 | 194.8 px | 262.0 px | 194.8 px |
| 两个热点榜合计行数 | 20 | 0 | 20 |
| 首页文档高度 | 1769 px | 1108 px | 1769 px |
| 后台账号表格行数 | 10 | 0 | 10 |
| 账号页文档高度 | 1107 px | 900 px | 1107 px |

**定位。** [自动刷新](../../liyuanci-admin-vue/src/composables/useAutomaticRefresh.ts#L7)在页面可见且满足当前业务条件时，每 30 秒或窗口重新聚焦触发。此次浏览器实测走聚焦路径。源码中 37 个 Vue 文件共 44 处调用，包含列表和详情。

- [首页](../../liyuanci-admin-vue/src/views/DashboardView.vue#L98)在已有统计上方插入“正在读取统计…”，使统计区下移约 67.2 px。[两个榜单](../../liyuanci-admin-vue/src/components/DashboardHotList.vue#L21)先清空原结果，再展示“正在读取热点…”。
- [账号列表](../../liyuanci-admin-vue/src/views/AccountsView.vue#L114)重新读取前清空行。[心愿和悄悄话列表](../../liyuanci-admin-vue/src/composables/useContentManagement.ts#L104)也有清空路径，[身份审核](../../liyuanci-admin-vue/src/views/IdentityView.vue#L227)存在加载提示与表格互换的分支。后两处为静态排查，尚未实测。只去掉顶部文字仍可能丢行或回到页首。
- [全局通知](../../liyuanci-admin-vue/src/components/FloatingNotice.vue#L153)另有固定定位。隐藏全部通知会丢掉提交结果。取消聚焦检查还会影响[权限复核](../../liyuanci-admin-vue/src/App.vue#L23)。[资料编辑](../../liyuanci-admin-vue/src/views/ResourcesView.vue#L121)允许后台核对新版本，须保留输入和冲突提示。

## D3　切换到年趋势失败后仍保留月趋势

1. 首页成功读取“最近一月”，从 11 月 17 日到 12 月 16 日共 30 天，注册与认证两条曲线共 60 个点。
2. 点“最近一年”，只让这次统计请求返回 503。页面出现服务暂不可用提示。
3. 按钮显示已选择“最近一年”，图中仍有 60 个点，横轴仍从 `11-17` 到 `12-16`。即使页面已提示读取失败，按钮与曲线仍指向不同周期。

[切换逻辑](../../liyuanci-admin-vue/src/views/DashboardView.vue#L53)先改变选中范围，成功时才替换统计。失败只记录错误。[横轴标签](../../liyuanci-admin-vue/src/views/DashboardView.vue#L93)依赖上一次结果，按钮则依赖新选择。新需求增加第二张图，两张图和读数提示都应能辨明实际时间范围。

## 首页需求评审

两张图已确认都看各期新增。内容以首次实际公开或上架为界，按当前留存回看，删除后同步调整原所属期。从未公开的草稿和仅通过审核但未公开的记录不计。现有统计按旧规则运行，以下差距属于需求变更。

| 评审点 | 现状证据 | 对需求的影响 |
| --- | --- | --- |
| 四项用户统计 | [首页统计](../../liyuanci-backend-go/internal/modules/adminauth/dashboard.go#L87)汇总的 `new_users` 是过去 30 × 24 小时新增，序列则按日或月。当前认证数看账号状态，历史认证按最早通过时间去重，原注册与认证曲线均为累计。 | 不能把“最近一月新增用户”直接改名为“当日注册”，也不能读年图最后一个月代替今天。缺少独立的当日认证数。新图需要新增注册人数、首次认证人数，不能按审核次数计。 |
| 四类内容 | 现有首页只有心愿、达成和资料，按创建时间统计心愿和资料，含从未公开的草稿。[心愿与悄悄话管理](../../liyuanci-backend-go/internal/modules/moderation/admin_content_repository.go#L12)还会排除非存续作者和隐私屏障记录。 | 总量和趋势都要排除未公开草稿。保留一条窗口前已首发的内容、一条昨天建稿今天首发的内容，能识别把首次创建、期末累计误作各期新增的问题。 |
| 悬停读数 | [现有图表](../../liyuanci-admin-vue/src/views/DashboardView.vue#L158)给半径 2.5 的圆点设置了浏览器原生标题，已含单条序列的日期和值。 | 原生标题不能保证重合点都能读到，也未提供逐期键盘读数。补充同一期多条线、全零、图表边缘和触屏场景。 |
| 删项与兼容 | [现行约定](../contracts/trial-improvements.v0.2.1-r2.md#首页统计)包含统计说明字段。[现有折叠区](../../liyuanci-admin-vue/src/views/DashboardView.vue#L186)同时承载明细、说明和指标切换。[旧管理端](../../liyuanci-admin-vue/src/services/dashboard.ts#L22)仍严格校验六项指标和说明。 | 按要求删除整个折叠区。后续调整统计字段时需兼顾旧管理端的读取要求。本轮未改契约。 |
| 两个热点榜 | [首页榜单](../../liyuanci-admin-vue/src/views/DashboardView.vue#L236)分别读取心愿与悄悄话的[公开周榜](../contracts/wish-support-hot.v1.md)。 | 附件删除的是常用工作入口和达成愿望数目，未要求删除榜单。留存总数包含的非公开内容不会因此进入公开榜单。 |

**首次计数。** [心愿](../../liyuanci-backend-go/internal/modules/wish/publication.go#L34)和[攻略](../../liyuanci-backend-go/internal/modules/guide/review.go#L74)分别记录首次公开时间。[悄悄话重提或撤回](../../liyuanci-backend-go/internal/modules/whisper/commands.go#L357)会清空当前公开时间，[资料重新上架](../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L365)会更新最近上架时间，验收时应核对同一条内容只在首次公开或上架的期间计一次。

## 导航与功能评审

当前[菜单清单](../../liyuanci-admin-vue/src/router/index.ts#L31)有 41 项，含首页和本人改密，不含词库的附属入口。附件第 27–73 行原始结构有 35 个可进入的侧栏末级项，含首页。原清单漏列下表七项，已逐项确认保留。按对话补入反馈建议、目录申请审核、展示字典、危机处置、注销回执查询共五个末级入口，固定首图和证据清理在相关页面内进入。最终为 **40 个侧栏末级项，另加顶栏更改密码**。

| 旧入口和现有地址 | 现有工作范围及遗漏后果 |
| --- | --- |
| [反馈建议](../../liyuanci-admin-vue/src/views/FeedbackView.vue) `/feedback` | 审核运营回复后办结并通知提交人。已确认归用户管理。 |
| [学习目录申请](../../liyuanci-admin-vue/src/components/LearningApplications.vue#L370) `/learning/applications` | 归学习平台的“目录申请审核”。直接维护正式课程不能处理学生已提交的新增和更正申请。 |
| [展示字典](../../liyuanci-admin-vue/src/views/system/DictionariesView.vue#L176) `/dictionaries` | 归系统管理。超管维护两端的名称、排序和启停。举报类型有[独立维护规则](../contracts/display-dictionaries.v0.2.1-r1.md)，不能取代字典。 |
| [固定首图](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L302) `/operations/home-hero` | 归轮播配置。第一张不可跳转的图文与普通轮播共用权限、素材和引用检查，能单独恢复默认。 |
| [危机工作台](../../liyuanci-admin-vue/src/views/CrisisView.vue#L107) `/crisis` | 归危机处置的常规来源。保留接手、跟进、核对投递和限定证据，移除首页快捷入口后仍能直达。 |
| [悄悄话危机](../../liyuanci-admin-vue/src/views/WhisperCrisesView.vue#L208) `/whispers/crises` | 归危机处置的悄悄话来源，含私密胶囊的限定证据。误报、结案和授权边界仍按各来源的原有规则。 |
| [删除任务与回执](../../liyuanci-admin-vue/src/views/DeletionReceiptsView.vue#L77) `/deletion-receipts` | 拆为危机处置内的证据清理和用户管理下的注销回执查询。[两类查询](../contracts/admin-governance-workspaces.v1.md#证据删除任务列表)分别使用任务标识和用户主动提供的完整匿名凭据，不能互换。 |

**同名入口与权限风险。** [现有侧栏](../../liyuanci-admin-vue/src/components/AdminLayout.vue#L48)仅对词库单独处理下级目录。[菜单资格](../../liyuanci-admin-vue/src/router/index.ts#L22)还参与[直达地址鉴权](../../liyuanci-admin-vue/src/router/index.ts#L380)。只按名称合并可能串到另一个活动、专题或审核队列。只把旧项从侧栏移除，可能影响旧地址的岗位校验。尤其要分别验证有权进入某个子项、无权进入相邻子项的账号。

**容易漏掉的工作。** [常规内容审核](../../liyuanci-admin-vue/src/views/ModerationView.vue#L63)还包含应愿留言、私聊、还愿故事、评论和补充。[授课体验评论](../../liyuanci-admin-vue/src/views/CommentGovernanceView.vue#L10)审核和举报复用现有来源切换。[攻略列表](../../liyuanci-admin-vue/src/views/community/GuideGovernanceView.vue#L195)与[攻略审核](../../liyuanci-admin-vue/src/views/community/GuideReviewsView.vue#L342)分别负责已公开内容治理和送审稿处理，岗位不同。更名后仍要能按来源找到原案件、核实决定并返回。

**有业务增量的入口。** 现有[心愿详情](../../liyuanci-admin-vue/src/components/PublicationDetail.vue#L74)与[已审内容读取规则](../../liyuanci-backend-go/internal/modules/wish/admin_publication.go#L15)支持查看符合条件的还愿故事，没有独立故事管理清单。另有[公共援助目录与本人关怀资料](../../liyuanci-backend-go/internal/config/values.go#L21)两种数据，[本人关怀卡](../../liyuanci-backend-go/internal/modules/moderation/crisis_delivery.go#L143)保存投递时资料。当前管理端未见这两份资料的在线编辑与发布入口。不能把个案处置权限直接当作配置发布权限。

### 关怀资料可以共用到哪一步

- [公共援助页](../../liyuanci-miniprogram-uniapp/src/pages/whispers/help.vue#L27)允许游客主动读取。每一项都有名称、联系方式和来源链接。[现有目录校验](../../liyuanci-backend-go/internal/modules/whisper/policy.go#L134)区分热线和学校预约，热线类型本身不能证明服务时段。
- [关怀卡页面](../../liyuanci-miniprogram-uniapp/src/pages/care/index.vue#L145)呈现专用文案、24 小时渠道和预约方式。[通知入口](../../liyuanci-miniprogram-uniapp/src/utils/chat.ts#L85)定位到具体卡片，[读取服务](../../liyuanci-backend-go/internal/modules/chat/care.go#L21)复核接收人。当前保存的是发出时的资料，调整新配置不能回写已发卡。
- 两处重复的是运营人员维护的联系方式、来源及核验信息。已确认合并维护，分别预览。主要风险是将普通渠道误标为全天服务、把卡片文案带到公开目录、用当前值覆盖历史记录。验收时要比较一次发布前后的公开目录、新卡与旧卡，并用另一个账号验证旧链接。

## 核对边界

- 本地 `develop`，管理端 `f2658cf37d9caed06513a6df6f1aeaa9b154cbeb`，后端 `b65dd24327fca55a44d7b6572174e6eb1a0ee3fe`，小程序 `71516ed99444778e0a6a7e588580fba83b987d99`，文档起点 `3899539781f1410e6c9055e6b5348ec5d7125f96`。
- 使用当前源码临时构建管理端，以本机 Chrome 159.0.8154.59 加载页面。使用合成超管会话和拦截的接口响应，实际执行页面、样式和路由，不提交表单。浏览器未连接业务接口。
- 开发库使用人工构造的数据，未将其作为业务评审依据。未访问体验或生产服务，未完成真实岗位、真机、全部弹窗或新需求验收。
