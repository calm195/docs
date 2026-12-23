# 分享契约 v1 · 品牌、公开内容与单图海报

2026-12-23 · [R1 确认稿](../design/share-experience-2026-12-23/README.md) · [字段、示例与场景](../design/share-experience-2026-12-23/service.md) · [联合验收](../design/share-experience-2026-12-23/acceptance.md)

本版增补现有分享引用、悄悄话和攻略接口，并替代其分享场景中关于学生认证的要求。存量协议的其他权限不变。以下路径均在 `/api/v1` 下，使用现有成功与错误信封。

## 访问规则

好友、适用的朋友圈、分享回流、取码、生成、保存、转发与扫码均不校验学生认证，未认证、审核中、未通过和已认证在其他条件相同时行为相同。游客可查看公开回流页、分享品牌和公开攻略、转发悄悄话广场通用卡。心愿、任务盒、故事和悄悄话详情发起内容分享仍需普通登录。读取受当前公开状态、账号与关系约束。投稿、应愿、评论、投递、下载等仍校验各自原有权限。没有认证开关。

## 配置

- `GET /share-config` 返回 `schema=1`、非负整数 `revision` 与[完整公开字段](../../liyuanci-backend-go/internal/modules/collectionevent/share_config.go)。零为内置默认，四栏目按数组顺序，展示至少一项。六种 `posters` 默认全开，普通心愿和还愿的 `excerpts` 默认全关。只放公开内容，任务盒图片不含任务正文。`GET /share-config/images/:image_asset_id?revision=N` 只读当前发布版绑定图。
- `GET /admin/share-config` 按权限返回线上配置及可读草稿。`GET /admin/share-config/history` 分页查发布记录，`GET /admin/share-config/history/:revision` 查快照。`share_history` 只读已发布版本，`share_configuration` 可维护草稿。发布、回滚限超管，素材授权独立。
- `PUT /admin/share-config/draft` 传完整 `config`，草稿基版落后时需人工比对并传旧基版 `rebase_from`。`POST /admin/share-config/publish` 传 `reason`，`POST /admin/share-config/rollback` 另传 `source_revision`。写操作均需 `Idempotency-Key`、`expected_version` 和 `expected_revision`，不确定结果按原键原请求核实。版本不符返回冲突。回滚生成新版本，保留旧记录与草稿。见[管理写入实现](../../liyuanci-backend-go/internal/modules/collectionevent/share_publish.go)。
- 品牌朋友圈隔离模式只读本地有效缓存或内置默认值，不请求业务接口。正常会话恢复刷新。缓存以 API 环境、小程序和版本环境隔离，最长 24 小时，临时主图路径不持久化。后台关闭海报不影响原生卡片和已有码的当前可见性判断。

## 图片与取码

所有取码均为 GET，请求参数仅 `env_version=develop|trial|release`。新客户端带 `X-Share-Config-Revision`，非品牌同时带 `X-Share-Content-Version`。配置版本允许零，内容版本为正整数。服务端决定页面和场景，调用微信前后复核授权、内容和发布状态。响应提供 `image_base64`、`revision` 及适用的 `content_version` 或 `public_revision`。版本过期不继续合成。历史两条取码路径兼容同时省略两个头的请求，仍检查当前开关和内容。

| 场景 | 路径 | 扫码入口 |
| --- | --- | --- |
| 品牌 | `/brand/share-code` | 首页，固定品牌场景 |
| 攻略 | `/guides/:id/share-code` | 攻略详情，公开攻略 ID 去连字符 |
| 普通心愿、任务盒、故事 | `POST /share-links` 产生引用后 `GET /share-links/:ref/code` | 心愿或故事详情，引用去连字符，`GET /share-links/:ref` 回读 |
| 悄悄话 | `/whispers/posts/:post_id/share-code` | 悄悄话详情，帖子 ID 去连字符 |

海报在小程序本地绘制为一张 1080 × 1620 PNG。码不可用则提示重试，保留卡片。保存和图片菜单独立，转发前由用户确认收件人。生成、调起菜单和保存均不计为送达，本版不新增分享统计。已发图片不能远程撤回。

## 发布依赖

先执行后端 [0077 迁移](../../liyuanci-backend-go/internal/migration/sql/0077_share_config.up.sql)并核对运行角色权限、审核及微信配置，再升级服务、管理端和小程序。旧包内的本地学生认证拦截随换包解除。回退优先采用管理端重新发布旧快照或关闭对应海报，避免删除发布历史。
