# 跨广场标签和课程举报原因接口 v1

2026-12-02。以下路径均相对于 `/api/v1`。沿用现有响应信封、公开内容授权和举报幂等规则。[对应需求](../requirements/campus-improvements-2026-12-02.md)

## 统一标签页

`GET /content/hashtags?tag=校园联调&limit=20` 可匿名读取。带学生会话时复核会话有效性。调用端传 UTF-8 URL 编码的原始标签名，保留原拼写，也接受一个前导半角或全角井号。名称是 1–20 个 Unicode 字母、数字或下划线。匹配键先做 NFKC，再折叠 ASCII 大写。服务端从已公开的标题和正文抽取词，按规范键精确匹配。

| 数据 | 约定 |
| --- | --- |
| 列表 | `data.items` 和 `data.next_cursor`。每项含 `kind`（`wish`、`whisper` 或 `story`）、`id`、`title`、`summary`、`author_label`、RFC 3339 格式的 `published_at`。按原来源投影允许的署名展示，摘要最多 120 个码点。来源附有公开提示时，摘要以该提示开头。人工通过后的现行规则见[公开提示 v2](reviewed-content-notices.v2.md)。 |
| 翻页 | `limit` 默认为 20，范围 1–50。按公开时间、来源键和 ID 倒序，以「来源、ID」区分同 ID 内容。续页传原样 `cursor`，最后一页游标为 null。无匹配时 items 为空数组。 |
| 条件变化 | 更换标签、会话或阅读上下文从首页开始。非法名称、未知参数或游标与条件不符返回 400。存量回填尚未完成时返回 503。公开列表沿用读取限流，超限时遵循 `Retry-After`。 |
| 内容变化 | 当前不可公开或已失效的版本从结果中排除。故事标题来自关联心愿的当前公开版本。列表读取不增加详情浏览量，进入详情仍按原模块的计数语义执行。 |

## 举报字典与写入

| 路径 | 输入与结果 |
| --- | --- |
| `GET /report-types` | 旧请求返回已发布通用原因。传 `target_kind=learning_offering_comment` 只返回课程专用原因，以 `sort_order`、`code` 升序排列；学生读取项继续只有 `code`、`label`。悄悄话目录只供通用原因。 |
| `POST /reports` | 新版课程举报发送 `target_kind=learning_offering_comment`、评论 `id`、所选 `type_code`、`reason_scope=learning_offering_comment` 和 `Idempotency-Key`。受理返回 202。自己、不可见或已失效目标仍执行原授权规则。停用或不适用的原因返回 400 后重新获取选项。同键核实已经受理的案件可返回原回执。 |
| `GET /admin/report-types` | 每行增加 `scope` 和 `sort_order`。普通场景为 `general`，专用为 `learning_offering_comment`。只有具备相应权限的运营账号可以进入维护界面。沿用全局发布版本。 |
| `PUT /admin/report-types/{code}` | 维持已有编辑请求。新建默认为通用。改名、发布或停用课程项时保留作用域和顺序。历史案件保留稳定类型码，清单继续提供停用项的中文名称。 |

默认兼容未传 `reason_scope` 的老包提交课程举报时使用已发布的通用项。显式关闭兼容窗口后，该旧请求收到 409 `CLIENT_UPGRADE_REQUIRED`。其他举报入口始终不能使用课程专用代码。举报受理不直接下架评论。[课程治理契约](learning-platform.v2.3.md)

## 数据交付

后端 `0042_course_report_types` 增加场景、顺序和兼容状态；`0043_content_hashtags` 建立公开标签关系、变更触发器和分批回填队列。执行迁移后用独立命令初始化课程原因，保留运营的改名或停用。空库和存量库可使用同一流程。结构升级记录在迁移账本，类型初始化与兼容状态切换记录在字典审计中。[命令与发布顺序](../../liyuanci-backend-go/README.md#课程举报原因与跨广场标签)
