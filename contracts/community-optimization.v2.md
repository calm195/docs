# 社区优化第二轮增量契约

2026-12-13 · [修复计划](../design/community-optimization-2026-12-10/delivery-v2.md)。下列路径与字段由本轮 develop 实现，未列出的行为沿用 [v1](community-optimization.v1.md)，主路径为 `/api/v1`。

写操作带 `Idempotency-Key`，修改、恢复、删除使用 `expected_version`。同键同载荷重试不重复执行，业务成功后重放仍需复核当前权限。同键不同载荷、过期版本和状态冲突返回 409。操作结果不明时按原键、路径和原载荷核实。不能从普通失败提示推断命令已执行。分页沿用 `items,next_cursor`，按操作者、规范化条件及排序绑定游标，变更筛选从首批重查。

## 攻略管理与推荐

| 接口 | 请求与响应 |
| --- | --- |
| `GET /admin/guide-governance/:id` | 仅 `crisis_operator`、`super_admin`。返回 `id,version,hidden,first_published_at,public_revision,title,category,body,images`。取当前已审公开版，包括仍可管理的已下架稿。未公开、已删除或已失去管理资格的对象不可取。 |
| `GET /admin/guide-governance/:id/images/:image_id/:variant` | 详情中的有序图片项含 `id,position,preview_url,original_url`，位置从 0 起。取图时逐次校验岗位、当前已审版本成员关系和图片可用性。版次切换后旧版独有图失效。仅允许 `preview` 和 `original`。 |
| `GET /admin/guide-recommendations` | 仅 `guide_recommendations` 或超管。支持 `keyword` 按已审标题搜索，`category` 取现有六类代码，`scope` 取 `all`（默认）、`home`、`recommended` 或 `available`（尚未人工加分的可公开攻略）。保留 `cursor,limit,display_count,config_version` 对应的分页与配置语义。每行补充 `category,rank,on_home`。 |

评论与回复复用现有治理列表，整篇及单条可见性沿用原 `PUT`，原因必填。新增推荐复用单篇设置 `recommended=true`，取消为 `false`。前端使用该行推荐版本，首页展示数 1–20 独立使用配置版本。

按所有可公开攻略的近七天互动分加人工推荐分（0 或 100）降序、首次公开时间倒序、稳定 ID 升序计算全局名次，先判定 `on_home = rank <= display_count` 再筛选和分页。搜索结果不会局部重新排名。按同一读取时点计算状态和分值，推荐不保位。取消推荐后仍可自然上榜。下架期间退出候选，恢复后按当时资格和分值重新参与。

当首页只展示一条、全局榜首为 130 分时，搜索一篇互动分 20 且已加分的攻略，应返回以下字段。

```json
{"rank":2,"interaction_heat":20,"recommendation_bonus":100,"total_heat":120,"recommended":true,"on_home":false}
```

## 轮播素材与删除

新增管理操作沿用 `banner_configuration` 或超管权限。活动配置、稿件处理资格与轮播配置分别判断。素材库维护稳定的 `asset_id`，一张不可变图片使用独立的 `image_asset_id`。沿用原轮播保存字段绑定具体图片，保留旧值 `pavilion` 与 `koi` 和旧取图地址。素材目录乐观版本、轮播配置版本和固定首图版本分别校验。

| 接口 | 请求与响应 |
| --- | --- |
| `GET /admin/home/banner-assets` | 未传 `view` 时按旧选图格式 `id,title,image_url` 返回仍可用的预置图。新端选图和管理均传 `view=library`，支持按名称 `keyword` 和游标分页，返回 `asset_id,version,image_asset_id,title,preview_url,reference_count`。 |
| `GET /admin/home/banner-assets/:asset_id` | 返回列表字段、`versions`（`image_asset_id,preview_url`）及 `references`（`kind,id,title,online,image_asset_id`）。固定首图的引用类型为 `hero`，运营轮播为 `banner`。 |
| `POST /admin/home/banner-assets`、`POST /admin/home/banner-assets/:asset_id/versions` | multipart 新增传 `title,file`，换图传 `file,expected_version`。上传前鉴权，检查 JPEG、PNG 的实际格式、4 MiB 字节上限及像素。规范化后复用后台图片安全扫描，只有通过才生成可选版本。疑似、拒绝、超时、存储失败均保留旧图。重试绑定原文件摘要和请求参数。 |
| `PATCH /admin/home/banner-assets/:asset_id` | 仅更新素材名称和目录版本，不改轮播标题。换图使用上面的新增版本接口，已绑定轮播和首图继续引用原图，运营显式改绑后才改变。 |
| `GET /admin/home/banner-asset-images/:image_asset_id` | 带后台会话预览素材库、下线轮播和首图待发布选图。上传图存私有对象，管理端按授权取图，退出或撤权清理预览。 |
| `GET /home/banner-assets/:id` | 沿用已公开预置图地址。新增上传图只允许读取已审且有有效公开轮播或已发布首图引用的具体版本。返回实际图片类型，禁止缓存继续提供失效内容。 |
| `DELETE /admin/home/banners/:id` | 仅允许已下线的运营项。保留删除标记及审计，释放该项引用，列表和公开链接不再返回。不删除目标活动、投稿、回执或素材。 |
| `DELETE /admin/home/banner-assets/:asset_id` | 检查该素材全部版本。任一上线、下线未删轮播或生效首图仍引用时返回 409，管理端重查引用并指向关联入口。无引用才从库中移除。 |

删除和绑定同一素材使用统一锁序，事务内重查版本、引用和资格。失效对象不生成空图片地址。保留操作审计和幂等回执，删除重放可定位已删除记录。存储对象回收与逻辑删除分离，历史审计不作为活动引用。原活动、文章、公众号主页三类目标及上线资格不变。

## 固定首图

| 接口 | 请求与响应 |
| --- | --- |
| `GET /admin/home/hero` | 返回单例当前版本及默认或自定义模式。自定义模式另返回 `image_asset_id,preview_url,kicker,title,subtitle`。退出未发布的管理端预览不改变线上版本。 |
| `PUT /admin/home/hero` | 自定义发布提交 `mode=custom,image_asset_id,kicker,title,subtitle,expected_version`。恢复默认提交 `mode=default,expected_version`。原子更新图文、版本、引用和审计，冲突刷新后核实。无跳转目标、排序、下线或删除字段。 |
| `GET /home/hero` | 独立公开读。自定义模式返回 `mode,version,image_url,kicker,title,subtitle`，默认模式返回 `mode=default,version`，使用当前小程序包内原图及文案。 |

旧 `GET /home/banners` 的 `items` 只含运营项。小程序合成一次首图，独立加载和校验两路响应。未配置、缺字段、接口或图像失败时整组使用包内 `pond.jpg` 与原文案，不混用两个版本。可配置首图仅在支持此接口的小程序版本可见，旧包仍能显示原首图与有效运营项。
