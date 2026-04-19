# 消息中心模块 (M09) 功能补齐 Spec V2

## Why
消息中心模块(M09)的基础框架和核心页面已全部完成（6个HTML预览文件+跨模块集成），但通过对比PRD V2.1文档和用户反馈发现以下**缺失功能**：

1. **5类消息缺少独立的Tab详情入口页**：当前message-center-preview.html仅在单页面内切换Tab，用户希望每个Tab都能点击进入独立的消息列表详情页
2. **V3.0新功能和细节交互未完全实现**：Emoji收藏、好友验证完整交互、置顶限制、审核反馈等

## What Changes

### 新增：5个Tab消息详情页（**P0 - 用户核心需求**）
创建5个独立的HTML预览文件，对应消息中心主页的5个Tab：

1. **dada-messages-preview.html** - 搭搭消息列表详情页
   - 独立展示所有搭搭相关的私聊/群聊会话
   - 点击会话项 → 跳转 chat-detail-preview.html?type=private
   - 包含搜索、筛选、空状态等功能

2. **activity-messages-preview.html** - 活动消息列表详情页
   - 独立展示所有活动群聊会话
   - 显示群成员数、最后消息发送者
   - 点击会话项 → 跳转 chat-detail-preview.html?type=group

3. **friend-messages-preview.html** - 好友消息列表详情页
   - 独立展示所有好友一对一聊天会话
   - 显示在线状态（可选）
   - 点击会话项 → 跳转 chat-detail-preview.html?type=private

4. **system-messages-detail-preview.html** - 系统消息总览页（增强版）
   - 基于现有 system-message-preview.html 扩展
   - 增加6种消息类型的分类统计（未读数/总数）
   - 增加"全部已读"快捷操作

5. **note-messages-preview.html** - 传纸条消息列表详情页
   - 独立展示所有通过传纸条发起的对话
   - 显示好友关系状态（已迁移至好友/未建立）
   - 点击会话项 → 跳转 chat-detail-preview.html?type=private

### 消息中心主页改造
修改 **message-center-preview.html**：
- **Tab可点击跳转**：点击Tab名称/图标 → 进入对应的独立详情页
- **保留原有Tab切换功能**：Tab区域仍支持左右滑动切换（双模式）
- **视觉提示**：Tab右侧增加小箭头(›)或提示文字"点击查看更多"

### 其他新增/完善功能（V3.0增强）
6. Emoji收藏功能（长按收藏、收藏Tab、上限100个）
7. 好友验证请求完整交互（预设消息+自定义输入、状态机）
8. 消息置顶数量限制（单会话最多5条、达到上限提示）
9. 内容审核反馈机制（审核不通过提示、禁言处理）
10. WebSocket断连提示（顶部提示条"网络连接中..."）
11. 视频多选发送规则（最多9个、总大小≤200MB）
12. 群聊@成员增强（被@成员特别通知标识）
13. 长按菜单优化（顺序调整、撤回倒计时、引用嵌套限制）

## Impact
- Affected specs: 无（仅M09内部扩展）
- Affected code:
  - **新增文件**: 5个HTML预览文件（dada/activity/friend/system-detail/note messages）
  - **主要修改**: message-center-preview.html（Tab增加跳转逻辑）、chat-detail-preview.html（功能增强）
- HTML预览文件总数: 从6个增至**11个**
- 不影响现有模块路由和导航流程

## ADDED Requirements

### Requirement: 5类消息独立详情页（P0 - 核心需求）
系统 SHALL 为消息中心的每类消息提供独立的列表详情页：

#### 通用规范（所有5个详情页遵循）
1. **页面结构**：
   - 顶部导航栏：返回按钮 + Tab名称标题（如"搭搭消息"）+ 可选操作按钮
   - 消息列表区：与主页相同的消息项样式（头像/昵称/摘要/时间/未读）
   - 底部导航栏：保持全局底部导航一致性
   - 空状态页：按类型区分文案

2. **消息列表功能**：
   - 左滑删除/置顶操作
   - 搜索功能（按联系人/群名/消息内容搜索）
   - 未读角标显示
   - 时间格式化（同主页规范）
   - 排序规则（置顶>未读>时间降序）

3. **点击跳转**：
   - 私聊会话 → chat-detail-preview.html?conversationId=xxx&type=private
   - 群聊会话 → chat-detail-preview.html?conversationId=xxx&type=group
   - 系统消息 → system-message-preview.html（或当前增强版）

