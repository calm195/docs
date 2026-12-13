# 攻略作者待审版本查看增量契约

2026-12-13 · 继承[攻略自动审核契约](community-optimization.v6.md)。

## 作者详情

- `GET /api/v1/me/guides/:id` 仅对攻略作者返回。当前攻略处于 `pending` 时，`submission_snapshot` 来自本次有效送审尝试。
- 待审改稿已有有效的获批版本时，`public_snapshot` 来自该版本的获批尝试。若运营已隐藏攻略，作者仍可读取该快照，此时 `public_visible: false`。公开可见时返回 `public_visible: true`。
- 首次送审省略 `public_snapshot` 与 `public_visible`。非待审状态省略这三个字段。列表、公开详情和写入回执保持原字段，前端从写入回执进入待审状态后重新查询作者详情。
- 两份快照统一包含 `revision`、`title`、`body`、`category`、`images`，其中 `revision` 为整数。图片按原送审顺序返回，使用作者鉴权的 `/api/v1/guide-images/:id/{thumbnail,preview,original}`。

## 小程序展示

- 「我的攻略」打开待审稿件时默认显示「送审版本」，作者可切换到「公开版本」。两份版本均可查看标题、分类、正文和配图。
- 首次送审的「公开版本」显示暂无公开版本。运营隐藏后，公开版本保留给作者预览并标记「读者暂不可见」。
- 撤回送审后回到可编辑稿件。审核通过后的「公开版本」按当前公开规则生效，既有评论与互动数据继续归属于原攻略。
