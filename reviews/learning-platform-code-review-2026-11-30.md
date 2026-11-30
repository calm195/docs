# 学习平台与资料广场三端代码评审

2026-11-30 · 审查三个 `develop` 工作区的学习平台、资料广场和最新导航与列表调整，覆盖已跟踪和未跟踪的增量源码。以[需求与验收样例](../requirements/learning-platform-v2.md)、[接口契约](../contracts/learning-platform.v2.md)和[开发计划](../design/learning-platform-v2/delivery.md)为依据。三端由独立子代理审查，跨端问题按真实调用链交叉核对。

| 仓库 | 工作区基线（评审包含其后的未提交改动） |
| --- | --- |
| Go 后端 | `a914cffe7a915022ead3a874dfcf20e38687051e` |
| 管理端 | `06d750ff7ce753325dc7bbb3772fa5eb57dfc0c6` |
| 小程序 | `9ed36f3f010936c1dfe67064ce43df7fd2863dfd` |

## P2 · 8 项

1. **管理端并发编辑可能覆盖其他运营的修改。** 甲改开课周数，乙只改风格。乙遇到 409 后选择保留本地输入，页面仅替换版本号，再全量提交旧周数。专题表单也会回写旧状态、排序、分类或指南字段，冲突预览还省略部分字段。基于初值和服务器最新值合并本次改动，并让运营确认双方都修改的字段。 [目录冲突处理](../../liyuanci-admin-vue/src/components/LearningCatalog.vue#L227) · [专题冲突处理](../../liyuanci-admin-vue/src/components/LearningEntries.vue#L208)
2. **资料可能绑定到同名的其他课程或教师。** 资料归属下拉仅显示课程名，教师显示姓名和学院。两张不同类型的同名课程，或同一学院两位同名教师，可以产生完全相同的选项，两种选中结果都能通过校验并上架。课程显示类型，仍重名时提供可与目录核对的标识。同样处理教师筛选和新增开课。 [资料归属选项](../../liyuanci-admin-vue/src/components/ResourceLearningBinding.vue#L79) · [目录约束](../../liyuanci-backend-go/internal/migration/sql/0038_learning_platform.up.sql#L14)
3. **管理端无法清空入口的最后一个分类引用。** 即使先停用专题或快捷分区，保存也会被表单拒绝。后端可以接收空映射，但仍会阻止停用被该入口引用的分类。允许显式保存空集合，并验证解绑后分类在无其他引用时可以停用。 [表单校验](../../liyuanci-admin-vue/src/components/LearningEntries.vue#L167) · [分类引用检查](../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L209)
4. **小程序重载后会丢弃已经成功的评价回执。** 课程评价未完成时下拉刷新或离开再返回，若重读先拿到旧票，成功回执会删掉待确认命令，却因页面代次变化无法更新当前视图。资料点评离开再返回也可得到旧计数，且局部待确认状态会继续显示。为同会话、同目标和同内容版本合并已确认结果，或在回执到达后再读，并确保换号时忽略旧结果。已用合成传输控制 GET 与 PUT 的完成顺序复现。 [课程评价回执](../../liyuanci-miniprogram-uniapp/src/pages/resources/course.vue#L77) · [资料反馈回执](../../liyuanci-miniprogram-uniapp/src/pages/resources/detail.vue#L195)
5. **待确认点评会阻断有权访问的资料。** 点评请求超时后账号被禁言，重新打开详情仍恢复待确认命令。服务端允许取链，但复制和下载被待确认状态拦截，重试又因评价权限被拒。将反馈的命令状态与复制、下载解耦，并在权限变化时说明反馈无法继续核实。已合成复现复制未发出取链请求。 [复制分支](../../liyuanci-miniprogram-uniapp/src/pages/resources/detail.vue#L69) · [下载分支](../../liyuanci-miniprogram-uniapp/src/pages/resources/detail.vue#L117) · [反馈分支](../../liyuanci-miniprogram-uniapp/src/pages/resources/detail.vue#L171)
6. **保留已停用归属时无法修改草稿或下架资料。** 下架教师专属资料后停用对应开课，再修改资料标题或链接，保存仍要求原开课启用。允许保存未改变的历史归属，继续在重绑与重新上架时校验启用状态。 [改稿归属检查](../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L314)
7. **首次提交空反馈会错误推进个人版本。** 从未评价的用户提交 `kind: null`、期望版本 `0` 后，系统创建空反馈并返回版本 `1`。同账号另一设备按已读的版本 `0` 提交首次点评会收到 409。无记录时的空操作应返回当前计数和版本 `0`。 [保存反馈](../../liyuanci-backend-go/internal/modules/resourceplaza/write.go#L389) · [风格评价的空操作](../../liyuanci-backend-go/internal/modules/resourceplaza/learning_write.go#L338)
8. **漏跑 `0038` 时 API 与 worker 仍可通过结构检查。** 应用连接符合此前 `0037` 版本的库时，启动检查与 API 就绪探测可以成功，实际访问学习和资料接口却会遇到缺表或缺字段，账号注销清理也会失败重试。把 `0038` 所需数据库结构加入相关进程的门禁，并验证 `0037` 拒绝、`0038` 就绪。 [共享结构检查](../../liyuanci-backend-go/internal/app/resources.go#L125) · [API 就绪检查](../../liyuanci-backend-go/internal/app/api_runtime.go#L71) · [注销清理](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L180)

## P3 · 4 项

1. **侧栏打开开课管理可能沿用上一门课筛选。** 从课程行打开指定课程的开课，再点侧栏「开课管理」，URL 移除 `course_id` 后复用的组件仍按旧课程查询。监听查询参数并回到第一页。 [开课筛选初始化](../../liyuanci-admin-vue/src/components/LearningCatalog.vue#L44)
2. **教师详情的开设课程漏用类型标签。** 类型传给 `subtitle`，因此仍按普通副标题渲染。这里也应传 `tag`，与课程目录统一。 [教师详情课程列表](../../liyuanci-miniprogram-uniapp/src/pages/resources/teacher.vue#L57)
3. **停用分区的合法 404 被显示为接口格式错误。** 分区在入口读出后、资料查询前被运营停用时，后端会对资料列表返回 `404 NOT_FOUND`，小程序的列表错误白名单拒绝该响应。补齐错误契约并提示入口不可用。已用合成响应验证客户端把 404 判为格式错误。 [列表错误契约](../../liyuanci-miniprogram-uniapp/src/utils/resource-contract.ts#L669) · [入口状态检查](../../liyuanci-backend-go/internal/modules/resourceplaza/learning_binding.go#L96)
4. **目录停用被拒时无法定位阻断对象。** 启用教师、开课或在架资料存在时，目录接口只给通用冲突。管理端提示也无法指出要先处理哪些记录。返回或提供可查询的引用类型与目标，给出对应筛选入口。 [目录停用检查](../../liyuanci-backend-go/internal/modules/resourceplaza/learning_write.go#L136) · [管理端冲突提示](../../liyuanci-admin-vue/src/services/learning.ts#L90)

## 本轮验证

- 后端 `make check-fast` 的资料、HTTP 和迁移三个包通过。依赖隔离 PostgreSQL 的集成测试跳过。
- 管理端 `corepack pnpm check` 通过，1,012 项应用测试和 58 项规则测试通过。
- 小程序 `npm run check` 通过，458 项测试通过。另用合成传输复现报告标明的页面和接口问题。
- 三端 `git diff --check`、文档检查、6 项文档工具测试和仓库当前静态契约检查通过。本模块 Markdown 契约与源码做了人工对照。
- 本轮业务源码仅做评审，本地应用仍停止。真实 PostgreSQL 联调、浏览器交互及微信模拟器和真机验收均未重跑。
