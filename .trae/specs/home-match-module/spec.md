# M02 首页匹配模块 - 规格文档

> 文档版本: V1.0 | 创建日期: 2026-04-16 | 模块编号: M02

## Why

首页匹配模块是 IU 交互空间社交应用的核心入口模块，承担着用户首次进入应用后的主要交互引导职责。该模块提供多种匹配方式（歌曲匹配、电影台词匹配、条件匹配），帮助用户通过兴趣、情感共鸣和条件筛选发现志同道合的搭友。

## What Changes

- **新增** 歌曲匹配功能：搜索歌词/歌手/歌曲 -> 匹配动画 -> 同频的人列表页
- **新增** 电影台词匹配功能：搜索电影/主演/台词 -> 匹配动画 -> 同频的人列表页
- **新增** 条件匹配功能：多维度筛选（年龄、性别、职业、年薪、地区、星座）-> 搜索结果页
- **新增** 烦恼粉碎机浮动按钮：可拖拽、收起/展开、自动隐藏
- **新增** 社交空间地图入口：展示附近用户头像标记，带呼吸动画
- **新增** 页面转场动画系统：从右侧滑入/滑出
- **新增** 用户卡片组件：展示匹配度、标签、传纸条按钮

## Impact

- 受影响模块：首页 (home-page.tsx)、路由系统 (router.tsx)、导航上下文 (navigation-context.tsx)
- 新增页面：
  - song-match-search-page (歌曲匹配搜索页)
  - song-match-result-page (歌曲匹配-同频的人列表页)
  - movie-quote-search-page (电影台词匹配搜索页)
  - movie-quote-result-page (电影台词匹配-同频的人列表页)
  - condition-match-search-page (条件匹配搜索页)
  - condition-match-result-page (条件匹配结果页)
- 新增预览文件：
  - song-match-search-preview.html
  - song-match-result-preview.html
  - movie-quote-search-preview.html
  - movie-quote-result-preview.html
  - condition-match-search-preview.html
  - condition-match-result-preview.html

## ADDED Requirements

### Requirement: 歌曲匹配功能

**Scenario: 正常流程**
- **GIVEN** 用户在首页
- **WHEN** 点击"歌曲匹配"入口卡片
- **THEN** 进入歌曲匹配搜索页，显示星空背景
- **WHEN** 输入歌词/歌手/歌曲名称并点击"开始匹配"
- **THEN** 播放1.5秒匹配动画（星空加速流动+粒子汇聚）
- **THEN** 直接进入同频的人列表页，顶部显示歌曲信息
- **THEN** 展示匹配用户卡片列表，支持传纸条和个人资料查看

**Scenario: 搜索无结果**
- **WHEN** 输入不存在的关键词
- **THEN** 搜索结果列表为空
- **THEN** "开始匹配"按钮灰色不可点击

### Requirement: 电影台词匹配功能

**Scenario: 正常流程**
- **GIVEN** 用户在首页
- **WHEN** 点击"电影台词"入口卡片
- **THEN** 进入电影台词匹配搜索页，显示星空背景
- **WHEN** 输入电影名称/主演/台词并点击"开始匹配"
- **THEN** 播放1.5秒匹配动画（星空加速流动+胶片卷轴过渡）
- **THEN** 直接进入同频的人列表页，顶部显示电影信息
- **THEN** 展示匹配用户卡片列表，支持喜欢/取消喜欢操作
- **THEN** 支持传纸条和个人资料查看

### Requirement: 条件匹配功能

**Scenario: 正常流程**
- **GIVEN** 用户在首页
- **WHEN** 点击"条件匹配"入口卡片
- **THEN** 进入条件匹配搜索页
- **WHEN** 设置筛选条件（年龄区间、性别、职业、年薪、地区、星座）
- **THEN** 点击"开始搜索"进入搜索结果页
- **THEN** 展示匹配用户列表，支持传纸条和个人资料查看

**Scenario: 未设置搜索条件**
- **WHEN** 未设置任何条件时点击"开始搜索"
- **THEN** 提示"请至少设置一个搜索条件"

### Requirement: 烦恼粉碎机浮动按钮

