# 全局真实头像替换与用户资料页访问修复 Spec

## Why
当前系统中仍有大量页面使用 DiceBear API 生成的卡通/模拟头像，与之前 spec 中要求的真实头像不一致；同时多个页面的用户头像点击后无法正确跳转到他人个人资料页，导致用户体验受损。

## What Changes
- **全局头像替换**:将所有页面中的 DiceBear API 卡通头像替换为真实图片路径或使用统一的头像资源管理方案
- **资料页跳转修复**:修复所有页面中头像点击无法进入他人个人资料页的问题
- **统一头像管理**:建立一致的头像资源管理和显示机制
- **资料页功能增强**:在他人个人资料页中添加"传纸条"和"送礼物"交互功能

## Impact
- Affected specs: add-b-end-activities-and-real-avatars(需补充完善), social-circle-module, encounter-module, nearby-module, home-page-impl, personal-center-module, social-space-module, worry-crusher-module, message-center-module
- Affected code: 几乎所有包含用户头像展示的 HTML 和 TSX 文件

## ADDED Requirements

### Requirement: 全局真实头像替换
系统 SHALL 在所有页面中使用真实头像图片替代 DiceBear API 生成的卡通头像:
- 使用本地图片资源 (./images/avatars/ 目录)
- 或使用外部真实头像 URL
- 统一头像加载失败时的 fallback 处理方案

#### Scenario: 头像显示一致性
- **WHEN** 用户浏览任意页面
- **THEN** 所有用户头像 SHALL 显示为真实照片而非卡通图像

#### Scenario: 头像资源管理
- **WHEN** 系统需要显示用户头像
- **THEN** 系统 SHALL 从统一的位置获取头像资源,确保同一用户在不同页面显示相同的头像

### Requirement: 用户资料页可访问性
系统 SHALL 支持从任意页面通过点击用户头像进入该用户的个人资料页:
- 点击头像触发导航到 other-user-profile-preview.html 或 third-party-profile-page.tsx
- 正确传递 userId 参数
- 确保目标页面能正确接收并显示对应用户信息

#### Scenario: 从消息列表进入资料页
- **WHEN** 用户在搭搭消息列表中点击某用户的头像
- **THEN** 系统 SHALL 跳转到该用户的个人资料页并显示完整信息

#### Scenario: 从社交圈进入资料页
- **WHEN** 用户在社交圈详情页点击帖子作者或评论者的头像
- **THEN** 系统 SHALL 跳转到该用户的个人资料页

#### Scenario: 从遇见模块进入资料页
- **WHEN** 用户在遇见/附近/匹配结果页面点击其他用户头像
- **THEN** 系统 SHALL 跳转到该用户的个人资料页

#### Scenario: 从活动详情进入资料页
- **WHEN** 用户在活动详情页点击参与者头像
- **THEN** 系统 SHALL 跳转到该参与者的个人资料页

#### Scenario: 从关注/好友列表进入资料页
- **WHEN** 用户在关注列表或好友列表中点击某用户头像
- **THEN** 系统 SHALL 跳转到该用户的个人资料页

### Requirement: 头像组件标准化
系统 SHALL 提供标准化的头像组件或工具函数:
- 统一的头像渲染逻辑
- 统一的点击事件处理
- 统一的错误处理(fallback)

### Requirement: 他人资料页传纸条功能
他人个人资料页 SHALL 提供"传纸条"功能,允许用户向该用户发送匿名或实名消息:
- 在资料页底部或操作区域显示"传纸条"按钮
- 点击后弹出纸条编辑界面(可使用 NoteModal 组件)
- 支持输入文字内容(限制字数)
- 可选择是否匿名发送
- 发送成功后显示反馈提示
- 纸条消息记录可在消息中心的"纸条消息"中查看

#### Scenario: 传纸条成功
- **WHEN** 用户在他人资料页点击"传纸条"按钮并完成编辑发送
- **THEN** 系统 SHALL 成功发送纸条并显示成功提示

#### Scenario: 查看收到的纸条
- **WHEN** 用户进入消息中心查看纸条消息
- **THEN** 系统 SHALL 显示收到的时间、内容、发送者信息(若非匿名)

### Requirement: 他人资料页送礼物功能
他人个人资料页 SHALL 提供"送礼物"功能,允许用户向该用户赠送虚拟礼物:
- 在资料页底部或操作区域显示"送礼物"按钮
- 点击后打开礼物选择面板(可复用虚拟礼物面板组件)
- 展示多种虚拟礼物选项(带价格和动画效果)
- 用户选择礼物后确认赠送
- 赠送成功后在页面展示动画效果和提示
- 礼物记录可在个人中心查看

#### Scenario: 送礼物成功
- **WHEN** 用户在他人资料页点击"送礼物",选择礼物并确认
- **THEN** 系统 SHALL 处理赠送流程,展示动画效果,并记录交易

#### Scenario: 礼物面板展示
- **WHEN** 用户点击"送礼物"按钮
- **THEN** 系统 SHALL 弹出精美的礼物选择面板,包含多种礼物选项

## MODIFIED Requirements

### Requirement: 现有页面头像更新
以下文件中的头像代码 SHALL 进行修改:
1. **社交圈模块**: social-circle-detail-page.tsx, social-circle-detail-preview.html, social-circle-publish-preview.html, social-circle-search-page.tsx, social-circle-comment-preview.html
2. **遇见模块**: encounter-user-profile-preview.html, encounter-preview.html, encounter-feed-preview.html, encounter-feed-page.tsx, encounter-home-page.tsx
3. **匹配模块**: movie-quote-result-preview.html, movie-quote-result-page.tsx, song-match-result-preview.html, song-match-result-page.tsx, condition-match-result-preview.html, condition-match-result-page.tsx
4. **附近模块**: nearby-page.tsx, nearby-result-preview.html, nearby-result-page.tsx, nearby-search-page.tsx, nearby-preview.html
5. **首页**: home-page.tsx, home-preview.html
6. **个人中心**: personal-center-preview.html, profile-setup-page.tsx, profile-setup-preview.html
7. **社交空间**: social-space-*.tsx, social-space-*-preview.html (约20个文件)
8. **消息中心**: dada-messages-preview.html, MessageCenterPage.tsx, chat-detail-preview.html, friend-list-preview.html, friend-messages-preview.html
9. **社区**: community-page.tsx, community-preview.html
10. **访客记录**: visitor-record-preview.html
11. **关注列表**: follow-list-preview.html
12. **组件层**: components/UserCard.tsx, social-space-avatar-fallback.tsx, home-page.tsx

### Requirement: 头像点击事件增强
所有头像元素 SHALL 添加正确的点击事件处理:
- 添加 cursor: pointer 样式提示可点击
- 实现 onClick 或 onclick 事件处理器
- 使用 event.stopPropagation() 防止事件冒泡
- 构建正确的目标 URL (other-user-profile-preview.html?userId=xxx 或 /third-party-profile?userId=xxx)

## REMOVED Requirements
无
