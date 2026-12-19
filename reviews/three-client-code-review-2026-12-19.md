# 三端功能与代码评审 · 2026-12-19

评审发现 **6 项 P1、11 项 P2**。17 项均已分两批在本地修复并通过相关回归。另按用户确认，将危机结案设为终态。三端源码已按模块推送至 `develop`，未部署。

[修复结果](#修复结果) · [修复计划](#修复计划) · [危机结案规则](#危机结案规则) · [联合验收与发布顺序](#联合验收与发布顺序)

三个子代理分别评审后端、管理端和小程序，主评审交叉核对接口、状态变化及异常路径，并用隔离数据库补测。评审基于主仓库 `develop@cf7a10589def5db3a712e0f615cbb4a73786ccec`，三端工作区均干净且与主仓库记录的版本一致。以下编号按问题计数，跨端问题只归到一端。

| 归属 | 评审版本 | P1 | P2 |
| --- | --- | ---: | ---: |
| Go 后端 | `2731d6598bccd02db5b2390cc8fab36ea3caedb6` | 2 | 4 |
| Vue 管理端 | `7d8e780b5047e35e80afb0b5513f8f643a2edffd` | 2 | 4 |
| uni-app 小程序 | `f8d5beeac14357f4901a0456429b121f1db13755` | 2 | 3 |

下列发现、复现步骤和源码链接对应修复前的评审版本。P1 涉及隐私、启动条件或关键业务提交。P2 涉及有条件触发的功能错误、重复上传或操作恢复失败。

## P1 · 建议发布前修复

### 1. 后端 · 互相应愿的双方注销后，两项清理任务相互阻塞

**复现。** 在隔离 PostgreSQL 中让两名合成用户各发一条心愿，互相申请并获选。在清理启动前让双方都提交注销申请。两个账号都进入 `deleting` 后，连续执行 4 次 `ProcessNext` 均失败。两项任务均为 `blocked`，各尝试 2 次，错误码为 `database_cleanup_unavailable`，两条匹配关系都还在。

**原因与影响。** [注销激活](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/privacy/activation.go#L155)结束匹配后仍保留关系。[脱敏查询](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/privacy/redaction.go#L104)会找到对方的心愿，并[要求发愿人仍为 active](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/privacy/redaction.go#L154)。双方都在注销时，这个查询每次都找不到记录。[清理事务](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/privacy/cleanup.go#L628)在移除关系前回滚。若此时重启，未完成的在线清理任务还可能触发 [API 启动检查](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/api_runtime.go#L50)中的[恢复限制](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/privacy_recovery.go#L149)。本次复现到清理阻塞，未观察线上停机。

**修复与验收。** 在锁内重新核对对方账号状态。对同样在注销的账号保持隐私屏障，免去为其生成恢复稿的步骤，并安全清除交叉引用。交换任务顺序及加入三人循环后，清理均应完成并通过恢复核验。仅一方注销时，仍要验证活跃一方的内容已脱敏。

### 2. 后端 · 账本缺失时，证据和旧版账号删除任务可能漏过启动核验

**复现。** 分别准备一条尚未删除的证据及一名正在注销的旧版账号，各自有一条 `blocked` 任务，后者为 `online_cleanup=false`。两组测试中，在线账号清理的记录数都能对上。恢复账本文件缺失时，两组集成环境的 `OpenDevelopment` 都成功。保持数据库不变，分别补入对应的删除意图后，两组启动均返回“命令存储不可用”。

**原因与影响。** [账本读取](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/privacy/file_journal.go#L77)将缺失文件按空集合处理。[恢复校验](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/privacy_recovery.go#L98)只对在线账号清理核对总数，其他任务依赖账本枚举。若挂载为空或快照缺记录，仍留在数据库里的目标可能没有经过[逐项核验](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/privacy_recovery.go#L141)。实测范围为启动判断，未验证实际对外读取。

**修复与验收。** 对账号和证据两个范围，按任务 ID 核对数据库中应有的删除意图与可信账本。保留对仅在账本中存在的意图的恢复处理。覆盖首次空库、文件缺失、部分丢失、总数相同但 ID 错位以及恢复完成后正常启动，无法证明清理完整时应阻止启动。

### 3. 小程序 · 用户改回隐藏后显示保存成功，身份标签仍按公开设置提交

**复现。** 在「个人资料与隐私」中把身份标签从隐藏改为显示，等 650 毫秒让自动保存发出。响应前改回隐藏并切入后台。第一笔请求在后台成功，重新进入后点「确认上次保存」。页面运行测试中，两次请求都带相同幂等键和 `hide_identity_tags=false`，恢复草稿的 `values` 为空，页面提示成功。校区、性别、年级仍按显示处理。未使用真实用户资料。

**原因与影响。** [开关](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L1255)允许自动保存期间继续编辑。[草稿差异计算](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L910)只比较原快照，用户改回原值后，最新选择与在途请求之间的差异丢失。[恢复草稿](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L449)后，[确认上次保存](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L817)只重放了先前的显示操作。

**修复与验收。** 同时保存原请求和随后修改的字段。原键核实成功后，以新版本提交最新选择，确认最终状态与界面一致再提示成功。回归覆盖两种切换方向，以及后台成功、超时后重入、重放成功后再读资料。

### 4. 管理端 · 资料列表上架时可能发布操作员没有看过的新版本

**复现。** 运营看到下架状态的 v3，另一名操作员修改了标题和下载地址，形成仍未上架的 v4。组件测试中，从原列表点上架只出现通用确认框，没有展示 v4 内容，随后提交一次 `expected_version=4` 的上架请求。

**原因与影响。** [行操作](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/views/ResourcesView.vue#L262)只传 ID。[后台读取新详情](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useResources.ts#L338)后检查允许的动作，[确认提交](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useResources.ts#L562)直接采用新版本。即使[后端版本校验](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/resourceplaza/write.go#L310)正常，操作员也可能发布未经本人核对的新链接。

**修复与验收。** 将行 ID 和当时看到的版本一起传递。详情版本已变化时中止本次动作，展示更新的标题、链接和状态，重新确认后才允许提交。覆盖上架与下架，确认前若版本冲突，写请求应为 0 次。

### 5. 管理端 · 审核列表刷新时打开详情，审核决定可能一直发不出去

**复现。** 让[窗口获焦或定时刷新](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/views/ModerationView.vue#L87)的列表请求保持未返回，点开原列表案件并确认审核。组件测试中 `listBusy=true`、`pending=true`，`decide` 调用 0 次。页内重试仍不能发送，翻页也受阻。

**原因与影响。** [刷新列表](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useModerationReview.ts#L175)设置忙状态，[打开详情](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useModerationReview.ts#L240)取消了共用请求。[旧请求结束时](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useAdminWorkspace.ts#L66)跳过状态清理。[保存待确认命令](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useModerationReview.ts#L350)之后，[发送前检查](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useModerationReview.ts#L283)又被残留的忙状态挡住。

**修复与验收。** 分开管理列表和详情请求的取消及清理。验证两种响应先后顺序，确认一次只发出一笔审核请求，未发出的命令不能显示为结果待确认，旧响应也不能覆盖新详情。

### 6. 小程序 · 活动投稿超时后遇到网关错误，再投可能生成第二份稿件

**复现。** 开放投稿的活动中，首次提交超时，点「核实本次投稿」收到网关 HTML 404，再点恢复的「提交稿件」。真实页面脚本在模拟网络下对同一正文依次发出键 A、A、B。另在隔离 PostgreSQL 中验证[后端投稿用例](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/collection_events_postgres_test.go#L207)，同键 A 重放得到原回执，换键 B 提交相同标题和正文得到新 ID，稿件数为 2。两端分别验证，实际重复落库还取决于首笔是否成功。

**原因与影响。** [错误分类](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/stores/event-submissions.ts#L78)将除 408、429 之外的 4xx 当成确定失败，没有核对[业务错误标记](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/utils/request.ts#L28)。[待确认记录被清除](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/stores/event-submissions.ts#L53)后，[投稿页](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/events/detail.vue#L66)会生成新键，[后端](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/collectionevent/submissions.go#L130)按新命令处理。

**修复与验收。** 仅在收到可信业务拒绝或已确认的成功回执后结束原命令。对网关错误保留原键和原文。重放上述流程应依次使用 A、A、A，首次已落库时始终只保留一份稿件。

## P2 · 功能错误和异常恢复

### 后端

| 编号与模块 | 触发条件和证据 | 修复与验收 |
| --- | --- | --- |
| 7 暖评历史 | 新发或编辑暖评后，扫描任务尚未执行。[写入状态](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/whisper/comment_commands.go#L189)为 `scanning`。[本人评论查询](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/whisper/comment_query.go#L57)能读到正文，[历史聚合](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/comment_history.go#L67)却返回 `unavailable` 并丢失正文。隔离数据库已复现。 | 与[评论定位](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/whisper/comment_location.go#L61)统一，扫描期间显示待审核。分别验证本人可见内容、可用动作和其他用户的访问限制。 |
| 8 心愿关闭评论 | [关闭评论](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/wish/comment_commands.go#L287)后，公开列表仍有同一条已发布评论。隔离数据库实测 `PublicVisible=true`，但[本人查询](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/wish/comment_query.go#L111)返回 `context_changed`，[历史记录](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/comment_history.go#L77)隐藏正文和定位入口。 | 独立判断可读、可定位与可编辑。公开评论仍可阅读和定位，关闭后不能新增或进行不允许的编辑。心愿下架后应继续遵守可见性限制。 |
| 9 攻略评论撤回 | 隔离数据库中，给有待审攻略评论的学生设置有效禁言。[历史动作](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/guide/comment_read.go#L356)仍有 `withdraw`，[小程序会展示撤回](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/comments/history.vue#L395)，而[写命令](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/guide/service.go#L181)按[普通权限](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/execution/command/locks.go#L346)拒绝，实测 `ErrForbidden`。 | 让动作列表和写入共用资格判断。对禁言前、期间及解除后的同一条评论核对动作与实际结果。 |
| 10 图片直传 | 源码核对。开启直传且会话仍有效时，禁言或封禁学生可走[心愿及悄悄话图片入口](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/httpapi/media_upload.go#L91)。[路由检查](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/app/routes.go#L53)与[预约事务](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/studentauth/media_reservation.go#L35)未检查这两类处罚，[签发流程](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/httpapi/media_upload.go#L217)可产生五分钟私有暂存凭据。最终[心愿](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/wish/images.go#L107)和[悄悄话](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/whisper/image_upload.go#L82)提交仍检查权限。风险限于额外预约、上传和存储占用。 | 新预约前按用途校验处罚和发布资格，保留原命令重放以及最终提交时的复核。验证受限账号无新增预约或凭据，获签后才受限的账号也不能发布。未调用真实 COS。 |

### 管理端

| 编号与模块 | 触发条件和证据 | 修复与验收 |
| --- | --- | --- |
| 11 危机处置 | [普通危机页面](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/views/CrisisView.vue#L334)仍提供「重试通知」，[前端测试](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/views/CrisisView.spec.ts#L244)模拟成功，[后端](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/crisis_commands.go#L220)已停用，[集成用例](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/crisis_integration_test.go#L776)验证拒绝。另在悄悄话危机处理中，[前端](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useWhisperCrises.ts#L63)仍列出「接手」，[后端](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/whisper_crisis_api.go#L455)只允许待处理案件接手。 | 按案件来源、状态及允许动作生成选项。校正模拟响应，逐项验证待处理、处理中和终态的选项能否实际执行。 |
| 12 封禁确认 | 封禁提交断线后，[重新获焦](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/App.vue#L40)触发[账号刷新](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/stores/admin.ts#L123)。实测同一账号、同一组岗位仅替换对象，[监听器](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useUserDetail.ts#L101)就关闭详情，[原理由和幂等键](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/components/UserRestrictionActions.vue#L113)随面板丢失。 | 按账号、会话和稳定的角色集合比较。相同权限刷新后可原键核实，换账号或失权时清除。 |
| 13 随机头像换图 | 模拟换图成功回执结构正确，版本仍为 v3。[上传流程](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/services/media-upload.ts#L215)已清掉票据，[业务层](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/services/random-profiles.ts#L265)才拒绝旧版本。实测用原文件、原键重试，预约、COS 上传和确认各执行 2 次，第二次换了票据。 | 在[完成回调](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/services/random-profiles.ts#L207)中校验 ID 和版本，异常回执保留原票据。重试只应核实原确认，预约与上传各 1 次。未证明重复落库。 |
| 14 投稿二维码 | 模拟 COS 返回 204，两次同票据 PUT 确认均断线。路由切走再回来只有 GET，无法点「用原图片重试」。[待确认状态](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/components/ResourceSubmissionQR.vue#L19)保存在组件内，[离开保护](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/components/ResourceSubmissionQR.vue#L135)漏掉这种状态，[卸载](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useAdminWorkspace.ts#L76)后丢失。 | 在同一会话保留文件、键、版本和原票据，或在确认前保护离开。回到页面应能沿用原命令核实，无须再次上传。 |

### 小程序

| 编号与模块 | 触发条件和证据 | 修复与验收 |
| --- | --- | --- |
| 15 资料草稿 | 编辑昵称、修改隐私，自动保存超时后下拉刷新又断网。实测恢复网络再刷新，昵称草稿和待核实的键一起消失。[读取失败分支](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L465)清理状态，[刷新逻辑](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/settings/index.vue#L994)仅在读取成功时还原。 | 按会话保留草稿与未决命令，成功读取并合并后再清除。验证连续失败后仍能原键核实，并能继续编辑昵称。 |
| 16 通知已读 | 从未读通知进入详情迅速返回，列表先读到旧状态，标记已读成功回执稍后到达。模拟测试中[回执处理](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/inbox/index.vue#L169)因页面请求代次变化丢弃了更新，[列表](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/inbox/index.vue#L273)仍显示未读。 | 按账号、通知 ID 和版本合并结果，或在恢复时重新查询。两种响应顺序都应收敛到已读，旧账号回执不得写入新账号。 |
| 17 通知冷启动 | 本机有令牌，`/me` 返回前进入通知中心。[身份变化监听器](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/inbox/index.vue#L254)会清空列表并提示会话变化。页面首次显示时身份尚未恢复，[会话检查](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/pages/inbox/index.vue#L81)未通过。[用户信息恢复](https://github.com/calm195/liyuanci-miniprogram-uniapp/blob/f8d5beeac14357f4901a0456429b121f1db13755/src/stores/user.ts#L26)后实测列表请求仍为 0，停留在“会话已变化，请重新读取”。 | 同一会话首次恢复身份时自动加载。验证身份先到和页面先到都只拉取一次，切换账号后不复用旧列表。 |

## 修复前的规则差异 · 悄悄话危机结案后能否改判误报

此项单列，不计入 17 项缺陷。[管理端](https://github.com/calm195/liyuanci-admin-vue/blob/7d8e780b5047e35e80afb0b5513f8f643a2edffd/src/composables/useWhisperCrises.ts#L57)对 `resolved` 案件隐藏所有处置入口，[普通危机命令](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/crisis_commands.go#L259)也限制结案后的操作。但[悄悄话危机详情](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/whisper_crisis_api.go#L167)仍返回处置和误报动作，[写入逻辑](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/whisper_crisis_api.go#L422)允许继续改判。

在隔离 PostgreSQL 与 HTTP 测试中，具备处置权限的操作员依次接手、结案、改判误报，最后一步返回 HTTP 200，状态从 `resolved` 变为 `false_positive`。代码会解除该案件对应的限制，符合条件的当前内容[重新进入审核](https://github.com/calm195/liyuanci-backend-go/blob/2731d6598bccd02db5b2390cc8fab36ea3caedb6/internal/modules/moderation/whisper_crisis_api.go#L443)。没有观察到越权或内容直接公开。

本次按[危机结案规则](#危机结案规则)修复并回归。

## 修复前验证范围

- 后端 `make check` 通过，包含格式、`go vet` 和 `go test -race -cover ./...`，部分结果使用缓存。另用临时 PostgreSQL、Redis 以及合成数据运行恢复检查、评论、活动投稿、危机处置等选定集成用例。针对本报告的补充场景通过 Go 的 `-overlay` 参数临时加载测试代码执行。未跑完整集成套件。
- 管理端 `pnpm check` 通过，含静态、格式、类型检查、88 个 Vitest 文件共 1,278 项测试及 58 项 Node 规则测试。补充用例使用真实组件、路由或前端服务，模拟请求和上传响应。
- 小程序 `npm run check` 通过，含静态、格式、类型检查和 670 项测试，跳过 0 项。补充用例用项目页面运行器执行实际页面脚本，模拟网络、身份恢复和前后台切换。
- 既有检查均通过，补充验证发现了以上异常。补充用例未写入业务仓库，临时数据库和缓存实例已清理。修复前的评审阶段未构建发布包，也未做真实浏览器、微信真机、真实 COS 或线上环境验收。修复后的验证范围见[修复结果](#修复结果)。

## 修复计划

建议分两批交付。第一批覆盖 6 项 P1，连同共用资料草稿的 #15 一起修，共 7 项。第二批覆盖其余 10 项 P2。三端可并行开发，按下表中的依赖联验。编号与本报告一致，优先级不变。先沿用现有接口和 0069 数据结构，若发现需要改变契约或迁移，再单独列出兼容和回退方案。

### 开工准备

1. 将本次临时复现转成各仓库的长期回归测试。对照评审版本记录失败断言，修复后用同一输入复测。#10 先补真实服务层的权限测试，验证受限账号是否能获得预约及凭据，再依据结果收紧入口。
2. 后端准备隔离的数据库、独立账本和对象存储测试数据。只读核对账号、证据两域的任务、删除意图及适用的清单和恢复轮次。遇到缺失先恢复可信记录，禁止靠清空账本、手改完成状态或删除轮次文件通过检查。
3. 管理端和小程序分别固定慢响应、断线、回执乱序、切换账号和撤权场景。对写操作记录请求次数、版本和是否复用原键，核对最终业务记录。测试材料不保留真实令牌、上传票据或用户原文。

### 第一批 · 隐私和关键提交

| 端与编号 | 实施顺序和边界 | 通过条件 |
| --- | --- | --- |
| 后端 #1 | 先修 `privacy/redaction.go` 和 `cleanup.go`。事务内复核对方账号、心愿版本与注销状态。对同在注销的发愿人，仍清除历史心愿、故事、扫描候选中的身份信息和关联，仅跳过为其新建恢复稿。活跃发愿人保留原有脱敏和重新提交路径。 | 正反顺序、并发、三人循环和中途重启后，所有任务均能完成，无残留引用。暂停其中一方时也不能读出身份信息。单方注销仍要求活跃一方重新送审。 |
| 后端 #2 | 与 #1 并行开发只读核对逻辑，等 #1 通过后联合验证恢复。普通启动和显式恢复共用校验，恢复在执行删除前先确认数据库任务有对应的可信意图。按范围和任务 ID 核对清理口径及仍保留的目标，涵盖旧版账号、在线账号和证据。只在账本中存在的意图走恢复重放，完成后复查目标和适用的对象清单。 | 初始空库、合法旧任务和已完成恢复可启动。账本缺失、部分遗漏、同数不同 ID 或范围错配时不得执行无依据的删除或开放服务。验证跨页记录、账本领先数据库、只恢复一个域、恢复中断后续跑。旧回执仍按原范围解释。 |
| 小程序 #3、#15 | 一次修改 `settings/index.vue` 和 `stores/profile-drafts.ts`。离页和下拉刷新共用暂存逻辑，同一会话分别保存已发送请求和之后的编辑。先原键核实，尚有差异时用最新版本和新键补交。刷新失败不消费草稿。 | 双向切换隐私、后台成功、连续两次断网后，最后选择与服务端回读一致才提示成功。昵称、头像和未决请求均可恢复。切换账号后无旧草稿。 |
| 管理端 #4 | `ResourcesView` 将行 ID 和版本一起传给 `useResources`。新详情与所见版本不同时停止提交，展示最新标题、下载地址和状态。重新确认后仍由后端校验版本。 | 用两个窗口分别改稿和上架。未确认 v4 前写请求为 0 次，确认后仅写 1 次。确认过程中又产生 v5 则提示冲突。下架同测。 |
| 管理端 #5 | 在 `useModerationReview` 分开管理列表与详情的取消和忙状态，保留会话失效时统一清理。发送前检查通过后才登记待核实操作。 | 触发定时和获焦刷新，交错打开、切换案件及确认。每次有效决定只提交 1 次，未发送不留待核实状态，已发送但断线仍能原键重放。 |
| 小程序 #6 | 可与 #3 并行。在 `event-submissions.ts` 复用请求层 `businessError`，保留首次确定未发出的分支。首次超时后，网关错误或不完整回执不能清掉原键和正文。 | 两个投稿入口分别测 HTML 404、错误信封不完整、408、429、可信业务拒绝。首笔已入库时，超时、网关失败、再核实依次用 A、A、A，数据库和本人稿件列表均只有一份。 |

### 第二批 · 权限、上传和状态同步

| 端与编号 | 实施顺序和边界 | 通过条件 |
| --- | --- | --- |
| 后端 #7、#8、#9 | 先校正各来源状态和权限，再核对 `comment_history.go` 的汇总。分别处理暖评扫描中、心愿关闭新增评论、禁言期间攻略撤回。小程序按实际返回值验证入口。 | 本人扫描中的暖评显示待审且他人不可见。心愿关评后已有公开评论仍可阅读和定位，下架后不泄露。攻略按当前写权限收起不可用的撤回，解除禁言后恢复。其他两类课程记录不受影响。 |
| 后端 #10 | 按测试结果在新预约前校验心愿和悄悄话两种用途的发言资格，保留原请求核实和最终确认复核。与管理端上传回归共享存储环境。 | 受限账号无新增预约、无签名。签发后才受限也不能发布。正常上传、旧票据确认、停签后的中转与头像上传不受误伤。 |
| 管理端 #11 | 按来源和案件状态筛选动作，两类危机均不展示已停用的通知重试，修正成功模拟，悄悄话仅 `open` 可接手。即使返回 `staff_delivery` 也不启用[旧契约中的重试动作](../contracts/whispers-v1-r2/openapi.json#L17577)。独立于下文的结案改判决策。 | 待处理、处理中和终态的页面动作与实际接口逐一对照。缺少旧通知字段仍可读，撤权后不可操作。 |
| 管理端 #12 | `useUserDetail` 比较稳定的账号、会话和角色集合。保留同权限刷新后的封禁确认，不放宽撤权清理。 | 提交断线后切走窗口再返回，原理由、目标和键仍可核实。换号、退出或失权后不能重放。 |
| 管理端 #13、#14 | 先在上传完成回调内验证头像 ID 匹配且版本已推进，再处理二维码页面离开。票据有效时复用原票据，二维码文件、版本和键仅留在当前会话内存，清除时同步清理上传状态。 | 头像回执版本未推进，或二维码确认连续断线并切页，重试均只核实原命令。有效期内预约和上传各 1 次。票据过期按[直传契约](../contracts/media-upload.v1.md)原键续办。 |
| 小程序 #17、#16 | 先修首次恢复身份后的列表加载去重，再按账号、通知 ID 和版本合并已读回执，防止旧响应覆盖。 | 身份和页面无论谁先就绪，首次均只加载一次。已读和列表回包两种顺序均与服务端及角标一致。反馈回复实际查看后才标已读，换号不串数据。 |

### 危机结案规则

用户已确认，普通危机与悄悄话危机的 `resolved` 均为终态，仍保留隔离。详情收起动作，写入拒绝新处置及改判。原命令同键核实仍须有权。详见[三端评审修复增量 v2](../contracts/review-remediation.v2.md#危机处置)。

### 联合验收与发布顺序

1. **逐批回归时**，后端执行 `make check` 和 `make integration`，管理端执行 `pnpm check`、`pnpm build` 及受影响页面的浏览器用例，小程序执行 `npm run build` 并用微信主工程验证前后台、弱网和冷启动。模拟测试、真实接口、真机及 COS 结果分开记录。
2. **后端恢复验收**复用[后端 B57、B58、B65](../development/backend/plan.md#体验优化)，正常升级先做两域只读核对，由修复版清理进程续办原任务。另用隔离快照分别执行账号和证据的 `-recover`，验证冷启动和中断续跑。核验通过后再开放 API 和相关业务进程。缺失、错配或恢复失败时，保持受影响的读取与外发关闭，保留账本、清单、恢复轮次和历史密钥，禁止回退到可绕过检查的旧逻辑。
3. **两端联验**沿用[管理端 A63、A64](../development/admin/plan.md#体验优化)和[小程序 M48、M52、M54、M59](../development/miniprogram/plan.md#体验优化)。先用旧客户端验证候选 API，再并行验证新管理端和小程序体验版。第一批独立验收，第二批复跑第一批关键用例。若客户端回退，保留兼容 API，先核实已有未决操作，避免用新键补发。
4. **逐项关闭时**，记录修复提交、回归用例、实测环境和结论。实际外部依赖未验证时单列待验。清理专用测试账号、稿件、通知及临时存储对象，保留已有业务数据。

## 修复结果

2026-12-19 · 沿用数据库 `0069`，未新增迁移。下表按评审编号关联各模块提交，完整变更见[后端](https://github.com/calm195/liyuanci-backend-go/compare/2731d6598bccd02db5b2390cc8fab36ea3caedb6...68c03cc92b70c52fcee75d9aaf225e7a9cc760ce)、[管理端](https://github.com/calm195/liyuanci-admin-vue/compare/7d8e780b5047e35e80afb0b5513f8f643a2edffd...9cdee2d7a426e0aae88d380742fe8075377226d2)、[小程序](https://github.com/calm195/liyuanci-miniprogram-uniapp/compare/f8d5beeac14357f4901a0456429b121f1db13755...2b4e21c4d836ecdd9f1aee9421eda337c464fb70)。

| 批次和问题 | 修复及测试提交 | 本地回归结果 |
| --- | --- | --- |
| 第一批 #1 | [后端 `4521c88`](https://github.com/calm195/liyuanci-backend-go/commit/4521c88fb7026b67495375516fa88da314e5eb56) | 两人正序、逆序及三人并发循环应愿均可清完。首项结束时尚存的对方故事已脱敏，无匹配引用，隐私屏障仍在，未新建恢复稿。重建清理服务后均得到线上范围完成回执。原有六种单方注销场景通过。 |
| 第一批 #2 | [后端 `ddfb131`](https://github.com/calm195/liyuanci-backend-go/commit/ddfb1315cc90da47933d283b92d0f69dd1df9314) | 在隔离 PostgreSQL 复现缺账时错误放行和恢复误删。修复后账号、证据缺账均阻止启动和删除，目标仍在且任务尝试次数为 0。旧快照缺页、同数错号、异域、目标或口径错配均拒绝。空库、跨页意图重建、分域恢复与再次重删通过。 |
| 第一批 #3、#15 | [小程序 `18ee773`](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/18ee77337d00e594d8da6dabeba357f76321b51b) | 双向切换公开设置并退到后台，重新核实时键序列为 A、A、B，使用版本 19、19、20。最后一次提交保留本人选择。连续断网后昵称、头像和原命令可恢复，非业务 4xx 不丢键，换号清除。 |
| 第一批 #4 | [管理端 `b8e45ce`](https://github.com/calm195/liyuanci-admin-vue/commit/b8e45ce1b734a3bc4441524aae2459c15c704f92) | Chrome 双页面并发验证。列表看到 v3 后另一页修改为 v4，重新确认前提交 0 次，核对后提交 1 次。下架和二次版本冲突另有组件回归。 |
| 第一批 #5 | [管理端 `a84aa85`](https://github.com/calm195/liyuanci-admin-vue/commit/a84aa853fa38ea222514f4adcfe732025a6622e8) | 组件回归覆盖定时刷新、重新获焦和切换审核详情。Chrome 中延迟返回获焦刷新的空列表，期间打开案件并确认，只发出 1 次审核请求。回执可见，迟到响应未覆盖写入后的 10 行，翻页正常，无待确认提示。 |
| 第一批 #6 | [小程序 `8fd2799`](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/8fd2799d7cd639e5673bc23c71142d8bd07ffb48)、[后端 `3d8ce6e`](https://github.com/calm195/liyuanci-backend-go/commit/3d8ce6e80dac6be033dcf6f31e7156c5b66264ea) | 编译后的小程序在模拟宿主中分别从活动详情和本人投稿核实，超时、HTML 404、成功三次同键同文。隔离数据库另验三次同键同一回执，分组仅一稿。 |
| 第二批 #7、#8、#9 | [后端 `65b9ec2`](https://github.com/calm195/liyuanci-backend-go/commit/65b9ec206e42ee0dcc7fa46044e54d1988df2d90)、[小程序 `2b4e21c`](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/2b4e21c4d836ecdd9f1aee9421eda337c464fb70) | 隔离数据库和客户端页面测试覆盖扫描中暖评的待审状态、心愿关评后定位和禁止写入、下架后隐藏、禁言期间攻略撤回收起及解禁恢复。 |
| 第二批 #10 | [后端 `d35f5f7`](https://github.com/calm195/liyuanci-backend-go/commit/d35f5f77ab4d04dcc07653cb514178ffc6635291) | HTTP 与隔离数据库测试验证受限账号不签发、不预约或续期，先签发再受限也不能新发布。头像与内容认证分开处理，停签后原票据仍可核实。对象存储为合成适配器。 |
| 第二批 #11 和结案终态 | [后端 `68c03cc`](https://github.com/calm195/liyuanci-backend-go/commit/68c03cc92b70c52fcee75d9aaf225e7a9cc760ce)、[管理端 `a6b7fc7`](https://github.com/calm195/liyuanci-admin-vue/commit/a6b7fc76a74c396c95e6a9f124f1acdaad6b58c1) | 两类页面均无退役重试入口，悄悄话仅待处理可接手。普通与悄悄话危机结案后拒绝新处置。悄悄话 HTTP 验证改判返回 409，原键重放返回 200，结案记录只有一条，隔离与复核队列未变。 |
| 第二批 #12 | [管理端 `f42ee97`](https://github.com/calm195/liyuanci-admin-vue/commit/f42ee97fbe63bcb5904a5057ff75f85ab3394312) | Chrome 中断封禁响应，窗口获焦刷新相同岗位后原键、目标和理由保留。撤销权限、退出和换号清除。 |
| 第二批 #13、#14 | [管理端 `9cdee2d`](https://github.com/calm195/liyuanci-admin-vue/commit/9cdee2d7a426e0aae88d380742fe8075377226d2)、[管理端 `b8e45ce`](https://github.com/calm195/liyuanci-admin-vue/commit/b8e45ce1b734a3bc4441524aae2459c15c704f92) | 头像回执 ID 或版本异常、二维码确认连续断线切页后重试，票据有效期内均只预约和上传一次。明确拒绝后可重新读取并换图，失权释放原命令。 |
| 第二批 #16、#17 | [小程序 `5fa847e`](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/5fa847e1eea7c593185f579e8b7adbdc7c7a34a9) | 对编译后的微信通知页面交叉模拟身份和已读请求的两种响应顺序。四种组合均首次取列表一次，返回后显示已读。另有角标、反馈回复和换号回归。 |

完整检查通过。后端 `make check`、`make integration`（含构建，36 个专项、72 个必跑顶层用例）和 23 项 Python 入口测试通过。管理端 `pnpm check` 含 1,302 项 Vitest 和 58 项规则测试，构建、三套 Chrome 测试及内容审核定向场景通过。小程序 `npm run build` 含 680 项测试和 59 页微信制品检查。

管理端浏览器使用合成 HTTP 和 COS，微信制品使用离线模拟宿主。未在真实微信、旧包、目标 COS、实际岗位或生产恢复介质上验收。具体边界见[后端](../development/backend/defects.md#三端评审修复)、[管理端](../development/admin/defects.md#三端评审修复)、[小程序](../development/miniprogram/defects.md#三端评审修复)。
