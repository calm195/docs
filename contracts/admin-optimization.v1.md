# 管理端优化增量契约 v1

2026-12-16 · B49 · 配套[可机读样例](admin-optimization.v1.examples.json)和[实施计划](../design/admin-optimization-2026-12-16/delivery.md)。本文只定义增量。原 `GET /admin/dashboard` 的累计统计与两种小程序响应保持原义。

## 调用约定

下表路径省略 `/api/v1`。管理端每次发送单个 `Authorization: Bearer <token>`，服务端复核当前会话与权限。响应禁止缓存。POST、PUT 发送单个 `application/json` 对象，不传未知键、重复键或空值。只读检索无需幂等键。时间戳使用 RFC 3339。

| 方法和路径 | 可访问主体 | 用途 |
| --- | --- | --- |
| GET /admin/dashboard/overview | 有效管理会话，允许无业务岗 | 汇总，无明细权限 |
| POST /admin/content/stories/search | review_operator、super_admin | 公开还愿故事分页 |
| GET /admin/content/stories/{wish_id} | review_operator、super_admin | 当前故事与原心愿 |
| GET /admin/evidence-deletion-jobs | super_admin | 按来源查看清理进度 |
| GET、PUT /admin/care-resources | super_admin | 读取、发布关怀资料 |

HTTP 200 返回整数 `code=0`、字符串 `message`、对象 `data` 和字符串 `request_id`。失败返回整数 `code` 等于 HTTP 状态、字符串 `message`、`error_code` 和 `request_id`，无业务数据。常见错误包括 400 `VALIDATION_FAILED`、401 `UNAUTHENTICATED`、403 `FORBIDDEN`、503 `DEPENDENCY_UNAVAILABLE`。客户端应校验必填字段、类型和枚举。请求失败或响应损坏时提示重试，不能用空列表或零值替代。

## 首页汇总

仅接受单个可选 `range`，省略或空串取 `month`，不接受请求体。返回 `range`、统计截止时间 `generated_at`、`summary` 和升序 `series`。按 Asia/Shanghai 自然日或月分桶，左闭右开，当期截至统计时刻且不含该时刻。无事件补零。`month` 为含今天的 30 天，`year` 为含本月的 12 个月。`series[].date` 始终为 YYYY-MM-DD，月桶取首日。所有计数为非负整数。

| 对象 | summary 总量 | summary 今日新增 | series 每期新增 |
| --- | --- | --- | --- |
| 注册人数 | registered_users | today_registered_users | new_registered_users |
| 认证人数 | verified_users | today_verified_users | first_verified_users |
| 心愿 | wishes | 无 | new_wishes |
| 悄悄话主帖 | whispers | 无 | new_whispers |
| 攻略 | guides | 无 | new_guides |
| 资料条目 | resources | 无 | new_resources |

用户只计截止前注册且当前存续的账号。认证总量取当前已认证账号数，新增按这些账号首次审核通过时间去重，缺少通过记录时只进总量。今日从北京零点起算，与窗口无关。

四类内容按当前留存对象的 `first_published_at` 回看首次公开或上架。缺时间、未公开或未上架的对象不计。心愿、主帖和攻略需作者存续且无生效的隐私限制，心愿另排除已删除草稿，资料排除隐私阻断。单纯运营隐藏、下架不抹去首次记录，再公开不重复计数。移除对象会影响历史桶。窗口前的事件只进总量。

## 还愿故事

检索不接收查询参数。请求体必填整数 `page`（1–1000000）和 `limit`（1–50），可选字符串 `keyword` 去首尾空白后最多 100 个 Unicode 码点且不得含 NUL。空词不限，按当前已审心愿标题或故事正文做不区分大小写的字面子串匹配。URL 不携带关键词。

仅返回存续作者、已还愿且未隐藏或删除、当前版本审核通过并已公开且未撤回的故事。原心愿与故事均须通过既有公开资格和隐私检查。按当前故事公开时间、心愿 ID 双降序，先过滤再计数分页。返回整数 `page`、`page_size`、`total` 和数组 `items`，越界保留请求页且数组为空。每项含心愿 UUID `wish_id`、正整数 `story_version`、`published_at`、字符串 `wish_title` 和故事前 100 个码点 `excerpt`。

详情使用心愿 UUID，唯一查询参数 `expected_story_version` 必填，为列表版本的十进制正整数，无前导零。返回同一摘要及 `original` 和 `story` 两个对象，各含字符串 `body`、`author`（展示名）、`notice`，可选字符串数组 `topics` 和图片数组 `images`（字符串 id、url、scan_state，整数 position）。失去可见性优先返回 404 `NOT_FOUND`，仍可见但换版返回 409 `VERSION_CONFLICT`。均应刷新列表，不显示过期详情。审核操作沿用审核管理。

