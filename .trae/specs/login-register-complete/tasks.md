# Tasks

- [ ] Task 1: 完善登录页面功能
  - [ ] SubTask 1.1: 添加"忘记密码？"链接
  - [ ] SubTask 1.2: 实现跳转到密码找回页的逻辑

- [ ] Task 2: 实现密码找回页面
  - [ ] SubTask 2.1: 创建页面基础结构（返回按钮、标题）
  - [ ] SubTask 2.2: 实现手机号输入框
  - [ ] SubTask 2.3: 实现验证码输入框（带倒计时）
  - [ ] SubTask 2.4: 实现新密码输入框（带可见性切换）
  - [ ] SubTask 2.5: 实现密码强度指示器（弱/中/强）
  - [ ] SubTask 2.6: 实现确认密码输入框
  - [ ] SubTask 2.7: 实现重置密码按钮和表单验证
  - [ ] SubTask 2.8: 添加页面动画效果
  - [ ] SubTask 2.9: 创建 forgot-password-preview.html

- [ ] Task 3: 实现手机号绑定页面
  - [ ] SubTask 3.1: 创建页面基础结构
  - [ ] SubTask 3.2: 实现手机号输入框
  - [ ] SubTask 3.3: 实现验证码输入框（带倒计时）
  - [ ] SubTask 3.4: 实现绑定按钮
  - [ ] SubTask 3.5: 添加提示文字
  - [ ] SubTask 3.6: 添加页面动画效果
  - [ ] SubTask 3.7: 创建 phone-bind-preview.html

- [ ] Task 4: 实现第三方登录完善资料流程-步骤1（填写昵称）
  - [ ] SubTask 4.1: 创建步骤页面基础结构
  - [ ] SubTask 4.2: 实现进度指示器 (● ○ ○ ○) 1/4
  - [ ] SubTask 4.3: 实现昵称输入框（带字数统计）
  - [ ] SubTask 4.4: 实现下一步按钮
  - [ ] SubTask 4.5: 添加步骤切换动画

- [ ] Task 5: 实现第三方登录完善资料流程-步骤2（选择头像）
  - [ ] SubTask 5.1: 实现进度指示器 (● ● ○ ○) 2/4
  - [ ] SubTask 5.2: 实现头像预览区域
  - [ ] SubTask 5.3: 实现拍照/相册选择按钮
  - [ ] SubTask 5.4: 实现下一步按钮

- [ ] Task 6: 实现第三方登录完善资料流程-步骤3（兴趣标签）
  - [ ] SubTask 6.1: 实现进度指示器 (● ● ● ○) 3/4
  - [ ] SubTask 6.2: 实现预设标签网格（12个标签）
  - [ ] SubTask 6.3: 实现自定义标签输入
  - [ ] SubTask 6.4: 实现已选数量显示 (1/10)
  - [ ] SubTask 6.5: 实现下一步按钮
  - [ ] SubTask 6.6: 添加标签选中弹跳动画

- [ ] Task 7: 实现第三方登录完善资料流程-步骤4（完善资料）
  - [ ] SubTask 7.1: 实现进度指示器 (● ● ● ○) 4/4
  - [ ] SubTask 7.2: 实现性别选择（男/女/保密）
  - [ ] SubTask 7.3: 实现生日选择（日期选择器）
  - [ ] SubTask 7.4: 实现星座自动计算
  - [ ] SubTask 7.5: 实现完成按钮
  - [ ] SubTask 7.6: 创建 third-party-profile-preview.html

- [ ] Task 8: 实现用户协议弹窗
  - [ ] SubTask 8.1: 创建弹窗组件结构
  - [ ] SubTask 8.2: 实现协议内容滚动区域
  - [ ] SubTask 8.3: 实现两个勾选框（用户协议、隐私政策）
  - [ ] SubTask 8.4: 实现"不同意"和"同意并继续"按钮
  - [ ] SubTask 8.5: 实现勾选验证逻辑
  - [ ] SubTask 8.6: 添加弹窗动画（底部上滑300ms）
  - [ ] SubTask 8.7: 创建 agreement-modal-preview.html

- [ ] Task 9: 实现权限申请弹窗
  - [ ] SubTask 9.1: 创建通用权限弹窗组件
  - [ ] SubTask 9.2: 实现位置权限弹窗
  - [ ] SubTask 9.3: 实现相机权限弹窗
  - [ ] SubTask 9.4: 实现麦克风权限弹窗
  - [ ] SubTask 9.5: 实现相册权限弹窗
  - [ ] SubTask 9.6: 添加弹窗动画（缩放弹入250ms spring）
  - [ ] SubTask 9.7: 创建 permission-modal-preview.html

- [ ] Task 10: 实现账号注销页面
  - [ ] SubTask 10.1: 创建页面基础结构
  - [ ] SubTask 10.2: 实现注销原因选择（单选）
  - [ ] SubTask 10.3: 实现注销后果警告区域
  - [ ] SubTask 10.4: 实现确认文字输入框
  - [ ] SubTask 10.5: 实现注销账号按钮（红色样式）
  - [ ] SubTask 10.6: 实现表单验证
  - [ ] SubTask 10.7: 添加警告区域动画（淡入+红色脉冲）
  - [ ] SubTask 10.8: 创建 account-delete-preview.html

- [ ] Task 11: 整合所有页面跳转
  - [ ] SubTask 11.1: 更新所有预览文件的跳转链接
  - [ ] SubTask 11.2: 测试完整登录注册流程
  - [ ] SubTask 11.3: 验证所有页面间跳转正常

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4,5,6,7 相互依赖（步骤流程）
- Task 5 依赖 Task 4
- Task 6 依赖 Task 5
- Task 7 依赖 Task 6
- Task 11 依赖所有其他任务
