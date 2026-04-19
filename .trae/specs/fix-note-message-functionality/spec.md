# 传纸条功能修复 Spec

## Why
当前项目中存在多个版本的传纸条功能实现，包括：
- 旧版纯HTML实现的传纸条发送页 (note-paper-preview.html)
- React组件化的传纸条面板 (social-circle-note-preview.html)
- 独立的传纸条消息列表页 (note-messages-preview.html)

问题包括：
1. 多个页面中的"传纸条"按钮跳转路径不一致或指向错误的页面
2. 传纸条数据结构在不同文件中定义不统一
3. 部分预留的传纸条功能未正确实现或缺少交互逻辑
4. 传纸条发送后的状态反馈和导航流程不完整

需要统一修复所有传纸条相关的功能点，确保用户体验一致性。

## What Changes
- 统一所有页面中"传纸条"按钮的跳转目标为 note-paper-preview.html（保留简单可靠的纯HTML版本作为主入口）
- 修复 social-circle-note-preview.html 中 React 版本的 NotePanel 组件集成问题
- 统一传纸条数据结构，确保 note-messages-preview.html 与 message-center-preview.html 中的数据格式一致
- 修复 encounter-user-profile-preview.html、social-circle-detail-preview.html 等页面中传纸条按钮的交互逻辑
- 完善传纸条发送成功后的跳转和提示流程
- **BREAKING**: 将移除 note-paper-preview.html 中的冗余代码，统一使用标准实现

## Impact
- Affected specs: 消息中心模块、社友圈模块、迹遇模块
- Affected code:
  - note-messages-preview.html (传纸条消息列表)
  - note-paper-preview.html (传纸条发送页)
  - social-circle-note-preview.html (React版传纸条面板)
  - message-center-preview.html (消息中心主页)
  - social-circle-detail-preview.html (社友圈详情页)
  - encounter-user-profile-preview.html (迹遇用户资料页)
  - encounter-feed-preview.html (迹遇动态流)
  - other-user-profile-preview.html (其他用户资料页)
  - song-match-result-preview.html (歌曲匹配结果)
  - movie-quote-result-preview.html (电影台词匹配结果)
  - condition-match-result-preview.html (条件匹配结果)

## ADDED Requirements

### Requirement: 统一传纸条入口跳转
系统 SHALL 确保所有页面中的"传纸条"按钮统一跳转到 `note-paper-preview.html`

#### Scenario: 用户在社友圈详情页点击传纸条按钮
- **WHEN** 用户在 social-circle-detail-preview.html 点击"传纸条"按钮
- **THEN** 页面应跳转到 note-paper-preview.html
- **AND** URL参数应包含来源信息（如 ?from=social-circle&targetUserId=xxx）

#### Scenario: 用户在迹遇资料页点击传纸条按钮
- **WHEN** 用户在 encounter-user-profile-preview.html 点击传纸条按钮
- **THEN** 应弹出传纸条发送界面或跳转到 note-paper-preview.html
- **AND** 发送成功后显示成功提示并可选择查看传纸条消息

### Requirement: 统一传纸条数据结构
系统 SHALL 在所有文件中使用统一的传纸条会话数据结构

#### Scenario: 传纸条消息列表展示
- **WHEN** 用户进入 note-messages-preview.html 或通过 message-center-preview.html?tab=note 查看
- **THEN** 显示的字段应包含：id, type, name(匿名编号), avatar, lastMessage, lastMessageTime, unreadCount, friendStatus(addable/pending/friend), source(M03/M04), sourceLabel

### Requirement: 传纸条发送完整流程
系统 SHALL 提供完整的传纸条发送体验

#### Scenario: 用户发送传纸条成功
- **WHEN** 用户在 note-paper-preview.html 填写内容并点击发送
- **THEN** 显示发送成功动画
- **AND** 提供返回选项（返回上一页/查看传纸条消息）
- **AND** 更新今日剩余发送次数显示

## MODIFIED Requirements

### Requirement: 消息中心传纸条分类视图
修改 message-center-preview.html 中的传纸条数据处理逻辑

- **当前行为**: noteData 字段结构与 note-messages-preview.html 不完全一致
- **修改后**: 统一数据结构，增加 friendStatus、sourceLabel 等字段
- **验证方式**: 通过 ?tab=note 访问消息中心应能正确显示传纸条消息列表

### Requirement: 社友圈动态传纸条按钮
修改 social-circle-detail-preview.html 中的传纸条按钮实现

- **当前行为**: 使用原生 <a> 标签链接到 note-messages-preview.html
- **修改后**: 改为调用 JavaScript 函数打开传纸条面板或跳转到 note-paper-preview.html
- **验证方式**: 点击按钮应有明确的视觉反馈和正确的页面跳转

### Requirement: 迹遇模块传纸条功能
修改 encounter-user-profile-preview.html 和 encounter-feed-preview.html 的传纸条相关代码

- **当前行为**: receivedNotes 字段仅作展示，发送功能可能缺失或不完整
- **修改后**: 完善发送逻辑，确保与主传纸条流程一致
- **验证方式**: 所有传纸条入口都能正常工作并完成完整流程

## REMOVED Requirements

### Requirement: 旧版冗余传纸条实现
**原因**: note-paper-preview.html 和 social-circle-note-preview.html 存在功能重复
**Migration**: 保留 note-paper-preview.html 作为主要发送入口，social-circle-note-preview.html 作为高级组件备选（React版本用于未来增强）
