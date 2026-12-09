# 分享内容页、悄悄话列表与认证入口需求评审及缺陷分析

2026-12-09 · develop · 需求评审稿

## 完善后的需求

首版按三类单条公开内容评审，即心愿、还愿故事、悄悄话。覆盖好友或群聊小程序消息、识别带码卡片，以及已支持的原生朋友圈内容分享。通用品牌分享按现有首页或品牌预览逻辑处理。本文的「首页」统一指鲤愿池应用首页。

| 编号 | 用户行为 | 可验收结果 |
| --- | --- | --- |
| SN-01 分享回退 | 用户通过分享打开完整小程序，阅读原内容后从左上角返回、在 iOS 从左边缘侧滑，或在 Android 使用系统返回。 | 落地先看原内容，完成一次返回后到首页。冷启动和从微信重新打开另一条分享均满足。站内从列表、标签、消息或个人工作区打开普通详情时，返回原来源页。仅切到后台再回来、取消返回手势或关闭图片预览时，仍留在当前详情。 |
| SN-02 查看更多 | 在分享内容页点「查看更多」。 | 一次点击进入该内容类型的列表。心愿进入心愿池，故事进入还愿故事列表，悄悄话进入悄悄话广场。跳转不携带当前分享引用和内容 ID，也不要求游客先登录。 |
| SN-03 返回首页 | 在分享内容页点「返回首页」。 | 一次点击进入首页，首页底栏选中。连续点击只执行一次有效跳转。导航调用失败且仍在详情时，保留页面并提示重试。 |
| SN-04 失效与受限入口 | 用户打开失效、撤回或无权访问的分享，或微信以朋友圈单页打开内容。 | 完整小程序中显示对应状态，保留「查看更多」「返回首页」，可重试的读取错误仍能重试。失效时不显示旧正文和旧图。朋友圈单页仅显示当前可公开的内容或不可用状态，使用微信「前往小程序」进入完整态后才启用两项导航，并重新读取同一条内容。 |
| WF-01 广场配图 | 游客或登录用户浏览公开悄悄话广场，包括最新、热门、搜索和后续页。 | 卡片在正文摘要下按保存顺序展示当前公开内容版本的 0–3 张缩略图。无图帖不留图片区。点图打开同帖的大图预览，点标题或正文进入详情，图片的点击和重试独立于卡片跳转。图片加载失败时正文、话题及列表操作仍可用。 |
| WF-02 图片权限和兼容 | 列表翻页、刷新、退出登录、换号，或原帖改稿、撤回、隔离、下架、注销、受屏蔽规则限制。 | 只允许读取当前有权查看的公开版本及其已审核图片。重新读取时同步替换或清除旧图，旧版本缩略图和大图地址按当前权限拒绝读取。换号、离页和版本替换后，旧下载结果不能回填。旧无图帖和未声明媒体能力的旧客户端继续正常读取。 |
| VA-01 头像栏认证入口 | 已登录且资格已校验的未认证用户，在「我的」顶部本人头像栏点「未认证」。 | 一次点击打开现有「身份认证」页（`/pages/verification/index`）。点头像、昵称或资料箭头进入个人资料与隐私。认证页返回「我的」时重新读取账号状态，按权威结果显示相应状态。连续点击仅打开一次，跳转失败留在「我的」并提示重试。 |

