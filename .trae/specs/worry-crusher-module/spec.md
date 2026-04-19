# 烦恼粉碎机模块 Spec

## Why
烦恼粉碎机是 IU 交互空间社交应用中的纯情绪发泄功能模块，为用户提供一个安全、私密的情绪出口。用户可以通过语音说出烦恼，由可爱的怪兽形象"吃掉"烦恼文字，配合治愈系动画和音效，帮助用户释放负面情绪。

## What Changes
- 新增首页浮动入口按钮（怪兽形象）
- 新增语音输入页面（长按录音、声波纹动画）
- 新增怪兽吃文字动效页面（Lottie动画）
- 新增清除成功动画页面（怪兽打饱嗝、治愈文案）
- 新增四大推荐选项页面（好吃的/好玩的/好听的/好看的）
- 新增美食推荐列表页及详情页
- 新增娱乐推荐列表页及详情页
- 新增音乐推荐列表页及详情页
- 新增电影推荐列表页及详情页
- 新增麦克风权限引导页
- 新增动效降级页面（无障碍支持）

## Impact
- 受影响模块：首页（添加浮动入口）、路由系统（新增页面路由）
- 新增文件：worry-crusher-page.tsx、worry-crusher-food-page.tsx、worry-crusher-entertainment-page.tsx、worry-crusher-music-page.tsx、worry-crusher-movie-page.tsx 等
- 依赖：Framer Motion（动画）、Web Speech API（语音识别备用）

## ADDED Requirements

### Requirement: 首页浮动入口
The system SHALL provide a floating entry button on the home page for accessing the worry crusher feature.

#### Scenario: 浮动按钮展示
- **GIVEN** 用户在首页
- **WHEN** 页面加载完成
- **THEN** 显示怪兽形象浮动按钮（56x56dp，品牌色填充+白色怪兽剪影）
- **AND** 按钮位于底部导航栏上方居中偏右（距导航栏12px，距右边缘16px）

#### Scenario: 浮动按钮动画
- **GIVEN** 用户首次进入首页
- **WHEN** 页面加载完成
- **THEN** 浮动按钮从底部弹入（spring动画，300ms），伴有轻微弹跳效果

#### Scenario: 浮动按钮收起/展开
- **GIVEN** 用户已使用过烦恼粉碎机
- **WHEN** 首页停留3秒无操作
- **THEN** 浮动按钮自动收起为半隐藏状态（仅露出1/3圆形边缘+呼吸光效）
- **AND** 点击露出部分可展开完整按钮

#### Scenario: 首次使用引导
- **GIVEN** 用户首次使用烦恼粉碎机
- **WHEN** 浮动按钮显示时
- **THEN** 按钮旁弹出引导气泡"点击怪兽发泄烦恼~"
- **AND** 3秒后自动消失

### Requirement: 语音输入页面
The system SHALL provide a voice input interface for users to record their worries.

#### Scenario: 页面进入
- **GIVEN** 用户点击浮动入口
- **WHEN** 页面从底部弹入
- **THEN** 背景渐变为深紫色/暗色调（#1A1033 → #2D1B69）
- **AND** 中央显示怪兽形象（上下浮动2秒周期，眨眼间隔3-8秒随机）

#### Scenario: 长按录音
- **GIVEN** 用户在语音输入页面
- **WHEN** 长按麦克风按钮
- **THEN** 麦克风图标放大1.2倍+颜色变亮
- **AND** 周围出现声波纹动画（从中心向外扩散的同心圆，颜色随音量变化）

#### Scenario: 录音取消
- **GIVEN** 用户正在录音
- **WHEN** 手指上滑超过麦克风按钮区域后松开
- **THEN** 取消本次录音
- **AND** 显示Toast"已取消录音"

#### Scenario: 录音时长限制
- **GIVEN** 用户正在录音
- **WHEN** 录音时长达到50秒
- **THEN** 声波纹变为红色警告（#FF4757）
- **AND** 显示倒计时"剩余10秒"

#### Scenario: 录音完成
- **GIVEN** 用户松开麦克风
- **WHEN** 录音结束
- **THEN** 声波纹消失，麦克风恢复原大小
- **AND** 显示"正在识别..."+跳动的三个点动画
- **AND** 识别完成后自动进入怪兽吃文字动效

### Requirement: 怪兽吃文字动效
The system SHALL provide an animation of the monster eating the worry text bubbles.

