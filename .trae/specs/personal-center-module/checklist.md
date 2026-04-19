# Checklist - 个人中心模块 (M10)

## 全局统一页面
- [x] 他人个人资料页 (other-user-profile-preview.html) 作为 M03/M04/M05/M06 共享的全局统一页面已创建
- [x] 所有旧的个人资料页链接已替换为 other-user-profile-preview.html

## 核心页面
- [x] 个人主页 (personal-center-preview.html) 作为底部第4个Tab已创建
- [x] 个人资料编辑页 (profile-edit-preview.html) 已创建，支持星座自动计算、省市区联动、兴趣标签管理
- [x] 设置页 (settings-preview.html) 已创建，包含账号安全/隐私/通知/通用四大模块

## 社交关系管理
- [x] 好友列表页 (friend-list-preview.html) 已创建，支持搜索/A-Z索引/左滑删除
- [x] 关注列表页 (follow-list-preview.html) 已创建，支持关注/粉丝/互相关注Tab切换
- [x] 访客记录页 (visitor-record-preview.html) 已创建，支持谁看过我/我看过谁/回访功能

## 消费与安全
- [x] 充值页面 (recharge-preview.html) 已创建，支持6档金额+自定义金额+多平台支付
- [x] 一键报警页 (sos-preview.html) 已创建，支持长按3秒触发+进度环+倒计时
- [x] 紧急联系人管理页 (emergency-contact-preview.html) 已创建，支持最多3个联系人

## 辅助功能
- [x] 收赠记录页 (gift-record-preview.html) 已创建，与M11礼物赠送模块关联
- [x] 在线客服页 (customer-service-preview.html) 已创建，支持AI打字机+人工排队
- [x] 收货地址管理页 (address-manage-preview.html) 已创建，支持省市区三级联动，最多20个
- [x] 传纸条页 (note-paper-preview.html) 已创建，书写样式，支持返回来源页面

## 全局跳转
- [x] 所有页面中的他人头像/昵称点击跳转 → other-user-profile-preview.html
- [x] personal-center-preview.html 中所有功能入口链接配置正确
- [x] nearby-result-preview.html → other-user-profile-preview.html
- [x] encounter-feed-preview.html → other-user-profile-preview.html
- [x] encounter-preview.html → other-user-profile-preview.html
- [x] nearby-result-page.tsx → other-user-profile-preview.html

## Index 集成
- [x] index.html 中已添加 M10 个人中心模块 section
- [x] index.html 中包含所有16个页面的链接卡片
- [x] index.html 底部"已实现功能"列表已更新

## 动画规范
- [x] 所有页面遵循 animation-spec.md 的入场动画规范（淡入上移/缩放）
- [x] 所有按钮遵循 scale(0.95) 按下反馈
- [x] 所有卡片遵循 spring 弹簧动画
- [x] 页面切换使用 350ms 滑入/滑出动画

## 主题与样式
- [x] 所有页面使用紫色/粉色渐变主题 (#B39EEB → #F1A7C5)
- [x] 所有页面包含底部安全区域适配 (env(safe-area-inset-bottom))
- [x] 所有页面包含移动端 viewport 配置
