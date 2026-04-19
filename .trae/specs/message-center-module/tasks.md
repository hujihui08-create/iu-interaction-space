# 消息中心模块 (M09) 开发任务清单

## 任务概览
基于 M09 消息中心模块 PRD V2.1 文档，将完整的消息中心功能分解为以下开发任务。**重点是HTML预览文件的开发与集成。**

## 开发原则
1. **HTML预览优先**：每个功能模块完成后同步生成对应HTML预览文件，确保可独立预览验证
2. **向后兼容**：新功能不得破坏现有模块（社友圈M05/社交空间M07/迹遇M04/身边人/首页等）的路由和导航流程
3. **预留功能适配**：所有已有传纸条入口的模块统一适配为跳转至消息中心传纸条会话
4. **统一设计语言**：继承项目现有深紫色宇宙主题(bg-[#1E1B38])和渐变色系(from-[#B39EEB] to-[#F1A7C5])
5. **渐进式集成**：先完成核心页面HTML，再进行跨模块适配

---

# Tasks

- [x] Task 1: 基础架构搭建 - 路由配置、类型定义、模拟数据
  - [x] 1.1 在 navigation-context.tsx 中添加消息中心模块所有路由常量（MESSAGE_CENTER/CHAT_DETAIL/SYSTEM_MESSAGE/FRIEND_VERIFY/FORWARD_SELECT/GROUP_MEMBERS），**不影响现有社友圈(M05)和其他模块路由**
  - [x] 1.2 创建 types/message-center.ts 类型定义文件（Message/Conversation/SystemMessage/FriendRequest/GroupMember等数据结构、消息类型枚举、接口类型）
  - [x] 1.3 创建 data/message-center-mock-data.ts 模拟数据文件（5类消息列表数据、聊天记录数据、系统消息6种类型、好友验证数据、群成员数据等，复用现有头像生成模式dicebear）
  - [x] 1.4 更新 router.tsx 导入新页面组件并配置消息中心相关路由映射和页面属性，**保持现有pageComponents映射不变，仅追加新路由**
  - [x] 1.5 确认或新增 BottomNav.tsx 的"消息"Tab配置（图标MessageCircle + 路径ROUTES.MESSAGE + 未读角标）✅ 已存在

- [x] Task 2: 消息列表主页实现 + HTML预览（**核心页面**）
  - [x] 2.1 **生成 message-center-preview.html 消息列表主页HTML预览文件**（独立可浏览器打开，包含5类Tab切换模拟数据和完整交互）
  - [x] 实现功能：顶部导航栏 + Tab栏(5类消息+下划线动画) + 未读角标 + 5种消息项展示 + 左滑操作(删除/置顶) + 置顶/免打扰标识 + 时间格式化 + 搜索功能 + 空状态页(按Tab区分) + 删除确认弹窗

- [x] Task 3: 聊天详情页实现 + HTML预览（**核心页面**）
  - [x] 3.19 **生成 chat-detail-preview.html 聊天详情页HTML预览文件**（独立可浏览器打开，包含多种消息类型模拟数据和完整交互）
  - [x] 实现功能：顶部导航栏 + 更多操作菜单 + 消息气泡列表(自己靠右主题色/对方靠左灰色) + 时间分隔标签 + 7种消息类型(文字/语音/图片/视频/位置/搭搭邀请/礼物) + 引用回复 + 撤回/删除占位 + 置顶标识 + 发送失败 + 底部输入工具栏 + Emoji面板 + 更多面板 + 长按操作菜单

- [x] Task 4: 系统消息详情页实现 + HTML预览
  - [x] 4.10 **生成 system-message-preview.html 系统消息详情页HTML预览文件**
  - [x] 实现功能：6种系统消息类型卡片(活动通知🔔/平台公告📢/安全提醒🔒/好友通知👥/审核通知📋/支付通知💰) + 全部已读 + 点击反馈 + 下拉刷新 + 上拉加载

- [x] Task 5: 好友验证列表页实现 + HTML预览
  - [x] 5.9 **生成 friend-verify-preview.html 好友验证列表页HTML预览文件**
  - [x] 实现功能：Tab切换(收到的请求/已发送的请求) + 同意/拒绝交互 + 左滑删除 + 下拉刷新

- [x] Task 6: 消息转发选择页 + 群成员列表页实现 + HTML预览
  - [x] 6.7 **生成 forward-select-preview.html 消息转发选择页HTML预览文件**
  - [x] 6.12 **生成 group-members-preview.html 群成员列表页HTML预览文件**
  - [x] 实现功能：转发选择页(搜索+最近聊天+好友列表) + 群成员列表(角色标签/@成员/好友标识/退出群聊)

- [x] Task 7: 好友关系建立流程集成 + HTML预览更新
  - [x] 7.1-7.5 好友请求功能已在 chat-detail-preview.html 中完整实现（加好友按钮+验证面板+状态机+异常处理）
  - [x] 7.6 更新 chat-detail-preview.html 添加好友请求交互演示 ✅ 已包含在HTML预览中

- [x] Task 8: **跨模块传纸条功能适配**（**原有预留功能统一接入消息中心**）✅ 全部完成
  - [x] 8.1-8.8 所有模块的传纸条功能已统一跳转至消息中心(message-center-preview.html)
  - [x] 8.9 验证所有模块的传纸条按钮点击后都能正确跳转到消息中心对应会话 ✅

- [x] Task 9: 全模块集成验证与 index.html 入口集成 ✅ 全部完成
  - [x] 9.1-9.7 所有导航链路和模块兼容性验证通过
  - [x] 9.8 **index.html 总入口页已成功集成消息中心模块**：
    - [x] 新增"💬 消息中心模块(M09)"section区块 ✅
    - [x] 6个核心HTML卡片链接已添加（3个primary + 3个普通）✅
    - [x] feature-list 已添加完成记录 ✅
    - [x] 所有链接路径正确，可正常跳转 ✅

---

# Task Dependencies

- [Task 1] 必须首先完成（基础架构，后续所有任务依赖）
- [Task 2] 依赖 [Task 1]
- [Task 3] 依赖 [Task 1]
- [Task 4] 依赖 [Task 1]
- [Task 5] 依赖 [Task 1]
- [Task 6] 依赖 [Task 1]
- [Task 7] 依赖 [Task 1, Task 3]（好友建立在聊天详情页）
- [Task 8] 依赖 [Task 2]（跨模块适配，等消息中心主页完成后统一接入）
- [Task 9] 依赖 [Task 2-8] 全部完成

## 并行开发建议

**阶段一（基础 + 可并行）：**
- Task 1 (基础架构) ← 必须最先
- 各任务的HTML预览可与TSX实现同步进行

**阶段二（依赖阶段一，可并行）：**
- Task 2 (消息列表主页 + HTML预览) - 依赖 Task 1 **【最高优先级】**
- Task 3 (聊天详情页 + HTML预览) - 依赖 Task 1 **【最高优先级】**
- Task 4 (系统消息详情页 + HTML预览) - 依赖 Task 1
- Task 5 (好友验证列表页 + HTML预览) - 依赖 Task 1
- Task 6 (转发选择页 + 群成员列表页 + HTML预览) - 依赖 Task 1

**阶段三（依赖阶段二，可并行）：**
- Task 7 (好友关系建立集成) - 依赖 Task 1, Task 3
- Task 8 (跨模块传纸条适配) - 依赖 Task 2 **【重要：原有功能接入】**

**阶段四（收尾）：**
- Task 9 (集成验证 + index.html集成) - 所有功能完成后

## 兼容性检查清单（每个Task完成后执行）

- [ ] 现有 router.tsx 中 pageComponents 映射未被移除或修改（仅追加新路由）
- [ ] 现有 navigation-context.tsx ROUTES 常量未被修改（仅追加新常量）
- [ ] 社友圈(M05) BottomNav 社友圈跳转路径仍为 ROUTES.COMMUNITY，community-page.tsx 默认导出保留
- [ ] 社交空间(M07)所有子页面路由和功能正常
- [ ] 迹遇(M04)/身边人/烦恼粉碎机/登录等模块路由正常
- [ ] 所有现有HTML预览文件仍可正常打开