#### Requirement: 搭搭消息详情页 (dada-messages-preview.html)
- **页面标识**：🍽️ 图标 + "搭搭消息"标题
- **数据源**：过滤 type='dada' 的所有会话
- **特殊展示**：
  - 显示搭搭活动状态（进行中/已结束/已满员）
  - 显示对方是否为好友关系
  - 非好友会话显示"+好友"快捷按钮（可选）
- **空状态文案**："暂无搭搭消息，去社交空间发起搭搭吧~"
- **操作按钮**（右上角）：可包含"发起搭搭"跳转按钮

#### Requirement: 活动消息详情页 (activity-messages-preview.html)
- **页面标识**：🏃 图标 + "活动消息"标题
- **数据源**：过滤 type='activity' 和 type='group'（活动相关群聊）的所有会话
- **特殊展示**：
  - 群成员数量标签
  - 最后消息发送者昵称前缀
  - 活动状态标签（即将开始/进行中/已结束）
  - 显示群聊图标（区别于私聊）
- **空状态文案**："暂无活动消息，参加活动后消息会显示在这里"

#### Requirement: 好友消息详情页 (friend-messages-preview.html)
- **页面标识**：👥 图标 + "好友消息"标题
- **数据源**：过滤 type='friend' 和 isFriend=true 的所有会话
- **特殊展示**：
  - 在线状态指示器（绿点/灰点，可选）
  - 好友备注名（如果有）
  - 最后互动时间
- **空状态文案**："暂无好友消息，去添加好友开始聊天吧~"
- **快捷操作**：右上角"添加好友"按钮（跳转好友推荐或搜索）

#### Requirement: 系统消息总览页 (system-messages-detail-preview.html)
- **页面标识**：🔔 图标 + "系统消息"标题
- **基于现有文件**：system-message-preview.html 增强
- **新增功能**：
  - **顶部统计卡片**：显示6种类型的未读/总数统计
    * 活动通知🔔：x条未读 / 共y条
    * 平台公告📢：x条未读 / 共y条
    * 安全提醒🔒：x条未读 / 共y条
    * 好友通知👥：x条未读 / 共y条
    * 审核通知📋：x条未读 / 共y条
    * 支付通知💰：x条未读 / 共y条
  - **分类Tab**（可选）：可按消息类型筛选查看
  - **全部已读按钮**：右上角显眼位置
- **空状态文案**："暂无系统通知"

#### Requirement: 传纸条消息详情页 (note-messages-preview.html)
- **页面标识**：📝 图标 + "传纸条消息"标题
- **数据源**：过滤 type='note' 的所有会话
- **特殊展示**：
  - 匿名用户编号（如"匿名用户#2847"）
  - 好友关系状态标签：
    * "已转为好友"（灰色，不可发新消息）
    * "待验证"（橙色，已发送请求）
    * "可添加"（绿色，非好友可发起请求）
  - 来源标识（来自社友圈M03/迹遇M04）
- **空状态文案**："暂无传纸条消息，去社友圈给感兴趣的人发传纸条吧~"
- **快捷操作**：右上角"发传纸条"按钮（跳转社友圈或迹遇）

#### Scenario: 用户从消息中心进入搭搭消息详情页
- **WHEN** 用户在消息中心主页点击"搭搭消息"Tab（或Tab右侧箭头）
- **THEN** 系统打开 dada-messages-preview.html，展示所有搭搭相关会话的完整列表
- **AND** 用户可在该页面搜索、左滑操作、点击进入具体聊天

#### Scenario: 用户从详情页返回消息中心
- **WHEN** 用户在任意详情页点击返回按钮
- **THEN** 返回消息中心主页(message-center-preview.html)，保持之前选中的Tab状态

### Requirement: 消息中心主页Tab增强
修改 message-center-preview.html 的Tab交互：

1. **双模式交互**：
   - **模式A - Tab切换（保留）**：点击Tab主体区域 → 切换当前页面的列表内容（原有功能）
   - **模式B - 跳转详情页（新增）**：点击Tab右侧的小箭头(›) 或 长按Tab → 进入独立详情页

2. **视觉引导**：
   - 每个Tab右侧增加小图标（› 或 ↓）
   - 首次使用时Toast提示"点击查看完整列表"
   - 或者：Tab下方显示提示文字"点击查看更多"

3. **实现方式建议**：
   ```html
   <button class="tab-item" data-tab="dada" onclick="switchTab('dada')">
     🍽️ 搭搭消息
     <span class="tab-badge">3</span>
     <span class="tab-arrow" onclick="event.stopPropagation(); navigateToDetail('dada')">›</span>
   </button>
   ```

