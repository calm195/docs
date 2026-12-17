# 媒体直传与服务器中转 v1

客户端默认向同源 API 预约 COS 直传，再向签名指定的私有暂存对象提交表单，随后调用原业务上传接口确认。确认与中转共用原请求方法、路径、参数、文件和 `Idempotency-Key`，成功时均返回原业务回执。会话令牌只用于同源 API。暂存签名为 5 分钟，确认票据为 30 分钟，学生暂存授权继续登记到账号清理清单。

## 支持入口

| 业务上传接口 | 客户端 | 预约附加字段 |
| --- | --- | --- |
| `POST /api/v1/wish-images` | 小程序 | 无 |
| `POST /api/v1/me/whispers/images` | 小程序 | 无 |
| `POST /api/v1/me/avatar` | 小程序 | `value` 为 `expected_version` |
| `POST /api/v1/admin/resource-files` | 管理端 | 无 |
| `PUT /api/v1/admin/resource-submission-qr?expected_version=…` | 管理端 | 版本保留在目标 URL |
| `POST /api/v1/admin/random-profiles/avatars` | 管理端 | `value` 为名称 |
| `POST /api/v1/admin/random-profiles/avatars/:id/image` | 管理端 | `value` 为 `expected_version` |
| `POST /api/v1/admin/home/banner-assets` | 管理端 | `value` 为标题 |
| `POST /api/v1/admin/home/banner-assets/:id/versions` | 管理端 | `value` 为 `expected_version` |

小程序使用 `POST /api/v1/media-upload-intents`，管理端使用 `POST /api/v1/admin/media-upload-intents`。预约请求携带 `target`、`method`、`size`、`name`、`media` 和适用的 `value`。确认将预约返回的 `ticket` 放在 `X-Media-Upload-Ticket` 请求头中，请求体为空。服务器回读暂存对象后进入现有业务处理器，继续检查权限、文件、审核状态和版本。学生卡由业务 API 处理并加密，由后台任务将密文写入 COS。

## 回退与核实

| 阶段 | 结果 | 后续 |
| --- | --- | --- |
| 预约 | 旧 API 或停签返回 404，签发不可用返回 503 `MEDIA_UPLOAD_DIRECT_UNAVAILABLE` | 使用原文件和原键中转一次 |
| COS 表单 | 成功或同键重复上传冲突 | 使用原票据和原键确认 |
| COS 表单 | 跨域、域名或网络传输失败 | 在可核实暂存结果时先确认，确认前的明确故障可中转 |
| 确认 | 404 `MEDIA_UPLOAD_STAGING_MISSING`、503 `MEDIA_UPLOAD_DIRECT_UNAVAILABLE` 或 503 `MEDIA_UPLOAD_TICKET_EXPIRED` | 当前请求尚未进入业务处理。此前无未知确认结果时，可以中转一次 |
| 确认或中转 | 超时、断线或成功响应无法确认 | 沿用原键和已发送的请求核实。确认票据过期时可用同一路由、原文件参数和原键重新预约，再确认同一暂存对象 |
| 任意阶段 | 明确的会话、权限、限流、版本、格式或内容拒绝，或用户取消 | 按原结果结束当前操作 |

服务端应急开关只停止新预约，已发且有效的票据继续确认。运营切换时先升级后端，再发布管理端和小程序。确认和中转的访问日志应保留请求标识，排查时避免记录票据、签名表单或文件内容。
