# 体验优化三端代码评审

## 修复复核

2026-12-17 · **15 项全部完成本地修复和回归。** 下面的编号对应初评，原始定位行号保留为修复前记录。复核时使用提交前的 develop 工作区。后续源码版本与体验环境验证范围见[后端](../development/backend/README.md#体验优化)、[小程序](../development/miniprogram/README.md#体验优化)和[管理端](../development/admin/README.md#体验优化)。

| 编号 | 修复后的行为 | 主要回归依据 |
| --- | --- | --- |
| 01 | 受理时在账号锁内采集清单，持久化清单后才发布意图。恢复时合并重现的对象 | [密文清单](../../liyuanci-backend-go/internal/modules/privacy/object_journal_test.go)覆盖空快照、同键重放、损坏拒绝。[原生集成](../../liyuanci-backend-go/internal/modules/moderation/privacy_objects_integration_test.go)模拟丢失头像和暂存登记后仍能核销 |
| 02 | 学生直传签发前复核账号和原图归属，同键只能延长有效期。写入窗口结束后核实对象不存在 | [签发与归属](../../liyuanci-backend-go/internal/modules/studentauth/integration_test.go)、[存储适配器](../../liyuanci-backend-go/internal/adapters/gateway/tencent_account_objects_test.go)和 11 个对象的核验。COS 响应为模拟 |
| 03 | 独立加密账本和数据库任务共同记录恢复轮次。按任务限时，同轮重试保留逐项进度，下一轮重新核验 | [中断与续跑](../../liyuanci-backend-go/internal/modules/moderation/privacy_objects_integration_test.go)覆盖第三项失败后复用前两项结果、新轮重验、旧轮误关闭、进度缺失 |
| 04 | 注销期间暂停轮询，允许原会话刚过期后到达的有效 202。仅有 401 不判成功，换号隔离 | [请求层及页面](../../liyuanci-miniprogram-uniapp/tests/deletion.test.ts)覆盖两种先后顺序、丢包、换号及无效回执。另用真实 HTTP 验证 401 先到 |
| 05 | 在详情解密、写审计或决定前按统一顺序锁定作者和举报人 | [数据库并发测试](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_integration_test.go)观察到两类详情读取等待注销，提交后返回不可见且审计未增加 |
| 06 | 停用时拒绝批准和驳回，重新启用再次推进待审版本 | [短评复核](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_integration_test.go)及 Chrome 真实请求验证旧决定失效和重读后可提交 |
| 07 | 会话校验、截止时间和活动聚合在同一持锁事务内完成 | [并发投稿](../../liyuanci-backend-go/internal/app/collection_events_postgres_test.go)验证上界前后两笔写入。另测 22 个同名活动分页与其他账号拒绝 |
| 08 | 三类根楼收到有效空首屏后消除过期入口，保护新快照及定位分页 | [暖评](../../liyuanci-miniprogram-uniapp/tests/whisper-reply-placement.test.ts)、[心愿](../../liyuanci-miniprogram-uniapp/tests/wish-replies-toggle.test.ts)、[攻略](../../liyuanci-miniprogram-uniapp/tests/guide-detail-interactions.test.ts) |
| 09 | 受限回执按来源、记录、版本及允许动作核实，成功后解锁其余发言 | [历史页撤回与异常回执](../../liyuanci-miniprogram-uniapp/tests/experience-history.test.ts) |
| 10 | 翻页后按 ID 绑定最新警告及剩余时间 | [通知定位第 21 条、29 秒与 30 秒边界](../../liyuanci-miniprogram-uniapp/tests/safety.test.ts) |
| 11 | 申诉核实收到非业务 4xx 时保留原键与内容 | [超时、代理 403、重进与可信业务拒绝](../../liyuanci-miniprogram-uniapp/tests/safety.test.ts) |
| 12 | 离开课程时一次确认两份草稿，保留取消期间或输入变化后的内容 | [双草稿与无教师课程](../../liyuanci-miniprogram-uniapp/tests/learning.test.ts) |
| 13 | 锚点变化不会中断弃稿确认或重建举报编辑器 | [Chrome 回归](../../liyuanci-admin-vue/scripts/experience-browser.spec.js)覆盖后退、Esc 和后续确认 |
| 14 | 冲突或后台刷新失败时可见草稿并禁止旧决定，重读同案保留说明，失权清理 | [案件与来源隔离](../../liyuanci-admin-vue/src/components/LearningCommentQueue.spec.ts)覆盖 409、503、403、404 |
| 15 | 取消切换页长时回填已生效值，确认后查询一次 | [组件回归](../../liyuanci-admin-vue/src/components/LearningCommentQueue.spec.ts)及 Chrome 验证 20、50 切换 |

### 三端实测

- 常规开发库已执行增量迁移 0069，第二次执行通过。小程序主工程的请求封装和 API 适配器对接真实 Go HTTP，Chrome 使用管理端构建产物。短评同键提交只生成一份，停用时学生读取返回 404。管理端在停用时提交、恢复后持旧版本提交均返回 409，重新核对后返回 200。另一学生看到 1 条，作者撤回后为 0。测试使用预设的临时会话、合成的微信文本复核结果和管理端初始化数据。学生、管理员和课程已随事务回滚并复查。
- 隔离 PostgreSQL 中，小程序实际请求层、注销状态和页面脚本接入真实未读及注销接口。控制传输顺序使 401 早于 202，观察到清理回调一次、会话退出一次、返回个人页一次，随后完成对象清理及恢复回归。平台存储和跳转由测试工具记录。
- 另在隔离库中用小程序实际请求层读取 22 个同名征集，首屏 20 个，翻页前再投稿，续页 2 个且无重复。旧凭据仍读到 2 份稿件，刷新后 3 份，跨号访问拒绝。临时 PostgreSQL、Redis、HTTP 服务和浏览器均已结束。
- 后端格式、配置、构建、静态分析、竞态、23 项 Python 测试及 36 组原生集成的 72 个必测用例通过。小程序 663 项测试和微信构建通过。管理端 1,261 项 Vitest、58 项规则测试、构建及两组 Chrome 合成回归通过。

### 发布前仍需核对

真实 COS 桶、独立故障域恢复、微信真机及线上登录尚未验收。使用旧版直传或清单占位机制的环境，切换前按[后端升级说明](../development/backend/plan.md#体验优化)核实旧授权与清理任务。初评另列的课程编辑器异步切换问题也已完成修复，单独记录在下方。

## 初评记录

2026-12-17 · 评审对象为当前 develop 工作区五批次改动和小程序“我的”页调整，含未跟踪文件。评审基于[需求与 T1–T9](experience-optimization-requirements-2026-12-17.md)、[设计方案](../design/experience-optimization-2026-12-17/README.md)、[服务设计](../design/experience-optimization-2026-12-17/service.md)和[增量契约](../contracts/experience-optimization.v1.md)。

**初评时建议暂缓发布。** 初评共 15 项，其中 P1 4 项、P2 10 项、P3 1 项。P1 涉及注销完成判断、恢复可用性和本机隐私，应优先解决。P2 影响办理结果、数据一致性或操作可用性。P3 为控件显示与实际值不一致。另列一项已有风险，不计入本轮数量。

| 工作区 | 对比基线 | 评审范围 |
| --- | --- | --- |
| 后端 | `6506a0215c9a0695c687e208f712c7524589090d` | 53 个修改文件、24 个新增文件，含 0066–0068 迁移 |
| 小程序 | `71516ed99444778e0a6a7e588580fba83b987d99` | 55 个修改文件、25 个新增文件，含个人页和图标 |
| 管理端 | `2cc16383ea69a1294fafa127bfe304a7a272b992` | 41 个修改文件、3 个新增文件，含表单和评论治理 |

三名子代理分别评审三端，主代理核对跨端路径、复现和合并发现。上表 SHA 只标识对比起点。行号指向评审时工作区，后续修改可能使行号变化。没有改动业务源码。

## P1 · 优先处理

### 01　首次采集文件清单晚于注销受理，恢复旧库可能漏删或一直阻塞

**后端 · T1 · 静态推演。** [service.go 第 229 行](../../liyuanci-backend-go/internal/modules/privacy/service.go#L229) 只持久化意图，[file_journal.go 第 160 行](../../liyuanci-backend-go/internal/modules/privacy/file_journal.go#L160) 预留清单指纹，直到 [cleanup.go 第 617 行](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L617) 才首次采集。若先备份、再上传头像、再注销，收到 202 后清理进程尚未封存就宕机，恢复备份时即使账本与对象存储完整，也可能仅从旧库采到空清单，最终报告完成，遗漏备份后上传的头像。若备份早于注册，账号不存在，[object_journal.go 第 54 行](../../liyuanci-backend-go/internal/modules/privacy/object_journal.go#L54) 会拒绝首次封存，恢复门禁无法通过。

**修复与回归。** 在资产归属和写入预约仍可核实时，把初始清单与受理意图一起可靠保存。后续封存合并已保存和恢复时重现的对象。分别恢复到上传前、注册前，确认所有应删文件清理后才能完成，缺失清单不得按空清单放行。

### 02　开启 COS 直传时，注销清单漏掉暂存原图与尚有效的写入授权

**后端与小程序 · T1 · 条件性静态推演。** [media_upload.go 第 196 行](../../liyuanci-backend-go/internal/httpapi/media_upload.go#L196) 为头像、心愿和悄悄话等签发 5 分钟直传授权。[tencent_direct.go 第 95 行](../../liyuanci-backend-go/internal/adapters/gateway/tencent_direct.go#L95) 依赖临时前缀的一天生命周期。[object_inventory.go 第 29 行](../../liyuanci-backend-go/internal/modules/privacy/object_inventory.go#L29) 只采集已登记的正式资产和预约，[account_objects.go 第 11 行](../../liyuanci-backend-go/internal/platform/imageinput/account_objects.go#L11) 也未覆盖 `media-staging/`。上传后尚未确认就注销，暂存图可能仍在，授权期内还可能发生迟到写入，回执却已经是线上清理完成。

公开配置 [common.yaml 第 95 行](../../liyuanci-backend-go/configs/common.yaml#L95) 默认关闭直传，小程序分支见 [media-upload.ts 第 19 行](../../liyuanci-miniprogram-uniapp/src/utils/media-upload.ts#L19)。未核实部署环境开关。**修复与回归。** 签发前登记本人暂存键、用途和有效期，纳入注销清单，待写入窗口结束后再查验不存在。覆盖已上传未确认、已确认仍有暂存副本、授权后迟到写入。修复前对启用直传的环境停止签发新授权，存量暂存对象仍需核验。

### 03　恢复超时后再次执行会丢弃逐项进度

**后端 · T1 · 静态推演。** [whisper_workers.go 第 144 行](../../liyuanci-backend-go/internal/app/whisper_workers.go#L144) 把整轮账本重放、处理和核验放进同一个超时窗口，公开配置 [common.yaml 第 133 行](../../liyuanci-backend-go/configs/common.yaml#L133) 为 100 秒。每次显式恢复都会在 [cleanup.go 第 448 行](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L448) 将线上已完成和核验中任务重新置为阻塞，[object_inventory.go 第 120 行](../../liyuanci-backend-go/internal/modules/privacy/object_inventory.go#L120) 又删除并重建明细。若每轮存储核验总耗时持续超过预算，重跑同一恢复作业会反复重做前一批，无法恢复服务。

**修复与回归。** 为同一次恢复持久化轮次和进度，单批限时，重试接续未完成项。真正切换到另一份恢复快照时重新核验。以可控延迟模拟多批任务超时，验证重试能完成并通过 [privacy_recovery.go 第 79 行](../../liyuanci-backend-go/internal/app/privacy_recovery.go#L79) 的门禁。

### 04　未读轮询的 401 可抢先使注销 202 失效，本机草稿未清

**小程序 · T1 · 脚本复现。** [App.vue 第 28 行](../../liyuanci-miniprogram-uniapp/src/App.vue#L28) 在检查注销状态前启动未读轮询。服务端已受理并撤销登录，若未读请求先返回 401，[request.ts 第 239 行](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L239) 会把随后到达的有效 202 当作过期会话的响应拒绝，跳过 [deletion.ts 第 82 行](../../liyuanci-miniprogram-uniapp/src/stores/deletion.ts#L82) 的本地清理和 [index.vue 第 118 行](../../liyuanci-miniprogram-uniapp/src/pages/deletion/index.vue#L118) 的页面栈重置。模拟传输中清理次数为 0、回执为空、结果未知。若 202 真正丢失而原键核实收到 401，也未清理旧账号的私有副本。

**修复与回归。** 暂停注销期间的轮询并处理已经发出的请求。将原账号私有副本清理与受理结果判断分开，只处理绑定的原账号和环境。单独的 401 仍应显示结果未知。补测 401 先到、202 先到、回包丢失、切换账号后迟到四种顺序，保证新账号不会被退出或误清。

## P2 · 数据一致性与操作可用性

### 05　短评与举报详情可能在注销清理结束后留下访问审计

**后端 · T1、T3 · 并发路径推演，待数据库双事务复现。** 课程短评复用了授课体验的详情读取流程。[authorization.go 第 46 行](../../liyuanci-backend-go/internal/modules/resourceplaza/authorization.go#L46) 使用可重复读，管理请求只锁管理员。[comment_governance.go 第 97 行](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_governance.go#L97) 读取详情并写入以短评或案件 ID 为目标的审计。如果详情事务早于注销取得快照、晚于 [cleanup.go 第 306 行](../../liyuanci-backend-go/internal/modules/privacy/cleanup.go#L306) 的残留检查提交，旧快照仍可能读到活跃主体，清理事务看不到未提交审计。[matchmaking.go 第 123 行](../../liyuanci-backend-go/internal/modules/privacy/matchmaking.go#L123) 最终只按账号 ID 查审计，无法再找到这条关联记录。

**修复与回归。** 详情解密和写审计前按统一锁序核验作者及适用的举报人，处理快照冲突。用两个事务分别暂停在取得快照、写审计前后，确认注销结束后没有迟到的普通审计。

### 06　停用课程期间仍能驳回，恢复后可沿用停用期间的审核版本

**后端与管理端 · T3、T8 · 静态核对。** [learning_write.go 第 286 行](../../liyuanci-backend-go/internal/modules/resourceplaza/learning_write.go#L286) 只在停用时递增待审版本。[comment_governance.go 第 225 行](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_governance.go#L225) 仍返回停用期间版本，[comment_governance.go 第 386 行](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_governance.go#L386) 只在批准时检查课程。以待审 v1 为例，停用后可读取 v2 并驳回，或在恢复后直接用 v2 批准。现有 [comment_integration_test.go 第 167 行](../../liyuanci-backend-go/internal/modules/resourceplaza/comment_integration_test.go#L167) 只阻止停用前的 v1。

**修复与回归。** 停用期间冻结两种复核决定，恢复时也使旧版本失效，管理端提供重新读取入口。验证两种停用期决定、恢复后旧版本以及重读后的有效决定。

### 07　并发投稿可能让整个活动跨过游标而漏显

**后端 · T9 · 并发路径推演。** [groups.go 第 22 行](../../liyuanci-backend-go/internal/modules/collectionevent/groups.go#L22) 在身份查询结束后另取截止时间和查询分组，[submissions.go 第 120 行](../../liyuanci-backend-go/internal/modules/collectionevent/submissions.go#L120) 在提交事务完成前已取得受理时间。每页一组，原顺序为甲、乙。若乙的新稿在取截止时间前已取得时间、首屏查询后才提交，首屏先列甲。翻页时乙的新稿落在截止时间内，乙排到甲之前，被严格小于甲的游标排除。

**修复与回归。** 将本人校验、上界获取和首屏聚合放进与本人投稿串行的事务，保证截止时间内的写入已提交。测试延迟乙稿提交，整轮翻页每个活动恰好出现一次，刷新后可见最新顺序。

### 08　最后一条回复撤回后仍可反复展开空列表

**小程序 · T4、B1 · 悄悄话脚本复现，另两处静态核对。** 根评缓存仍显示 1 条回复，最后一条回复被撤回后，[comment_query.go 第 466 行](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L466) 可正常返回空首屏且没有下一页。[comment-order.ts 第 31 行](../../liyuanci-miniprogram-uniapp/src/utils/comment-order.ts#L31) 仍采信旧计数。[WhisperReplies.vue 第 199 行](../../liyuanci-miniprogram-uniapp/src/components/WhisperReplies.vue#L199) 设置加载完成，[WhisperReplies.vue 第 165 行](../../liyuanci-miniprogram-uniapp/src/components/WhisperReplies.vue#L165) 使再次展开不再请求。实测展开、收起、再展开共请求 1 次，列表为空，入口仍可用。心愿和攻略的入口也依赖相同判断，见 [WishComments.vue 第 501 行](../../liyuanci-miniprogram-uniapp/src/components/WishComments.vue#L501) 和 [GuideComments.vue 第 168 行](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L168)。

**修复与回归。** 普通首屏成功返回空列表且无后续游标时，刷新该根评的计数、折叠并清除过期缓存。对三类评论分别验证最后一条回复撤回、稍后新增回复、定位分页和首次读取失败。中间空页和失败响应不能把总数归零。

### 09　受限发言撤回成功后，“我的评论”仍锁住其他撤回操作

**小程序与后端 · T4 · 页面脚本复现，服务端投影静态核对。** [comment_history.go 第 84 行](../../liyuanci-backend-go/internal/app/comment_history.go#L84) 对部分受限记录仍允许撤回。心愿评论撤回后由 [comment_commands.go 第 276 行](../../liyuanci-backend-go/internal/modules/wish/comment_commands.go#L276) 重新生成展示状态，[comment_query.go 第 76 行](../../liyuanci-backend-go/internal/modules/wish/comment_query.go#L76) 可能因原心愿受限继续返回 `privacy_hold`。[comment_query.go 第 19 行](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L19) 也优先显示限制状态。[history.vue 第 203 行](../../liyuanci-miniprogram-uniapp/src/pages/comments/history.vue#L203) 只认 `withdrawn`。模拟返回同一 ID、版本已递增且撤回权限消失的受限回执，原键核实后仍显示结果未知，[history.vue 第 368 行](../../liyuanci-miniprogram-uniapp/src/pages/comments/history.vue#L368) 继续锁住其他行。

**修复与回归。** 区分命令是否成功与内容能否展示。按来源给出可验证的撤回结果，结合 ID、版本和最新动作核实，避免只凭内容被隐藏判断成功。覆盖心愿、悄悄话受限记录的首次撤回和同键重试，确认其他行恢复操作且隐私正文始终不可见。

### 10　从通知定位警告后翻页，确认按钮可用却不发送请求

**小程序 · T6 · 脚本复现。** 从通知定位第 21 条警告，首屏先置顶，翻到第二页时 [index.vue 第 184 行](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L184) 按 ID 合并并替换了对象。选中项仍指向旧对象。[index.vue 第 543 行](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L543) 按 ID 判断选中，[index.vue 第 301 行](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L301) 提交时比较对象引用。满 30 秒后实测 `mayAck=true`，点击确认发出 0 次请求。

**修复与回归。** 用 ID 绑定最新记录，合并后重新核对版本、状态和服务端允许时间。覆盖第 29 秒翻页、满 30 秒确认、同 ID 新版本和已在另一端确认，满足条件时仅提交一次。

### 11　申诉超时后，网关错误可能清除原请求的幂等键

**小程序与后端 · T6 · 脚本复现。** 首次提交超时，携原键核实却收到代理返回的 HTML 403。[request.ts 第 29 行](../../liyuanci-miniprogram-uniapp/src/utils/request.ts#L29) 可标记其为非业务错误，[index.vue 第 403 行](../../liyuanci-miniprogram-uniapp/src/pages/safety/index.vue#L403) 仍仅按状态码移除恢复记录并解除待核实状态。实测两项由存在变为不存在。若首次已成功，重新填写将使用新键，[commands.go 第 689 行](../../liyuanci-backend-go/internal/modules/safety/commands.go#L689) 在处罚仍有效时可能再次受理。

**修复与回归。** 仅在收到匹配的成功回执或可信且确定的业务拒绝时结束原命令。模拟首次已受理但回包丢失、代理 403、重进页面后再次核实，确认仍复用原键且仅产生一单。切号时不得带出原账号信息。

### 12　课程短评和授课体验同时有草稿时，取消离开仍丢失一份

**小程序 · T3、T8 · 脚本复现。** [course.vue 第 145 行](../../liyuanci-miniprogram-uniapp/src/pages/resources/course.vue#L145) 依次询问授课体验、课程短评，[use-learning-comments.ts 第 142 行](../../liyuanci-miniprogram-uniapp/src/composables/use-learning-comments.ts#L142) 在每次确认后立刻清空对应草稿。两处均填写后点查看全部，第一次选“放弃草稿”，第二次选“继续编辑”，页面未跳转，授课体验已清空。[LearningComments.vue 第 288 行](../../liyuanci-miniprogram-uniapp/src/components/LearningComments.vue#L288) 两次都写“当前课程和老师”，没有明确区分对象，无教师课程也显示该文案。

**修复与回归。** 合并成一次确认并列明将清空的草稿，或待所有确认通过后再校验账号、页面与内容版本并统一清理。补测单草稿、双草稿中途取消、全部放弃、无教师课程与仅切换教师。

### 13　浏览器后退关闭弹窗后，管理端弃稿确认全局失效

**管理端 · T7 · Vue 组件与 jsdom 复现。** 通过 [AdminLayout.vue 第 134 行](../../liyuanci-admin-vue/src/components/AdminLayout.vue#L134) 的“跳到页面内容”进入 `#workspace-content`，编辑表单并触发弃稿确认，此时浏览器后退导致锚点变化。当前 Element Plus 默认随锚点变化关闭弹窗，该路径未结算确认 Promise。[confirmDiscardChanges.ts 第 13 行](../../liyuanci-admin-vue/src/components/confirmDiscardChanges.ts#L13) 只在 `finally` 释放全局互斥标记。此后再次请求确认直接返回 `false`，其他表单也不能打开确认框。

**修复与回归。** 显式设置 `closeOnHashChange: false`，保证所有关闭路径只结算一次并释放互斥标记。验证后退、Esc、继续编辑、确认放弃以及随后另一个表单的正常确认。

### 14　举报处理发生冲突时，选择“继续编辑”仍无法取回输入框

**管理端 · T7、T3 · Vue 组件与 jsdom 复现。** 填写举报处置说明后下架返回 409，或刷新请求发出后开始输入、随后刷新返回 503。[LearningCommentQueue.vue 第 501 行](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L501) 的条件分支隐藏输入区。点击“重新核对”又被 [LearningCommentQueue.vue 第 219 行](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L219) 新增的弃稿确认拦截。选择“继续编辑”回到无输入框的错误页，必须放弃说明才能重读。错误时隐藏输入区的行为此前已存在，本次增加确认让保留草稿和重读互相冲突。

**修复与回归。** 按评论来源和案件隔离草稿，冲突时保留可见说明、停用过期决定，允许重读同案后核对再提交。覆盖 409、503、切换案件以及 404 或权限撤销后安全清理。

## P3 · 控件状态

### 15　取消切换页长后，选择器仍显示新页长

**管理端 · T7 · Vue 组件与 jsdom 复现。** 举报说明尚未保存时，把每页 20 条改为 50 条再选“继续编辑”。[LearningCommentQueue.vue 第 436 行](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L436) 的双向绑定先更新控件，[LearningCommentQueue.vue 第 239 行](../../liyuanci-admin-vue/src/components/LearningCommentQueue.vue#L239) 取消时没有回填。实测未发起新查询，查询限制仍为 20，选择器显示 50，无法直接再选同一个值触发切换。

**修复与回归。** 等待确认前先恢复已生效的页长，确认放弃后才提交新值。验证取消时保留 20 和原稿，再选 50 并确认时只查询一次。

## 关联问题 · 已补充修复

**2026-12-17 复核通过。** [课程编辑器](../../liyuanci-admin-vue/src/components/LearningCatalog.vue)在读取另一条记录时暂时禁止提交，保留当前表单。继续输入、开始中文组字或更改选项会取消切换。目标加载失败保留原稿，重新切换仍需确认。关闭、新增、改选其他记录和会话失效会使旧请求失效。[9 项组件用例](../../liyuanci-admin-vue/src/components/LearningCatalog.spec.ts)核对了原记录 ID、保存版本、过期响应和错误处理。[Chrome 合成接口回归](../../liyuanci-admin-vue/scripts/learning-browser-fixture.js)验证了首次输入及关闭时选择“继续编辑”后均保留新稿。下文保留修复前的触发条件。

**管理端 · 既有异步加载风险 · Vue 组件与 jsdom 复现。** 课程甲初始无改动，切换到乙的详情，等待乙返回期间仍可在甲输入新内容。[LearningCatalog.vue 第 368 行](../../liyuanci-admin-vue/src/components/LearningCatalog.vue#L368) 和 [WorkspaceDrawer.vue 第 85 行](../../liyuanci-admin-vue/src/components/WorkspaceDrawer.vue#L85) 只在切换起点检查是否能离开，[LearningCatalog.vue 第 390 行](../../liyuanci-admin-vue/src/components/LearningCatalog.vue#L390) 收到乙的结果后直接替换表单。此次无差异切换会直接进入该路径，等待期间未保护输入的行为早已存在。建议加载期间冻结旧编辑器，或在应用新结果前复核记录与草稿版本。

## 初评时的验证边界

| 范围 | 执行内容和结果 |
| --- | --- |
| 后端 | `go test -count=1` 覆盖 privacy、resourceplaza、collectionevent、safety、dictionary、httpapi、migration 共 7 个包，通过。没有接入真实数据库 |
| 管理端 | Vitest 覆盖 LearningCommentQueue、confirmDiscardChanges、AdminLayout、privacy、report-types、WordlistsView、ReportTypesView 共 7 个文件，89 项通过 |
| 小程序 | Node 测试覆盖 deletion、experience-history、safety、learning-comments、comment-order、whisper-reply-placement、profile-verification 共 7 个文件，62 项通过。子代理另跑 11 个文件，93 项通过，范围有重叠，未累加 |
| 小程序补测 | `action-bindings.test.ts` 2 项通过 |
| 静态检查 | 三端 `git diff --check` 均通过。文档检查、6 项文档工具测试、契约检查通过。报告内 63 处链接均已检查目标文件及引用行号范围 |

上述通过数仅统计已有测试。另用页面脚本、内存传输和 jsdom 模拟特定时序，发现了已有测试未覆盖的异常。后端并发、恢复和直传风险来自代码路径分析，仍需在可控环境验证。未连接远程服务，未执行 PostgreSQL 并发与备份恢复演练、COS 实测、微信真机或全量三端回归。未提交、推送或部署。