## 证据清理来源

原分页地址增加可选单值 `source_module`。省略查全部，`legacy` 查常规来源，`whispers` 查悄悄话及胶囊。空值、重复值、未知值、游标与其他未定义参数均拒绝。可选 `page`（默认 1，最大 1000000）、`limit`（默认 20，最大 50）使用无前导零的正整数。

仅取未过期证据任务，先按来源过滤，再在同一快照计数并按创建时间和任务 ID 双降序分页。返回 `page`、`page_size`、`total`、`next_cursor: null` 和 `items`。越界收敛到末页，空集第 1 页。每项含字符串 `id`、`source_module`、`created_at`、`status`（processing 或 completed）。处理中可有 `retryable_error`（database_cleanup_unavailable、external_cleanup_unavailable 或 cleanup_unavailable）。按返回来源选择既有详情入口。列表不含注销回执，删除仍从案件发起。

## 关怀援助配置

GET、PUT 均不接收查询参数。成功返回相同结构。

| 字段 | 约束与含义 |
| --- | --- |
| version | 整数。0 表示尚未统一发布 |
| revision | 64 位小写十六进制摘要，原样回传，覆盖归并前的旧资料 |
| verified_on | YYYY-MM-DD 核验日期，发布时不得晚于北京今天 |
| channels | 有序公共渠道数组，发布时至少两条且总条数不得减少 |
| notice | 本人卡片专用文案 |
| legacy_version | 可选，首次归并前的旧公共版本整数 |
| legacy | 可选，首次归并前的旧卡配置。version、source、verified_at、hotline_24_hours、appointment、notice 均为字符串 |

版本 0 时渠道由旧公共目录提供，初始用途均为 public，文案取旧卡配置。无可用资料时可能出现空数组或空字符串，需补全后发布。逐项核对旧卡与目录差异，保留其余公共渠道。

每条渠道包含字符串 `kind`（hotline 或 school_appointment）、`label`、`contact`、`source_url` 和 `use`。来源为有主机名且无用户信息的 HTTPS 地址，最多 2000 字节，不得含空格、制表符或换行。名称、联系方式及文案各自非空白，最多 500 个码点，控制字符只允许 LF。恰好一条 hotline 指定用途 hotline_24_hours，恰好一条 school_appointment 指定用途 appointment，其余用途均为 public。

PUT 请求体上限 256 KiB，提交 `expected_version`（读取到的 version）、`revision`、`confirmed_24_hours: true`、`verified_on`、完整 `channels` 和 `notice`。单个 `Idempotency-Key` 请求头长度为 1–128 字节。成功写入不可变版本，首版取旧公共版本与 0 的较大值加一，后续递增。超过 9007199254740991 返回 409 `STATE_CONFLICT`。

同一管理员同键同内容经重新授权后返回原次发布结果，即便已有更新版本。需要最新值时重新 GET。同键不同有效内容返回 409 `IDEMPOTENCY_CONFLICT`。新操作的版本或摘要不匹配返回 409 `VERSION_CONFLICT`，重读比较后使用新键提交。失败不覆盖生效版本，发布本身不发卡或通知。

### 小程序兼容

- 游客 GET `/whispers/help` 继续读取公共目录。统一发布后 status 为 ready，version 为整数，verified_at 为核验日 UTC 零点时间戳。items 保持渠道顺序，仅含 kind、label、contact、source_url。
- 本人 GET `/me/care-cards/{id}` 返回 id 和 resources，非本人查不到该卡。常规与悄悄话投递在完成事务内读取生效版本。新卡 resources 沿用旧卡六个字符串字段，version 为版本十进制文本，verified_at 为核验日期，source 依次用 ` · ` 拼接热线和预约来源，hotline_24_hours 与 appointment 分别取指定 contact，notice 为卡片文案。已投递卡保留原快照。
- 尚无统一版本时沿用原有两种配置。读取统一版本出错不回落旧版。

## 样例读取

样例文件的 cases 数组按 name 区分场景。actor 说明会话前提，request 包含 method、path 以及按需提供的 headers 和 body。运行时按角色补充授权头。response.status 是 HTTP 状态，response.body 为完整响应。所有标识、渠道和文案均为合成数据。关怀样例按首次归并、后续发布、旧请求重放和新旧卡对照串联，真实提交应使用目标环境返回的摘要。
