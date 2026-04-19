# 修复消息页面与首页样式不一致 Spec (v2)

## Why
消息中心页面(message-center-preview.html)与首页(home-preview.html)在视觉风格、技术实现和设计细节上存在明显不一致，导致用户体验割裂。同时需要优化交互设计：移除顶部5个Tab筛选，改为标签形式；增强消息可点击性；添加群聊消息支持。

## What Changes
- **BREAKING**: 移除消息列表主页顶部的5个Tab筛选栏（搭搭消息/活动消息/好友消息/系统消息/传纸条消息）
- 将消息类型改为**标签形式**展示在每个消息项上
- 统一消息页面的视觉风格与首页保持一致
- 对齐设计元素：渐变光晕背景、毛玻璃效果、圆角规范、颜色体系
- 增强所有消息项的可点击性，确保100%可跳转
- 新增群聊消息数据生成和展示功能
- 完善所有子页面的返回跳转链路

## Impact
- Affected specs: message-center-module (M09)
- Affected code: message-center-preview.html, chat-detail-preview.html, system-message-preview.html, friend-verify-preview.html, forward-select-preview.html, group-members-preview.html

## ADDED Requirements

### Requirement: 视觉风格统一
消息中心所有页面 SHALL 遵循与首页相同的设计语言和视觉风格。

