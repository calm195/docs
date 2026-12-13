# 鲤愿池社区优化修复交叉复审

复审现有 `develop` 工作区，后端、管理端和小程序分别由三个空白子代理独立核对，主审交叉核对接口和验证记录。编号沿用原修复计划。业务判断以已确认需求、详细设计及原型为准，原型用于核对页面和流程，运行结果以源码和对应环境的验证记录为准。[已确认需求](community-optimization-2026-12-10.md#当前完整需求) · [详细设计](../design/community-optimization-2026-12-10/README.md) · [交互原型](../design/community-optimization-2026-12-10/index.html) · [修复计划](../design/community-optimization-2026-12-10/delivery.md#缺陷与遗漏修复计划)

## 仍需修复

| 评审项 | 缺陷与影响 | 修订与关闭标准 |
| --- | --- | --- |
| #3 · P1 · 旧匿名占用归档可通过恢复门禁 | 归档的 SHA-256 只能证明同一个文件内部完整。启动时只比较占用总数与库内代次，以及独立发行水位与库内代次。数据库事务回滚时会保留已预占的码，所以历史归档可以含有足够多的预占码，并且完全缺少后来发行并退役的某个码。换回这样一份自校验仍有效的历史归档可以通过检查，分配端只按归档集合排除候选，退役码可能重新分配。现有缺件测试删除一行并保留旧摘要，覆盖了文件损坏这条路径。 [恢复校验](../../liyuanci-backend-go/internal/modules/whisper/anonymous_watermark.go#L172) · [占用分配](../../liyuanci-backend-go/internal/modules/whisper/anonymous_name.go#L117) · [现有缺件用例](../../liyuanci-backend-go/internal/modules/whisper/postgres_test.go#L665) | 独立见证需要绑定归档最新版本或追加链，启动和分配前复核一致性。用带预占项、摘要有效的旧归档复验，保持当前业务库和当前发行水位，预期阻止分配。 |
| #4 · P2 · 从底部标签回心愿池仍重开批次 | 底部标签无参数进入心愿池时也会生成空查询对象。页面将其当成明确的导航条件，重置筛选、当前轮次和滚动位置。在“我的心愿”调整分类或校区也会清空公共轮次。前轮微信工具证据覆盖页内切还愿墙再返回。 [底部导航](../../liyuanci-miniprogram-uniapp/src/utils/navigation.ts#L26) · [页面交接](../../liyuanci-miniprogram-uniapp/src/composables/use-wish-pond-page.ts#L20) · [心愿轮次](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L676) · [筛选处理](../../liyuanci-miniprogram-uniapp/src/components/WishPond.vue#L613) | 普通底部标签往返继续原公共轮次，把本人筛选与公共筛选分开。用有筛选、有余项且已滚动的列表验证底部切换、页内切换和本人筛选后返回。 |
| #5 · P2 · 悄悄话同秒评论倒序 | 数据库按带精度的公开时间与 ID 排序，公开评论及撤回占位却把时间截断到秒。小程序把列表和定位窗口按这个秒级时间与 ID 重新排序。同秒两楼的 ID 顺序与实际时间相反时，首次读取及跨页补读会倒序。已用现有合并函数和秒级公开投影复现。 [公开投影](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L169) · [游标排序](../../liyuanci-backend-go/internal/modules/whisper/comment_query.go#L341) · [时间格式](../../liyuanci-backend-go/internal/modules/whisper/types.go#L265) · [小程序合并](../../liyuanci-miniprogram-uniapp/src/pages/whispers/detail.vue#L290) | 列表与定位接口使用同一个可比较、精度一致的排序键。以同秒不同微秒且 ID 逆序的记录复验正常首屏、跨页补读及撤回占位。 |
| #6 · P2 · 攻略评论普通刷新会清掉弱网原键 | 作者离开详情再返回时能从共享状态找回命令，但同一次激活中的正常首屏读取会清掉共享与组件状态。用户无法再核实上一条评论，重输新键可能形成第二条。已执行页面脚本，在合成超时和同账号重新激活下复现。 [清理触发点](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L86) · [恢复入口](../../liyuanci-miniprogram-uniapp/src/components/GuideComments.vue#L244) | 普通读取保留待核实命令，只在权威结果、失权或换号时清理。分别验证已受理丢响应及请求未送达，两者重进都带原键且只受理一次。 |
| #7 · P2 · 攻略图片早到回调可能停在扫描中 | 回调先写业务库、后写结果缓存。如果回调写库时追踪号尚未绑定，而提交线程在回调写缓存前已完成绑定和缓存查询，回调可成功应答却只留在缓存。图片状态读取随后不再消费此缓存，直到超时才允许作者重新送检。集成测试直接调用绑定和记录函数，未覆盖这个交错。 [提交及首次读取](../../liyuanci-backend-go/internal/app/wechat_media.go#L187) · [回调写入顺序](../../liyuanci-backend-go/internal/app/wechat_media.go#L264) · [绑定后读取](../../liyuanci-backend-go/internal/app/wechat_media.go#L362) · [读取扫描状态](../../liyuanci-backend-go/internal/modules/guide/images.go#L140) | 让早到结果和随后绑定均能收敛到持久终态。用可控时序验证回调与绑定交错，缓存清除后仍能读到结果，且保持只提交一次。 |
| #8 · P2 · 撤回重放可能覆盖另一窗口保存的攻略 | 后端重放撤回 A 时返回原尝试及当前稿 B。小程序只更新状态与版本对象，表单仍持有 A 的标题、正文、分类和图片。下次保存会携带 B 的版本写入 A 的内容。已运行实际编辑器脚本，以合成回执复现。页内待核实命令还会在普通卸载后丢失，首稿保存丢响应时可能再次建草稿。 [后端原尝试投影](../../liyuanci-backend-go/internal/modules/guide/drafts.go#L299) · [撤回处理](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L356) · [保存字段](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L402) · [本页原键](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L66) | 撤回后整体刷新当前稿的状态和字段，原尝试只用来反馈本次结果。在当前有效会话中保留冻结命令。验撤回丢响应后另一窗口保存或送审 B、旧窗口核实再保存，并测离页重进和换号。 |
| #9 · P2 · 文章校验仍有跨端分歧 | 后台用浏览器 `URL` 检查规范化路径及参数，提交时仍携带原字符串。服务端按原路径和 Go 查询解析结果校验。一些会被浏览器规范化的路径或不规范查询串在后台通过、在服务端拒绝。已用两端实际校验函数和合成地址复现。管理端提供轮播裁切预览，文章目标仍无直接预览入口。 [后台校验](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L134) · [服务端校验](../../liyuanci-backend-go/internal/modules/collectionevent/service.go#L94) · [目标字段](../../liyuanci-admin-vue/src/views/community/HomeBannersView.vue#L327) · [上线前预览设计](../design/community-optimization-2026-12-10/events.md#轮播目标与微信能力) | 明确原地址的校验与规范化顺序，用共享输入矩阵覆盖正式长短链、默认端口、临时参数、路径规范化和不合法查询串。保存前可从表单预览目标并获得明确错误。 |
| #1 · P2 · 管理端旧会话仍显示过期权限 | 服务端已按当前授权判断读取、写入和原键重放。管理端的菜单和直达判断继续使用登录时的授权快照，收到 403 只退出当前页面，原会话菜单仍可能显示已撤权限，同会话新增授权也不会自然显示。 [会话复用](../../liyuanci-admin-vue/src/stores/admin.ts#L39) · [菜单授权](../../liyuanci-admin-vue/src/stores/admin.ts#L114) · [403 处理](../../liyuanci-admin-vue/src/composables/useAdminWorkspace.ts#L58) | 在既有会话内重新取得权限投影，用实际岗位验证授撤后菜单、直达和操作按钮与 API 一致，保留其他仍有效权限。 |
| #10–11 · P2 · 投稿核实后缺少当前渠道指引 | “我的投稿”已可按原键核实，服务端会拒绝在停收或改渠道后新建。未受理且活动已改为外部或说明时，页面只给通用提示并清掉待核实项，没有按设计提供当前渠道或说明入口。现有独立回执页只显示受理事实及稿件进度，没有读取活动当前停收态。 [个人核实处理](../../liyuanci-miniprogram-uniapp/src/pages/events/mine.vue#L49) · [回执读取](../../liyuanci-miniprogram-uniapp/src/pages/events/receipt.vue#L31) · [渠道与回执验收](../design/community-optimization-2026-12-10/events.md#原型走查) | 对仍有权读取的活动，按暂停、截止、已切外部或说明提供准确结果和去向。原回执的进度、原活动名和受理时间继续独立读取。按已受理、未送达两种丢响应分别走活动详情及个人中心。 |
| #11 · P2 · 编辑活动会改动未编辑的起止秒数 | 管理端将服务端时间转成分钟粒度的表单值，提交时又把两个表单值完整回写。如果原配置含秒或毫秒，只修改标题也会更改开放和截止时刻，可能提前停收。 [表单装载及提交](../../liyuanci-admin-vue/src/views/community/EventConfigurationView.vue#L54) · [北京时间转换](../../liyuanci-admin-vue/src/utils/admin-time.ts#L13) · [服务端保存](../../liyuanci-backend-go/internal/modules/collectionevent/events.go#L180) | 未改动的时间字段保留原始值。用带秒的活动只改标题，再按精确时钟验证开放和停收边界。 |
| #12 · P2 · 仍打开的表单把停写当成版本冲突 | 后端拒绝新的运营隐显和攻略送审，并保留已有状态。运营表单及小程序攻略编辑器都把 `MODE_UNAVAILABLE` 当成通用 409，提示内容已变更。管理端重新读取后会移除操作区，页面仍未说明暂停原因。 [运营停写命令](../../liyuanci-backend-go/internal/modules/moderation/admin_content_visibility.go#L91) · [管理端错误处理](../../liyuanci-admin-vue/src/composables/useContentManagement.ts#L242) · [攻略错误处理](../../liyuanci-miniprogram-uniapp/src/pages/guides/editor.vue#L372) | 给停写返回明确的状态反馈，配套验证旧表单、冷读页面、授权历史和已受理命令。放行配置应逐环境复核。 |
| #13 · P3 · 稿件目录在活动改期时可能漏项或重复 | 游标使用可编辑的开放时间，翻页期间活动可跨越游标位置，导致旧活动重复或新位置的活动跳过。前端直接追加结果。游标以目录类型为作用域，同权限会话可以复用，契约写有适用会话绑定。 [后端分页](../../liyuanci-backend-go/internal/modules/collectionevent/events.go#L129) · [管理端合并](../../liyuanci-admin-vue/src/views/community/EventSubmissionsView.vue#L39) · [公共游标约定](../contracts/community-optimization.v1.md#社区) | 使用稳定排序字段、快照或明确的游标失效规则，在界面按 ID 去重。用 21 场以上的活动复验改期、翻页和旧会话游标。 |

## 计划逐项核对

| 编号 | 复审状态 |
| --- | --- |
| #1 独立运营岗位 | 后端无旧岗位的独立授权与撤权原键拒绝已有实库证据。管理端会话投影需修，真实席位仍待验。 |
| #2 旧包匿名升级 | 当前源码保留专用升级提示，服务端匿名写入门禁仍在。待用实际安装旧包或过渡包确认可达性和旧写入样例。 |
| #3 退役码恢复 | 摘要损坏可拦截。有效但落后的归档存在阻断缺陷。 |
| #4 广场轮次 | 换批、部分复核及页内切回已有局部证据。底部切回和本人筛选隔离需修，另补两广场实库混用 20／20／1、滚动位置和换号迟到响应。 |
| #5 评论定位 | 已加入真实入视口后确认和刚发表标记。悄悄话同秒楼层顺序需修，三类详情还需后页定位及实际滚动验收。 |
| #6 评论弱网 | 状态已迁到会话范围。攻略普通加载清原键需修，三类详情的失权恢复和真机弱网仍待验。 |
| #7 攻略图片 | 查询持久状态和原资源重试已覆盖隔离实库。早到回调竞态需修，真实微信回调仍待验证。 |
| #8 攻略原键 | API 已分开原尝试和当前稿，实库有 A 已获批后 B 在审的回归。撤回重放后表单与当前版本不一致、编辑器卸载丢原键都需修。 |
| #9 轮播及外链 | 固定首图、未知项过滤、主体核对和显式 443 已落实。文章校验差异需修，正式素材及真机跳转仍待验。 |
| #10 投稿重放 | 实库有受理后禁言的原键查询与新键拒绝。个人中心的当前渠道引导需补，轮播下线后的丢响应续办仍待实包验。 |
| #11 活动暂停 | 服务端可单独暂停，活动详情按钮跟随现态。独立回执当前暂停提示和管理端时间精度仍需修。 |
| #12 分阶段启停 | 已有三个独立暂停配置和实库正负例。运营旧表单需明确停写反馈，正式启停、当前授权及保留回执仍需配套制品按阶段演练。 |
| #13 目录和界面 | 已有 20+ 活动实库分页、隐藏历史、推荐数约束与空态、标题换批。活动改期跨页仍有缺口。 |

## 验证和放行边界

- 已查阅前轮完整原生回归、浏览器和微信开发者工具记录。Chrome 使用单个本地超管验证页面和接口。微信开发者工具记录覆盖首页、两个广场入口、切还愿墙返回、活动详情及“我的投稿”登录入口。本轮复跑小程序定向 83 项、管理端路由和社区用例 69 项、后端 5 个隔离 PostgreSQL／Redis 专项的 12 个必需用例，均通过。通过用例之外另以合成输入复现了上述评论排序、原键丢失和撤回覆盖。本轮复审使用前轮微信开发者工具记录，设备用例保留待验。[上一轮验证记录](../design/community-optimization-2026-12-10/delivery.md#修复验证结果)
- 前轮做过实际 PostgreSQL 基础备份和 WAL 定点恢复，脚本在隔离实例手工建立合成映射和水位。应用用例通过删除测试账号及会话模拟注销，另验归档缺件和重新取码。目标环境可信旧清册、实际应用接入恢复库、正式微信注销及已退役码的受控碰撞仍需补验。固定匿名切换等待 #3 关闭及实际旧包的升级触达。
- 发布前补实际独立岗位及同会话授撤、图片审核真实回调及绑定竞态、iOS 与 Android 的公众号跳转、业务域名、资料分栏和跨页滚动。三端实包补两个广场各 42 条候选、三个详情弱网原键续办、投稿丢响应与停收、已公开攻略改稿的三个读入口，以及三个专题独立停写后的原回执和已有状态。[逐项关闭标准](../design/community-optimization-2026-12-10/delivery.md#逐项修复与关闭标准)
- 可见性命令使用普通回执，默认有效期为 168 小时。停写跨过有效期时，旧键无法通过回执续查，即使运营历史仍可读。需要在回退演练中明确保留期限，并验证过期后的操作指引。[回执复核](../../liyuanci-backend-go/internal/execution/command/engine.go#L280) · [默认期限](../../liyuanci-backend-go/configs/common.yaml#L125)
- 若目标库已有早期上线的公众号主页项，升级后公开读取仍按在线状态及目标格式判断，只有重新保存才要求主体核对。发布前应盘点这类存量并补核。[公开投影](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L95) · [新增核对要求](../../liyuanci-backend-go/internal/modules/collectionevent/banners.go#L168)
