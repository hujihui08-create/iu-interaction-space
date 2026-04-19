# 登录注册模块完整实现 Spec

## Why
根据设计文档，需要完整实现 M01 登录注册模块的所有页面功能，包括登录页面、密码找回、手机号绑定、第三方登录完善资料、用户协议弹窗、权限申请弹窗、账号注销等所有功能页面。

## What Changes
- 完善现有登录页面功能（添加忘记密码跳转）
- 实现密码找回页面
- 实现手机号绑定页面（第三方登录）
- 实现第三方登录完善资料流程（4步骤）
- 实现用户协议弹窗
- 实现权限申请弹窗
- 实现账号注销页面
- 所有动画效果严格遵循 animation-spec.md 规范

## Impact
- 修改文件：login-page.tsx, onboarding-page.tsx, profile-setup-page.tsx
- 新增文件：forgot-password-page.tsx, phone-bind-page.tsx, third-party-profile-page.tsx, agreement-modal.tsx, permission-modal.tsx, account-delete-page.tsx
- 新增预览文件：forgot-password-preview.html, phone-bind-preview.html, third-party-profile-preview.html, agreement-modal-preview.html, permission-modal-preview.html, account-delete-preview.html

## ADDED Requirements

### Requirement: 登录页面完善
The system SHALL enhance the login page with:

#### Scenario: 忘记密码链接
- **GIVEN** 用户在密码登录模式
- **THEN** 显示"忘记密码？"链接
- **WHEN** 用户点击链接
- **THEN** 跳转到密码找回页面

### Requirement: 密码找回页面
The system SHALL provide a forgot password page with:

#### Scenario: 页面结构
- **GIVEN** 用户进入密码找回页面
- **THEN** 页面应显示：
  - 返回按钮（左上角）
  - 页面标题"找回密码"
  - 手机号输入框
  - 验证码输入框（带获取验证码按钮）
  - 新密码输入框（带密码可见性切换）
  - 密码强度指示器
  - 确认密码输入框
  - 重置密码按钮

#### Scenario: 密码强度检测
- **GIVEN** 用户输入新密码
- **THEN** 实时显示密码强度（弱/中/强）
- **AND** 使用颜色指示（红/黄/绿）

#### Scenario: 表单验证
- **GIVEN** 用户点击重置密码
- **THEN** 验证：
  - 手机号11位
  - 验证码6位
  - 密码8-20位
  - 两次密码一致

### Requirement: 手机号绑定页面
The system SHALL provide a phone bind page for third-party login with:

#### Scenario: 页面结构
- **GIVEN** 第三方登录用户未绑定手机号
- **THEN** 页面应显示：
  - 返回按钮
  - 页面标题"绑定手机号"
  - 手机号输入框
  - 验证码输入框（带获取验证码按钮）
  - 绑定按钮
  - 提示文字"绑定手机号以保障账号安全"

### Requirement: 第三方登录完善资料流程
The system SHALL provide a 4-step profile completion flow for third-party login:

#### Scenario: 步骤1 - 填写昵称
- **GIVEN** 用户进入步骤1
- **THEN** 显示：
  - 进度指示器 (● ○ ○ ○) 1/4
  - 标题"填写昵称"
  - 昵称输入框（带字数统计 0/20）
  - 下一步按钮

#### Scenario: 步骤2 - 选择头像
- **GIVEN** 用户进入步骤2
- **THEN** 显示：
  - 进度指示器 (● ● ○ ○) 2/4
  - 标题"选择头像"
  - 头像预览区域（默认显示第三方头像）
  - 拍照/相册选择按钮
  - 下一步按钮

#### Scenario: 步骤3 - 兴趣标签
- **GIVEN** 用户进入步骤3
- **THEN** 显示：
  - 进度指示器 (● ● ● ○) 3/4
  - 标题"兴趣标签"
  - 预设标签网格（12个标签）
  - 自定义标签输入
  - 已选数量显示 (1/10)
  - 下一步按钮

#### Scenario: 步骤4 - 完善资料
- **GIVEN** 用户进入步骤4
- **THEN** 显示：
  - 进度指示器 (● ● ● ○) 4/4
  - 标题"完善资料"
  - 性别选择（男/女/保密）
  - 生日选择（选填）
  - 星座自动计算
  - 完成按钮

#### Scenario: 步骤切换动画
- **GIVEN** 用户切换步骤
- **THEN** 应用横向滑动切换动画（400ms ease-out）
- **AND** 进度指示器平滑过渡（300ms）

### Requirement: 用户协议弹窗
The system SHALL provide an agreement modal with:

#### Scenario: 弹窗内容
- **GIVEN** 弹窗显示
- **THEN** 显示：
  - 标题"用户协议与隐私政策"
  - 协议内容滚动区域
  - 用户协议勾选框（带链接）
  - 隐私政策勾选框（带链接）
  - "不同意"按钮
  - "同意并继续"按钮

#### Scenario: 交互逻辑
- **GIVEN** 用户未勾选协议
- **THEN** "同意并继续"按钮禁用
- **WHEN** 用户点击"不同意"
- **THEN** 退出应用

### Requirement: 权限申请弹窗
The system SHALL provide permission modals with:

#### Scenario: 权限类型
- **GIVEN** 应用需要权限
- **THEN** 显示对应权限弹窗：
  - 位置权限（定位图标）
  - 相机权限（相机图标）
  - 麦克风权限（麦克风图标）
  - 相册权限（相册图标）

#### Scenario: 弹窗结构
- **GIVEN** 权限弹窗显示
- **THEN** 显示：
  - 权限图标
  - 权限名称
  - 权限用途说明
  - "拒绝"按钮（描边样式）
  - "允许"按钮（主题色填充）

### Requirement: 账号注销页面
The system SHALL provide an account deletion page with:

#### Scenario: 页面结构
- **GIVEN** 用户进入账号注销页面
- **THEN** 页面应显示：
  - 返回按钮
  - 页面标题"账号注销"
  - 注销原因选择（单选）
    - 不再使用该应用
    - 隐私担忧
    - 安全问题
    - 其他
  - 注销后果警告区域
  - 确认文字输入框（输入"确认注销"）
  - 注销账号按钮（红色样式）

#### Scenario: 警告区域
- **GIVEN** 警告区域显示
- **THEN** 显示注销后果说明：
  - 15天冷静期说明
  - 数据删除列表（个人资料、好友关系、聊天记录等）
  - 冷静期内可取消注销

#### Scenario: 注销验证
- **GIVEN** 用户点击注销按钮
- **THEN** 验证：
  - 已选择注销原因
  - 已输入"确认注销"
- **AND** 验证通过后执行注销

## MODIFIED Requirements
无

## REMOVED Requirements
无
