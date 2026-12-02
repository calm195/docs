# 体验优化需求评审与缺陷分析

2026-12-02 · 本地 develop · [对应需求](../requirements/campus-improvements-2026-12-02.md) · [方案与开发计划](../design/campus-improvements-2026-12-02/README.md)

| 事项 | 本次证据 | 评审结论 |
| --- | --- | --- |
| 课程举报原因 | 对开发配置指向的本机 PostgreSQL 执行只读计数。`report_types` 总数 0、已发布 0、四个指定名称命中 0。课程小程序调用无场景的举报类型列表，后端按 `published` 取数、按代码排序，提交也只核对代码已发布。悄悄话目录同样读取这张表。 | 本地缺少初始化数据。仅填 YAML 无法使选项生效，直接在共享表发布会影响其他入口，也无法保证所需顺序。需要在读取、提交和存量升级三个环节隔离课程场景。 |
| 跨广场标签 | 心愿、还愿故事、悄悄话有三个独立的公开列表，支持关键词搜索。普通文字「考研」也可命中现有搜索。悄悄话卡片的标题和正文当前一起包在详情链接中。 | 新能力。用户已确认多个广场共用同一页。需要服务端精确匹配、跨来源统一翻页，以及标签点击与卡片点击各自正确跳转。学习专题、身份标签、匹配特质继续按原业务解释。 |
| 小程序读取与撤回 | 课程详情和完整评论列表共用 `LearningComments.vue`。读取失败分支直接渲染 `listError` 和重试按钮。撤回成功已触发浮窗，课程详情还会显示仅含「我的授课体验／已撤回」的本人回执。通用 `AppNotice` 对 error、warning 和结果未知还会输出行内详情。 | 读取错误和撤回回执存在常驻文案。对可重试读取失败采用只显示浮窗的模式，另留行动入口；撤回后的空回执默认收起。心愿楼内回复有独立重试，悄悄话设置有本人记录，须逐场景判断。 |
| 管理端手机导航 | 成功登录后可展开菜单、进入页面并自动收起。在 390×844 的首屏，登录成功提示覆盖菜单按钮中心，真实触点未触发按钮。 | **持续不显示在本地未复现，首次点击被挡已复现。** 保留响应式导航和岗位过滤，修正窄屏通知位置。线上现象的原因仍待确认。 |

举报事实依据见[学生读取](../../liyuanci-backend-go/internal/modules/safety/read.go)、[举报写入](../../liyuanci-backend-go/internal/modules/safety/commands.go)、[目录加载](../../liyuanci-backend-go/internal/app/catalog.go)与[运营字典契约](../contracts/display-dictionaries.v0.2.1-r1.md)。标签依据见[发现协议](../contracts/content-discovery.v0.2.1-r1.md)、[心愿和故事发现](../../liyuanci-backend-go/internal/modules/wish/discovery.go)、[故事可见性与投影](../../liyuanci-backend-go/internal/modules/wish/story_query.go)与[悄悄话公开卡片](../../liyuanci-miniprogram-uniapp/src/components/WhisperFeedCard.vue)。课程反馈见[共用评论组件](../../liyuanci-miniprogram-uniapp/src/components/LearningComments.vue)、[请求状态](../../liyuanci-miniprogram-uniapp/src/composables/use-learning-comments.ts)与[浮窗组件](../../liyuanci-miniprogram-uniapp/src/components/AppNotice.vue)。

## 手机导航复现记录

使用本机 Chrome 158.0.8127.37 的触控模拟，管理端实际登录页、业务 API 和隔离 PostgreSQL 验收库，账号为具有授权的超级管理员。此库与上述举报原因计数所用的共享开发库分别取证。

| 条件与操作 | 结果 |
| --- | --- |
| 手机视口宽 320、375、390、430、760 CSS px，进入登录后的首页，再点「展开菜单」 | 首屏默认收起，提示消失后可展开。课程管理、教师与学院可进入，真实课程接口返回 200。切页自动收起，重开后当前项高亮。 |
| 390×844，登录后在成功提示尚在时，直接触碰菜单按钮中心 (60, 24) | 按钮覆盖区域为 x16–104、y8–40，通知位于 x20–370、y20–78。触点命中通知，按钮仍为收起；约 3 秒后同坐标触碰立即展开。 |
| 菜单已展开，滚动到「系统管理 → 本人改密」 | 可滚动到该项并进入，刷新后保留会话和手机菜单入口。 |
| 761、844（横屏）、1024、1440 CSS px | 侧栏常驻，普通与学习布局均可切换。公开登录页使用独立外壳。 |

岗位过滤、403 和过期会话由现有布局组件测试覆盖，9 项通过。小程序现有浮窗和课程评论相关测试 11 项通过，覆盖队列、续页游标和操作核实；页面中残留的行内文本由本次源码核对发现。[管理端外壳](../../liyuanci-admin-vue/src/components/AdminLayout.vue) · [响应式样式](../../liyuanci-admin-vue/src/assets/styles/layout.css) · [管理端浮窗](../../liyuanci-admin-vue/src/components/FloatingNotice.vue)

**线上复验条件。** 取得出现问题的实际构建标识、访问路径、账号岗位、浏览器、视口和现象持续时间。用同岗位在同页面比较登录瞬间、提示消失后和刷新后，分别记录按钮是否绘制、触点命中谁、侧栏是否展开。若按钮始终消失，再核对实际加载的 JS/CSS 版本及缓存、岗位和路由。线上版本、生产数据、iOS/Android 真机尚未核对。

**核对版本。** 后端 `ec29d9c6fdf0b36d40fe9694fd03327e0743a6e4`，小程序 `fe7b27bdfb7a3c55744ca7dc44e6035751802c98`，管理端 `575aeaefc05d07c29088da68473d3ecafbdeb971`。文档起点为 `b6afdda42163917e115b614cc39bc13b4ab10f26`。本次评审的交付为需求、设计、可点击原型和实施计划。
