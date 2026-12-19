# 三端评审修复增量 v2

2026-12-19。沿用[全站接口](openapi.v0.2.1.json)、[悄悄话接口](whispers-v1-r2/openapi.json)、[体验优化 v1](experience-optimization.v1.md)与[媒体直传 v1](media-upload.v1.md)的路径、鉴权、版本和幂等键。以下状态约束优先于旧接口中的动作枚举。未涉及的规则继续沿用原契约。

## 危机处置

两类危机都以 `resolved` 和 `false_positive` 为终态。结案保留隔离，不能再改判误报。误报只能由有权限的操作员在结案前判定，符合条件的内容转普通复核，不能直接公开或解锁。

| 案件 | 动作与误报接口，省略 `/api/v1` | 详情与操作 |
| --- | --- | --- |
| 普通危机 | `POST /admin/crisis-cases/{id}/actions`、`POST /admin/crisis-cases/{id}/resolve-false-positive` | 管理端按 `status` 判断，只有 `pending_handling`、`handling` 可操作。 |
| 悄悄话危机 | `POST /admin/whispers/crises/{crisis_id}/actions`、`POST /admin/whispers/crises/{crisis_id}/false-positive` | 结合 `status`、`allowed_actions` 和当前岗位判断。仅 `open` 可接手。`in_progress` 不能再次接手。终态详情返回 `allowed_actions: []`。 |

- 合法的新处置或改判命令若命中终态，返回 HTTP 409。不能改变案件版本、处置结论、内容限制或复核队列。已受理的原命令仍按原身份、原键、原参数及当前权限核实，不追加处置记录。
- 即使旧详情仍返回动作，管理端对终态只提供查看。两类案件均不再提交 `retry_notification`。兼容读取历史时间线和旧响应中的 `staff_delivery`，缺少该字段也可查看详情。

## 评论记录

- `GET /api/v1/me/comment-history` 对新发或编辑后尚在扫描的暖评返回 `pending`，本人按权限查看和操作，未公开时不提供公开定位。
- 心愿关闭评论不改变原有合规评论的公开可读性。满足原楼可见条件的已公开评论可定位，不能新增或编辑。下架、撤回、屏障及访问限制继续生效。
- 攻略评论撤回动作与写入资格一致，禁言期间不提供 `withdraw`。保持各类课程评论原有的权限规则。

## 上传与核实

学生预约心愿、悄悄话配图时，`POST /api/v1/media-upload-intents` 在签发前检查用途、账号处罚和该用途的发布资格。受限请求不能创建或延长暂存预约。头像不受内容发布认证开关约束。停签后有效旧票据仍走原业务接口，复核原命令权限，禁止借重放发起新写入。

投稿、资料保存和管理端上传收到未能验证的响应时保留原请求。普通网关错误不能作为明确业务拒绝。后续编辑与原请求分开处理，核实原回执后用最新版本和新键提交仍有差异的修改。
