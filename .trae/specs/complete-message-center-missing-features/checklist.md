# 消息中心模块 (M09) 功能补齐 - 验证清单 V2

## 验证说明
本清单用于验证消息中心模块缺失功能补齐的实现是否符合 M09 PRD V2.1 文档规范和用户需求。**重点验证新增的5个Tab详情页和功能增强。**

---

## 第一批次：5个Tab消息详情页验证（P0 - 核心需求）

### Task 1: 搭搭消息详情页 (dada-messages-preview.html) 验证

#### 基础功能验证
- [ ] 页面可在浏览器独立打开，URL路径正确
- [ ] 顶部导航栏：←返回按钮 + "🍽️ 搭搭消息"标题
- [ ] 返回按钮点击后跳转至 message-center-preview.html
- [ ] 右上角"发起搭搭"按钮存在且可点击（跳转社交空间）
- [ ] 底部导航栏显示正常，"消息"Tab高亮

#### 数据展示验证
- [ ] 仅显示 type='dada' 的会话数据（不显示其他类型）
- [ ] 消息项样式与主页一致：头像+昵称+摘要+时间+未读数
- [ ] 搭搭活动状态标签正确显示：
  - 进行中：绿色标签"进行中"
  - 已结束：灰色标签"已结束"
  - 已满员：橙色标签"已满员"
- [ ] 好友关系标识正确：
  - 已是好友：无特殊标识或显示✓
  - 非好友：显示"+好友"快捷按钮（如有）

#### 交互功能验证
- [ ] 点击会话项 → 跳转 chat-detail-preview.html?conversationId=xxx&type=private
- [ ] 搜索功能正常：按昵称/消息内容搜索搭搭会话
- [ ] 左滑操作正常：删除/置顶按钮出现
- [ ] 空状态页显示：🍽️图标 + "暂无搭搭消息" + "去社交空间发起搭搭吧~"
- [ ] 空状态操作按钮可点击（跳转社交空间）

#### 排序与时间验证
- [ ] 列表排序规则正确：置顶 > 未读 > 时间降序
- [ ] 时间格式化正确（刚刚/xx分钟前/HH:mm/昨天 HH:mm/MM-DD）

---

### Task 2: 活动消息详情页 (activity-messages-preview.html) 验证

#### 基础功能验证
- [ ] 页面可在浏览器独立打开
- [ ] 顶部导航栏：←返回 + "🏃 活动消息"标题
- [ ] 返回按钮功能正常
- [ ] 底部导航栏"消息"Tab高亮

#### 数据展示验证
- [ ] 显示 type='activity' 和 type='group' 的群聊会话
- [ ] 群聊图标区分：使用👥图标而非个人头像
- [ ] 群成员数量标签正确显示 "(N人)"
- [ ] 最后消息发送者昵称前缀："发送者昵称: 消息内容"
- [ ] 活动状态标签正确（即将开始/进行中/已结束）

#### 交互功能验证
- [ ] 点击群聊项 → 跳转 chat-detail-preview.html?conversationId=xxx&type=group
- [ ] 搜索/左滑/空状态等功能正常
- [ ] 空状态文案："暂无活动消息，参加活动后消息会显示在这里"

---

### Task 3: 好友消息详情页 (friend-messages-preview.html) 验证

#### 基础功能验证
- [ ] 页面可在浏览器独立打开
- [ ] 顶部导航栏：←返回 + "👥 好友消息"标题
- [ ] 右上角"添加好友"按钮存在（可选）
- [ ] 底部导航栏正常

#### 数据展示验证
- [ ] 仅显示 isFriend=true 的好友会话
- [ ] 在线状态指示器（如实现）：
  - 在线：绿点●
  - 离线：灰点●
- [ ] 好友备注名显示（如有）
- [ ] 最后互动时间相对格式

#### 交互功能验证
- [ ] 点击好友会话 → 跳转聊天详情页(private模式)
- [ ] 搜索/左滑/置顶/删除功能正常
- [ ] 空状态文案："暂无好友消息，去添加好友开始聊天吧~"

---

### Task 4: 传纸条消息详情页 (note-messages-preview.html) 验证

#### 基础功能验证
- [ ] 页面可在浏览器独立打开
- [ ] 顶部导航栏：←返回 + "📝 传纸条消息"标题
- [ ] 右上角"发传纸条"按钮存在（跳转社友圈）
- [ ] 底部导航栏正常

#### 数据展示验证
- [ ] 显示所有 type='note' 的传纸条会话
- [ ] 匿名用户编号显示正确（如"匿名用户#2847"）
- [ ] 好友关系状态标签：
  - "已转为好友"：灰色背景，视觉区分
  - "待验证"：橙色背景
  - "可添加"：绿色背景
- [ ] 来源标识显示（来自社友圈M03 / 迹遇M04）

#### 交互功能验证
- [ ] 点击会话 → 跳转聊天详情页
- [ ] 搜索/左滑/空状态功能正常
- [ ] 空状态文案："暂无传纸条消息，去社友圈给感兴趣的人发传纸条吧~"

---

### Task 5: 系统消息总览页 (system-messages-detail-preview.html) 验证

#### 基础功能验证
- [ ] 页面可在浏览器独立打开
- [ ] 顶部导航栏：←返回 + "🔔 系统消息"标题
- [ ] 右上角"全部已读"按钮显眼位置
- [ ] 底部导航栏正常

#### 新增统计卡片验证
- [ ] 顶部统计卡片区域存在（6种类型网格布局）
- [ ] 每种类型显示正确：
  - 🔔 活动通知：x未读 / 共y
  - 📢 平台公告：x未读 / 共y
  - 🔒 安全提醒：x未读 / 共y
  - 👥 好友通知：x未读 / 共y
  - 📋 审核通知：x未读 / 共y
  - 💰 支付通知：x未读 / 共y
