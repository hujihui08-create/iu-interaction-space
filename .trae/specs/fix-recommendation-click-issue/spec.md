# 修复烦恼粉碎机推荐卡片点击无响应 Spec

## Why
用户反馈烦恼粉碎机推荐页面已实现，但点击"好吃的"、"好玩的"、"好看的"、"好听的"四个推荐卡片时没有任何反应。之前的 bug fix spec (worry-crusher-bug-fix) 显示已修复，但问题依然存在，需要进行深入排查和彻底修复。

## What Changes
- 排查并修复推荐卡片点击事件无响应的问题
- 确保 categoryPage 状态正确更新
- 确保子页面正确渲染和显示
- 验证完整的点击→显示子页面→返回流程

## Impact
- 受影响文件：worry-crusher-preview.html
- 影响功能：四大推荐卡片的交互功能
- 用户影响：无法从推荐页面进入具体的推荐列表

## ADDED Requirements

### Requirement: 推荐卡片点击响应
The system SHALL respond immediately when user clicks on any recommendation card.

#### Scenario: 点击任意推荐卡片
- **GIVEN** 用户在烦恼粉碎机推荐页面
- **WHEN** 点击任意推荐卡片（好吃的/好玩的/好听的/好看的）
- **THEN** 卡片触发缩放动画（whileTap效果）
- **AND** categoryPage 状态立即更新为对应的分类值
- **AND** 显示对应的全屏子页面

#### Scenario: 子页面显示验证
- **GIVEN** 用户已点击推荐卡片
- **WHEN** categoryPage 状态被设置
- **THEN** 全屏子页面覆盖在推荐页面上方（z-index: 100）
- **AND** 显示返回按钮和对应的标题
- **AND** 显示占位内容说明文字

#### Scenario: 返回推荐页面
- **GIVEN** 用户在推荐子页面
- **WHEN** 点击返回按钮
- **THEN** categoryPage 状态重置为 null
- **AND** 子页面关闭，回到推荐页面
- **AND** 推荐页面的四个卡片正常显示

## MODIFIED Requirements

### Requirement: RecommendationCard 组件事件处理
The RecommendationCard component SHALL correctly handle click events and propagate them to parent component.

#### Scenario: 事件冒泡和处理
- **GIVEN** RecommendationCard 组件接收到 onClick 属性
- **WHEN** 用户点击卡片
- **THEN** handleClick 函数被调用
- **AND** 阻止默认行为和事件冒泡
- **AND** 调用传入的 onClick 回调函数

## REMOVED Requirements
无
