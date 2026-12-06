# 资料投稿二维码 v1

资料运营在管理端查看、首次上传或更换负责人的微信二维码。小程序沿用资料广场的学生认证门禁。已认证学生在广场内打开投稿入口，展示公开的负责人二维码。管理员更换后，再次打开投稿入口即可取得新版。

| 方法与路径 | 调用方与响应 |
| --- | --- |
| `GET /api/v1/resource-submission-qr` | 公开读取当前版本。首次配置前返回 `{"version":0,"image_url":null}`。保存后返回正整数版本和同一 API 源站的图片路径，如 `{"version":1,"image_url":"/api/v1/resource-submission-qr/images/1"}`。 |
| `GET /api/v1/admin/resource-submission-qr` | 超级管理员或审核运营读取与公开查询相同的版本信息。 |
| `PUT /api/v1/admin/resource-submission-qr?expected_version=0` | 超级管理员或审核运营上传原始图片字节。使用 Bearer 会话、`Idempotency-Key` 和图像实际对应的 `Content-Type`。支持 PNG、JPEG，原始文件与规范化 PNG 各不超过 2 MiB，最多 4,000,000 像素。成功返回当前生效的版本信息。 |
| `GET /api/v1/resource-submission-qr/images/{version}` | 公开读取指定版本的图片。图片以去除元数据的 PNG 形式返回。只有当前生效的版本可读，旧版或未配置返回 404。图片路径包含完整的 `/api/v1` 前缀。 |

元数据接口沿用标准响应信封，表中 JSON 为 `data`。元数据和图片均使用 `Cache-Control: no-store`。两个运营人员从同一版本提交更换时，只有一个变更生效。过期版本和同键不同请求返回 409；请求是否成功未知时，重试沿用同一把键、版本、文件及类型。上传重放返回此时最新生效的版本。上传失败保留已生效的图片，客户端在明确版本冲突后重新读取。

小程序每次打开投稿都读取元数据。未上传时显示待配置，网络失败可以重试；读取图片时遇到过期版本可以重新获取当前图片。首张真实负责人二维码通过管理端上传。升级数据库至 `0047` 并发布 API 后，再发布管理端和小程序。[学习平台投稿入口及验收 A7](../requirements/learning-platform-v2.md)