#### Scenario: 文字气泡展示
- **GIVEN** 语音识别完成
- **WHEN** 进入动效页面
- **THEN** 文字以气泡形式随机分布在屏幕上（每个气泡含1-3个字）
- **AND** 气泡从底部弹起，带有轻微摇摆

#### Scenario: 怪兽吃文字
- **GIVEN** 文字气泡已展示
- **WHEN** 动画开始
- **THEN** 怪兽转头朝向最近的文字气泡
- **AND** 张嘴吃掉气泡（气泡飞向怪兽嘴巴，缩小消失）
- **AND** 伴随"咔嚓"音效

#### Scenario: 吃完全部文字
- **GIVEN** 怪兽吃掉所有文字气泡
- **WHEN** 最后一个气泡被吃掉
- **THEN** 怪兽打饱嗝动画（身体膨胀-收缩）
- **AND** 显示满足表情

### Requirement: 清除成功动画
The system SHALL provide a success animation after the worry is "crushed".

#### Scenario: 背景渐变
- **GIVEN** 怪兽吃完全部文字
- **WHEN** 清除成功动画开始
- **THEN** 背景从暗色调渐变为温暖明亮的色彩（1.5秒渐变）

#### Scenario: 治愈文案显示
- **GIVEN** 背景渐变完成
- **WHEN** 动画进行中
- **THEN** 文字"你的烦恼已经被我清除掉了"以逐字显示动画出现（1.5秒，每字80ms）

#### Scenario: 怪兽挥手再见
- **GIVEN** 治愈文案显示中
- **WHEN** 文案显示尾部
- **THEN** 怪兽挥手再见动画（1秒，与文案显示尾部重叠）

#### Scenario: 推荐卡片弹入
- **GIVEN** 怪兽挥手动画完成
- **WHEN** 清除成功动画结束
- **THEN** 四大推荐选项从底部依次弹入（间隔200ms，共0.8秒）

#### Scenario: 跳过动画
- **GIVEN** 用户不想观看完整动画
- **WHEN** 点击"跳过"按钮
- **THEN** 跳过剩余动画
- **AND** 直接展示推荐页

### Requirement: 四大推荐选项
The system SHALL provide four recommendation categories after the worry is crushed.

#### Scenario: 推荐卡片展示
- **GIVEN** 清除成功动画完成
- **WHEN** 展示四大推荐页
- **THEN** 显示2x2网格布局的推荐卡片
- **AND** 包含：好吃的（🍜）、好玩的（🎮）、好听的（🎵）、好看的（🎬）

#### Scenario: 点击推荐入口
- **GIVEN** 用户看到四大推荐卡片
- **WHEN** 点击任意卡片
- **THEN** 卡片按下缩放至0.95
- **AND** 跳转对应推荐列表页（从右侧滑入，350ms）

### Requirement: 美食推荐列表页
The system SHALL provide a food recommendation list page.

#### Scenario: 页面进入
- **GIVEN** 用户点击"好吃的"卡片
- **WHEN** 进入美食推荐列表页
- **THEN** 显示温暖明亮渐变背景
- **AND** 顶部导航栏（返回按钮+标题"好吃的"）

#### Scenario: 列表项展示
- **GIVEN** 用户在美食推荐列表页
- **WHEN** 页面加载完成
- **THEN** 展示美食卡片列表
- **AND** 每项包含：美食封面图（圆角卡片，16:9比例）、美食名称、标签、推荐理由、收藏按钮

#### Scenario: 点击进入详情
- **GIVEN** 用户在美食推荐列表页
- **WHEN** 点击列表项
- **THEN** 按下缩放至0.98
- **AND** 进入美食详情页（从右侧滑入，350ms）

#### Scenario: 收藏功能
- **GIVEN** 用户看到美食列表项
- **WHEN** 点击爱心图标
- **THEN** 切换收藏状态（空心↔实心）
- **AND** 播放缩放弹跳动画（1.0→1.3→1.0，300ms）

### Requirement: 娱乐推荐列表页
The system SHALL provide an entertainment recommendation list page.

#### Scenario: 页面进入
- **GIVEN** 用户点击"好玩的"卡片
- **WHEN** 进入娱乐推荐列表页
- **THEN** 显示温暖明亮渐变背景
- **AND** 顶部导航栏（返回按钮+标题"好玩的"）

