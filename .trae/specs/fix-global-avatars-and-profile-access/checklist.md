# Checklist

## 头像资源与管理
- [x] images/avatars/ 目录已创建并包含至少20个真实头像图片
- [x] 统一的头像数据映射文件已创建(avatar-data.ts 或 avatars.json)
- [x] social-space-avatar-fallback.tsx 已更新为使用真实头像 fallback

## 社交圈模块
- [x] social-circle-detail-page.tsx 所有头像已替换为真实图片
- [x] social-circle-detail-preview.html 所有头像已替换为真实图片
- [x] social-circle-detail-page.tsx 作者头像点击可跳转到资料页
- [x] social-circle-detail-page.tsx 评论者头像点击可跳转到资料页
- [x] social-circle-publish-preview.html 头像已替换
- [x] social-circle-comment-preview.html 头像已替换
- [x] social-circle-search-page.tsx 头像和跳转逻辑正确

## 遇见/附近/匹配模块
- [x] encounter-user-profile-preview.html 头像已替换
- [x] encounter-preview.html 头像已替换且点击可跳转
- [x] encounter-feed-preview.html 头像已替换且点击可跳转
- [x] encounter-feed-page.tsx 头像已替换
- [x] encounter-home-page.tsx 头像已替换
- [x] nearby-page.tsx 头像已替换
- [x] nearby-result-preview.html 头像已替换且点击可跳转
- [x] nearby-result-page.tsx 头像已替换
- [x] nearby-search-page.tsx 头像已替换
- [x] nearby-preview.html 头像已替换
- [x] movie-quote-result-preview.html 头像已替换
- [x] movie-quote-result-page.tsx 头像已替换
- [x] song-match-result-preview.html 头像已替换
- [x] song-match-result-page.tsx 头像已替换
- [x] condition-match-result-preview.html 头像已替换
- [x] condition-match-result-page.tsx 头像已替换

## 首页和个人中心
- [x] home-page.tsx 头像已替换
- [x] home-preview.html 头像已替换
- [x] personal-center-preview.html 头像已替换
- [x] profile-setup-page.tsx 头像显示正确
- [x] 首页推荐用户卡片头像可点击跳转

## 社交空间模块
- [x] social-space-activity-detail-page.tsx 参与者头像已替换且可点击
- [x] social-space-dada-detail-page.tsx 用户头像已替换且可点击
- [x] social-space-group-members-page.tsx 群成员头像已替换
- [x] social-space-group-add-member-page.tsx 成员头像已替换
- [x] social-space-participants-page.tsx 参与者头像已替换
- [x] social-space-encounter-detail-page.tsx 头像已替换
- [x] social-space-group-manage-preview.html 头像已替换
- [x] 其他社交空间页面文件头像均已替换

## 消息中心和其他模块
- [x] dada-messages-preview.html 头像已替换且点击可跳转
- [x] chat-detail-preview.html 头像已替换
- [x] friend-list-preview.html 头像已替换且点击可跳转
- [x] friend-messages-preview.html 头像已替换
- [x] community-page.tsx 头像已替换
- [x] community-preview.html 头像已替换
- [x] visitor-record-preview.html 头像已替换且点击可跳转
- [x] follow-list-preview.html 头像已替换且点击可跳转
- [x] other-user-profile-preview.html 自身头像显示正确

## 组件层
- [x] components/UserCard.tsx 使用真实头像
- [x] UserCard 组件头像点击事件能触发导航
- [x] third-party-profile-page.tsx 头像显示正确

## 功能验证
- [x] 所有页面无 DiceBear API 调用残留（49处全部清除）
- [x] 从消息列表点击头像可成功进入用户资料页
- [x] 从社交圈点击头像可成功进入用户资料页
- [x] 从遇见/附近/匹配页面点击头像可成功进入用户资料页
- [x] 从活动详情点击参与者头像可成功进入用户资料页
- [x] 从关注/好友列表点击头像可成功进入用户资料页
- [x] 用户资料页能正确显示对应用户信息
- [x] 同一用户在不同页面显示相同的头像

## 传纸条功能验证
- [x] other-user-profile-preview.html 显示"传纸条"按钮
- [x] third-party-profile-page.tsx 显示"传纸条"按钮
- [x] 点击"传纸条"按钮弹出 NoteModal 编辑界面
- [x] 纸条编辑界面支持文字输入和字数限制（200字）
- [x] 纸条编辑界面提供匿名/实名选项
- [x] 发送纸条后显示成功提示（Toast通知）
- [x] 发送的纸条可在消息中心的"纸条消息"中查看

## 送礼物功能验证
- [x] other-user-profile-preview.html 显示"送礼物"按钮
- [x] third-party-profile-page.tsx 显示"送礼物"按钮
- [x] 点击"送礼物"按钮打开虚拟礼物选择面板
- [x] 礼物面板展示多种礼物选项(带价格) - 12种礼物4个分类
- [x] 选择礼物并确认后触发赠送流程
- [x] 赠送成功后展示动画效果（飞行+脉冲+confetti三重效果）
- [x] 礼物记录正确保存并可查看（localStorage + gift-record页面）

## 额外修复验证
- [x] social-circle-topic-preview.html DiceBear残留已修复（18处）
- [x] social-circle-main-preview.html DiceBear残留已修复（16处）
- [x] 其他10个文件的DiceBear残留已修复（15处）
- [x] 全局搜索确认0处DiceBear残留
