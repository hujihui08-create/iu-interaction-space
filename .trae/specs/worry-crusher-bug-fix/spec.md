# 烦恼粉碎机Bug修复 Spec

## Why
用户反馈烦恼粉碎机存在两个问题：
1. 推荐页面上方导航栏颜色与页面背景不匹配（显示为深色）
2. 点击四大推荐卡片时没有跳转到对应的列表页面

## What Changes
- 修复导航栏在推荐页面的颜色适配问题
- 修复推荐卡片点击无响应的问题

## Impact
- 受影响文件：worry-crusher-page.tsx、worry-crusher-preview.html
- 依赖：React、Framer Motion

## MODIFIED Requirements

### Requirement: 导航栏颜色适配
The system SHALL adapt the navigation bar style based on the current page background.

#### Scenario: 推荐页面导航栏
- **GIVEN** 用户在推荐页面（recommendations）
- **WHEN** 页面显示时
- **THEN** 导航栏背景与页面暖色调背景协调
- **AND** 返回按钮和关闭按钮使用适配的颜色

### Requirement: 推荐卡片点击跳转
The system SHALL navigate to the corresponding recommendation list when a card is clicked.

#### Scenario: 点击推荐卡片
- **GIVEN** 用户看到四大推荐卡片
- **WHEN** 点击任意卡片（好吃的/好玩的/好听的/好看的）
- **THEN** 跳转到对应的推荐列表页面
- **AND** 导航动画流畅

## REMOVED Requirements
无
