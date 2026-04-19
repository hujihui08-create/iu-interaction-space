# 模块间关联与页面连接规范 Spec

## Why
目前开发的登录注册模块(M01)和首页模块(M02)是相互独立的页面，缺乏统一的页面路由管理和模块间跳转逻辑。需要建立一套完整的页面导航系统，确保：
1. 已开发页面之间能够正确跳转
2. 新功能开发时自动继承页面连接能力
3. 符合产品架构图中的模块依赖关系

## What Changes
- 建立统一的路由导航系统
- 实现页面间的状态传递（如新用户标记、登录状态等）
- 完善所有页面的跳转逻辑（返回、下一步、跳过等）
- 建立模块间的数据流连接
- 为新功能开发提供可复用的导航组件和hooks

## Impact
- 新增文件：router.tsx, navigation-context.tsx, useNavigation.ts
- 修改文件：所有已开发的页面组件
- 新增工具：页面跳转守卫、状态管理
- 依赖：React Router 或自定义路由方案

## ADDED Requirements

### Requirement: 统一路由系统
The system SHALL provide a unified routing system for page navigation:

#### Scenario: 路由配置
- **GIVEN** 应用启动
- **THEN** 路由系统应包含以下路由映射：
  - `/login` → 登录页
  - `/onboarding` → 首次登录引导页
  - `/profile-setup` → 完善资料页
  - `/home` → 首页
  - `/forgot-password` → 密码找回页
  - `/phone-bind` → 手机号绑定页
  - `/third-party-profile` → 第三方登录完善资料页
  - `/account-delete` → 账号注销页
  - `/community` → 社友圈页
  - `/message` → 消息页
  - `/profile` → 个人中心页

#### Scenario: 路由守卫
- **GIVEN** 用户访问需要登录的页面
- **WHEN** 用户未登录
- **THEN** 自动重定向到登录页
- **AND** 记录目标页面，登录成功后自动跳转

#### Scenario: 新用户流程守卫
- **GIVEN** 新用户完成登录
- **WHEN** 用户未完善资料
- **THEN** 强制跳转到完善资料页
- **AND** 阻止访问其他页面直到资料完善

### Requirement: 页面间状态传递
The system SHALL support state passing between pages:

#### Scenario: 登录状态传递
- **GIVEN** 用户在登录页点击"进入星球"
- **WHEN** 登录成功
- **THEN** 将用户状态（是否新用户、token等）传递到下一页
- **AND** 新用户进入引导页，老用户直接进入首页

#### Scenario: 第三方登录信息传递
- **GIVEN** 用户使用第三方登录
- **WHEN** 跳转到完善资料页
- **THEN** 传递第三方平台信息（头像、昵称等）
- **AND** 预填充到资料表单中

#### Scenario: 返回状态保持
- **GIVEN** 用户从页面A跳转到页面B
- **WHEN** 用户从页面B返回
- **THEN** 恢复页面A的状态（如表单输入、滚动位置等）

### Requirement: 页面跳转逻辑完善
The system SHALL implement complete navigation logic for all pages:

#### Scenario: 登录页跳转逻辑
- **GIVEN** 用户在登录页
- **WHEN** 点击"进入星球"按钮
- **AND** 验证通过
- **THEN** 新用户 → 跳转到 `/onboarding`
- **AND** 老用户 → 跳转到 `/home`

- **GIVEN** 用户在登录页
- **WHEN** 点击"忘记密码？"
- **THEN** 跳转到 `/forgot-password`

- **GIVEN** 用户在登录页
- **WHEN** 点击第三方登录（微信/QQ/微博）
- **AND** 首次登录
- **THEN** 跳转到 `/phone-bind`

#### Scenario: 引导页跳转逻辑
- **GIVEN** 用户在引导页
- **WHEN** 点击"跳过"或完成所有引导页
- **THEN** 跳转到 `/profile-setup`

- **GIVEN** 用户在引导页
- **WHEN** 点击"返回"
- **THEN** 返回 `/login`

#### Scenario: 完善资料页跳转逻辑
- **GIVEN** 用户在完善资料页
- **WHEN** 点击"完成"按钮
- **AND** 验证通过
- **THEN** 跳转到 `/home`

- **GIVEN** 用户在完善资料页
- **WHEN** 点击"跳过"（如有）
- **THEN** 跳转到 `/home`

- **GIVEN** 用户在完善资料页
- **WHEN** 点击"返回"
- **THEN** 返回 `/onboarding`

#### Scenario: 首页跳转逻辑
- **GIVEN** 用户在首页
- **WHEN** 点击功能卡片
- **THEN** 根据卡片类型跳转：
  - 歌曲匹配 → `/song-match`
  - 电影台词 → `/movie-quote`
  - 条件匹配 → `/condition-match`
  - 身边人 → `/nearby`
  - 迹遇 → `/encounter`

- **GIVEN** 用户在首页
- **WHEN** 点击底部导航
- **THEN** 根据导航项跳转：
  - 首页 → `/home`（当前页）
  - 社友圈 → `/community`
  - 消息 → `/message`
  - 我的 → `/profile`

- **GIVEN** 用户在首页
- **WHEN** 点击烦恼粉碎机浮动按钮
- **THEN** 跳转到 `/worry-crusher`

- **GIVEN** 用户在首页
- **WHEN** 点击社交空间地图区域
- **THEN** 跳转到 `/social-space`