**Scenario: 正常交互**
- **GIVEN** 用户在首页
- **THEN** 屏幕右下角显示浮动麦克风按钮
- **THEN** 按钮轻微上下浮动（2秒周期，幅度4pt），带呼吸光晕效果
- **WHEN** 点击按钮
- **THEN** 按钮放大至1.2倍+颜色变亮，触发烦恼粉碎机功能
- **WHEN** 长按按钮1秒
- **THEN** 按钮收起到屏幕右侧边缘（变为半圆形小图标）
- **WHEN** 再次点击收起的小图标
- **THEN** 按钮展开恢复完整按钮

**Scenario: 子页面自动隐藏**
- **GIVEN** 用户在匹配结果页或聊天详情页
- **THEN** 烦恼粉碎机按钮自动隐藏
- **WHEN** 返回首页
- **THEN** 按钮重新显示

### Requirement: 社交空间Banner

**Scenario: 正常显示**
- **GIVEN** 用户在首页
- **THEN** 显示社交空间区域（标题"社交空间"+全屏宽度地图组件）
- **THEN** 地图展示附近用户头像标记，带轻微呼吸动画
- **WHEN** 点击Banner
- **THEN** 跳转社交空间页面

### Requirement: 用户卡片组件

**Scenario: 卡片展示**
- **GIVEN** 用户在匹配结果列表页
- **THEN** 显示用户卡片，包含：
  - 用户头像（带在线状态指示器）
  - 用户名
  - 匹配度百分比+渐变进度条
  - 个人简介
  - 标签列表
  - "传纸条"按钮

**Scenario: 卡片交互**
- **WHEN** 点击用户卡片
- **THEN** 卡片按下缩放至0.95
- **THEN** 跳转个人资料页（从右侧滑入，350ms）
- **WHEN** 点击"传纸条"按钮
- **THEN** 跳转至消息-传纸条页面

### Requirement: 页面转场动画

**Scenario: 进入子页面**
- **WHEN** 从首页进入任意匹配页面
- **THEN** 页面从右侧滑入，时长350ms，ease-standard

**Scenario: 返回首页**
- **WHEN** 从子页面返回首页
- **THEN** 当前页面向右滑出，时长300ms

## MODIFIED Requirements

### Requirement: 首页功能卡片交互

**修改内容**: 为所有功能入口卡片添加点击跳转功能
- 歌曲匹配 -> song-match-search-preview.html
- 电影台词 -> movie-quote-search-preview.html
- 条件匹配 -> condition-match-search-preview.html
- 身边人 -> nearby-preview.html
- 迹遇 -> encounter-preview.html

### Requirement: 底部Tab导航

**修改内容**: 完善Tab切换跳转
- 首页 -> home-preview.html
- 社友圈 -> community-preview.html
- 消息 -> message-preview.html
- 我的 -> profile-preview.html

## 技术规范

### 动画技术要求

| 动画类型 | 技术要求 |
|---------|---------|
| 星空背景 | 类星空粒子效果，渐显500ms |
| 匹配跳转 | 星空加速流动+粒子汇聚（歌曲）/胶片卷轴过渡（电影），1.5秒 |
| 同频的人列表页入场 | 从右侧滑入350ms（ease-standard） |
| 卡片入场 | 依次从底部滑入，间隔100ms，spring动画（damping: 0.7） |
| 页面转场 | 进入从右侧滑入350ms，返回右滑出300ms |
| 浮动按钮 | 上下浮动2秒周期，幅度4pt，呼吸光晕效果 |
| Banner呼吸 | 缩放1.0-1.02循环，3秒周期 |
| 喜欢/取消喜欢 | 缩放弹跳1.0->1.3->1.0，300ms |
| 底部选择面板 | 从底部弹入350ms（ease-decelerate），高度占屏幕60% |

### 颜色规范

- 主背景色: #1E1B38
- 渐变起始色: #1C1936 -> #2B2455 -> #16142E
- 卡片渐变: 根据功能类型使用不同渐变
- 主题紫色: #B39EEB
- 主题粉色: #F1A7C5
- 主题蓝色: #A3D9E8
- 主题青色: #22D59C

### 字体规范

- 标题: text-xl font-bold
- 卡片标题: text-lg font-extrabold / text-base font-bold
- 副标题: text-[10px] font-medium tracking-wider
- 正文: text-sm / text-xs
