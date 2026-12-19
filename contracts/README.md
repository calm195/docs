# 当前契约入口

[三端评审修复增量 v2](review-remediation.v2.md)规定危机结案终态、评论历史可用动作、学生配图预约资格及未确认写入的恢复方式。

[体验优化 v1](experience-optimization.v1.md)及[请求响应样例](experience-optimization.v1.examples.json)涵盖账号清理范围、课程短评、复核和举报、五类评论历史、分组投稿及公共目录状态。

[发布认证限制 v1](content-publishing-policy.v1.md)定义管理端三项开关、小程序配置读写边界、送审资格和切换行为。

资料负责人二维码的公开读取、管理端上传与更换采用[资料投稿二维码 v1](resource-submission-qr.v1.md)。

[独立话题 v2](content-topics.v2.md)定义独立话题、父标题来源、版本审核和旧帖兼容。

[人工审核通过后的公开提示 v2](reviewed-content-notices.v2.md)定义历史帖子及新版本的展示规则、涉校审核记录和旧小程序兼容。

[跨广场标签与课程举报原因 v1](campus-improvements.v1.md)涵盖三源混排的分页读取、专用原因的选择与旧包兼容，以及迁移和初始化顺序。

教师和课程名称的提交时检测、旧申请活跃窗口过期时的处理，以及任课重提约束，见[学习目录申请名称预检与历史重提](learning-platform-name-review.v1.md)。

[学习平台 v2.3 接口增量](learning-platform.v2.3.md)定义授课体验读写、独立的复核和举报处置队列及并发规则。

[学习平台 v2.2 接口增量](learning-platform.v2.2.md)定义课程学分、通选类别、课程学分审核、原任课绑定及新旧版本兼容。

[学习目录申请 v2.1](learning-platform.v2.1.md)定义教师、课程与任课关系申请、本人风格票、后台审核及微信文本人工复核。

[学习平台与资料广场 v2 接口增量](learning-platform.v2.md)涵盖课程与教师、资料归属与分区、指南及两类评价。

管理端证据删除任务与普通举报处置前版本读取见[管理端治理工作台增量 v1](admin-governance-workspaces.v1.md)。

暖评署名审核与学生卡回收见[三端评审修复增量 v1](review-remediation.v1.md)。

个人资料的运营配置与抽取见[随机头像和昵称增量 v1](random-profiles.v1.md)。

本轮体验改进见[认证草稿、悄悄话本人读取与管理端分页 v1](client-improvements.v1.md)。

原型 v2 配套：[身份审核工作区只读历史增量 v1](verification-history.v1.md)，显式首次申请时间投影与独立历史详情，保留既有材料接口和审核规则。

页面样板新增：[包分配分类与结果状态 v8](matchmaking.v8.md)、[管理端公开内容统计 v1](admin-content-stats.v1.md)。

图片加速新增：[图片展示增量 v1](image-display.v1.md)（缩略图/展示图、原图兼容及头像展示尺寸）。


本轮新增：[内容互动增量 v1](content-interactions.v1.md)（心愿期限/发布、图片与匿名、收藏/浏览/未读、词库规则；已在develop工作区实现并完成本地联调）。
更新：2026-11-16。本页整合有效契约及其继承关系；契约JSON、规范语义和已登记输入指纹保持原样。实现与验收状态以[三端现状](../README.md)为准，固定包中制定时的 `not-implemented` 等字段不是当前进度表。

