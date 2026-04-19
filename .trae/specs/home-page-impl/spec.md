# 首页页面实现 Spec

## Why
根据 IU 交互空间设计文档和动画规范，需要实现首页（M02 首页匹配模块），作为应用的核心入口，提供多种匹配方式（歌曲匹配、电影台词匹配、条件匹配），帮助用户发现志同道合的搭友。

## What Changes
- 实现首页主界面，包含功能卡片网格布局
- 实现社交空间地图组件
- 实现烦恼粉碎机浮动按钮
- 实现底部导航栏
- 所有动画效果严格遵循 animation-spec.md 规范

## Impact
- 新增页面：首页主界面
- 依赖：React + TypeScript + Tailwind CSS + Framer Motion
- 复用登录页面的动画配置常量

## ADDED Requirements

### Requirement: 首页主界面
The system SHALL provide a home page with the following features:

#### Scenario: 页面布局
- **GIVEN** 用户进入首页
- **THEN** 页面应显示：
  - 页面标题 "IU空间"
  - 功能卡片网格（2列不对称布局）
    - 歌曲匹配（大卡片，占2行）
    - 电影台词（小卡片）
    - 条件匹配（小卡片）
    - 身边人（小卡片）
    - 迹遇（小卡片）
  - 社交空间地图区域
  - 烦恼粉碎机浮动按钮
  - 底部导航栏（首页、社友圈、消息、我的）

#### Scenario: 功能卡片样式
- **GIVEN** 功能卡片显示
- **THEN** 每张卡片应有：
  - 渐变背景色（根据功能不同）
  - 毛玻璃效果（backdrop-blur）
  - 圆角 28px
  - 标题和英文副标题
  - 图标（右下角或右上角）
  - 悬停效果：scale 1.02, y: -4

#### Scenario: 社交空间地图
- **GIVEN** 社交空间区域显示
- **THEN** 应有：
  - 地图网格背景
  - 中心定位标记（带呼吸动画）
  - 周围用户头像（浮动动画）
  - 在线状态指示器
  - "附近 128 人"标签

#### Scenario: 烦恼粉碎机浮动按钮
- **GIVEN** 页面显示
- **THEN** 浮动按钮应有：
  - 固定在右下角
  - 渐变背景（粉色到紫色）
  - 呼吸光晕效果
  - 旋转装饰（星星）
  - 悬停放大效果

#### Scenario: 底部导航栏
- **GIVEN** 底部导航显示
- **THEN** 应有：
  - 4个导航项：首页、社友圈、消息、我的
  - 毛玻璃背景
  - 圆角顶部 32px
  - 激活状态指示器（小圆点）
  - 消息角标（未读数量）

### Requirement: 动画效果
The system SHALL implement animations following animation-spec.md:

#### Scenario: 入场动画
- **GIVEN** 页面加载
- **THEN** 元素应按顺序入场：
  - 标题：淡入上移，duration 0.5s
  - 功能卡片：淡入上移，delay 0.1s
  - 社交空间：淡入上移，delay 0.2s
  - 浮动按钮：缩放淡入，delay 0.5s

#### Scenario: 卡片悬停动画
- **GIVEN** 用户悬停在卡片上
- **THEN** 应用 whileHover: { scale: 1.02, y: -4 }

#### Scenario: 导航切换动画
- **GIVEN** 用户点击导航项
- **THEN** 激活指示器使用 layoutId 平滑过渡

#### Scenario: 地图动画
- **GIVEN** 地图区域显示
- **THEN** 应有：
  - 中心标记呼吸动画（scale 1-1.2，2秒周期）
  - 用户头像浮动动画（y: [0, -5, 0]，3秒周期）
  - 头像依次入场（stagger 0.1s）

#### Scenario: 浮动按钮动画
- **GIVEN** 浮动按钮显示
- **THEN** 应有：
  - 轻微上下浮动（2秒周期，幅度4px）
  - 呼吸光晕效果
  - 装饰星星旋转（10秒周期）

## MODIFIED Requirements
无

## REMOVED Requirements
无
