# 三端代码评审

2026-12-06。三个子代理分别评审 Go 后端、Vue 管理端和 uni-app 小程序，随后交叉核对服务端返回值、前端处理和公开内容的读写路径。评审在下列 `develop` 基线上发现 **3 项 P1、7 项 P2**。文末按原顺序记录修复与回归。

| 代码基线 | 重点范围 |
| --- | --- |
| Go 后端 `bbd9ebd` | 匹配方注销清理、公开内容投影、话题聚合、审核回执及素材导出 |
| Vue 管理端 `82cfe5f` | 常规审核、公开素材预览、词库编辑和会话恢复 |
| uni-app 小程序 `f8222d6` | 分享心愿回流、公开资格复核、评论草稿和下拉刷新 |

评审时三端提交均与主仓库 `71ebaff` 的子模块指针一致。以下为修复前的触发条件、证据及验收场景。行号取自当时的源码。

## P1

1. **应愿人注销后，心愿标题和自定义报答里的身份信息仍可能留在数据库。** 清理任务读取另一方所发心愿的当前原稿，只把正文交给脱敏器并清空身份标签。标题和报答原文仍随整个内容对象加密，既写回每个历史版本，也写入等待重提的新版本。公开屏障会收起内容，缺陷发生在承诺清理的持久数据中。建议同时处理两处自由文本。回归应使用仅在标题和报答中含合成身份标记的心愿，清理后核对所有保留版本。源码核对。[内容字段](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/wish/content.go#L45) · [脱敏入口](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/privacy/redaction.go#L100) · [历史版本写入](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/privacy/redaction.go#L145) · [新版本写入](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/privacy/redaction.go#L182)

2. **心愿下架后，已登录读者从分享卡片进入仍可能看到旧正文。** 分享页先匿名读取，再读取同一心愿的会话视图。两次读取之间发生下架时，后一次的 404 被转为空值，页面仍使用前一次结果展示正文和「我来应愿」。在本地页面运行器中，按顺序返回公开内容和 404，复现了旧标题、应愿入口同时保留且无错误提示。建议让明确拒绝访问或内容已消失的结果进入现有清空分支，并验证正文、评论和分享操作一起收起。[分享页二次读取](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/pages/wish-detail/index.vue#L399) · [快照赋值和清空分支](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/pages/wish-detail/index.vue#L419) · [分享页需求](../requirements/wish-share-admin-ui-2026-12-03.md)

3. **危机误报复核成功后，审核员可能在当前会话中无法处理下一件常规审核。** 已匹配的心愿、已获选的应愿申请复核通过时，后端可分别返回 `matching`、`accepted`。管理端的回执枚举缺少这两个值，把成功响应当作结果未知，并保留原命令。组件验证覆盖了两种返回值，切页再进仍无法处理另一案件，原样重试也无法解锁。建议对齐初次处理和同键重放的业务状态，并验证完成后可以立即审核下一件。[后端回执](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/moderation/review.go#L406) · [管理端状态枚举](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/types/moderation.ts#L33) · [下一案件的操作限制](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/composables/useModerationReview.ts#L102)

## P2

| 模块 | 触发条件和影响 | 修复验收与证据 |
| --- | --- | --- |
| 公开素材署名 | 半匿名心愿的后端公开投影已生成心愿别名，组装管理端素材时却漏填作者。运营在正文预览里看到的是账号昵称。 | 同一条半匿名心愿在小程序与后台的公开素材预览应显示同一别名。此项定位到后台预览。源码核对。[公开别名](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/wish/identity.go#L38) · [组装预览](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/moderation/admin_content.go#L171) · [前端署名](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/components/PublicationDetail.vue#L48) |
| 话题聚合 | 心愿自然到期后仍可能以已上架状态留在话题索引。若某标签只剩过期心愿，服务端会分批扫描全部候选，逐条读取完整心愿后才舍弃。请求成本随后台历史数据增长，并有超时风险。 | 在候选查询先按同一快照的到期时间筛选心愿，再复核剩余记录的公开资格。用大量过期记录和少量有效记录检查空页、分页及查询次数。已核对查询路径，超时阈值未经压测。[候选查询](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/wish/hashtags.go#L105) · [索引条件](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/migration/sql/0045_inherited_topic_keys.up.sql#L24) · [到期判定](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/wish/state.go#L293) |
| 公众号草稿导出 | 运营在后台预览能看到独立话题，导出的 Markdown 只写署名、提示和正文。新版编辑器已把话题移出正文，导出后标签随之消失。 | 用带已审独立话题的心愿、故事和悄悄话分别核对预览与导出。源码核对。[素材话题](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/moderation/admin_content.go#L171) · [导出写入](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/moderation/admin_content_export.go#L98) |
| 词库编辑 | 批量编辑中粘贴一条 1001 字的词，校验在发送请求前失败，页面却提示结果未知。关闭弹窗和站内离开均被禁用，原样重试仍失败，刷新会丢失未保存编辑。 | 组件实测两次提交均未发出网络请求。此类输入错误应能就地改正，再保存原草稿。[本地校验](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/services/content-transport.ts#L157) · [异常分类](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/composables/useWordlists.ts#L185) |
| 管理端会话恢复 | 从带查询参数的链接进入，登录恢复暂时失败，再点重试。路由将完整地址作为 `path` 重新解析，丢弃查询参数和锚点，授课体验审核因此打开常规队列，带 `record_id` 的链接也丢失目标。 | 使用项目安装的 Vue Router 验证，`/moderation?source=learning-comments#detail` 被解析为 `/moderation`。重试成功后应保留队列、目标记录和锚点。[恢复跳转](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/App.vue#L34) · [队列选择](https://github.com/calm195/liyuanci-admin-vue/blob/82cfe5f793e92588a80bc8fa9021d7ec5ab2b6d5/src/views/CommentGovernanceView.vue#L24) |
| 心愿评论草稿 | 写了一半评论后点击「分享心愿」，页面会刷新当前用户。即使账号、会话和心愿都相同，监听器也会因用户对象被替换而清空输入、关闭编辑框。 | 用实际组件脚本和同一账号的新对象复现草稿清空。刷新同一账号应保留输入，切换账号仍应清除。[资格刷新](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/pages/wish-detail/index.vue#L490) · [用户对象替换](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/stores/user.ts#L39) · [评论监听器](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/components/WishComments.vue#L429) |
| 游客和朋友圈只读评论 | 另一条评论获批后，下拉刷新会重读心愿和最新计数。原评论组件继续挂载，心愿正文版本和评论设置版本均未变，列表仍可显示旧内容或空状态。 | 已核对编译模板、组件监听条件和后端更新字段。应在公开评论获批后，用同一详情页下拉一次，核对计数与楼层同时更新。[下拉入口](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/pages/wish-detail/index.vue#L808) · [评论组件](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8222d6eb2de8556a32070e0e6fe9010f0fecc95/src/components/WishComments.vue#L429) · [服务端审核写入](https://github.com/calm195/liyuanci-backend-go/blob/bbd9ebd1254b928cec39ff0ea56ff8072d3cab2b/internal/modules/wish/comment_repository.go#L181) |

## 修复前验证记录

- 后端 `go test ./...` 通过，`internal/contentquery` 使用缓存。另执行 `python3 scripts/integration.py --suite hashtags`，两项 PostgreSQL 用例均实际运行通过，专项使用的临时 PostgreSQL 和 Redis 已清理。
- 管理端 `corepack pnpm typecheck` 通过。Vitest 全量 72 个文件、1050 项测试通过。另用临时组件用例复现了两种审核回执和词库本地校验问题，并用项目路由器核实了恢复登录的跳转结果。
- 小程序 `npm run check` 通过，含 514 项测试。分享详情的两次读取和同账号刷新丢失评论草稿使用实际页面或组件脚本及合成响应验证。游客评论下拉刷新依据编译模板和前后端代码核对。

上述基线验证使用本地工作区及隔离测试服务。

## 修复与逐项回归

以下三个 `develop` 提交修复了 **3 项 P1、7 项 P2**，10 项定向回归均通过。[Go 后端 9557e52](https://github.com/calm195/liyuanci-backend-go/commit/9557e52119b74abc5c9a600c766204ea2d00b8de) · [Vue 管理端 f8418e6](https://github.com/calm195/liyuanci-admin-vue/commit/f8418e62900489c643782446a8eb9eca9ef7a210) · [uni-app 小程序 a990e92](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/a990e927427a1be3b86951a9fff3a65eec04b1bb)

| 编号 | 修复 | 回归场景与结果 |
| --- | --- | --- |
| P1-1 注销脱敏 | 应愿人注销时随正文脱敏标题和自定义报答，分别校验输出长度。结果写回保留的旧版本和等待作者重提的新版本。 | 在隔离 PostgreSQL 的应愿中、已实现、已还愿三个场景中，心愿原稿的合成身份标记只出现在标题与报答。修复前三个场景均有残留。修复后逐一解密各自的两个历史版本和一个新版本，确认标记已清除、正文正确、隐私屏障仍有效。[注销回归](https://github.com/calm195/liyuanci-backend-go/blob/9557e52119b74abc5c9a600c766204ea2d00b8de/internal/modules/moderation/privacy_integration_test.go#L679) |
| P1-2 分享后下架 | 已登录读者第二次读取收到 401、403 或 404 时，详情页清除先前展示的公开快照。 | 分别返回三种状态，旧正文、评论区、应愿入口和原生分享入口一起收起。另测 503，页面保留本次匿名请求得到的正文并清除旧申请状态。[分享页面回归](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/a990e927427a1be3b86951a9fff3a65eec04b1bb/tests/wish-detail.test.ts#L418) |
| P1-3 常规审核回执 | 管理端识别后端可能返回的心愿、应愿申请及评论状态，成功后释放该案的待确认操作。 | 首案响应丢失后，用相同请求键、相同参数重试，分别收到 `accepted`、`matching`、`withdrawn`。随后用新键提交另一案件，页面显示已公开回执。[审核工作台回归](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/views/ModerationView.spec.ts#L189) |
| P2-1 公开素材署名 | 素材使用服务端公开投影的署名。旧接口响应缺少署名或署名为空时，管理端统一显示“匿名内容”。 | 在 PostgreSQL 中核对同一半匿名心愿及还愿故事的公开别名、管理端预览和导出，另在组件及传输层核对空署名和缺字段。后台筛选昵称不会出现在素材署名里。[服务端素材测试](https://github.com/calm195/liyuanci-backend-go/blob/9557e52119b74abc5c9a600c766204ea2d00b8de/internal/app/hashtags_postgres_test.go#L65) · [预览组件回归](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/components/PublicationDetail.spec.ts#L43) · [旧响应回归](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/services/content-management.spec.ts#L30) |
| P2-2 话题聚合 | 候选查询按本次读取的时间先筛掉已到期心愿，保留故事的独立公开规则，剩余记录继续复核公开资格。 | 在 PostgreSQL 中加入 130 条自然到期记录。纯过期标签只查一次候选，返回 0 条，按 ID 读取心愿 0 次。混合标签的候选由 133 降至 3，按 ID 读取 2 次。按每页一条翻页，依次读到心愿、悄悄话和还愿故事。[查询次数与分页回归](https://github.com/calm195/liyuanci-backend-go/blob/9557e52119b74abc5c9a600c766204ea2d00b8de/internal/app/hashtags_postgres_test.go#L169) |
| P2-3 公众号导出 | Markdown 按公开素材的章节写入已审话题，还愿故事合并自身和继承的话题。 | 对照心愿、还愿故事和悄悄话的预览与导出，核对顺序、继承去重、下划线转义、正文内标签及显式空话题。[素材导出回归](https://github.com/calm195/liyuanci-backend-go/blob/9557e52119b74abc5c9a600c766204ea2d00b8de/internal/app/hashtags_postgres_test.go#L81) |
| P2-4 词库编辑 | 提交前发现的输入错误直接提示，运营可保留草稿并修改。已发出请求且结果未知时沿用原键重试。 | 分别输入 1001 字词条、配置引用快照中不存在的词条。校验失败时均未发请求，改正后各保存一次。已有丢回执回归也通过。[本地纠错](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/views/WordlistsView.spec.ts#L136) · [未知结果重试](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/views/WordlistsView.spec.ts#L432) |
| P2-5 会话恢复 | 重试恢复登录后以原路径、查询参数和锚点重新执行路由守卫。 | 在本机 Chrome 使用合成接口，首次恢复返回 503，重试成功。地址保留 `source=learning-comments&record_id=review-42#detail`，页面选中授课体验评论，并实际请求该队列。[路由与权限回归](https://github.com/calm195/liyuanci-admin-vue/blob/f8418e62900489c643782446a8eb9eca9ef7a210/src/components/AdminLayout.spec.ts#L47) |
| P2-6 评论草稿 | 评论编辑器按账号、会话、心愿及版本等值的变化清理草稿，同一账号刷新资料时保留输入。 | 输入评论后打开分享，再手动刷新，编辑框和原文仍在。换号或更新正文版本后草稿清空。[组件与页面回归](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/a990e927427a1be3b86951a9fff3a65eec04b1bb/tests/wish-detail.test.ts#L558) |
| P2-7 只读评论刷新 | 下拉时同步更新公开详情和评论列表。若正文或评论设置的变化已触发列表加载，下拉会等待这次读取。 | 游客和朋友圈只读两种入口的评论数均从 2 变成 3，楼层同时更新，后续分页去重，未请求本人列表。另测正文版本、评论设置单独或同时变化，相关列表各只重读一次。[计数与楼层](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/a990e927427a1be3b86951a9fff3a65eec04b1bb/tests/wish-detail.test.ts#L526) · [请求次数与完成时机](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/a990e927427a1be3b86951a9fff3a65eec04b1bb/tests/wish-detail.test.ts#L583) |

### 修复后整端检查

- **Go 后端**通过 `make check`、`make build` 和 `make integration`。全套集成共 27 个专项、61 个必需顶层用例，全部实际运行通过，临时 PostgreSQL 和 Redis 已清理。另执行 `go test -count=1 -race -cover ./...`，35 个有测试的包全部通过。
- **管理端**通过 `pnpm check` 和 `pnpm build`。72 个 Vitest 文件共 1066 项通过，另有 58 项 Node 测试通过。丢回执后重试及下一案件提交使用实际传输代码和合成 HTTP 响应。
- **小程序**通过 `npm run check`，519 项测试全部通过。通过 `npm run build:mp-weixin` 和 49 个页面的分享产物检查，并核对了编译输出中评论组件的引用与刷新方法。页面交互使用合成响应，微信真机未在本轮验收。
- **文档**通过文档检查、6 项工具测试及契约校验。另已核对本报告的文件链接、源码行号和 10 个修复编号。

### 注销历史数据与验证范围

注销修复覆盖使用新代码执行数据库清理的任务。旧代码已清理匹配关系的任务，包括已进入最终确认的任务，无法再按原应愿人定位心愿。已完成回执还清空了目标引用。本轮未访问或修改生产数据，也未对旧任务执行批量回填。[数据库清理和完成回执](https://github.com/calm195/liyuanci-backend-go/blob/9557e52119b74abc5c9a600c766204ea2d00b8de/internal/modules/privacy/cleanup.go#L524)

话题回归记录的是候选行数和应用发起的查询次数。生产数据规模下的端到端延迟和数据库执行计划尚未验证。