#### Scenario: 列表项展示
- **GIVEN** 用户在娱乐推荐列表页
- **WHEN** 页面加载完成
- **THEN** 展示娱乐活动卡片列表
- **AND** 每项包含：活动封面图（圆角卡片，16:9比例）、活动名称、类型标签、推荐理由、收藏按钮

### Requirement: 音乐推荐列表页
The system SHALL provide a music recommendation list page.

#### Scenario: 页面进入
- **GIVEN** 用户点击"好听的"卡片
- **WHEN** 进入音乐推荐列表页
- **THEN** 显示温暖明亮渐变背景
- **AND** 顶部导航栏（返回按钮+标题"好听的"）

#### Scenario: 列表项展示
- **GIVEN** 用户在音乐推荐列表页
- **WHEN** 页面加载完成
- **THEN** 展示音乐列表
- **AND** 每项包含：歌曲封面图（正方形圆角）、歌曲名称+歌手、时长、推荐理由、播放按钮

#### Scenario: 播放音乐
- **GIVEN** 用户在音乐推荐列表页
- **WHEN** 点击播放按钮
- **THEN** 开始播放音乐
- **AND** 进入音乐播放详情页

### Requirement: 电影推荐列表页
The system SHALL provide a movie recommendation list page.

#### Scenario: 页面进入
- **GIVEN** 用户点击"好看的"卡片
- **WHEN** 进入电影推荐列表页
- **THEN** 显示温暖明亮渐变背景
- **AND** 顶部导航栏（返回按钮+标题"好看的"）

#### Scenario: 列表项展示
- **GIVEN** 用户在电影推荐列表页
- **WHEN** 页面加载完成
- **THEN** 展示电影海报网格（2列，竖版海报2:3比例）
- **AND** 每项包含：电影海报、电影名称+评分、类型标签、收藏按钮

### Requirement: 推荐详情页通用功能
The system SHALL provide common features for all recommendation detail pages.

#### Scenario: 详情页进入
- **GIVEN** 用户在推荐列表页
- **WHEN** 点击列表项
- **THEN** 进入详情页（从右侧滑入，350ms）
- **AND** 顶部显示"返回推荐列表"按钮+当前位置指示器（如"3/20"）

#### Scenario: 循环浏览切换
- **GIVEN** 用户在推荐详情页
- **WHEN** 点击"上一个"/"下一个"按钮或左右滑动
- **THEN** 切换至上一个/下一个推荐项
- **AND** 使用淡入淡出过渡动画（淡出200ms+淡入200ms=400ms）
- **AND** 最后一个之后循环回到第一个

#### Scenario: 返回逻辑
- **GIVEN** 用户在推荐详情页
- **WHEN** 点击"返回推荐列表"
- **THEN** 返回对应推荐列表页
- **AND** 逐级返回：详情页→列表页→四大推荐页→首页

### Requirement: 麦克风权限引导
The system SHALL handle microphone permission requests gracefully.

#### Scenario: 权限未授予
- **GIVEN** 用户首次点击浮动入口
- **WHEN** 麦克风权限未授予
- **THEN** 显示权限引导页
- **AND** 显示怪兽委屈表情+"我需要听到你的声音"文案

#### Scenario: 授予权限
- **GIVEN** 用户在权限引导页
- **WHEN** 点击"授予权限"按钮
- **THEN** 调起系统权限弹窗

#### Scenario: 暂不授予
- **GIVEN** 用户在权限引导页
- **WHEN** 点击"以后再说"
- **THEN** 返回首页

### Requirement: 动效降级
The system SHALL provide fallback for users who prefer reduced motion.

#### Scenario: 减少动画设置
- **GIVEN** 用户开启了系统"减少动画"设置
- **WHEN** 进入烦恼粉碎机页面
- **THEN** 自动简化动效
- **AND** 跳过复杂动画，直接显示结果

#### Scenario: 动效加载失败
- **GIVEN** 动效资源加载失败
- **WHEN** 进入动效页面
- **THEN** 显示动效降级页
- **AND** 直接显示文案，跳过动画

## MODIFIED Requirements

### Requirement: 首页页面
**修改内容**：添加烦恼粉碎机浮动入口按钮

#### Scenario: 浮动入口点击
- **GIVEN** 用户在首页
- **WHEN** 点击烦恼粉碎机浮动按钮
- **THEN** 导航至烦恼粉碎机页面（/worry-crusher）

## REMOVED Requirements
无
