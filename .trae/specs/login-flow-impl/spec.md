# 登录注册流程完善 Spec

## Why
根据设计文档，需要完善登录注册模块的完整流程。当用户点击"进入星球"按钮时，默认视为新用户，需要依次完成功能介绍引导页和注册信息填写，完成后才能进入首页。

## What Changes
- 修改登录页面逻辑，点击"进入星球"后判断为新用户
- 实现首次登录引导页（3-4页轮播）
- 实现完善资料页（头像、昵称、性别、生日、兴趣标签）
- 实现页面间跳转逻辑
- 所有动画效果严格遵循 animation-spec.md 规范

## Impact
- 修改文件：login-page.tsx
- 新增文件：onboarding-page.tsx, profile-setup-page.tsx
- 新增预览文件：onboarding-preview.html, profile-setup-preview.html

## ADDED Requirements

### Requirement: 登录页面跳转逻辑
The system SHALL handle user login flow as follows:

#### Scenario: 点击"进入星球"按钮
- **GIVEN** 用户在登录页面
- **WHEN** 用户点击"进入星球"按钮
- **THEN** 系统默认视为新用户
- **AND** 跳转到首次登录引导页

### Requirement: 首次登录引导页
The system SHALL provide an onboarding page with the following features:

#### Scenario: 引导页结构
- **GIVEN** 用户进入引导页
- **THEN** 页面应显示：
  - 跳过按钮（右上角）
  - 功能插画（匹配场景）
  - 标题和描述文字
  - 页码指示器 (1/4)
  - 下一步按钮

#### Scenario: 引导页内容
- **GIVEN** 引导页显示
- **THEN** 4页内容分别为：
  1. 发现志同道合的伙伴 - 通过多维匹配找到最合拍的TA
  2. 分享生活点滴 - 在社友圈记录美好瞬间
  3. 探索身边精彩 - 发现附近的搭友和活动
  4. 开始你的旅程 - 完善资料，开启社交之旅

#### Scenario: 引导页交互
- **GIVEN** 用户在引导页
- **WHEN** 用户点击"下一步"
- **THEN** 切换到下一页引导内容
- **WHEN** 用户在最后一页点击"下一步"
- **THEN** 跳转到完善资料页
- **WHEN** 用户点击"跳过"
- **THEN** 直接跳转到完善资料页
- **WHEN** 用户左右滑动
- **THEN** 切换引导页（支持手势）

### Requirement: 完善资料页
The system SHALL provide a profile setup page with the following features:

#### Scenario: 页面结构
- **GIVEN** 用户进入完善资料页
- **THEN** 页面应显示：
  - 返回按钮（左上角）
  - 跳过按钮（右上角）
  - 进度指示 (1/2)
  - 头像上传区域
  - 昵称输入框
  - 性别选择（男/女/保密）
  - 生日选择（选填）
  - 兴趣标签选择
  - 完成按钮

#### Scenario: 头像上传
- **GIVEN** 用户点击头像区域
- **THEN** 弹出选择菜单：
  - 拍照
  - 从相册选择
- **AND** 支持圆形裁剪预览

#### Scenario: 昵称输入
- **GIVEN** 用户输入昵称
- **THEN** 显示字数统计 (0/20)
- **AND** 限制2-20字，支持中英文及数字
- **AND** 必填项验证

#### Scenario: 性别选择
- **GIVEN** 性别选择区域显示
- **THEN** 提供三个选项：
  - 男（默认选中）
  - 女
  - 保密
- **AND** 单选模式

#### Scenario: 生日选择
- **GIVEN** 用户点击生日区域
- **THEN** 弹出日期选择器
- **AND** 选填项
- **AND** 根据生日自动计算星座

#### Scenario: 兴趣标签
- **GIVEN** 兴趣标签区域显示
- **THEN** 显示预设标签：
  - 音乐、美食、运动、摄影、旅行
  - 电影、阅读、游戏、科技、健身、美妆
- **AND** 支持多选（至少1个，最多10个）
- **AND** 支持自定义输入标签
- **AND** 选中的标签高亮显示

#### Scenario: 完成注册
- **GIVEN** 用户点击"完成"按钮
- **THEN** 验证必填项（头像、昵称、性别）
- **AND** 验证通过后跳转至首页

### Requirement: 动画效果
The system SHALL implement animations following animation-spec.md:

#### Scenario: 引导页动画
- **GIVEN** 引导页切换
- **THEN** 应用横向滑动切换，400ms ease-out
- **AND** 插画淡入 300ms

#### Scenario: 资料页动画
- **GIVEN** 页面元素入场
- **THEN** 应用淡入上移动画
- **AND** 标签选中弹跳 200ms spring

#### Scenario: 页面转场
- **GIVEN** 页面间跳转
- **THEN** 登录→引导：从右侧推入，350ms
- **AND** 引导→资料页：从右侧推入，350ms
- **AND** 资料页→首页：从右侧推入，350ms

## MODIFIED Requirements
无

## REMOVED Requirements
无
