# 社交空间B端活动与真实头像功能 Spec

## Why
当前HTML文件使用的是模拟头像(DiceBear API生成的随机头像),无法展示真实的用户头像;同时缺少B端活动模块和活动详情页功能,群聊功能需要与B端活动关联。

## What Changes
- **头像系统升级**:将所有模拟头像替换为真实头像URL或本地图片路径
- **头像点击交互**:点击用户头像可跳转到该用户的个人详情页
- **新增B端活动模块**:在社交空间中增加B端活动列表页面
- **新增活动详情页**:创建B端活动的详细展示页面,包含活动信息、参与人员等
- **群聊关联优化**:将现有群聊功能与B端活动绑定,每个B端活动都有对应的群聊入口

## Impact
- Affected specs: social-space-module, message-center-module
- Affected code: dada-messages-preview.html(主要修改),需新建activity-list.html和activity-detail.html

## ADDED Requirements

### Requirement: 真实头像显示与交互
系统 SHALL 为所有用户显示真实头像图片,支持以下格式:
- 本地相对路径图片 (如: ./images/avatars/user1.jpg)
- 外部URL链接 (如: https://example.com/avatars/user1.png)
- Base64编码图片数据

#### Scenario: 头像显示成功
- **WHEN** 页面加载完成
- **THEN** 所有消息列表项中的用户头像 SHALL 显示为真实图片而非模拟生成图像

#### Scenario: 头像点击导航
- **WHEN** 用户点击任意用户头像
- **THEN** 系统 SHALL 跳转到该用户的个人详情页(user-detail.html?userId=xxx)

### Requirement: B端活动列表页
系统 SHALL 提供B端活动列表页面(activity-list.html),包含以下功能:
- 活动卡片展示(封面图、标题、时间、地点、参与人数)
- 活动状态标签(报名中/进行中/已结束/已满员)
- 活动分类筛选(全部/线上/线下)
- 点击活动卡片进入活动详情页

#### Scenario: 活动列表加载
- **WHEN** 用户进入B端活动列表页
- **THEN** 系统 SHALL 展示至少6个示例活动,按时间倒序排列

#### Scenario: 活动筛选
- **WHEN** 用户选择特定分类(线上/线下)
- **THEN** 列表 SHALL 仅显示符合该分类的活动

### Requirement: B端活动详情页
系统 SHALL 提供活动详情页(activity-detail.html),包含:
- 活动完整信息(标题、描述、时间、地点、费用、组织者信息)
- 参与者头像列表(可点击查看个人资料)
- 活动状态与操作按钮(报名/取消报名/进入群聊)
- 活动相册展示区域
- 相关推荐活动

#### Scenario: 查看活动详情
- **WHEN** 用户从活动列表点击某个活动
- **THEN** 系统 SHALL 展示该活动的完整详细信息

#### Scenario: 进入活动群聊
- **WHEN** 用户在活动详情页点击"进入群聊"按钮
- **THEN** 系统 SHALL 跳转到该活动对应的群聊页面(chat-detail-preview.html?conversationId=xxx&type=group&activityId=yyy)

### Requirement: B端活动群聊集成
系统 SHALL 支持B端活动群聊功能,群聊与活动一一对应:
- 每个B端活动自动创建一个群聊会话
- 群聊成员为该活动的所有参与者
- 群聊消息列表在搭搭消息页面中可见
- 群聊名称格式:"[活动名]交流群"

#### Scenario: 从消息列表进入活动群聊
- **WHEN** 用户在搭搭消息列表中点击某个活动群聊
- **THEN** 系统 SHALL 打开该群聊的聊天界面,并可通过返回按钮回到活动详情页

## MODIFIED Requirements

### Requirement: 消息列表头像更新
现有的dadaConversations数据结构 SHALL 进行如下修改:
- `avatar`字段从DiceBear API调用改为真实图片路径
- 新增`userId`字段用于标识用户唯一ID
- 新增`isGroupChat`字段标识是否为群聊
- 新增`activityId`字段关联B端活动(仅群聊类型需要)

### Requirement: 导航逻辑增强
返回按钮的导航逻辑 SHALL 增加对活动详情页的支持:
- 从活动群聊返回时,跳转到对应的活动详情页
- 从活动详情页返回时,跳转到活动列表页

## REMOVED Requirements
无
