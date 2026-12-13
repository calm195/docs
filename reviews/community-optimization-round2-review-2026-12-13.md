# 社区优化第二轮修复交叉复审

2026-12-13 · develop · **建议暂缓整轮验收。** 三端 17 项任务均有实现。当前范围中有 5 项高优先级问题，集中在轮播跳转、发布、重试和异常恢复。另有一项影响带图攻略的既有上传缺陷。常规操作已有联调证据，不能据此关闭并发、旧包和真机验证。

依据为[第二轮修复计划及验收场景](../design/community-optimization-2026-12-10/delivery-v2.md)、[增量契约](../contracts/community-optimization.v2.md)和[后端](../development/backend/plan.md#社区优化第二轮修复)、[管理端](../development/admin/plan.md#社区优化第二轮修复)、[小程序](../development/miniprogram/plan.md#社区优化第二轮修复)任务表。旧设计与新计划冲突之处以新计划为准。三个空白子代理独立主审各端并反向检查调用方，主审复核源码、原联调脚本与截图，另用隔离实例验证争议场景。问题按同一原因归并，编号供复测使用。

## 优先修复

| 编号与任务 | 触发条件和影响 | 修订与关闭标准 |
| --- | --- | --- |
| 01 · P1 · B13、B14、B15、A11–A13 | **失效图仍可发布。** 隔离实库中保留已审图片记录，切到缺少该对象的本地存储。预览已失败，首图仍从有效版本 8 更新到 9，在线轮播也能保存，公开详情可读但取图失败。[绑定检查](../../liyuanci-backend-go/internal/modules/collectionevent/assets.go#L101)只判断记录和删除位，[轮播](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L175)和[首图](../../liyuanci-backend-go/internal/modules/collectionevent/hero.go#L106)都使用它。[实际读图](../../liyuanci-backend-go/internal/modules/collectionevent/asset_images.go#L217)发生在发布之后。 | 新绑定、上线和发布前核实指定版本的字节可读及摘要一致，事务内再核对版本与资格。明确失败时保留原图文、引用和版本，不记成功审计。[预览失败](../../liyuanci-admin-vue/src/components/BannerAssetImage.vue#L35)应阻止选用坏图。下线、改绑和恢复默认仍能使用。补对象丢失、摘要不符、暂时不可读及发布后失效的单项剔除测试。 |
| 02 · P1 · B13、A11–A13 | **核实上传会选中另一张图。** 甲上传 A 成功但丢响应，目录随后换成 B。隔离实库原键重放返回的是第 2 版 B。[创建回执](../../liyuanci-backend-go/internal/modules/collectionevent/asset_images.go#L134)和[换图回执](../../liyuanci-backend-go/internal/modules/collectionevent/assets.go#L279)均读目录当前图。[选图器](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L69)合成复测中自动选中 B 并提示已选用，预览 404 仍可发布。 | 原命令应关联不可变图片 ID。重试只确认 A，目录变化应提示重新核对，素材已删除时不得返回可选项。用两名运营分别覆盖换图、改名、删除和原键重试，核对最终绑定的图片 ID 与字节。 |
| 03 · P1 · B14、A12 | **已删除的轮播可被迟到的创建请求重新上线。** 原轮播创建后下线并删除，超过普通回执有效期，同一操作者原键、原载荷再次创建，实库生成新 ID 且公开可读。原 ID 仍失效。[配置命令](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L172)未纳入[长期回执](../../liyuanci-backend-go/internal/modules/collectionevent/service.go#L177)，[过期后重新执行](../../liyuanci-backend-go/internal/execution/command/engine.go#L284)。测试使用 1 毫秒有效期，[开发代码](../../liyuanci-backend-go/internal/app/development.go#L145)为 24 小时，[公共配置](../../liyuanci-backend-go/configs/common.yaml#L125)为 168 小时。 | 轮播创建键与资源生命周期关联，删除后保留可识别的原结果或明确告知已失效。过期前后重复核实均不再创建，不增加公开项、引用和审计。另验原键异载荷及撤权后的旧请求。 |
| 04 · P1 · B13、A11–A13 | **上传持续失败会锁住整个编辑流程。** 管理端组件分别在素材库、新增轮播、固定首图模拟连续两次 503，均无法改选文件或预置图、切换路由，相关抽屉无法关闭。模拟代理 413 也会锁住，422 能恢复。[审核不可用](../../liyuanci-backend-go/internal/modules/collectionevent/asset_images.go#L97)会产生 503。[工作区](../../liyuanci-admin-vue/src/composables/useCommunityWorkspace.ts#L35)将未决请求与[选图器](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L39)、[抽屉](../../liyuanci-admin-vue/src/components/WorkspaceDrawer.vue#L44)同时锁定。 | 对确认未写入的失败提供可识别结果，允许重选。对真正未知的上传，在当前会话中保留文件、原键和核实入口，同时允许收起、返回原表单及使用已审素材。验证首次失败、已受理丢响应后再次失败、换号清理。不能将全部 503 一律解锁并换键。 |
| 05 · P1 · A12、M10 | **旧轮播会打开新目标。** 页面展示活动 A 后，运营原地改绑活动 B，点击旧卡直接打开 B，未提示重选。小程序实际页面脚本合成复现。[更新保留 ID 并递增版本](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L186)，[小程序数据类型](../../liyuanci-miniprogram-uniapp/src/api/events.ts#L8)未保留版本约束，[点击复核](../../liyuanci-miniprogram-uniapp/src/components/HomeBanners.vue#L69)只按 ID 取最新目标。 | 点击时记录所见版本和目标，重查后有变化则刷新并提示重选，禁止自动跳往其他活动、文章或主页。对照[过期卡片要求](../design/community-optimization-2026-12-10/events.md#L17)验证同 ID 改绑、下线、删除和恢复播放。 |

### 关联的既有 P1

**06 · 攻略图片上传上限不一致。** 本轮检查 B10 的带图链路时，使用应用真实路由和内存 HTTP 请求复现。合法 JPEG 为 1,353,648 字节，规范化后 1,353,334 字节，返回 `400 CONTENT_IMAGE_TOO_LARGE`。移除外层限额的对照请求可以通过解析，随后到达测试中未配置的图片服务。[应用请求体限制](../../liyuanci-backend-go/internal/httpapi/router.go#L50)使用的[路由预算表](../../liyuanci-backend-go/internal/httpapi/wordlist_tools.go#L29)已覆盖轮播上传，遗漏 `POST /api/v1/guide-images`，按普通请求 1 MiB 封顶。[攻略服务](../../liyuanci-backend-go/internal/modules/guide/images.go#L19)和[小程序编辑器](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L257)允许 4 MiB。建议仅给该注册路由增加 4 MiB 加表单开销的预算，补 1–4 MiB、恰好上限及超限的完整路由测试。该问题属于前期投稿链路，治理读图接口未引入此限额。

## 其他缺陷与实现遗漏

| 编号与任务 | 证据和影响 | 修订与复测 |
| --- | --- | --- |
| 07 · P2 · B11 | **展示数和排名来自不同时间。** 隔离实库中，甲读取展示数 2 后，乙依次改为 1 并把第二名从 20 加到 120。甲收到展示数 2、120 分、展示中。这个组合从未同时生效。[管理读取事务](../../liyuanci-backend-go/internal/modules/guide/service.go#L138)内[先读配置再排榜](../../liyuanci-backend-go/internal/modules/guide/rank.go#L183)。 | 让展示数、排名和首页标记使用同一数据库快照。公开首页还需让选榜与逐条投影共用计分时刻，[当前按语句取时](../../liyuanci-backend-go/internal/modules/guide/interactions.go#L29)。复测双运营交错与七日临界点，后者目前为静态风险。 |
| 08 · P2 · A10 | **筛选失败后旧行仍可操作。** 从全部攻略切到首页展示中，模拟 503，筛选已切换，旧的未展示攻略仍能开启推荐。加载更多还会把旧游标与新条件一起发出。[推荐列表及候选](../../liyuanci-admin-vue/src/views/community/GuideRecommendationsView.vue#L47) | 查询成功后同步切换已生效条件、行和游标，或先清空旧结果并禁写。对主表、候选窗口及素材搜索分别验证请求失败再翻页。 |
| 09 · P2 · A08、A09 | **已关闭的提示被重复播报。** 合成操作中关闭评论管理的“查询已完成”再打开本地详情，无请求仍重弹。[页面](../../liyuanci-admin-vue/src/views/community/GuideGovernanceView.vue#L126)与[抽屉](../../liyuanci-admin-vue/src/views/community/GuideGovernanceView.vue#L233)切换反馈实例，[挂载立即发布](../../liyuanci-admin-vue/src/components/FloatingNotice.vue#L60)。[主动查询失败](../../liyuanci-admin-vue/src/composables/useOperationFeedback.ts#L33)还会清空浮层文案，只剩页内错误。 | 页面常驻一处操作提示，校验、错误详情与核实入口留在对应表单。手动关闭或超时后开合抽屉均不重新播报，主动查询失败按统一样式提示一次。 |
| 10 · P2 · A11 | **重新展开上传区会发送旧文件。** 合成测试选择文件、收起再展开后，输入框文件数为 0，“审核并选用”仍提交之前的图片。[文件状态和上传表单](../../liyuanci-admin-vue/src/components/BannerAssetPicker.vue#L59) | 收起时同步清空文件及校验，或保留原控件并显示当前文件名。复测轮播和首图两个入口，空输入不得发送。 |
| 11 · P2 · B15、A13 | **核实首图后提示与线上状态相反。** 实库恢复默认第 7 版，另一运营发布自定义第 8 版后核实原操作，返回第 8 版。管理端合成复测同时提示“已恢复默认”和“当前生效：自定义首图”。[回执读取当前配置](../../liyuanci-backend-go/internal/modules/collectionevent/hero.go#L125)及[固定成功文案](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L98) | 分开表达原命令已受理和当前生效状态。返回版本超过预期时提示后续变更，保留最新配置。对治理、推荐等共用[写入反馈](../../liyuanci-admin-vue/src/composables/useCommunityWorkspace.ts#L90)的页面补同类重放验证。 |
| 12 · P2 · A13、M13 | **首图文案校验与预览不一致。** 页面脚本复现引导语或副标题全空格时按钮可点但无请求、无提示。主标题首行为空时预览保留空行，发布时删掉。[保存校验](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L82)和[预览输入](../../liyuanci-admin-vue/src/views/community/HomeHeroView.vue#L164) | 三段文案使用相同规范化结果校验、预览和发布。缺失时显示对应字段错误，补前后空行、三行标题、超长副标题的跨端对照。 |
| 13 · P2 · M10 | **离开首页仍被迟到请求带走。** 点击后等待复核时从其他入口离开，首页只是隐藏，旧请求成功仍可发起跳转，失败可在新页面弹错。脚本合成复现。[组件生存状态](../../liyuanci-miniprogram-uniapp/src/components/HomeBanners.vue#L23)与[点击处理](../../liyuanci-miniprogram-uniapp/src/components/HomeBanners.vue#L69) | 在页面隐藏时取消本次点击的跳转和提示资格。再次进入后旧响应不能影响新的点击或播放状态。 |
| 14 · P2 · M12 | **两个广场从话题返回会提前用掉下一批。** 42 条合成数据，前 20 条中 1 条复核为 404。返回时变成 39 条，再点换批仅剩 2 条。[恢复函数](../../liyuanci-miniprogram-uniapp/src/utils/hashtag-navigation.ts#L83)按旧条数追加整页，[心愿](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L721)和[悄悄话](../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-feed.ts#L167)均复现。 | 现有轮次仅恢复位置并移除失效项。需要补位时只取缺口数量，余项留给下次。核对返回前后 ID、顺序、位置和下一批。 |
| 15 · P2 · M12 | **心愿换批遇登录过期后误报空列表。** 传输模拟 401，游客重试 200。[会话监听](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L670)清空列表，[原请求](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L207)因会话已变丢弃[游客重试结果](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L207)，页面无错误和换批入口。 | 清除旧账号投影后，当前可见公共广场以新游客身份、原条件重读。验证 401 降级、真正换号、再次登录、弱网与迟到请求。 |
| 16 · P2 · M12 · 前轮延续 | **心愿广场筛选和批次仍会丢失。** 实际脚本中组队分类第 2 批首项 21，经底栏往返或在我的心愿切全部后返回，首项变 1、分类清空。[无参导航仍传空对象](../../liyuanci-miniprogram-uniapp/src/utils/navigation.ts#L31)，[筛选共用](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L624)，[接收参数即重开](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L692)。 | 普通底栏返回不传筛选意图，公共和本人筛选独立保存。用分类、校区、已读余项和滚动位置复测，保留明确指定组队等快捷入口。 |
| 17 · P2 · B10、A09 | **治理审计遗漏关联版本。** 源码确认[整篇](../../liyuanci-backend-go/internal/modules/guide/review.go#L389)和[评论](../../liyuanci-backend-go/internal/modules/guide/comment_admin.go#L208)只把变更前后的隐藏布尔值写入[审计记录](../../liyuanci-backend-go/internal/modules/guide/service.go#L216)。无法直接指认改稿前后处置的版本。[设计依据](../design/community-optimization-2026-12-10/README.md#L49) | 在现有审计投影中保存操作前后资源版本及对应已审版本标识，评论记录自身版本。用改稿、下架、恢复、楼内回复及原键重试验证版本可追溯且无重复审计。 |
| 18 · P3 · A07 | **非标准直达路径显示空白。** 合成测试中纯审核岗进入 `/guides/governance/` 未跳转拒绝页。[守卫](../../liyuanci-admin-vue/src/router/index.ts#L387)按原始路径精确查菜单。页面未请求受限数据。 | 权限来自已匹配路由记录或使用统一规范路径。带尾斜杠与标准地址同样拒绝，保持服务端现有授权。 |

## 17 项任务逐项结论

| 计划项 | 已核实的实现及联调结果 | 未关闭项 |
| --- | --- | --- |
| B10 攻略管理详情 | [已审版正文及配图](../../liyuanci-backend-go/internal/modules/guide/review.go#L280)、[取图授权](../../liyuanci-backend-go/internal/modules/guide/images.go#L296)与 A09 一致。既有[隔离用例](../../liyuanci-backend-go/internal/app/community_guide_drafts_postgres_test.go#L236)区分 A、B 已审图与待审 C，覆盖下架、纯审核拒绝和版次变更。 | 17。带图投稿受 06 影响。 |
| B11 推荐查询 | 本轮隔离实库核对服务端管理查询和首页读取。乙 130 分，甲 20→120 分，仅甲命中的分类下全局第 2，展示数 1 时不上榜，调到 2 后入选。同一人再评论并通过变 121，取消推荐为 21，撤回评论为 20。下架乙后甲补位，恢复后重排。 | 07。下架后取消推荐的边界见下。 |
| B12 0059 迁移 | 本轮重跑迁移专项 7 个必需用例。在[升级样例](../../liyuanci-backend-go/internal/migration/banner_asset_upgrade_test.go#L43)中额外加入既有投稿，0058→0059 后受理号、时间、标题、正文、状态、版本等整行一致。两张预置图、上下线、排序、活动与默认首图保留。 | 隔离升级通过。旧包、目标环境及回退演练待验。 |
| B13 素材库 | 上传、扫描拒绝、改名、换图保留旧引用、授权预览、并发绑定与删除有[隔离实库覆盖](../../liyuanci-backend-go/internal/app/collection_banner_media_test.go#L54)。测试使用本地对象存储和模拟审核。 | 01、02、04。真实媒体链待验。 |
| B14 运营轮播 | 在线不可删、下线仍占引用、删除原键重放、旧链接不可用均有实库覆盖。本轮额外删除原活动对应轮播，投稿人仍读到原受理编号、时间及已采纳状态。 | 01、03。上传图失效后的旧客户端行为待验。 |
| B15 固定首图 | 首图独立于运营数组。本轮实库确认仅被首图引用的素材不可删。两个运营用同一版本并发发布与恢复，仅一个生效且版本只增一次。 | 01、11。 |
| A07 岗位对齐 | 同一后台中标准菜单、标准路由、页面和 API 限定危机运营或超管，纯审核仍可审核。 | 18。撤权后旧会话见下。 |
| A08 公共提示 | 共用顶部提示，时长、关闭、暂停、最多三条与去重有实现。既有 Chrome 记录验证桌面和窄屏居中及菜单可点击。 | 09。深浅主题、弹窗、抽屉和切号的实浏览器组合待验。 |
| A09 攻略与评论管理 | 两个分栏、明确动作、原因、版本与已审详情已接通。既有 Chrome 打开过已审详情，本轮合成操作核对回复的隐藏原因、版本及原键核实。 | 09、17。五角色真实浏览器验收待补。 |
| A10 新增推荐 | 候选窗口、标题、六类、三种列表及全局名次已接通。既有 Chrome 验证新增和取消，固定加分与榜单实库核对见 B11。 | 07、08。跨页候选和同一时点的微信首页对照待验。 |
| A11 轮播素材 | 缩略图、搜索、详情、版本和引用入口已实现。既有 Chrome 实读预置素材，上传选用走合成响应。删除引用冲突后卡片与抽屉同步已有回归。 | 01、02、04、10。 |
| A12 首页轮播 | 三种目标、顺序、原图版本保留、下线后二次确认删除均已接入。既有 Chrome 实测新增下线项、删除、旧链接 404 及活动独立可读。 | 01–05、10。文章目标和跨端预览见下。 |
| A13 固定首图 | 独立页面及发布与恢复入口已集成。既有 Chrome 用预置图发布，编辑时未提前改变公开配置，微信开发者工具读到新图文及恢复后的默认图文。 | 01、02、04、10–12。 |
| M10 轮播简化 | 已去掉暂停控件，单图静态，多图保留手滑、自动切换和防重。既有开发者工具实测从征集页返回后自动续播。 | 05、13。失效与失败后的实际点按待验。 |
| M11 推荐卡片 | [首页传入推荐模式](../../liyuanci-miniprogram-uniapp/src/pages/index/index.vue#L150)，[卡片](../../liyuanci-miniprogram-uniapp/src/components/GuidePreview.vue#L17)按标题、作者、分类、未认证展示，保留改稿提示。模拟器截图符合常规样例，全部攻略仍走原布局。 | 主路径未发现独立实现缺陷。长昵称与改稿提示同现、双宽度待验。 |
| M12 两广场 | 重复标题行已移除，分栏、快捷入口保留。开发者工具点按箭头验证 20、20、2，再点回 20，无结束提示。[算法用例](../../liyuanci-miniprogram-uniapp/tests/feed-round.test.ts#L11)覆盖过滤后 20、20、1、空尾页和失败重试。 | 14–16。算法覆盖尚需在实际页面复核。 |
| M13 固定首图 | [独立读取](../../liyuanci-miniprogram-uniapp/src/components/HomeBanners.vue#L34)、[按加载代次整组回退](../../liyuanci-miniprogram-uniapp/src/components/HomeHero.vue#L9)及[异常回归](../../liyuanci-miniprogram-uniapp/tests/home-hero.test.ts#L66)已具备。管理端默认图与小程序包内图摘要一致。 | 小程序主路径未发现独立缺陷。上游 01、12 影响实际展示，旧包和原页刷新待验。 |

## 需明确的边界和延续项

- **下架期间取消推荐。** 本轮实库证实，推荐岗用旧表单仍能取消已下架攻略的加分，并取得当前已审标题和分数。[实现](../../liyuanci-backend-go/internal/modules/guide/rank.go#L241)只在开启推荐时限定公开资格。[原设计](../design/community-optimization-2026-12-10/guides.md#L51)明确要求开启时公开，未明确下架后取消的规则。建议两向操作按可公开候选统一判断。如果允许下架期间撤销加分，回执应限制在必要状态字段。本项单列为规则边界。
- **已登录岗位的权限变化。** [原会话](../../liyuanci-admin-vue/src/stores/admin.ts#L39)存在时不重新拉取授权，[403 跳转](../../liyuanci-admin-vue/src/App.vue#L49)也不更新菜单授权。前轮已记录这一问题。当前页面收到撤权错误会清理数据，服务端仍复核权限。需验证撤权后菜单、已打开详情、图片和原键，以及新增授权后的可达性。
- **公众号文章校验及预览。** [管理端](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L141)校验浏览器解析后的路径，发送原字符串，[后端](../../liyuanci-backend-go/internal/modules/collectionevent/service.go#L110)按收到的路径和参数判断。前轮指出的差异仍在，表单目前提供[图片裁切预览](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L392)，尚缺[上线前文章预览](../design/community-optimization-2026-12-10/events.md#L27)。两项前轮记录见[前次复审](community-optimization-repair-rereview-2026-12-12.md#仍需修复)。

## 仍需补验

| 场景 | 追加验证及通过条件 |
| --- | --- |
| 岗位与治理 | 同一管理端分别用纯审核、纯危机、仅推荐、仅轮播、超管登录。核对旧菜单、直达、撤权、原图和原键。用 A/B 已审、A/C 待审两版完成下架和恢复，分别操作根评论及楼内回复，核对理由、关联版本和审计条数。 |
| 推荐与提示 | 准备超过一页的候选，同时变更热度、推荐和展示数，核对无重复或漏项，筛选失败可恢复。用实际后台和小程序同时读取排序。桌面及窄屏深浅主题下验证登录、保存、删除、冲突核实、聚焦暂停、关闭后开合抽屉、切号清理。 |
| 广场与卡片 | 微信开发者工具主工程在 320、390 像素下，使用游客、未认证及不可发布账号，核对长昵称、未认证与改稿提示同现。实点过滤后 20、20、1、空尾页、零结果、混用加载更多、连点、断网重试、详情及话题返回、底栏往返、换号和末卡操作区。按 ID 和游标核对。 |
| 素材与活动 | 在授权目标环境用真实腾讯云 CI、私有 COS 和反向代理上传两张图。核验边界大小、拒绝与超时、存储失败、丢响应、旧版本双引用仅改绑其一、最后一处公开引用解除及失效对象。管理端和小程序对照新增、编辑、下线和删除后原投稿与回执。 |
| 首图与兼容 | 在已打开的首页返回或下拉刷新，验证独立请求各自失败、图片失败、旧请求晚到、单图、手滑和跳转失败续播。用多行文案核对首图与运营图裁切及换行。[管理端运营图](../../liyuanci-admin-vue/src/components/HomeBannerPreview.vue#L50)和[小程序运营图](../../liyuanci-miniprogram-uniapp/src/components/HomeBanners.vue#L148)字号、行高和内边距取值有差异，尚无同宽长标题截图确认影响。 |
| 发布前外部验证 | 旧微信包验证只出现一次首图并能读有效运营项。iOS、Android 实机分别验证公众号文章、同主体或关联主页、外部活动、返回手势和弱网。验证多实例先完成新图读取升级，再启用写入，按[回退方案](../design/community-optimization-2026-12-10/delivery-v2.md#交付与回退)确认回退不会重新展示已删项。 |

## 证据范围

- **本次执行。** 后端 16 个仓内定向测试及额外 HTTP 路由探针。主审用临时 Go 测试覆盖文件在隔离 PostgreSQL、Redis 中运行 `community_guides`、`collection_events`、`migration` 专项。以上异常由额外观察和对照发现，专项原有断言通过不代表异常已修复。管理端重跑 4 个文件 90 项 Vitest，另用内存组件测试复现异常。小程序重跑 `npm run check` 569 项及已有构建的 58 页分享检查，另用真实页面脚本搭配合成接口与导航事件复现。临时实例已清理，没有读写共享开发库。
- **上一轮记录。** 复核[本地验证记录](../design/community-optimization-2026-12-10/delivery-v2.md#本地验证结果)、本机测试日志、Chrome 和微信开发者工具脚本及截图。原生集成 34 组 70 个必需用例、管理端 1093 项业务及 58 项工程测试为上一轮全量结果。真实后台联调主要使用超管，上传选择另用合成浏览器响应。微信工具验证使用主工程和本地开发 API，首图回读主要通过重新进入首页，广场去重按卡片文本核对。本轮未重新构建或启动 Chrome、微信开发者工具及业务服务。
- **版本范围。** 检查现有 `develop` 分支及未提交工作区，含未跟踪的新文件。基线为后端 `60114ee5cbb62f14034b8d7b169c89da9f03b231`、管理端 `4945753a4abe8b155b7c1c782e50feb80b7558ab`、小程序 `e611fc36635e19cb8db6a1b4330f14451c24b51e`、文档 `d2b3bfaf5cad36ce8054bce076169d96808c71d6`。这些提交号仅定位工作区基线。复审只新增本报告，未改三端代码、原始需求、修复计划或接口契约。