| 能力 | 有效输入 | 消费边界 |
| --- | --- | --- |
| 包分配活动 | [活动协议v1](matchmaking.v1.md)、[活动协议v2](matchmaking.v2.md)、[偏好与年级v7](matchmaking.v7.md)、[分类与结果状态v8](matchmaking.v8.md)、[公开活动v9](matchmaking.v9.md) | 活动、账号教育信息、偏好计分、资料报名、自动分配弹窗、人工配对、会话与任务库 |
| 统一展示字典 | [展示字典增量](display-dictionaries.v0.2.1-r1.md) | 数据库权威快照、后台维护、固定代码与版本控制 |
| 心愿和还愿故事分享 | [分享增量](content-share.v0.2.1-r1.md) | 原业务页分享、扫码公开回流与小程序码 |
| 内容发现与管理 | [0.2.1-r1 增量](content-discovery.v0.2.1-r1.md) | 公开搜索、排序和周榜，后台查询与草稿导出 |
| 体验版改进 | [学号、会话、文件、反馈与首页统计](trial-improvements.v0.2.1-r2.md) | 覆盖本次增量；OCR已取消，保留人工认证 |
| 全站基础 | [OpenAPI0.2.1](openapi.v0.2.1.json)、[动作revision6](actions.v0.2.1.json)、[示例](examples.v0.2.1.json)、[指纹](actions-review.v0.2.1-r6.json) | 基于0.2.0；[屏蔽协议](blocks.v0.2.1.md)与已启用[树洞opaque协议](whispers-v1-r2/README.md)按当前装配消费 |
| 词库管理 | [词条状态增量](wordlist-entry-status.v0.2.1-r1.md) · [双词库审核增量](wordlist-dual.v0.2.1-r2.md) | 管理内置与自定义快照，支持试跑、审核命中详情和归档恢复 |
| 聊天 | [读取者方向增量](chat-viewer.v0.2.1-r1.md)、[摘要与本人阅读位置 v1](chat-read.v1.md) | `viewer_is_sender`、安全消息摘要和本人阅读位置；不泄露发送者账号或对方阅读状态 |
| 悄悄鲤 | [whispers/1.0.0](whispers-v1-r2/README.md) | 文字、身份、暖评/抱抱、通知、胶囊及隐私兼容 |
| 用户查询 | [admin-users/1.0.0](admin-users-v1/README.md) | 三个只读GET；昵称搜索与脱敏投影 |
| 用户直接处置 | [user-restrictions/1.0.0](user-restrictions-v1/README.md) | 独立状态读取与四个POST，超管、必填理由、版本/幂等与加密审计 |
| 资料广场 | [resource-plaza/1.0.1](resource-plaza-v1-r2/README.md)、[完整OpenAPI](resource-plaza-v1-r2/openapi.json) | 仅补创建隐私重放404；[1.0.0语义/动作](resource-plaza-v1/README.md)与学生接口不变 |

按业务查需求与设计见[模块总览](../modules.md)。[基础错误码](errors.md)、[0.2.0决定](decisions.v0.2.0.md)、[基础语义](semantics.md)在未被有效增量修订处继续适用。

## 保留与历史

0.2.0、revision5及资料1.0.0仍是当前生成/兼容检查的输入，不作为重复文件删除。旧0.1.0、早期动作评审、未激活审核草案和旧导航/工作包从当前目录移除；历史内容见[清单](../governance/retired.json)。本页旧版也是revision5历史输入，其原字节保存在清单指定Git快照，不重算旧指纹。

模块固定README中的工作包/旧计划链接代表制定时快照，历史引用由文档检查核验；日常进入模块实现、缺陷与安排请使用三端当前页面。协议语义变更继续另发版本，不因文档整理修改接口字段或授权。

## 校验

在安装 [契约依赖](resource-plaza-v1/requirements.txt) 的独立Python环境中运行：

```sh
python3 scripts/check_contracts.py
```

从docs根目录执行。该入口复制当前契约、需求/设计等输入到临时目录，仅补回校验仍引用的已退役历史材料，然后运行既有静态校验；结束删除临时目录，不向工作区恢复旧文件、不重新生成固定契约。缺依赖应明确报错，不能跳过后宣称通过。

体验版交互使用[0.2.1-r1增量](trial-experience.v0.2.1-r1.md)，覆盖心愿标题和自由报答、统一通知、个人资料，以及模块说明配置发布与确认。

头像文件使用[头像上传增量](avatar.v0.2.1-r2.md)，涵盖上传、短效展示地址和恢复默认。