#### Scenario: 背景样式一致
- **WHEN** 用户查看消息中心任何页面
- **THEN** 页面背景 SHALL 使用与首页相同的深紫色基础色(#1E1B38)
- **AND** SHALL 包含相同的渐变光晕装饰效果（粉红色#f1a7c5、青色#a3d9e8、紫色#b39eeb光晕）
- **AND** 光晕位置、大小、透明度和模糊效果 SHALL 与首页一致

#### Scenario: 导航栏样式一致
- **WHEN** 用户查看消息中心的顶部导航栏
- **THEN** 导航栏 SHALL 使用与首页风格协调的渐变背景
- **AND** 圆角、间距、字体大小 SHALL 符合首页的设计规范
- **AND** 搜索框、按钮的交互反馈 SHALL 与首页保持一致的动画时长和缓动函数

#### Scenario: 卡片和容器样式一致
- **WHEN** 用户查看消息列表项或任何卡片组件
- **THEN** 卡片 SHALL 使用与首页功能卡片相同的毛玻璃效果(backdrop-filter: blur)
- **AND** 圆角半径 SHALL 统一为 28px-32px（与首页卡片圆角一致）
- **AND** 边框 SHALL 使用半透明白色(border: 1px solid rgba(255,255,255,0.10))
- **AND** 悬停和点击动画 SHALL 使用 scale 变换（hover: scale 1.02, tap: scale 0.98）

#### Scenario: 颜色体系一致
- **WHEN** 用户查看消息中心任何页面
- **THEN** 主色调 SHALL 使用 #B39EEB（紫罗兰色）
- **AND** 辅助色 SHALL 使用 #F1A7C5（粉红色）、#A3D9E8（青色）
- **AND** 文字颜色 SHALL 遵循白色主文字 + 40%-60%透明度次要文字的规范
- **AND** 所有渐变色 SHALL 使用与首页相同的多色阶渐变（而非简单的双色渐变）

### Requirement: 移除Tab筛选，改用标签形式
消息列表主页 SHALL 移除顶部的5个Tab筛选栏，改为在消息项上使用标签标识类型。

#### Scenario: 标签形式展示消息类型
- **WHEN** 用户查看消息列表主页
- **THEN** 页面顶部 SHALL NOT 显示Tab筛选栏
- **AND** 每个消息项 SHALL 在右上角或左侧显示一个**小标签**
- **AND** 标签文本 SHALL 为消息类型名称（搭搭/活动/好友/系统/传纸条/群聊）
- **AND** 标签样式 SHALL 使用圆角胶囊形状，半透明背景
- **AND** 不同消息类型 SHALL 使用不同颜色的标签以示区分：
  - 搭搭消息: #B39EEB 背景（紫色）
  - 活动消息: #A3D9E8 背景（青色）
  - 好友消息: #F1A7C5 背景（粉色）
  - 系统消息: #FDE0A6 背景（黄色）
  - 传纸条消息: #22D59C 背景（绿色）
  - 群聊消息: #818CF8 背景（靛蓝色）

#### Scenario: 混合消息列表展示
- **WHEN** 用户查看消息列表
- **THEN** 所有类型的消息 SHALL 混合显示在同一个列表中
- **AND** 列表排序规则 SHALL 为：置顶消息 > 有未读消息 > 按最后消息时间降序排列
- **AND** 用户 SHALL 能够通过标签快速识别每条消息的类型

### Requirement: 所有消息项完全可点击
消息列表中的每个消息项 SHALL 都可以被点击，并正确跳转到对应的详情页面。

#### Scenario: 点击搭搭消息/活动消息/好友消息/传纸条消息
- **WHEN** 用户点击搭搭消息、活动消息、好友消息或传纸条消息的消息项
- **THEN** 系统 SHALL 跳转到聊天详情页(chat-detail-preview.html)
- **AND** URL参数或状态 SHALL 传递正确的会话信息（对方头像、昵称、消息类型标签）

#### Scenario: 点击系统消息
- **WHEN** 用户点击系统消息的消息项
- **THEN** 系统 SHALL 跳转到系统消息详情页(system-message-preview.html)

#### Scenario: 点击群聊消息
- **WHEN** 用户点击群聊消息的消息项
- **THEN** 系统 SHALL 跳转到聊天详情页(chat-detail-preview.html)
- **AND** 聊天详情页 SHALL 显示群聊标识（群名称+成员数）
- **AND** 点击成员数 SHALL 可跳转到群成员列表页(group-members-preview.html)

#### Scenario: 100%可点击验证
- **WHEN** 开发者测试消息列表
- **THEN** 列表中的每一个消息项 SHALL 都绑定了点击事件处理器
- **AND** 点击后 SHALL 有明确的页面跳转或状态变化
- **AND** SHALL NOT 存在任何不可点击的死消息项

### Requirement: 群聊消息数据生成与展示
消息中心 SHALL 支持群聊消息的生成和展示。

#### Scenario: 群聊消息模拟数据
- **WHEN** 系统加载消息列表数据
- **THEN** 数据源 SHALL 包含至少3-5个群聊会话
- **AND** 每个群聊会话 SHALL 包含以下字段：
  - id: 唯一标识符
  - type: "group"（标识为群聊类型）
  - groupName: 群名称（如"徒步活动群"、"电影爱好者联盟"）
  - groupAvatar: 群头像（支持多头像拼接或单图标）
  - memberCount: 成员数量（如 8人、23人）
  - lastMessage: 最后一条消息内容
  - lastMessageSender: 最后消息发送者昵称
  - unreadCount: 未读消息数量
  - isPinned: 是否置顶
  - isMuted: 是否免打扰
  - timestamp: 最后消息时间戳
  - members: 群成员列表（用于群成员页展示）

#### Scenario: 群聊消息项UI展示
- **WHEN** 用户查看消息列表中的群聊项
- **THEN** 群聊项 SHALL 显示群头像（圆形或多头像拼接）
- **AND** SHALL 显示群名称 + 成员数（如"徒步活动群 (8人)"）
- **AND** SHALL 显示最后消息摘要（包含发送者昵称："张三: 大家周末去哪里？"）
- **AND** SHALL 显示"群聊"标签（靛蓝色#818CF8背景）
- **AND** SHALL 支持置顶和免打扰标识

### Requirement: 完整的页面跳转链路
消息中心所有页面 SHALL 具备完整的导航跳转能力。

#### Scenario: 消息中心 → 聊天详情 → 返回
- **WHEN** 用户从消息中心点击任意私聊/群聊消息项
- **THEN** 正确跳转到聊天详情页
- **AND** 聊天详情页左上角"返回"按钮 SHALL 可点击
- **AND** 点击返回 SHALL 回到消息中心主页

#### Scenario: 消息中心 → 系统消息详情 → 返回
- **WHEN** 用户点击系统消息项
- **THEN** 跳转到系统消息详情页
- **AND** 返回按钮 SHALL 可正常工作

#### Scenario: 聊天详情 → 群成员列表 → 返回
- **WHEN** 用户在群聊详情页点击成员数
- **THEN** 跳转到群成员列表页
- **AND** 群成员列表页返回按钮 SHALL 可回到聊天详情页

#### Scenario: 底部导航栏跳转
- **WHEN** 用户点击底部导航栏的"首页"/"社友圈"/"消息"/"我的"
- **THEN** 正确跳转到对应页面
- **AND** 当前页面高亮状态 SHALL 正确更新

## MODIFIED Requirements

### Requirement: 消息列表主页全面重构
消息列表主页(message-center-preview.html) SHALL 进行全面重构。
- **布局变更**: 移除Tab栏区域，改为单一混合消息列表
- **背景层**: 添加固定定位的渐变光晕装饰层（3个光晕球，与首页位置和参数一致）
- **容器**: 更新 max-width 为 420px，添加 overflow-hidden 和相对定位
- **导航栏**: 优化渐变色为多色阶版本，调整内边距和圆角，保留搜索功能
- **消息项**: 
  - 添加毛玻璃效果背景
  - 更新圆角为28px
  - 添加半透明边框
  - 右上角添加消息类型标签（6种颜色区分）
  - 绑定点击事件，100%可跳转
  - 悬停/点击动画：scale 1.02 / scale 0.98
- **数据层**: 扩展mock data，新增3-5个群聊会话数据
- **空状态**: 更新为统一的空状态提示（无消息时显示）
- **入场动画**: 添加淡入+上移动画，stagger延迟效果

### Requirement: 聊天详情页样式与功能增强
聊天详情页(chat-detail-preview.html) SHALL 进行样式升级和功能增强。
- **背景层**: 添加渐变光晕背景
- **导航栏**: 样式对齐首页规范
- **群聊模式**: 
  - 当传入type=group时，显示群名称+成员数
  - 成员数可点击→跳转group-members-preview.html
  - 消息气泡显示发送者昵称（群聊场景）
- **气泡样式**: 自己消息主题色渐变，对方消息半透明白灰
- **输入工具栏**: 毛玻璃效果，优化按钮样式
- **面板弹出**: 优化动画曲线和阴影
- **返回跳转**: 确保"←返回"按钮可回到message-center-preview.html

### Requirement: 其他子页面样式对齐
系统消息页、好友验证页、转发选择页、群成员列表页 SHALL 同步进行样式升级，确保视觉一致性，并完善返回跳转链路。

## REMOVED Requirements

### Requirement: 旧版Tab筛选栏
**Reason**: 用户明确要求移除5个Tab筛选，改为标签形式
**Migration**: 
- 删除 TabBar 相关HTML结构和CSS样式
- 删除 Tab切换JavaScript逻辑
- 将消息类型信息整合到每个消息项的标签中
- 合并所有类型的消息为单一混合列表
