# Tasks

- [ ] Task 1: 创建路由系统核心文件
  - [ ] SubTask 1.1: 创建 router.tsx 路由配置文件
  - [ ] SubTask 1.2: 创建 navigation-context.tsx 导航上下文
  - [ ] SubTask 1.3: 创建 useNavigation.ts 自定义Hook
  - [ ] SubTask 1.4: 创建 route-guard.tsx 路由守卫组件

- [ ] Task 2: 创建可复用导航组件
  - [ ] SubTask 2.1: 创建 BottomNav.tsx 底部导航栏组件
  - [ ] SubTask 2.2: 创建 TopNav.tsx 顶部导航栏组件
  - [ ] SubTask 2.3: 创建 PageTransition.tsx 页面过渡动画组件
  - [ ] SubTask 2.4: 创建 NavigationProvider.tsx 导航提供者组件

- [ ] Task 3: 改造登录页 (login-page.tsx)
  - [ ] SubTask 3.1: 添加 onLoginSuccess 回调属性
  - [ ] SubTask 3.2: 添加 isNewUser 状态判断逻辑
  - [ ] SubTask 3.3: 修改"进入星球"按钮跳转逻辑（区分新老用户）
  - [ ] SubTask 3.4: 添加"忘记密码"链接跳转到 forgot-password
  - [ ] SubTask 3.5: 添加第三方登录跳转逻辑到 phone-bind
  - [ ] SubTask 3.6: 更新 login-preview.html 测试跳转

- [ ] Task 4: 改造引导页 (onboarding-page.tsx)
  - [ ] SubTask 4.1: 添加 onComplete 回调属性
  - [ ] SubTask 4.2: 添加 onSkip 回调属性
  - [ ] SubTask 4.3: 添加 onBack 回调属性
  - [ ] SubTask 4.4: 修改"下一步"按钮跳转逻辑到 profile-setup
  - [ ] SubTask 4.5: 修改"跳过"按钮跳转逻辑到 profile-setup
  - [ ] SubTask 4.6: 修改"返回"按钮跳转逻辑到 login
  - [ ] SubTask 4.7: 更新 onboarding-preview.html 测试跳转

- [ ] Task 5: 改造完善资料页 (profile-setup-page.tsx)
  - [ ] SubTask 5.1: 添加 onComplete 回调属性
  - [ ] SubTask 5.2: 添加 onBack 回调属性
  - [ ] SubTask 5.3: 添加 thirdPartyInfo 属性接收第三方信息
  - [ ] SubTask 5.4: 修改"完成"按钮跳转逻辑到 home
  - [ ] SubTask 5.5: 修改"返回"按钮跳转逻辑到 onboarding
  - [ ] SubTask 5.6: 预填充第三方登录信息（头像、昵称）
  - [ ] SubTask 5.7: 更新 profile-setup-preview.html 测试跳转

- [ ] Task 6: 改造首页 (home-page.tsx)
  - [ ] SubTask 6.1: 添加功能卡片点击跳转逻辑
    - [ ] 歌曲匹配 → song-match 页面
    - [ ] 电影台词 → movie-quote 页面
    - [ ] 条件匹配 → condition-match 页面
    - [ ] 身边人 → nearby 页面
    - [ ] 迹遇 → encounter 页面
  - [ ] SubTask 6.2: 修改底部导航跳转逻辑
    - [ ] 首页 → home（当前页）
    - [ ] 社友圈 → community
    - [ ] 消息 → message
    - [ ] 我的 → profile
  - [ ] SubTask 6.3: 添加烦恼粉碎机按钮跳转逻辑到 worry-crusher
  - [ ] SubTask 6.4: 添加社交空间地图跳转逻辑到 social-space
  - [ ] SubTask 6.5: 使用新的 BottomNav 组件替换内联导航
  - [ ] SubTask 6.6: 更新 home-preview.html 测试跳转

- [ ] Task 7: 完善其他页面跳转逻辑
  - [ ] SubTask 7.1: 改造 forgot-password-page.tsx 返回登录页逻辑
  - [ ] SubTask 7.2: 改造 phone-bind-page.tsx 跳转第三方完善资料逻辑
  - [ ] SubTask 7.3: 改造 third-party-profile-page.tsx 跳转首页逻辑
  - [ ] SubTask 7.4: 改造 account-delete-page.tsx 返回个人中心逻辑
  - [ ] SubTask 7.5: 更新所有预览文件的跳转链接

- [ ] Task 8: 创建页面间状态管理
  - [ ] SubTask 8.1: 创建 navigation-state.ts 导航状态管理
  - [ ] SubTask 8.2: 实现登录状态持久化
  - [ ] SubTask 8.3: 实现新用户标记传递
  - [ ] SubTask 8.4: 实现第三方登录信息传递
  - [ ] SubTask 8.5: 实现返回状态恢复机制

- [ ] Task 9: 创建新功能开发模板
  - [ ] SubTask 9.1: 创建新页面模板文件 (new-page-template.tsx)
  - [ ] SubTask 9.2: 创建新功能卡片模板 (feature-card-template.tsx)
  - [ ] SubTask 9.3: 编写新功能接入文档 (new-feature-guide.md)
  - [ ] SubTask 9.4: 创建路由自动注册脚本

- [ ] Task 10: 整合测试与验证
  - [ ] SubTask 10.1: 创建完整流程测试文件 (integration-test.html)
  - [ ] SubTask 10.2: 测试登录→引导→完善资料→首页流程
  - [ ] SubTask 10.3: 测试首页各功能卡片跳转
  - [ ] SubTask 10.4: 测试底部导航切换
  - [ ] SubTask 10.5: 测试返回按钮状态保持

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3,4,5,6 依赖 Task 2
- Task 7 依赖 Task 3,4,5
- Task 8 依赖 Task 1
- Task 9 依赖 Task 1,2
- Task 10 依赖 Task 3,4,5,6,7
