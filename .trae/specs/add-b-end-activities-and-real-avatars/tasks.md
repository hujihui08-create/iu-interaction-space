# Tasks

- [x] Task 1: 准备真实头像资源并更新数据结构
  - [x] SubTask 1.1: 创建images/avatars目录,准备10个用户的真实头像图片(可使用placeholder服务或示例图片)
  - [x] SubTask 1.2: 修改dadaConversations数据结构,将avatar字段改为真实图片路径
  - [x] SubTask 1.3: 为每个用户添加userId字段用于详情页跳转
  - [x] SubTask 1.4: 添加isGroupChat和activityId字段以支持群聊功能

- [x] Task 2: 实现头像点击交互与用户详情页跳转
  - [x] SubTask 2.1: 为msg-avatar元素添加点击事件监听器
  - [x] SubTask 2.2: 创建handleAvatarClick函数,实现跳转到user-detail.html?userId=xxx
  - [x] SubTask 2.3: 确保点击头像不会触发消息项的点击事件(event.stopPropagation)

- [x] Task 3: 创建B端活动列表页(activity-list.html)
  - [x] SubTask 3.1: 创建基础HTML结构,复用现有导航栏样式
  - [x] SubTask 3.2: 实现活动卡片组件样式(封面图、标题、时间、地点、参与人数)
  - [x] SubTask 3.3: 添加活动状态标签样式(报名中/进行中/已结束/已满员)
  - [x] SubTask 3.4: 实现分类筛选功能(全部/线上/线下切换)
  - [x] SubTask 3.5: 准备6个以上示例活动数据(包含真实封面图)
  - [x] SubTask 3.6: 实现活动列表渲染和点击跳转逻辑

- [x] Task 4: 创建B端活动详情页(activity-detail.html)
  - [x] SubTask 4.1: 创建页面基础结构与导航栏
  - [x] SubTask 4.2: 实现活动头部信息展示区(标题、状态标签、组织者信息)
  - [x] SubTask 4.3: 实现活动详细信息区(描述、时间、地点、费用等)
  - [x] SubTask 4.4: 实现参与者头像列表(可点击查看个人资料)
  - [x] SubTask 4.5: 添加操作按钮区域(报名/取消报名/进入群聊)
  - [x] SubTask 4.6: 实现活动相册展示区域
  - [x] SubTask 4.7: 添加相关推荐活动模块
  - [x] SubTask 4.8: 实现返回按钮逻辑(返回到活动列表)

- [x] Task 5: 集成B端活动群聊功能
  - [x] SubTask 5.1: 在dadaConversations中添加2-3个活动群聊会话数据
  - [x] SubTask 5.2: 设置群聊的type为'group',并关联对应的activityId
  - [x] SubTask 5.3: 修改群聊名称格式为"[活动名]交流群"
  - [x] SubTask 5.4: 更新handleMessageClick函数,支持群聊类型跳转
  - [x] SubTask 5.5: 修改返回按钮逻辑,从群聊返回时跳转到对应的活动详情页

- [x] Task 6: 更新现有页面导航链接
  - [x] SubTask 6.1: 在搭搭消息页面添加"活动群聊"入口按钮或tab
  - [x] SubTask 6.2: 在社交空间导航页添加"B端活动"入口
  - [x] SubTask 6.3: 确保所有页面间的导航逻辑正确且一致

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 1] and [Task 4]
- [Task 6] depends on [Task 3], [Task 4], and [Task 5]
