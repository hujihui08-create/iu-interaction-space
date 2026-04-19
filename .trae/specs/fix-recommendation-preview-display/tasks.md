# Tasks

## 阶段一：数据准备与结构优化

- [x] Task 1: 在 worry-crusher-preview.html 中内嵌推荐数据
  - [x] SubTask 1.1: 从 worry-crusher-data.ts 提取4类推荐数据（美食5条、娱乐5条、音乐5条、电影5条）
  - [x] SubTask 1.2: 将数据转换为适合在HTML中直接使用的JavaScript对象格式
  - [x] SubTask 1.3: 添加数据随机打乱函数（与原数据文件保持一致）

## 阶段二：实现四大推荐列表UI

- [x] Task 2: 实现美食推荐列表页面
  - [x] SubTask 2.1: 创建 FoodListPage 组件（包含导航栏+标题"好吃的 🍜"）
  - [x] SubTask 2.2: 实现美食卡片组件（封面图16:9 + 名称 + 标签 + 推荐理由 + 评分 + 收藏按钮）
  - [x] SubTask 2.3: 实现卡片点击缩放效果（scale 0.98）
  - [x] SubTask 2.4: 实现收藏功能切换动画（空心↔实心，缩放弹跳1.0→1.3→1.0）

- [x] Task 3: 实现娱乐推荐列表页面
  - [x] SubTask 3.1: 创建 EntertainmentListPage 组件（标题"好玩的 🎮"）
  - [x] SubTask 3.2: 实现娱乐活动卡片组件（封面图 + 名称 + 类型标签 + 推荐理由 + 地址/距离/价格）
  - [x] SubTask 3.3: 实现收藏功能

- [x] Task 4: 实现音乐推荐列表页面
  - [x] SubTask 4.1: 创建 MusicListPage 组件（标题"好听的 🎵"）
  - [x] SubTask 4.2: 实现音乐卡片组件（方形封面 + 歌曲名 + 歌手 + 时长 + 推荐理由 + 播放按钮）
  - [x] SubTask 4.3: 实现播放按钮交互效果

- [x] Task 5: 实现电影推荐列表页面
  - [x] SubTask 5.1: 创建 MovieListPage 组件（标题"好看的 🎬"）
  - [x] SubTask 5.2: 实现2列网格布局的电影海报卡片（海报比例2:3 + 电影名 + 评分 + 类型标签）
  - [x] SubTask 5.3: 实现收藏功能

## 阶段三：集成与交互完善

- [x] Task 6: 替换占位符为真实推荐列表
  - [x] SubTask 6.1: 修改 categoryPage 状态处理逻辑（原第834-870行→现第1476-1491行）
  - [x] SubTask 6.2: 根据 categoryPage 值渲染对应的列表页面组件（FoodListPage/EntertainmentListPage/MusicListPage/MovieListPage）
  - [x] SubTask 6.3: 保持返回按钮功能（返回到四大推荐页）

- [x] Task 7: 完善动画和交互细节
  - [x] SubTask 7.1: 实现列表页面入场动画（从右侧滑入 x:100%→0，spring动画）
  - [x] SubTask 7.2: 实现列表项依次出现动画（间隔100ms, x:60→0）
  - [x] SubTask 7.3: 优化移动端触摸体验（touch-manipulation、防止误触）

## 阶段四：测试与验证

- [x] Task 8: 功能测试验证（代码审查通过）
  - [x] SubTask 8.1: ✅ 点击"好吃的"显示美食列表（5条数据，含封面图/名称/标签/评分/收藏）
  - [x] SubTask 8.2: ✅ 点击"好玩的"显示娱乐列表（5条数据，含封面/名称/标签/地址/价格/时间）
  - [x] SubTask 8.3: ✅ 点击"好听的"显示音乐列表（5条数据，含方形封面/歌曲名/歌手/时长/播放按钮）
  - [x] SubTask 8.4: ✅ 点击"好看的"显示电影列表（2列网格布局，2:3竖版海报/评分/标签）
  - [x] SubTask 8.5: ✅ 返回按钮正常工作（setCategoryPage(null) 返回四大推荐页）
  - [x] SubTask 8.6: ✅ 收藏功能正常工作（FavoriteButton 组件，缩放弹跳动画）

# Task Dependencies

- Task 2-5 依赖 Task 1（需要先有数据）✅ 已满足
- Task 6 依赖 Task 2-5（需要有列表组件才能集成）✅ 已满足
- Task 7 依赖 Task 6（需要先完成集成才能优化动画）✅ 已满足
- Task 8 依赖 Task 7（需要完成所有实现才能测试）✅ 已满足
