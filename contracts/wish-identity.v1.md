# 许愿身份标签增量协议 v1

本增量继承心愿发布、审核和公开投影约定，适用于 `POST /api/v1/wishes` 与 `PUT /api/v1/wishes/:id/content`。首次公开后身份模式固定。[内容互动增量协议](content-interactions.v1.md#心愿发布与展示)

## 半匿名

小程序新建或编辑半匿名心愿时提交 `identity_dictionary_version`，值来自 `/whispers/config` 的 `grade_dictionary.version`。使用与悄悄话相同的受控校区、年级和性别选项，`identity_tags` 至少选一项，身份校区不接受 `any`。保存和提交审核时复核字典。字典变化返回 `409 DICTIONARY_CHANGED`，字典缺失返回 `409 MODE_UNAVAILABLE`。旧客户端省略此字段时沿用原有规则；公开响应沿用已审标签和个人隐藏设置。

## 公开署名

小程序以公开署名新建或编辑心愿时提交 `identity_tags_from_profile:true`，由后端读取本人的校区、年级和性别并生成此内容版本的标签快照。未填写项、不限校区和保密性别省略。全局隐藏即时优先于已审快照。此字段仅用于 `named`，不可与手动 `identity_tags` 或 `identity_dictionary_version` 同传。省略字段的旧客户端和已发布内容沿用原规则。

公开作者存在可展示的计算年级时，返回可选的 `author.grade_label`。全局隐藏时省略该字段。