#### Scenario: 密码找回页跳转逻辑
- **GIVEN** 用户在密码找回页
- **WHEN** 点击"返回"
- **THEN** 返回 `/login`

- **GIVEN** 用户在密码找回页
- **WHEN** 密码重置成功
- **THEN** 自动返回 `/login`

#### Scenario: 手机号绑定页跳转逻辑
- **GIVEN** 用户在手机号绑定页
- **WHEN** 绑定成功
- **THEN** 跳转到 `/third-party-profile`

- **GIVEN** 用户在手机号绑定页
- **WHEN** 点击"返回"
- **THEN** 返回 `/login`

### Requirement: 导航组件复用
The system SHALL provide reusable navigation components:

#### Scenario: 底部导航栏组件
- **GIVEN** 页面需要底部导航
- **THEN** 使用统一的 `<BottomNav />` 组件
- **AND** 自动高亮当前页
- **AND** 支持未读消息角标
- **AND** 支持自定义点击事件

#### Scenario: 顶部导航栏组件
- **GIVEN** 页面需要顶部导航
- **THEN** 使用统一的 `<TopNav />` 组件
- **AND** 支持返回按钮
- **AND** 支持标题自定义
- **AND** 支持右侧操作按钮

#### Scenario: 页面过渡动画
- **GIVEN** 页面间跳转
- **THEN** 应用统一的过渡动画：
  - 前进：从右侧推入，350ms
  - 后退：从左侧推出，350ms
  - 模态框：从底部上滑，300ms

### Requirement: 新功能自动连接
The system SHALL automatically connect new features to existing pages:

#### Scenario: 新页面注册
- **GIVEN** 开发新页面
- **WHEN** 在路由配置中添加新路由
- **THEN** 自动继承导航守卫
- **AND** 自动支持状态传递

#### Scenario: 新功能卡片
- **GIVEN** 在首页添加新功能卡片
- **WHEN** 配置卡片的路由路径
- **THEN** 自动支持点击跳转
- **AND** 自动应用卡片悬停动画

#### Scenario: 新底部导航项
- **GIVEN** 添加新的底部导航项
- **WHEN** 配置导航项的路由和图标
- **THEN** 自动参与导航栏布局
- **AND** 自动支持激活状态切换

## MODIFIED Requirements

### Requirement: 现有页面改造
The following pages SHALL be modified to support the navigation system:

#### Scenario: LoginPage 改造
- 添加 `onLoginSuccess` 回调属性
- 添加 `isNewUser` 状态判断
- 修改"进入星球"按钮跳转逻辑
- 添加"忘记密码"链接跳转

#### Scenario: OnboardingPage 改造
- 添加 `onComplete` 和 `onSkip` 回调属性
- 添加 `onBack` 回调属性
- 修改按钮跳转逻辑

#### Scenario: ProfileSetupPage 改造
- 添加 `onComplete` 和 `onBack` 回调属性
- 修改"完成"按钮跳转逻辑
- 支持接收第三方登录信息

#### Scenario: HomePage 改造
- 添加功能卡片点击跳转
- 添加底部导航跳转
- 添加烦恼粉碎机按钮跳转
- 添加社交空间地图跳转

## REMOVED Requirements
无

## 模块依赖关系图

```
M01 登录注册模块
├── 登录页 (login-page.tsx)
│   ├── → /onboarding (新用户)
│   ├── → /home (老用户)
│   ├── → /forgot-password (忘记密码)
│   └── → /phone-bind (第三方登录)
│
├── 引导页 (onboarding-page.tsx)
│   ├── → /profile-setup (完成/跳过)
│   └── → /login (返回)
│
├── 完善资料页 (profile-setup-page.tsx)
│   ├── → /home (完成)
│   └── → /onboarding (返回)
│
├── 密码找回页 (forgot-password-page.tsx)
│   └── → /login (返回/完成)
│
├── 手机号绑定页 (phone-bind-page.tsx)
│   ├── → /third-party-profile (完成)
│   └── → /login (返回)
│
└── 第三方完善资料页 (third-party-profile-page.tsx)
    ├── → /home (完成)
    └── → /phone-bind (返回)

M02 首页匹配模块
├── 首页 (home-page.tsx)
│   ├── 功能卡片 → /song-match, /movie-quote, /condition-match, /nearby, /encounter
│   ├── 底部导航 → /home, /community, /message, /profile
│   ├── 烦恼粉碎机 → /worry-crusher
│   └── 社交空间 → /social-space
```

## 路由配置示例

```typescript
// router.tsx
const routes = [
  { path: '/login', component: LoginPage, public: true },
  { path: '/onboarding', component: OnboardingPage, requireNewUser: true },
  { path: '/profile-setup', component: ProfileSetupPage, requireNewUser: true },
  { path: '/home', component: HomePage, requireAuth: true },
  { path: '/forgot-password', component: ForgotPasswordPage, public: true },
  { path: '/phone-bind', component: PhoneBindPage, requireThirdParty: true },
  { path: '/third-party-profile', component: ThirdPartyProfilePage, requireThirdParty: true },
  { path: '/account-delete', component: AccountDeletePage, requireAuth: true },
  { path: '/community', component: CommunityPage, requireAuth: true },
  { path: '/message', component: MessagePage, requireAuth: true },
  { path: '/profile', component: ProfilePage, requireAuth: true },
];
```
