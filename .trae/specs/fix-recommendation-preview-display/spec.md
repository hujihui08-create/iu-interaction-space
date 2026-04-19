# 修复烦恼粉碎机预览页推荐列表不显示问题 Spec

## Why
用户反馈在烦恼粉碎机预览页（worry-crusher-preview.html）中，点击"好吃的"、"好玩的"、"好听的"、"好看的"四大推荐卡片后，没有看到对应的推荐列表内容，只显示了占位符文字说明。虽然 tasks.md 和 checklist.md 显示所有任务都已完成，且实际的数据文件和组件文件都已实现，但预览文件中没有集成这些真实的推荐数据和列表UI。

## What Changes
- **修改** worry-crusher-preview.html：将四大推荐分类的占位页面替换为真实的推荐列表UI
- **集成** 现有的推荐数据（worry-crusher-data.ts中的20+条数据）
- **实现** 四个推荐列表页面的完整UI展示（美食、娱乐、音乐、电影）
- **保持** 点击→进入列表→返回的完整交互流程

## Impact
- 受影响文件：worry-crusher-preview.html（主要修改）
- 数据源：复用已有的 worry-crusher-data.ts 数据结构
- 不影响：其他已实现的 .tsx 组件文件

## ADDED Requirements

### Requirement: 预览页集成真实推荐列表
The system SHALL display actual recommendation lists in the preview page when users click on the four category cards.

#### Scenario: 点击"好吃的"显示美食列表
- **GIVEN** 用户在烦恼粉碎机清除成功后的推荐页面
- **WHEN** 用户点击"好吃的"推荐卡片
- **THEN** 显示美食推荐列表页面（从右侧滑入）
- **AND** 列表包含：封面图、名称、标签、推荐理由、评分
- **AND** 至少显示5条美食推荐数据

#### Scenario: 点击"好玩的"显示娱乐列表
- **GIVEN** 用户在推荐页面
- **WHEN** 用户点击"好玩的"推荐卡片
- **THEN** 显示娱乐活动推荐列表页面
- **AND** 列表包含：活动封面图、名称、类型标签、推荐理由

#### Scenario: 点击"好听的"显示音乐列表
- **GIVEN** 用户在推荐页面
- **WHEN** 用户点击"好听的"推荐卡片
- **THEN** 显示音乐推荐列表页面
- **AND** 列表包含：歌曲封面图、歌曲名、歌手、时长、推荐理由

#### Scenario: 点击"好看的"显示电影列表
- **GIVEN** 用户在推荐页面
- **WHEN** 用户点击"好看的"推荐卡片
- **THEN** 显示电影推荐列表页面（2列网格布局）
- **AND** 列表包含：电影海报、电影名、评分、类型标签

#### Scenario: 推荐列表返回功能
- **GIVEN** 用户在任意推荐列表页面
- **WHEN** 用户点击返回按钮
- **THEN** 返回到四大推荐选项页面
- **AND** 动画为从右侧滑出（350ms）

### Requirement: 推荐列表数据内嵌
The system SHALL embed recommendation data directly in the preview HTML file to ensure it works standalone.

#### Scenario: 数据加载
- **GIVEN** 预览页面加载完成
- **WHEN** 用户进入任意推荐列表
- **THEN** 数据立即显示，无需额外请求
- **AND** 使用与 worry-crusher-data.ts 相同的数据结构

## MODIFIED Requirements

### Requirement: 预览页面完整性
**修改内容**：将占位符说明替换为完整的功能性UI

#### Scenario: UI一致性
- **GIVEN** 预览页面显示推荐列表
- **WHEN** 页面渲染完成
- **THEN** UI风格与整体应用保持一致（渐变背景、圆角卡片、动画效果）
- **AND** 交互体验与正式版本基本一致（点击效果、列表滚动等）

## REMOVED Requirements
无