**首版口径。** 两个导航按钮作为一组放在分享详情可直接触达的位置，加载及异常状态共用，悄悄话异常态原有列表按钮合并到这一组。悄悄话列表默认指公开广场，首页摘要、周榜和「我的心事」属于其他入口。上传、配图审核和读图授权沿用既有配图要求。[既有分享协议](../contracts/content-share.v0.2.1-r1.md) · [既有悄悄话配图要求 WI-01 至 WI-03](../requirements/feedback-identity-whispers-2026-12-08.md#wi-悄悄话配图)

头像栏快捷入口以本人会话和 `verification=unverified` 为准，文案沿用认证状态字典。访客、资格待校验、审核中、未通过和已认证各自显示实际状态。「身份认证」菜单继续提供查看进度或重新申请的入口。公开内容的 `author_unverified` 字段只描述作者的状态，不能作为本人快捷入口的判定依据。[认证状态字典](../../liyuanci-backend-go/internal/migration/sql/0018_display_dictionaries.up.sql#L55) · [公开作者状态契约](../contracts/content-publishing-policy.v1.md)

### 「查看更多」路由

| 分享内容 | 目标路由 | 页面行为 |
| --- | --- | --- |
| 心愿 | `/pages/wishes/index` | 切换至「心愿池」底部标签的公开列表。 |
| 还愿故事 | `/pages/stories/index` | 用无参数的列表页替换分享详情，保留首页作为上一级。列表和详情共用路由，切换时清除 `id`、`ref`、`scene` 和 `shared`，让目标页按列表模式加载。 |
| 悄悄话 | `/pages/whispers/index` | 切换至「悄悄话」底部标签的公开列表。 |

首页和两个广场均为原生 TabBar 页面，可复用现有 `switchTab` 导航。故事列表是普通页面，独立处理详情参数的移除。[TabBar 配置](../../liyuanci-miniprogram-uniapp/src/pages.json#L356) · [主导航](../../liyuanci-miniprogram-uniapp/src/utils/navigation.ts#L26) · [故事读列表与详情分流](../../liyuanci-miniprogram-uniapp/src/components/StoryWall.vue#L60) · [DCloud 路由说明](https://uniapp.dcloud.net.cn/api/router.html)

## 开发前缺陷分析与评审结论

| 编号 | 类型及优先级 | 代码证据 | 关闭标准 |
| --- | --- | --- | --- |
| DEF-01 | 返回链路缺口 · 高 | **心愿已有处理。** 仅分享心愿会以首页为栈底重开同一详情，已有上一级首页时跳过，单页模式也跳过。还愿故事识别分享来源后直接读内容，悄悄话接收 `shared=1` 的好友卡片时只读取 ID，扫码则读取 `scene`。两者均没有补建首页栈，从单页栈冷启时有返回即离开小程序的风险。[心愿建栈](../../liyuanci-miniprogram-uniapp/src/utils/shared-content-navigation.ts) · [故事入口](../../liyuanci-miniprogram-uniapp/src/pages/stories/index.vue#L28) · [悄悄话好友分享](../../liyuanci-miniprogram-uniapp/src/pages/whispers/index.vue#L26) · [悄悄话落地](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L338) | 三种内容在完整态均形成正确的「首页 → 原详情」栈，iOS 和 Android 微信真机验证。 |
| GAP-01 | 详情导航缺口 · 中 | 三类分享详情的成功状态都缺少「查看更多」和「返回首页」。悄悄话仅在不可访问或读取异常状态提供「返回悄悄话列表」。[心愿详情](../../liyuanci-miniprogram-uniapp/src/pages/wish-detail/index.vue#L863) · [故事详情容器](../../liyuanci-miniprogram-uniapp/src/pages/stories/index.vue#L47) · [悄悄话错误分支](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L517) | 三类分享的正常、加载与失效状态均能使用同组导航，目的地正确，失败态无重复按钮。 |
| GAP-02 | 配图增量 · 中，涉及可见性 | **列表接口和组件都需补齐。** `GET /api/v1/whispers/posts` 在公开列表投影中只补统计字段，现有详情才按媒体能力和 `content_version` 追加 `images`。小程序已发送 `X-Whisper-Media-Version: 1`，且接口校验已接受可选 `images`，但列表卡片只渲染文字、话题及操作。上一版 WI-03 只定义了公开详情配图。[列表投影](../../liyuanci-backend-go/internal/modules/whisper/discovery.go#L67) · [详情投影](../../liyuanci-backend-go/internal/modules/whisper/query.go#L242) · [请求能力头](../../liyuanci-miniprogram-uniapp/src/api/whispers.ts#L70) · [图片字段校验](../../liyuanci-miniprogram-uniapp/src/utils/whispers-contract-extensions.ts#L27) · [列表卡片](../../liyuanci-miniprogram-uniapp/src/components/WhisperFeedCard.vue#L26) | 同一授权条件下，广场与详情使用对应版本图片，局部失败可恢复，分页和旧包兼容回归通过。 |
| GAP-03 | 头像栏快捷入口缺口 · 中 | 「未认证」目前是整行资料按钮内的文本。点标识会触发整行的 `openProfile`，进入「个人资料与隐私」。下方菜单已有身份认证路由，认证页已有独立的申请、进度和重提判断。[头像栏](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L106) · [整行跳转](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L39) · [身份认证菜单](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L62) · [认证页准入](../../liyuanci-miniprogram-uniapp/src/pages/verification/index.vue#L73) | 点本人未认证标识只进入认证页，点个人资料区域进入设置，认证返回后即时按最新账号状态更新。 |

### 方案与风险

- **用页面栈承接系统返回。** 复用已有心愿建栈思路，将分享类型和已验证格式的入口参数一起传递。保留现行 `id + shared=1`、`ref`、`scene` 的解析差异。只有分享落地才补建栈，返回认证、重复显示或同一入口回前台不重复建栈。验证连续打开不同卡片时最新目标生效，重建首页成功但重开详情失败时在首页明确提示并可重试同一个分享。DCloud 的 `onBackPress` 平台表未列出微信小程序，现有站内返回和微信自身关闭操作需分别验收。[心愿导航及失败分支](../../liyuanci-miniprogram-uniapp/src/utils/shared-content-navigation.ts) · [DCloud 页面生命周期](https://uniapp.dcloud.net.cn/tutorial/page#onbackpress)
- **区分微信单页和扫码回流。** 原生朋友圈页处于 `browseOnly`（场景 1154）时受微信跳转限制。通过「前往小程序」进入完整态（场景 1155）才执行应用导航。当前悄悄话详情的原生菜单开放好友转发，朋友圈传播使用带码图片，识别小程序码后的落地按完整小程序路径验收。[单页模式判定](../../liyuanci-miniprogram-uniapp/src/utils/shared-content-navigation.ts#L12) · [原生菜单配置](../../liyuanci-miniprogram-uniapp/src/utils/weixin-page-share.ts#L49) · [悄悄话带码图片](../../liyuanci-miniprogram-uniapp/src/composables/use-whisper-share.ts#L161) · [腾讯云朋友圈单页说明](https://cloud.tencent.com/document/product/1301/103698) · [微信场景值定义](https://github.com/wechat-miniprogram/api-typings/blob/master/types/wx/lib.wx.app.d.ts)
- **按列表结果页补图片，复用既有鉴权和下载。** 建议后端在媒体能力头 `=1` 时，以最终结果页的帖子 ID 和 `content_version` 批量补已审核可读图片的有序元数据。图片投影不改变列表顺序、游标或统计。前端根据可视区域拉受控缩略图，点击才拉原图，不为每张卡请求一次帖子详情。公开读图接口已有版本、挂载和可见性检查，并在返回前再鉴权。缩略图请求涉及解密和缩放，滚动和弱网需要验证并发、局部失败和取消。[列表与周榜共用查询](../../liyuanci-backend-go/internal/modules/whisper/discovery.go#L18) · [当前版本鉴权](../../liyuanci-backend-go/internal/modules/whisper/image_read.go#L135) · [图片读取及缩放](../../liyuanci-backend-go/internal/modules/whisper/image_read.go#L232) · [现有懒加载及预览](../../liyuanci-miniprogram-uniapp/src/components/WishImages.vue#L43)
- **拆分头像栏的两个点击区域。** 建议把资料按钮和认证入口放为同级控件，避免嵌套原生按钮产生误触或双跳。认证入口走普通页面导航，沿用认证页的登录、资格和提交检查。返回时复用「我的」显示钩子的会话刷新，过期或换号时根据当前会话重算入口。[头像栏布局](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L105) · [返回刷新](../../liyuanci-miniprogram-uniapp/src/pages/profile/index.vue#L78) · [会话与资格刷新](../../liyuanci-miniprogram-uniapp/src/stores/user.ts#L26)

## 验收矩阵

| 场景 | 核对内容 |
| --- | --- |
| 冷启动与扫码 | iOS 和 Android 分别从私聊、群聊打开三类分享，再扫或长按识别带码卡片。先显示正确的同一内容，系统返回或侧滑到首页。复测已发布卡片仍用原路由和参数。 |
| 热启动与原有路由 | 小程序在其他 Tab、详情 A 或同一详情的后台状态下，从微信打开分享 B。验证只显示 B，返回到首页。回到同页前台、取消手势、关闭大图或从认证返回保持当前详情。站内从普通列表、标签或消息点入后返回原页面。 |
| 导航与失败 | 三类内容分别点「查看更多」「返回首页」，核对目的地及首页选中态。故事列表可正常搜索和翻页，从列表返回首页。使用无效引用、撤回帖子和断网场景验证旧投影清除及可用去处，注入建栈失败或快速连开不同分享，核对不会回到错误内容。 |
| 朋友圈单页 | 从已支持的原生朋友圈内容卡进入单页，验证只读且无应用内跳转。点微信「前往小程序」后复核同一条内容，在完整态验证导航。用悄悄话带码图片单独验证扫码回流。 |
| 图片布局与交互 | 用旧无图帖、单图帖、三图帖核对排列、点击和预览。游客及登录用户分别验收最新、热门、搜索、下拉和续页。滚动及弱网时核对只拉近屏缩略图，预览前无原图请求，单卡加载失败可重试。 |
| 图片授权与版本 | 同帖换图待审及重审、撤回、隔离或下架、注销及屏蔽后，分别验证列表、详情、旧版缩略图和原图地址。换号、离页、快速切搜索时丢弃晚到图片。无媒体能力头调用仍返回原结构，新包遇到无 `images` 的响应可正常显示文字。 |
| 头像栏认证入口 | 用未认证账号在「我的」分别点状态标识和头像、昵称、箭头，确认两个目标各自正确。连点标识只打开一页。直接返回仍显示未认证，提交后返回显示审核中，认证通过并刷新后显示已认证。覆盖认证未通过、访客、资格待校验、会话过期与切换账号。另核对公开帖或评论中的作者标签不会触发本人认证跳转。 |

## 本次核对范围

- 小程序源码 `47e0a09e2e5ede9175a427817842ea0f362fbab5`，后端源码 `943849b12c343b531cea71098eb5b1b109dacacb`，文档基线 `ed2bce9d301c452c82b78748d3f42dd6b3719024`。
- 分享和配图评审运行小程序 8 个定向测试文件，49 项通过。覆盖既有心愿建栈、品牌分享隔离、故事读取、悄悄话分享与分页，以及图片下载队列和懒加载。微信运行时由测试模拟。[建栈测试](../../liyuanci-miniprogram-uniapp/tests/shared-content-navigation.test.ts#L8) · [图片测试](../../liyuanci-miniprogram-uniapp/tests/wish-images.test.ts#L6)
- 补充认证入口时运行认证页、登录流程和发布策略 3 个测试文件，22 项通过，覆盖既有认证状态、首次申请与重提及换号隔离。新增头像栏点击行为以本稿验收矩阵为准。[认证页基线测试](../../liyuanci-miniprogram-uniapp/tests/verification-page.test.ts#L264)
- 核对发现基于当前源码和已有测试。微信真机手势、冷/热启动回流、后端真实列表与媒体链路、头像栏实际触点和跳转仍待验收。本轮交付为评审稿。


## 开发与验证结果

- 三类分享入口已复用首页回退栈和两项导航。微信开发者工具以本机 API 和模拟入口验证了首页为上一级、页面返回及两个按钮绑定的实际落点。还愿故事列表去除分享参数。本人未认证状态用合成会话验证了按钮绑定进入认证页及返回「我的」。
- 小程序全量检查 544 项通过，微信构建及 50 页分享产物检查通过。后端全量检查、构建及隔离 PostgreSQL／Redis 运行专项 6 项通过。公开列表验证了游客和登录态、搜索热度、三图顺序、旧包响应、重审与撤回。
- 真机左边缘侧滑、Android 系统返回、真实微信卡片入口及手机弱网读图按验收矩阵复验。