- [ ] 未读数为0时显示为"0"，不为0时红色高亮
- [ ] 点击统计卡片 → 滚动至对应类型或筛选显示

#### 消息列表验证（保持原有功能）
- [ ] 6种系统消息类型卡片样式正确
- [ ] 卡片点击反馈正常（缩放0.98）
- [ ] 下拉刷新/上拉加载正常
- [ ] "全部已读"功能：
  - 点击后清除所有未读标记
  - 统计卡片未读数更新为0
  - Toast提示"已全部标记为已读"

---

### Task 6: 消息中心主页Tab增强验证

#### Tab箭头图标验证
- [ ] 每个Tab右侧显示小箭头(›)图标
- [ ] 箭头大小14-16px，颜色rgba(255,255,255,0.4)
- [ ] hover箭头时颜色变亮
- [ ] 箭头与Tab文字间距2px

#### 跳转功能验证
- [ ] 点击箭头图标 → 跳转对应详情页：
  - 搭搭消息› → dada-messages-preview.html
  - 活动消息› → activity-messages-preview.html
  - 好友消息› → friend-messages-preview.html
  - 系统消息› → system-messages-detail-preview.html
  - 传纸条› → note-messages-preview.html
- [ ] 点击箭头不触发Tab切换（event.stopPropagation生效）
- [ ] 点击Tab主体区域仍切换列表（原有功能保留）

#### 兼容性验证
- [ ] Tab切换动画不受影响（200ms ease-in-out）
- [ ] 未读角标正常显示
- [ ] 搜索功能正常
- [ ] 左滑操作正常

---

## 第二批次：聊天详情页功能增强验证

### Task 7: 好友验证请求完整交互验证
（详见原checklist Task 1部分）

### Task 8: Emoji收藏功能验证
（详见原checklist Task 2部分）

### Task 9: 消息置顶数量限制验证
（详见原checklist Task 3部分）

### Task 10: 内容审核反馈机制验证
（详见原checklist Task 4部分）

### Task 11: WebSocket断连提示验证
（详见原checklist Task 5部分）

---

## 第三批次：P2功能验证（可选）

### Task 12-14: 视频多选/@成员增强/菜单优化
（详见原checklist Task 6-8部分）

---

## 第四批次：集成验证

### Task 15: index.html 入口页更新验证
- [ ] index.html 的M09 section区块新增5个详情页链接
- [ ] 链接样式为secondary（非primary）
- [ ] 所有链接href路径正确
- [ ] 点击可正常打开对应页面
- [ ] feature-list文字已更新

### Task 16: 全模块回归测试验证

#### 导航链路完整性验证
- [ ] **链路1**: message-center-preview.html → 点击搭搭Tab箭头 → dada-messages-preview.html → 点击会话 → chat-detail-preview.html → 返回 → dada-messages-preview.html → 返回 → message-center-preview.html ✅
- [ ] **链路2**: message-center-preview.html → 点击活动Tab箭头 → activity-messages-preview.html → 点击群聊 → chat-detail-preview.html?type=group → 返回 ✅
- [ ] **链路3**: message-center-preview.html → 点击系统Tab箭头 → system-messages-detail-preview.html → 查看 → 全部已读 → 返回 ✅
- [ ] **链路4**: 社友圈 → 传纸条 → 跳转消息中心(note Tab) → note-messages-preview.html → 聊天详情 ✅

#### 页面数量与可用性验证
- [ ] 消息中心相关HTML文件总计12个：
  1. ✅ message-center-preview.html（主页）
  2. ✅ dada-messages-preview.html（新增）
  3. ✅ activity-messages-preview.html（新增）
  4. ✅ friend-messages-preview.html（新增）
  5. ✅ note-messages-preview.html（新增）
  6. ✅ system-messages-detail-preview.html（新增/增强）
  7. ✅ system-message-preview.html（原有，保留）
  8. ✅ chat-detail-preview.html（原有+增强）
  9. ✅ friend-verify-preview.html（原有）
  10. ✅ forward-select-preview.html（原有）
  11. ✅ group-members-preview.html（原有）
  12. ✅ index.html（入口页，已更新）
- [ ] 以上所有页面均可独立在浏览器打开
- [ ] 所有页面无控制台错误（除CDN资源加载警告外）

#### 其他模块兼容性验证
- [ ] 社友圈(community-preview.html) 正常打开，传纸条跳转目标正确
- [ ] 社交空间(social-space-nav-preview.html) 正常打开
- [ ] 迹遇(encounter-preview.html) 正常打开
- [ ] 首页(home-preview.html) 正常打开
- [ ] 个人中心(profile-preview.html) 正常打开
- [ ] 底部导航栏在所有页面全局统一

---

## 设计规范验证（最终检查）

### 主题一致性
- [ ] 所有新页面遵循深紫色宇宙主题(bg-[#1E1B38])
- [ ] 渐变色系一致(from-[#B39EEB] to-[#F1A7C5])
- [ ] 圆角规范统一（8pt/12pt/16pt/20pt）
- [ ] 字号层级清晰（10pt-17px）
- [ ] 间距规范统一（8pt/12pt/16pt）

### 动画规范
- [ ] Tab切换动画200ms ease-in-out
- [ ] 消息入场动画300ms fadeInUp
- [ ] 面板弹出动画250ms slideUp
- [ ] Toast显示/隐藏200ms
- [ ] 页面过渡流畅无卡顿

### 移动端适配
- [ ] 触摸交互正常（点击/长按/左滑/滚动）
- [ ] 安全区域适配（底部34pt预留）
- [ ] 横向滚动正常（Tab栏overflow-x）
- [ ] 输入框聚焦时键盘适配（如有）
