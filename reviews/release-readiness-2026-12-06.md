# 三端上线审查与修复复核

2026-12-06。**修复后的代码和制品可以进入分步发布。生产当前不能直接切换到三端新版本。** 生产数据库账本为 0037，新 API 需要升级至 0047。微信正式配置可以在生产机原地沿用。发布后还需用目标岗位和手机微信验收本次制品。

审查起点为主仓库 `develop@182f47b03abbefed02c754bd955d7bfe36d37b8a`。本次修复及回归对应下列 `develop` 提交。[上一轮代码修复记录](three-client-code-review-2026-12-06.md)

| 端 | 已复核的源码提交 |
| --- | --- |
| 后端 | [`e2b91b51ccc1849f48394eadd7ed7266a3a48f0b`](https://github.com/calm195/liyuanci-backend-go/commit/e2b91b51ccc1849f48394eadd7ed7266a3a48f0b) |
| 管理端 | [`7d36ffea3bc20f0107cada0cfe568cc98b4ee981`](https://github.com/calm195/liyuanci-admin-vue/commit/7d36ffea3bc20f0107cada0cfe568cc98b4ee981) |
| 小程序 | [`6e68a5fdec97dca44da16f254a47663096cef65c`](https://github.com/calm195/liyuanci-miniprogram-uniapp/commit/6e68a5fdec97dca44da16f254a47663096cef65c) |

## 上次失败项与复核结果

| 首次审查发现 | 本次修复与验证 |
| --- | --- |
| 小程序默认正式包带入本机 HTTP，导致首页和登录请求在运行时被拒绝 | 默认使用 `https://kurous.cn/api/v1`。显式配置合规 HTTPS 可构建，空地址和 HTTP 均在编译阶段失败。检查实际包内的 API 地址、正式 AppID、关闭 Mock、生产模式及合法域名校验开关。[构建与产物检查](../../liyuanci-miniprogram-uniapp/scripts/check-mp-share.mjs) |
| 本机生产配置缺少新建后台账号的独立初始口令，微信回调字段为空 | 本机私有覆盖已补齐独立口令，文件权限 0600，候选 API、初始化工具及五类 worker 的离线配置检查通过。正式微信凭据只在生产机原地校验。 |
| 数据库停在 0045 时就绪仍返回 200，岗位读取两类公开素材却返回 503 | API 的启动诊断和就绪检查覆盖 0046 的三个素材函数和 0047 的二维码表。隔离库上退到 0045、0046 均拒绝放行。逐个移除预览函数时，完整业务模式的 `server -check` 失败、`/readyz` 返回 503，恢复后再次就绪。[就绪回归](../../liyuanci-backend-go/internal/app/learning_readiness_test.go) · [正式装配回归](../../liyuanci-backend-go/internal/app/business_postgres_test.go) |
| 词库逐键输入 `abc,def` 被合并成一个变体，390px 课程页横向溢出，通知盖住主题或弹窗关闭按钮 | 编辑中保留原输入和分隔符，保存得到独立变体。宽表只在容器内滚动。桌面通知避开主题按钮，弹窗内通知为操作按钮预留位置。交互和布局均有回归。[词库编辑器](../../liyuanci-admin-vue/src/components/WordlistRulesEditor.vue) · [课程布局回归](../../liyuanci-admin-vue/scripts/learning-browser-fixture.js) |
| 包分配三个浏览器脚本依赖旧入口、旧词云结构或不唯一的选择器 | 对齐当前页面入口和可访问名称，保留报名审核、千人自动分配预览、原请求重试、词云布局与筛选断言。包括上次失败的三组包分配、资料、用户在内，9 组 Chrome 回归全部通过，跳过 0 组。[浏览器测试入口](../../liyuanci-admin-vue/package.json) |
| 资料投稿仅能显示空配置提示 | 管理端「资料管理 → 资料列表 → 投稿二维码」支持审核运营和超级管理员首次上传及更换。小程序从资料广场读取当前版本。旧图失效时重新读取，写入失败保留现图。真实 API 接受恰好 2 MiB 的 PNG，超出 1 字节返回 413。两个运营同时从同一版本提交只有一个成功。[二维码接口与验收范围](../contracts/resource-submission-qr.v1.md) |

## 三端验证

| 端 | 本次结果 |
| --- | --- |
| Go 后端 | 35 个 Go 测试包竞态检查、21 项 Python 测试、Staticcheck、govulncheck 通过。临时 PostgreSQL 与 Redis 的 27 组原生集成通过全部 61 个必需用例。服务、worker、初始化和迁移工具均已编译为 Linux amd64 制品。 |
| Vue 管理端 | 格式、lint、类型检查、1,070 项业务测试、58 项工程规则测试和生产构建通过。正式静态包在 Chrome 上通过字典、学习申请、常规审核、树洞治理、资料、用户、包分配活动、自动分配和特质词云共 9 组。浏览器脚本使用合成业务响应。生产依赖审计覆盖 127 个依赖，报告 0 项。 |
| 微信小程序 | 格式、lint、类型检查、522 项测试和正式微信构建通过。49 页分享回调及产物检查通过。H5 构建通过。此次未上传体验版，微信 iOS 和 Android 的原生预览、分享、扫码及真实媒体审核回调仍待验收。 |

另用管理端生产静态包、配套学生端 H5、真实 Go API 和临时 PostgreSQL 做跨端回归。后台账号通过实际登录页进入资料管理，已认证学生从资料广场打开投稿入口。未配置时显示空状态。首次上传及再次更换后，学生两次重新打开都能解码对应新版图片，旧版本地址返回 404，元数据与图片均带 `Cache-Control: no-store`。本次使用合成图片与隔离账号。联调另复现了刚切到资料广场就点「+」时首次点击被列表加载吞掉的问题。切换标签现在只等待页面切换，后台独立刷新列表。人为延迟列表响应后重跑，同一次点击成功打开，列表返回后仍可查看和更换图片。[首次点击回归](../../liyuanci-miniprogram-uniapp/tests/page-interaction.test.ts)

### 小程序依赖风险

已修复此前的 `cross-spawn` 严重项和可兼容升级的依赖。修复后官方 npm 全量审计为 **0 严重、9 高、14 中**，仅生产依赖为 **0 严重、9 高、13 中**，数字包含传递受影响的包。9 个高危包条目涉及 Vite 5.2.8、Vue 服务端渲染器 3.4.21 及其上层依赖。核对正式构建的 Rollup 模块清单，并将所有 226 份 JS 与常规构建逐一比对，两个直接受公告影响的模块均未进入微信端 JS。构建工具链风险仍在。当前六个 DCloud Vue 3 配套包已使用共同发布的最高稳定版，更新的 Alpha 仍绑定相同 Vite 和渲染器。[官方模板](https://github.com/dcloudio/uni-preset-vue/blob/vite-ts/package.json) · [小程序依赖与构建](../../liyuanci-miniprogram-uniapp/README.md)

## 生产只读复核

- 生产机当前二进制对现有 `production.yaml` 执行 `-check-config` 通过。正式 AppID 与小程序一致，媒体回调域名、Token、AES 密钥均已配置。此次只核对配置字段和格式，密钥保留在生产机。正式微信端到端回调还需用同一份候选制品实测。
- API 与五类 worker 正在运行。启用的 Nginx 站点配置对通用 API 路径继承 9 MiB 请求体上限，可容纳 2 MiB 原图。以上是只读检查，本轮没有上传文件至生产、执行迁移或切流。
- 生产迁移账本有 37 条，首条 0001、末条 0037。账号注销已有 5 条完成回执。将全部心愿隐私屏障（含已解除）与现存心愿、历史版本进行只读聚合，候选心愿 0 条、关联版本 0 条。未读取内容明文。按旧版清理会留下的屏障筛查，本次未发现需要补处置的存量心愿。[历史清理边界](three-client-code-review-2026-12-06.md)

## 正式放量前的顺序

1. 固定本次修复后的候选制品，准备可恢复的数据库备份与旧制品。用候选程序在生产机校验现有配置。核对账本及校验和，顺序应用 0038 至 0047，确认存量话题回填完成。[后端发布说明](../../liyuanci-backend-go/README.md)
2. 更新 API 和五类 worker，核对 `server -check`、`/readyz`、四项课程举报原因及岗位权限。用正式岗位各打开一条已发布心愿和悄悄话素材，并完成一条评论的审核、举报与处置。[管理端验收范围](../development/admin/defects.md)
3. 发布管理端并上传首张正式负责人二维码。用同一份小程序体验版在 iOS、Android 微信检查登录、合法域名、文本及配图审核回调、分享接收、扫码回流和投稿图识别。验收、提审通过后再正式放量。[小程序待验收项](../development/miniprogram/defects.md)