### Requirement: Emoji收藏功能（V3.0新增）
系统 SHALL 提供完整的Emoji收藏能力：（详见原Spec Task 2）

### Requirement: 好友验证请求完整交互
系统 SHALL 提供完整的好友验证请求交互流程：（详见原Spec Task 1）

### Requirement: 消息置顶数量限制
系统 SHALL 实现消息置顶的数量限制：（详见原Spec Task 3）

### Requirement: 内容审核反馈机制
系统 SHALL 提供内容审核结果的反馈：（详见原Spec Task 4）

### Requirement: WebSocket断连提示
系统 SHALL 在网络断连时提供明确的用户提示：（详见原Spec Task 5）

### Requirement: 视频多选发送规则
系统 SHALL 支持视频的多选发送：（详见原Spec Task 6）

### Requirement: 群聊@成员增强
系统 SHALL 增强@成员功能的视觉效果：（详见原Spec Task 7）

## MODIFIED Requirements

### Requirement: 导航路由扩展
新增以下页面路由映射：
```
/dada-messages-preview.html → 搭搭消息详情页
/activity-messages-preview.html → 活动消息详情页
/friend-messages-preview.html → 好友消息详情页
/system-messages-detail-preview.html → 系统消息总览页（增强）
/note-messages-preview.html → 传纸条消息详情页
```

### Requirement: index.html 入口页更新
在index.html的"💬 消息中心模块(M09)"section区块中：
- 新增5个Tab详情页卡片链接（标记为 secondary）
- 更新 feature-list 说明文字

## REMOVED Requirements
无

## Technical Notes

### 实现优先级（调整后）
1. **P0（必须实现 - 用户新需求）**：
   - ✅ **5个Tab消息详情页**（新建5个HTML文件）
   - ✅ **消息中心主页Tab增强**（增加跳转逻辑）

2. **P0（必须实现 - PRD要求）**：
   - 好友验证请求完整交互
   - 消息置顶数量限制

3. **P1（重要增强）**：
   - Emoji收藏功能
   - 内容审核反馈机制
   - WebSocket断连提示

4. **P2（锦上添花）**：
   - 视频多选发送规则
   - 群聊@成员增强
   - 长按菜单优化

### 文件清单（最终）
**新增文件（5个）**：
1. `dada-messages-preview.html` - 搭搭消息详情页
2. `activity-messages-preview.html` - 活动消息详情页
3. `friend-messages-preview.html` - 好友消息详情页
4. `note-messages-preview.html` - 传纸条消息详情页
5. `system-messages-detail-preview.html` - 系统消息总览页（增强版，可基于现有文件复制修改）

**修改文件（2个）**：
1. `message-center-preview.html` - Tab增加跳转逻辑
2. `chat-detail-preview.html` - 功能增强（好友验证/Emoji/审核/置顶等）

**现有文件保留（不变）（6个）**：
- social-circle-main-preview.html
- home-preview.html
- community-preview.html
- encounter-preview.html
- social-space-nav-preview.html
- profile-preview.html

**总计HTML文件**: 6(现有) + 5(新增) + 1(增强) = **12个**

### 5个详情页开发策略
为了提高效率，建议采用**模板复用**策略：

1. **创建基础模板**：`message-list-template.html`
   - 包含通用的页面结构（导航栏+列表区+底部导航+空状态）
   - 通用JS函数（渲染列表/搜索/左滑/时间格式化/Toast等）
   - 通用CSS样式

2. **基于模板派生5个详情页**：
   - 复用80%以上的代码
   - 仅修改：页面标题、数据源过滤逻辑、特殊展示字段、空状态文案

3. **差异化配置**：
   ```javascript
   const PAGE_CONFIG = {
     dada: {
       title: '搭搭消息',
       icon: '🍽️',
       types: ['dada'],
       emptyText: '暂无搭搭消息',
       detailPage: 'chat-detail-preview.html'
     },
     activity: {
       title: '活动消息',
       icon: '🏃',
       types: ['activity', 'group'],
       // ... 其他配置
     }
     // ...
   };
   ```

### 兼容性要求
- 所有新增页面遵循深紫色宇宙主题(bg-[#1E1B38])
- 保持渐变色系一致(from-[#B39EEB] to-[#F1A7C5])
- 底部导航栏全局统一，当前页面高亮
- 动画效果符合规范（200ms/300ms/350ms）
- 移动端触摸交互优先，桌面端鼠标兼容
- 所有页面可独立浏览器打开预览
