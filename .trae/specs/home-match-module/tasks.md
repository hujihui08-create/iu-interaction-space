# M02 首页匹配模块 - 任务列表

> 文档版本: V1.0 | 创建日期: 2026-04-16 | 模块编号: M02

## 任务依赖关系

```
Task 1 (共享组件)
├── Task 2 (歌曲匹配搜索页)
│   └── Task 3 (歌曲匹配结果页)
├── Task 4 (电影台词匹配搜索页)
│   └── Task 5 (电影台词匹配结果页)
├── Task 6 (条件匹配搜索页)
│   └── Task 7 (条件匹配结果页)
└── Task 8 (首页集成)
```

## 任务详情

- [x] **Task 1: 创建共享组件**
  - [x] SubTask 1.1: 创建用户卡片组件 (UserCard.tsx)
    - 包含：头像、用户名、匹配度百分比+渐变进度条、个人简介、标签列表、传纸条按钮
    - 支持点击跳转个人资料页
    - 支持传纸条按钮点击事件
  - [x] SubTask 1.2: 创建星空背景组件 (StarBackground.tsx)
    - 实现类星空粒子效果
    - 支持渐显动画（500ms）
    - 支持加速流动效果（用于匹配动画）
  - [x] SubTask 1.3: 创建匹配动画组件 (MatchAnimation.tsx)
    - 歌曲匹配：星空加速流动+粒子汇聚效果（1.5秒）
    - 电影匹配：星空加速流动+胶片卷轴过渡效果（1.5秒）
  - [x] SubTask 1.4: 创建底部选择面板组件 (BottomSelectPanel.tsx)
    - 从底部弹入（350ms，ease-decelerate）
    - 高度占屏幕60%
    - 支持职业、年薪、地区、星座选择

- [x] **Task 2: 开发歌曲匹配搜索页**
  - [x] SubTask 2.1: 创建 song-match-search-page.tsx
    - 页面布局：返回按钮+标题、星空背景、搜索框、标语、开始匹配按钮
    - 搜索框支持实时搜索歌词/歌手/歌曲名称
    - 未输入内容时"开始匹配"按钮灰色不可点击
  - [x] SubTask 2.2: 创建 song-match-search-preview.html
    - 使用React+Framer Motion实现
    - 包含所有动画效果
    - 支持跳转到歌曲匹配结果页

- [x] **Task 3: 开发歌曲匹配结果页（同频的人列表页）**
  - [x] SubTask 3.1: 创建 song-match-result-page.tsx
    - 页面布局：返回按钮+标题、歌曲信息区域（封面+歌名+歌手+歌词）、用户卡片列表
    - 歌词使用引号高亮显示
    - 使用UserCard组件展示匹配用户
  - [x] SubTask 3.2: 创建 song-match-result-preview.html
    - 页面从右侧滑入（350ms）
    - 卡片依次从底部滑入（间隔100ms，spring动画）
    - 支持点击卡片跳转个人资料页
    - 支持传纸条按钮跳转消息页

- [x] **Task 4: 开发电影台词匹配搜索页**
  - [x] SubTask 4.1: 创建 movie-quote-search-page.tsx
    - 页面布局：返回按钮+标题、星空背景、搜索框、标语、开始匹配按钮
    - 搜索框支持实时搜索电影名称/主演/台词内容
    - 未输入内容时"开始匹配"按钮灰色不可点击
  - [x] SubTask 4.2: 创建 movie-quote-search-preview.html
    - 使用React+Framer Motion实现
    - 包含所有动画效果
    - 支持跳转到电影台词匹配结果页

- [x] **Task 5: 开发电影台词匹配结果页（同频的人列表页）**
  - [x] SubTask 5.1: 创建 movie-quote-result-page.tsx
    - 页面布局：返回按钮+标题、电影信息区域（封面+电影名+主演+台词）、喜欢/取消喜欢按钮、用户卡片列表
    - 台词居中突出显示
    - 支持喜欢/取消喜欢操作（缩放弹跳动画）
    - 使用UserCard组件展示匹配用户
  - [x] SubTask 5.2: 创建 movie-quote-result-preview.html
    - 页面从右侧滑入（350ms）
    - 卡片依次从底部滑入
    - 喜欢按钮带缩放弹跳动画（1.0->1.3->1.0，300ms）
    - 支持点击卡片跳转个人资料页
    - 支持传纸条按钮跳转消息页

