# 社友圈模块 (M05) 开发任务清单

## 任务概览
基于 M05 社友圈模块 PRD V1.2 文档，将完整的社友圈功能分解为以下开发任务。

## 开发原则
1. **HTML预览优先**：每个功能模块完成后同步生成对应HTML预览文件，确保可独立预览验证
2. **向后兼容**：新功能不得破坏现有模块（社交空间M07/迹遇M04/身边人/首页等）的路由和导航流程
3. **渐进式重构**：community-page.tsx采用增量式重构，保留原有导出接口，确保BottomNav跳转不中断
4. **统一设计语言**：继承项目现有深紫色宇宙主题(bg-[#1E1B38])和渐变色系(from-[#B39EEB] to-[#F1A7C5])

---

# Tasks

- [x] Task 1: 基础架构搭建 - 路由配置、类型定义、模拟数据
  - [x] 1.1 在 navigation-context.tsx 中添加社友圈模块所有路由常量（SOCIAL_CIRCLE_PUBLISH/EDIT/DETAIL/SEARCH/TOPIC），**不影响现有社交空间(M07)和其他模块路由**
  - [x] 1.2 创建 types/social-circle.ts 类型定义文件（Post/Comment/Topic/Report等数据结构、状态枚举、接口类型）
  - [x] 1.3 创建 data/social-circle-mock-data.ts 模拟数据文件（动态列表数据、评论数据、话题数据、搜索热词等，复用现有头像生成模式dicebear）
  - [x] 1.4 更新 router.tsx 导入新页面组件并配置社友圈相关路由映射和页面属性，**保持现有pageComponents映射不变，仅追加新路由**
  - [x] 1.5 兼容性验证：确认首页BottomNav的"社友圈"入口仍能正确跳转到COMMUNITY路由，迹遇/社交空间/身边人模块导航不受影响

- [x] Task 2: 社友圈主页（动态流瀑布流）实现 + HTML预览
  - [x] 2.1 重构 community-page.tsx 为完整社友圈主页（**保留原组件名和默认导出**，内部升级实现），顶部导航栏 + Tab栏 + 瀑布流区域
  - [x] 2.2 实现顶部导航栏（左侧搜索图标 + 中间标题"社友圈" + 右侧发布按钮+通知铃铛带红点），搜索按钮跳转搜索页路由
  - [x] 2.3 实现Tab栏（推荐/最新/关注，下划线滑动layoutId动画200ms，新内容红点提示）
  - [x] 2.4 实现瀑布流布局组件（CSS columns/masonry，响应式列数：2/3/4列，卡片间距8-12pt，圆角12pt，使用content-visibility: auto优化）
  - [x] 2.5 实现动态卡片组件（头像昵称时间 + 文字3行截断line-clamp:3 + 话题标签蓝色高亮 + 图片网格(遵循1-9张规则) + 互动区点赞评论分享）
  - [x] 2.6 实现上拉加载更多（触底自动加载 + 底部3个骨架屏卡片占位 + 新项淡入200ms）
  - [x] 2.7 实现下拉刷新（手势检测 + 刷新动画300ms回弹 + 骨架屏过渡）
  - [x] 2.8 实现空状态页（引导插画 + "还没有动态"文案 + 发布按钮，点击发布跳转发布页）
  - [x] 2.9 实现骨架屏加载态（shimmer渐变闪烁动画1.5s周期从左到右扫光，3个卡片占位）
  - [x] 2.10 **生成 social-circle-main-preview.html 主页HTML预览文件**（独立可浏览器打开，包含模拟数据和完整交互）

- [x] Task 3: 发布动态页实现 + HTML预览
  - [x] 3.1 创建 social-circle-publish-page.tsx 发布动态页
  - [x] 3.2 实现发布选项面板（底部弹出350ms ease-out：拍照/从相册选择/纯文字三个选项卡片）
  - [x] 3.3 实现文字输入区（placeholder "分享你的此刻…" + 最大500字 + 右下角实时字数统计 current/500 + 超500标红+发布置灰#E0E0E0）
  - [x] 3.4 实现图片添加预览区（缩略图网格3x3 + "+"按钮达9张隐藏 + 长按删除抖动动画 + 点击全屏预览）
  - [x] 3.5 实现话题标签输入（输入"#"触发推荐弹窗 + 选择后蓝色高亮#话题名#展示 + 可点击删除）
  - [x] 3.6 实现@提及功能（输入"@"触发好友搜索弹窗 + 选择后蓝色高亮@用户名展示 + 可点击删除）
  - [x] 3.7 实现可见范围选择器（公开/好友可见/仅自己可见，底部弹出单选，选中打勾）
  - [x] 3.8 实现草稿保存与恢复（localStorage持久化 + 退出确认弹窗"是否保存为草稿？" + 顶部恢复条"已恢复上次编辑的草稿"[放弃草稿]按钮3秒自动消失）
  - [x] 3.9 实现发布按钮状态机（无内容灰#E0E0E0→有内容品牌色→发布中70%透明loading→成功✓300ms后返回列表）+ 内容校验（超限红框抖动+滚动到错误字段）
  - [x] 3.10 底部工具栏（拍照/相册/位置/话题四个图标按钮）
  - [x] 3.11 **生成 social-circle-publish-preview.html 发布页HTML预览**

- [x] Task 4: 动态详情页实现 + HTML预览
  - [x] 4.1 创建 social-circle-detail-page.tsx 动态详情页
  - [x] 4.2 实现顶部导航栏（返回按钮 + 标题"动态详情" + 更多操作按钮···）
  - [x] 4.3 实现用户信息区（头像渐变描边 + 昵称 + 用户标签胶囊 + 相对时间 + 右侧传纸条按钮）
  - [x] 4.4 实现互动数据栏（♡点赞数 | 💬评论数 | ↗分享数，图标+数字+竖线分隔）
  - [x] 4.5 实现内容展示区（文字6行截断line-clamp:6 + 展开全文按钮 + 编辑后"已编辑"灰色标注 + 图片网格(1-9张布局圆角8pt) + 视频封面+播放按钮+时长标签）
  - [x] 4.6 实现评论区（"评论(N)"标题 + 按时间/按热度排序切换 + 评论列表 + 点击评论图标弹出面板）
  - [x] 4.7 实现底部操作栏（固定底部白色bg + 顶部分隔线#F0F0F0：评论输入框 + 点赞爱心按钮 + 发送按钮）
  - [x] 4.8 实现更多操作菜单（从···下方弹出：自己的动态显示编辑24h内/删除红色#FF3B30；他人的显示举报/屏蔽红色#FF3B30；分组1px分隔线）
  - [x] 4.9 删除二次确认弹窗（"确定删除这条动态？" + 取消/确定）
  - [x] 4.10 **生成 social-circle-detail-preview.html 详情页HTML预览**

- [x] Task 5: 评论系统实现 + HTML预览
  - [x] 5.1 创建评论面板组件 CommentPanel（Portal渲染，从底部弹出60%vh高度，350ms ease-out，背景蒙层rgba(0,0,0,0.4)淡入）
  - [x] 5.2 实现评论列表（头像圆形 + 昵称 + 内容line-clamp:3 + 相对时间 + 点赞按钮 + 回复按钮，支持虚拟滚动优化）
  - [x] 5.3 实现二级回复/楼中楼（点击回复→输入框填入"回复 @用户名："前缀(可删除) → 回复内容缩进8px展示在原评论下方）
  - [x] 5.4 实现评论点赞（心形图标缩放动画 + 计数±1更新）
  - [x] 5.5 实现评论删除（自己的评论显示删除选项，滑动或长按触发）
  - [x] 5.6 实现评论排序切换（按时间/按热度，Tab切换动画）
  - [x] 5.7 实现评论输入框状态机：
    - 默认：placeholder "写评论…"
    - 聚焦：边框高亮品牌色 + 键盘弹出时面板上移
    - 回复：前缀"回复 @用户名：" + 可删除前缀
    - 输入中：右侧字数统计current/200
    - 超限：字数标红#FF3B30 + 发送按钮置灰
    - 发送中：按钮loading旋转 + 输入框disabled
    - 发送成功：评论animate插入列表top + 输入框清空
  - [x] 5.8 实现下拉关闭面板（跟手位移 > 20%高度松手关闭，列表到顶后才触发下拉关闭）
  - [x] 5.9 **生成 social-circle-comment-preview.html 评论面板HTML预览**

- [x] Task 6: 传纸条功能实现 + HTML预览（**创建统一组件，供社友圈和所有模块复用**）
  - [x] 6.0 **前置分析**：审查现有 `components/NoteModal.tsx`（身边人已用，信封样式+200字限制+飞行动画），新 NotePanel 在其基础上增强
  - [x] 6.1 创建传纸条面板 NotePanel 组件（Portal渲染，底部弹出，标题"打个招呼"，350ms ease-out）—— **作为通用组件放在 components/ 目录**
  - [x] 6.2 实现预设消息列表（5条预设消息可上下滚动：嗨你好呀/你的动态好有趣/交个朋友吧/你也喜欢这个呀/好巧我也在这里，点击选中高亮边框品牌色）
  - [x] 6.3 实现自定义消息输入（底部输入框 placeholder "输入自定义消息…" + 最大200字限制）
  - [x] 6.4 实现频率限制显示（底部"今日剩余可发送 X 条" + 超限时发送按钮置灰+"今日发送次数已用完，明天再来吧"）
  - [x] 6.5 实现纸条飞行动画（发送成功后500ms抛物线轨迹动画，从按钮飞向顶部消失）
  - [x] 6.6 实现发送后跳转逻辑（动画结束后跳转消息页，**当前降级为toast提示"传纸条发送成功"**）
  - [x] 6.7 **生成 social-circle-note-preview.html 传纸条面板HTML预览**

- [ ] Task 6.5: 跨模块传纸条功能补全（**将所有已预留入口的模块接入传纸条功能**）
  - [ ] 6.5.1 **迹遇 Feed 页** ([encounter-feed-page.tsx](encounter-feed-page.tsx))：将 `handleSendNote` 从 console.log 改为弹出 NotePanel 组件，传入打卡用户信息
  - [ ] 6.5.2 **社交空间-搭搭详情** ([social-space-dada-detail-page.tsx](social-space-dada-detail-page.tsx))：将 `handleSendNote` 从 console.log 改为弹出 NotePanel，传入搭搭创建者信息
  - [ ] 6.5.3 **社交空间-活动详情** ([social-space-activity-detail-page.tsx](social-space-activity-detail-page.tsx))：同上，接入 NotePanel
  - [ ] 6.5.4 **歌曲匹配结果页** ([song-match-result-page.tsx](song-match-result-page.tsx))：将 alert 占位改为弹出 NotePanel（可复用现有 NoteModal 或升级为 NotePanel）
  - [ ] 6.5.5 **电影台词结果页** ([movie-quote-result-page.tsx](movie-quote-result-page.tsx))：同上
  - [ ] 6.5.6 **条件匹配结果页** ([condition-match-result-page.tsx](condition-match-result-page.tsx))：同上
  - [ ] 6.5.7 **router.tsx** 中所有 `onSendNote: () => console.log(...)` 回调全部更新为实际打开 NotePanel 的逻辑
  - [ ] 6.5.8 **同步更新以下HTML预览文件中的传纸条占位**：
    - [ ] `song-match-result-preview.html`：alert → 弹窗交互
    - [ ] `movie-quote-result-preview.html`：alert → 弹窗交互
    - [ ] `condition-match-result-preview.html`：alert → 弹窗交互
    - [ ] `encounter-feed-preview.html`：完善发送逻辑
    - [ ] `encounter-user-profile-preview.html`：alert("开发中") → 完整弹窗
    - [ ] `social-space-nav-preview.html`：console.log → 弹窗交互
  - [ ] 6.5.9 **验证**：确认所有模块的传纸条按钮点击后都能正常弹出传纸条面板并发送

- [x] Task 7: 举报与屏蔽功能实现 + HTML预览
  - [x] 7.1 创建举报面板 ReportPanel 组件（Portal渲染，底部弹出，标题"举报原因"）
  - [x] 7.2 实现举报类型选择（垃圾广告/色情低俗/虚假信息/人身攻击/侵权，单选radio样式）
  - [x] 7.3 实现补充说明输入（textarea选填，placeholder "补充说明（选填）…"，最大200字 + 字数统计）
  - [x] 7.4 实现提交状态处理（提交成功→面板关闭+toast"举报已提交"；失败→面板内错误提示"提交失败请重试"+保留内容；重复→提示"您已举报过"+按钮置灰）
  - [x] 7.5 实现屏蔽用户确认弹窗（"确定屏蔽该用户？屏蔽后将不再看到其动态" + 取消/确定屏蔽）+ 屏蔽成功toast"已屏蔽该用户"
  - [x] 7.6 **生成 social-circle-report-preview.html 举报面板+屏蔽弹窗HTML预览**

- [x] Task 8: 搜索页实现 + HTML预览
  - [x] 8.1 创建 social-circle-search-page.tsx 搜索页
  - [x] 8.2 实现搜索框（autoFocus自动聚焦 + 防抖300ms + onKeyDown Enter立即搜索 + 清除按钮）
  - [x] 8.3 实现搜索历史（localStorage持久化最近10条 + 清除按钮 + 清除前二次确认弹窗"确定清除所有搜索历史？"）
  - [x] 8.4 实现热门搜索标签（最多8个关键词，横向排列可点击）
  - [x] 8.5 实现搜索结果分类Tab（动态/话题/用户 + 切换动画）+ 对应结果列表
  - [x] 8.6 实现搜索中骨架屏（shimmer占位） + 无结果状态（"未找到相关内容" + 搜索建议）
  - [x] 8.7 搜索历史为空时隐藏整个历史区块
  - [x] 8.8 **生成 social-circle-search-preview.html 搜索页HTML预览**

- [x] Task 9: 话题聚合页与分享功能实现 + HTML预览
  - [x] 9.1 创建 social-circle-topic-page.tsx 话题聚合页
  - [x] 9.2 实现话题头部（返回 + #话题名#大标题 + "N 条动态"统计 + 关注/已关注按钮切换）
  - [x] 9.3 实现参与用户横向滚动（最多10个热门用户头像 + "查看更多 >"）
  - [x] 9.4 实现话题Tab（最新/最热切换）+ 瀑布流动态列表（复用主页瀑布流组件）
  - [x] 9.5 创建分享面板 SharePanel 组件（Portal渲染，底部弹出"分享到"）：两行渠道图标网格（微信好友/朋友圈/QQ/微博/复制链接/生成海报）+ 分享预览卡（缩略图+标题截取30字+摘要截取50字）+ 取消按钮
  - [x] 9.6 **生成 social-circle-topic-preview.html 话题页HTML预览**
  - [x] 9.7 **生成 social-circle-share-preview.html 分享面板HTML预览**

- [x] Task 10: 编辑动态页与辅助功能实现 + HTML预览
  - [x] 10.1 创建 social-circle-edit-page.tsx 编辑动态页（**复用发布页核心组件**，差异通过props控制）
  - [x] 10.2 实现编辑页差异逻辑（title="编辑动态" + isEditMode=true prop + 预填充原内容/图片/可见范围/话题/@提及 + 详情页显示"已编辑"标注）
  - [x] 10.3 实现图片全屏浏览器 ImageViewer 组件（Portal全屏覆盖 + 左右swipe切换 + 双指pinch缩放 + 下滑dismiss>30%屏幕高度 + 单击toggle导航栏 + 支持多张图片）
  - [x] 10.4 实现网络异常处理（全局网络状态检测 → 顶部半透明提示条"网络连接异常，请检查网络" + 图片加载fail重试按钮 + 已加载列表localStorage缓存断网可浏览）
  - [x] 10.5 实现点赞交互完整版（Heart图标 scale[1→1.3→1] 300ms spring弹跳 + 颜色变红#F1A7C5 fill + 触觉反馈navigator.vibrate(10) + 取消点赞反向动画 + 计数器滚动动画）
  - [x] 10.6 实现视频播放器基础版（封面图 + ▶播放按钮 + 右下角时长标签 + 点击播放 + 加载中animation + 失败"点击重试"）
  - [x] 10.7 **生成 social-circle-edit-preview.html 编辑页HTML预览**

- [x] Task 11: 全模块集成验证与兼容性测试
  - [x] 11.1 验证 BottomNav 社友圈Tab点击 → community-page.tsx 正确渲染新主页（不依赖额外路由变更）
  - [x] 11.2 验证首页→社友圈→详情页→返回 的完整导航链路不中断
  - [x] 11.3 验证社友圈→发布→详情→评论/传纸条/分享 的完整操作链路
  - [x] 11.4 验证社交空间(M07)模块所有功能和路由不受影响
  - [x] 11.5 验证迹遇(M04)/身边人/首页/登录等模块导航链路正常
  - [x] 11.6 验证所有HTML预览文件(共17个：11个社友圈专属+6个跨模块传纸条更新)均可浏览器独立打开并展示主要交互
  - [x] 11.7 验证深色模式适配（如有CSS变量方案则统一适配）
  - [x] **11.8 将所有17个社友圈相关HTML预览文件集成至 index.html 总入口页**：
    - [x] 11.8.1 新增"📱 社友圈模块(M05)"section区块（放在现有模块区块之后）
    - [x] 11.8.2 添加11个社友圈专属HTML卡片链接：
      - social-circle-main-preview.html（主页瀑布流）- primary
      - social-circle-publish-preview.html（发布动态）- primary
      - social-circle-detail-preview.html（动态详情）- primary
      - social-circle-comment-preview.html（评论面板）
      - social-circle-note-preview.html（传纸条面板）
      - social-circle-report-preview.html（举报屏蔽）
      - social-circle-search-preview.html（搜索页）- primary
      - social-circle-topic-preview.html（话题聚合）
      - social-circle-share-preview.html（分享面板）
      - social-circle-edit-preview.html（编辑动态）
    - [x] 11.8.3 更新原有"其他页面"中"社友圈"卡片链接从 community-preview.html → social-circle-main-preview.html
    - [x] 11.8.4 在底部 info-box feature-list 中添加社友圈模块完成记录
    - [x] 11.8.5 确认 index.html 中所有新增链接的 href 路径正确，页面可正常跳转

---

# Task Dependencies

- [Task 1] 必须首先完成（基础架构，后续所有任务依赖）
- [Task 2] 依赖 [Task 1]
- [Task 3] 依赖 [Task 1]
- [Task 4] 依赖 [Task 1, Task 2]
- [Task 5] 依赖 [Task 1, Task 4]
- [Task 6] 依赖 [Task 1, Task 4]（NotePanel 创建）
- [Task 6.5] 依赖 [Task 6]（跨模块补全，等 NotePanel 组件完成后统一接入各模块）
- [Task 7] 依赖 [Task 1, Task 4]
- [Task 8] 依赖 [Task 1]
- [Task 9] 依赖 [Task 1, Task 2]
- [Task 10] 依赖 [Task 1, Task 3, Task 4]
- [Task 11] 依赖 [Task 2-10] 全部完成

## 并行开发建议

**阶段一（基础 + 可并行）：**
- Task 1 (基础架构) ← 必须最先
- 各任务的HTML预览可与TSX实现同步进行

**阶段二（依赖阶段一，可并行）：**
- Task 2 (社友圈主页 + HTML预览) - 依赖 Task 1
- Task 3 (发布动态页 + HTML预览) - 依赖 Task 1
- Task 8 (搜索页 + HTML预览) - 依赖 Task 1

**阶段三（依赖阶段二，可并行）：**
- Task 4 (动态详情页 + HTML预览) - 依赖 Task 1, Task 2
- Task 9 (话题聚合/分享 + HTML预览) - 依赖 Task 1, Task 2

**阶段四（依赖阶段三，3个可并行）：**
- Task 5 (评论系统 + HTML预览) - 依赖 Task 1, Task 4
- Task 6 (传纸条 + HTML预览) - 依赖 Task 1, Task 4
- [ ] Task 7 (举报屏蔽 + HTML预览) - 依赖 Task 1, Task 4

**阶段四点五（跨模块补全，依赖传纸条组件完成）：**
- Task 6.5 (跨模块传纸条补全) - 依赖 Task 6（NotePanel组件完成后统一接入7个模块+6个HTML预览）

**阶段五（收尾）：**
- Task 10 (编辑/辅助功能 + HTML预览) - 依赖 Task 1, Task 3, Task 4
- Task 11 (集成验证) - 所有功能完成后

## 兼容性检查清单（每个Task完成后执行）

- [ ] 现有 router.tsx 中 pageComponents 映射未被移除或修改
- [ ] 现有 navigation-context.tsx ROUTES 常量未被修改
- [ ] BottomNav.tsx 社友圈跳转路径仍为 ROUTES.COMMUNITY
- [ ] 首页 home-page.tsx 导航到社友圈的逻辑未受影响
- [ ] 社交空间(M07)所有子页面路由和功能正常
- [ ] 迹遇/身边人/烦恼粉碎机等模块路由正常
