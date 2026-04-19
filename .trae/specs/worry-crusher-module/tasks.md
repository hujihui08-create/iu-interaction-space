# Tasks

## 阶段一：核心发泄功能（P0优先级）

- [x] Task 1: 创建烦恼粉碎机主页面组件
  - [x] SubTask 1.1: 创建 worry-crusher-page.tsx 基础页面结构
  - [x] SubTask 1.2: 实现深紫色渐变背景（#1A1033 → #2D1B69）
  - [x] SubTask 1.3: 实现页面关闭按钮和返回逻辑
  - [x] SubTask 1.4: 创建页面预览文件 worry-crusher-preview.html

- [x] Task 2: 实现语音输入功能
  - [x] SubTask 2.1: 创建麦克风按钮组件（长按录音交互）
  - [x] SubTask 2.2: 实现声波纹动画（随音量变化颜色）
  - [x] SubTask 2.3: 实现录音时长限制（60秒）和倒计时警告
  - [x] SubTask 2.4: 实现上滑取消录音功能
  - [x] SubTask 2.5: 集成语音识别（Web Speech API备用方案）
  - [x] SubTask 2.6: 语音识别完成后自动进入怪兽吃文字动效

- [x] Task 3: 实现怪兽吃文字动效
  - [x] SubTask 3.1: 创建怪兽形象组件（SVG动画）
  - [x] SubTask 3.2: 实现文字气泡生成和分布动画
  - [x] SubTask 3.3: 实现怪兽转头、张嘴、吃文字动画
  - [x] SubTask 3.4: 添加咀嚼音效（使用Web Audio API）

- [x] Task 4: 实现清除成功动画
  - [x] SubTask 4.1: 实现背景渐变动画（深紫→暖黄）
  - [x] SubTask 4.2: 实现治愈文案逐字显示动画
  - [x] SubTask 4.3: 实现怪兽打饱嗝和挥手再见动画
  - [x] SubTask 4.4: 添加"跳过动画"按钮

- [x] Task 5: 创建四大推荐选项页面
  - [x] SubTask 5.1: 实现2x2网格布局的推荐卡片
  - [x] SubTask 5.2: 实现卡片弹入动画（间隔200ms）
  - [x] SubTask 5.3: 实现卡片点击交互（缩放+跳转）

## 阶段二：推荐列表功能（P1优先级）

- [x] Task 6: 创建美食推荐列表页
  - [x] SubTask 6.1: 创建 worry-crusher-food-page.tsx
  - [x] SubTask 6.2: 实现美食卡片列表（封面图+名称+标签+推荐理由）
  - [x] SubTask 6.3: 实现收藏功能（本地存储）
  - [x] SubTask 6.4: 创建美食详情页组件

- [x] Task 7: 创建娱乐推荐列表页
  - [x] SubTask 7.1: 创建 worry-crusher-entertainment-page.tsx
  - [x] SubTask 7.2: 实现娱乐活动卡片列表
  - [x] SubTask 7.3: 实现收藏功能
  - [x] SubTask 7.4: 创建娱乐详情页组件

- [x] Task 8: 创建音乐推荐列表页
  - [x] SubTask 8.1: 创建 worry-crusher-music-page.tsx
  - [x] SubTask 8.2: 实现音乐列表（封面+歌曲名+歌手+时长）
  - [x] SubTask 8.3: 实现播放按钮和播放状态管理
  - [x] SubTask 8.4: 创建音乐播放详情页（封面旋转+歌词+播放控件）

- [x] Task 9: 创建电影推荐列表页
  - [x] SubTask 9.1: 创建 worry-crusher-movie-page.tsx
  - [x] SubTask 9.2: 实现电影海报网格（2列，2:3比例）
  - [x] SubTask 9.3: 实现收藏功能
  - [x] SubTask 9.4: 创建电影详情页组件

## 阶段三：首页集成与优化（P0优先级）

- [x] Task 10: 首页添加浮动入口
  - [x] SubTask 10.1: 在 home-page.tsx 添加怪兽浮动按钮
  - [x] SubTask 10.2: 实现浮动按钮定位（底部导航栏上方居中偏右）
  - [x] SubTask 10.3: 实现入口动画（从底部弹入spring动画）
  - [x] SubTask 10.4: 实现收起/展开机制（3秒无操作自动收起）
  - [x] SubTask 10.5: 实现首次使用引导气泡

- [x] Task 11: 路由系统集成
  - [x] SubTask 11.1: 在 navigation-context.tsx 添加烦恼粉碎机相关路由
  - [x] SubTask 11.2: 在 router.tsx 注册烦恼粉碎机页面组件
  - [x] SubTask 11.3: 实现页面间导航和返回逻辑

## 阶段四：权限与降级处理

- [x] Task 12: 麦克风权限处理
  - [x] SubTask 12.1: 创建麦克风权限引导页
  - [x] SubTask 12.2: 实现权限检查和请求逻辑
  - [x] SubTask 12.3: 实现权限被拒绝后的引导

- [x] Task 13: 动效降级支持
  - [x] SubTask 13.1: 检测系统"减少动画"设置
  - [x] SubTask 13.2: 创建动效降级页面（简化版UI）
  - [x] SubTask 13.3: 实现动效加载失败降级

## 阶段五：数据与推荐内容

- [x] Task 14: 创建推荐数据
  - [x] SubTask 14.1: 创建美食推荐数据（20-30条本地预置数据）
  - [x] SubTask 14.2: 创建娱乐推荐数据（20-30条本地预置数据）
  - [x] SubTask 14.3: 创建音乐推荐数据（20-30条本地预置数据）
  - [x] SubTask 14.4: 创建电影推荐数据（20-30条本地预置数据）
  - [x] SubTask 14.5: 实现推荐列表随机打乱展示

- [x] Task 15: 收藏功能数据持久化
  - [x] SubTask 15.1: 实现本地存储收藏数据（localStorage）
  - [x] SubTask 15.2: 实现收藏状态管理
  - [x] SubTask 15.3: 实现收藏/取消收藏动画

# Task Dependencies

- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 3
- Task 5 依赖 Task 4
- Task 6-9 依赖 Task 5
- Task 10 依赖 Task 1
- Task 11 依赖 Task 1, 6-9
- Task 12 依赖 Task 2
- Task 13 依赖 Task 3, 4
- Task 14 依赖 Task 6-9
- Task 15 依赖 Task 6-9