- [ ] **Task 6: 开发条件匹配搜索页**
  - [ ] SubTask 6.1: 创建 condition-match-search-page.tsx
    - 页面布局：返回按钮+标题、昵称/ID搜索框、年龄双滑块（18-50岁）、性别选择（全部/男/女）、其他条件（职业/年薪/地区/星座）、开始搜索按钮
    - 年龄滑块实时显示当前范围数值气泡
    - 性别选择带主题色下划线动画（200ms）
    - 其他条件点击弹出底部选择面板
    - 未设置条件时提示"请至少设置一个搜索条件"
  - [ ] SubTask 6.2: 创建 condition-match-search-preview.html
    - 页面从底部弹入（300ms）
    - 搜索框自动获取焦点
    - 底部选择面板从底部弹入（350ms，ease-decelerate）
    - 支持跳转到条件匹配结果页

- [ ] **Task 7: 开发条件匹配结果页**
  - [ ] SubTask 7.1: 创建 condition-match-result-page.tsx
    - 页面布局：返回按钮+首页快捷图标+标题、搜索框、结果统计、用户卡片列表
    - 使用UserCard组件展示匹配用户
    - 导航栏左侧返回按钮可返回首页，首页快捷图标可直接返回首页
  - [ ] SubTask 7.2: 创建 condition-match-result-preview.html
    - 卡片依次飞入动画
    - 支持点击卡片跳转个人资料页
    - 支持传纸条按钮跳转消息页

- [ ] **Task 8: 首页集成与跳转完善**
  - [ ] SubTask 8.1: 更新 home-page.tsx
    - 完善功能卡片点击跳转逻辑
    - 歌曲匹配 -> song-match-search-preview.html
    - 电影台词 -> movie-quote-search-preview.html
    - 条件匹配 -> condition-match-search-preview.html
    - 身边人 -> nearby-preview.html
    - 迹遇 -> encounter-preview.html
  - [ ] SubTask 8.2: 更新 home-preview.html
    - 同步上述跳转逻辑
  - [ ] SubTask 8.3: 完善底部Tab导航跳转
    - 首页 -> home-preview.html
    - 社友圈 -> community-preview.html
    - 消息 -> message-preview.html
    - 我的 -> profile-preview.html
  - [ ] SubTask 8.4: 完善烦恼粉碎机浮动按钮
    - 点击跳转 worry-crusher-preview.html
    - 支持拖拽、收起/展开、自动隐藏机制
    - 子页面自动隐藏，返回首页重新显示
  - [ ] SubTask 8.5: 完善社交空间Banner
    - 呼吸动画（缩放1.0-1.02循环，3秒周期）
    - 点击跳转 social-space-preview.html

## 任务依赖说明

- **Task 1** 是所有其他任务的基础，必须先完成
- **Task 2** 和 **Task 3** 是歌曲匹配功能的完整流程，顺序执行
- **Task 4** 和 **Task 5** 是电影台词匹配功能的完整流程，顺序执行
- **Task 6** 和 **Task 7** 是条件匹配功能的完整流程，顺序执行
- **Task 8** 依赖于所有页面开发完成，最后执行

## 文件输出清单

### TypeScript 组件文件
1. `UserCard.tsx` - 用户卡片组件
2. `StarBackground.tsx` - 星空背景组件
3. `MatchAnimation.tsx` - 匹配动画组件
4. `BottomSelectPanel.tsx` - 底部选择面板组件
5. `song-match-search-page.tsx` - 歌曲匹配搜索页
6. `song-match-result-page.tsx` - 歌曲匹配结果页
7. `movie-quote-search-page.tsx` - 电影台词匹配搜索页
8. `movie-quote-result-page.tsx` - 电影台词匹配结果页
9. `condition-match-search-page.tsx` - 条件匹配搜索页
10. `condition-match-result-page.tsx` - 条件匹配结果页

### HTML 预览文件
1. `song-match-search-preview.html`
2. `song-match-result-preview.html`
3. `movie-quote-search-preview.html`
4. `movie-quote-result-preview.html`
5. `condition-match-search-preview.html`
6. `condition-match-result-preview.html`

### 更新文件
1. `home-page.tsx` - 更新跳转逻辑
2. `home-preview.html` - 更新跳转逻辑
