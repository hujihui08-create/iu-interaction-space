# 身边人模块 Spec

## Why
身边人模块是IU交互空间社交应用首页匹配场景的核心功能之一，基于地理位置推荐附近用户，默认在300米范围内进行搜索。用户通过宇宙星空主题的沉浸式匹配界面发现周围兴趣相投的小伙伴，匹配结果以星系点地图形式展示，增强发现的趣味性和仪式感。

## What Changes
- 新增身边人模块主页面（星系匹配主界面）
- 新增定位加载过渡页（"正在定位..." + "寻找你附近的灵魂伙伴"）
- 新增搜索加载过渡页（"正在为你连接灵魂星系..." + "穿越 4.2 光年寻找最契合的 TA"）
- 新增星系点地图展示组件（地理位置聚合为星系点，上方排列用户头像）
- 新增距离筛选组件（500米、1公里、3公里、5公里、10公里、全部）
- 新增位置选择弹窗（地图选点 + 附近地点列表）
- 新增星系点放大视图（展示位置详情、用户头像列表、相邻星系点）
- 新增传纸条弹窗组件（信纸样式输入区）
- 新增空状态展示（周围无用户时的引导）
- 复用现有UserCard组件展示用户资料
- 与首页"身边人"入口卡片集成
- 与底部导航栏集成

## Impact
- 受影响模块：首页（身边人入口）、消息中心（传纸条）、个人资料页
- 新增文件：
  - `nearby-page.tsx` - 身边人模块主页面
  - `nearby-search-page.tsx` - 身边人搜索页（定位+搜索加载）
  - `nearby-result-page.tsx` - 身边人结果页（星系点地图）
  - `components/GalaxyMap.tsx` - 星系点地图组件
  - `components/LocationPicker.tsx` - 位置选择弹窗
  - `components/NoteModal.tsx` - 传纸条弹窗
  - `components/DistanceFilter.tsx` - 距离筛选组件
  - `nearby-preview.html` - 预览页面
  - `nearby-search-preview.html` - 搜索预览页面
  - `nearby-result-preview.html` - 结果预览页面
- 修改文件：
  - `home-page.tsx` - 身边人入口点击跳转
  - `router.tsx` - 添加身边人路由

## ADDED Requirements

### Requirement: 星系匹配搜索
The system SHALL provide a galaxy-themed matching interface for nearby users.

#### Scenario: 正常匹配流程
- **GIVEN** 用户在首页点击"身边人"入口
- **WHEN** 用户点击"立即匹配"按钮
- **THEN** 系统依次展示定位加载动画和搜索加载动画
- **AND** 搜索完成后以星系点地图形式展示匹配结果

#### Scenario: 定位加载过渡页
- **GIVEN** 用户点击"立即匹配"按钮
- **WHEN** 系统开始获取当前位置
- **THEN** 展示定位加载过渡页：深紫色宇宙背景 + "正在定位..." + "寻找你附近的灵魂伙伴" + 打字光标动效
- **AND** 中央光晕带呼吸脉冲效果（2-3秒周期）
- **AND** 加载超过8秒后底部显示"返回"按钮

#### Scenario: 搜索加载过渡页
- **GIVEN** 定位成功或选择新位置后
- **WHEN** 系统开始搜索附近用户
- **THEN** 展示搜索加载过渡页：深紫色宇宙背景 + "正在为你连接灵魂星系..." + "穿越 4.2 光年寻找最契合的 TA" + 打字光标动效
- **AND** 主标题省略号循环动画
- **AND** 加载超过8秒后底部显示"返回"按钮

### Requirement: 星系点地图展示
The system SHALL display matching results as a galaxy point map.

#### Scenario: 星系点地图全景
- **GIVEN** 搜索完成
- **THEN** 每个地理位置聚合为一个"星系点"（发光圆点）
- **AND** 星系点上方排列该位置的用户头像（圆形裁剪，最多5个，超出显示"+N"）
- **AND** 星系点之间有淡紫色/粉色星光连线表示地理邻近关系
- **AND** 星系点下方显示位置名称和距离信息
- **AND** 头像右上角显示在线状态（粉色=在线，灰色=离线）

#### Scenario: 点击星系点放大
- **GIVEN** 用户在星系点地图全景
- **WHEN** 用户点击某个星系点
- **THEN** 该星系点放大至屏幕中央（spring动画，scale 1.0→2.5，400ms）
- **AND** 展示位置名称（大字）、距离信息、用户头像列表（横向排列，可滑动）
- **AND** 周围显示相邻星系点（缩小版，展示头像缩略图和位置名称）

#### Scenario: 浏览相邻星系
- **GIVEN** 用户在星系点放大视图
- **WHEN** 用户左右滑动
- **THEN** 当前星系点缩小淡出，相邻星系点放大淡入（交叉溶解300ms）
- **AND** 底部显示小圆点指示当前浏览的星系

#### Scenario: 点击用户头像
- **GIVEN** 用户在星系点放大视图
- **WHEN** 用户点击用户头像
- **THEN** 进入该用户的个人资料页面（从右侧滑入，350ms）

#### Scenario: 缩小还原
- **GIVEN** 用户在星系点放大视图
- **WHEN** 用户点击空白区域或返回按钮
- **THEN** 缩小还原为星系点地图全景（spring动画，scale 2.5→1.0，350ms）

### Requirement: 距离筛选
The system SHALL provide distance filtering for nearby users.

#### Scenario: 距离筛选控件
- **GIVEN** 搜索完成后
- **THEN** 距离筛选栏从顶部滑入显示（200ms）
- **AND** 以横向可滑动的标签组（Chip）形式展示
- **AND** 选项：500米、1公里、3公里（默认选中）、5公里、10公里、全部
- **AND** 选中项为主题色填充（粉色/品红色），未选中项为半透明描边样式

#### Scenario: 切换距离筛选
- **GIVEN** 用户在距离筛选栏
- **WHEN** 用户切换距离选项
- **THEN** 自动重新搜索并更新星系点地图
- **AND** 超出范围的星系点自动隐藏

### Requirement: 选择位置
The system SHALL allow users to select a custom search location within 300 meters.

#### Scenario: 打开位置选择弹窗
- **GIVEN** 用户在星系匹配主界面
- **WHEN** 用户点击顶部导航栏的"选择位置"按钮（📍图标）
- **THEN** 弹出位置选择弹窗（从底部弹入，高度占屏幕约85%，时长350ms，ease-decelerate）

#### Scenario: 地图选点
- **GIVEN** 位置选择弹窗已打开
- **THEN** 弹窗上半部分展示地图，以用户当前位置为中心显示300米范围圈
- **AND** 地图初始缩放级别zoom level 16-17
- **AND** 用户可在地图上拖动/点击选择300米内的位置
- **AND** 选中位置超出300米范围时，自动回弹至范围边缘并提示"请在300米范围内选择"

#### Scenario: 附近地点列表
- **GIVEN** 位置选择弹窗已打开
- **THEN** 弹窗下半部分展示附近的地标/POI列表（如XX咖啡厅、XX商场等）
- **AND** 最多展示10个附近地点
- **AND** 用户可选择一个作为搜索位置

#### Scenario: 确认选择
- **GIVEN** 用户已选择位置
- **WHEN** 用户点击"确认选择"按钮
- **THEN** 弹窗关闭，自动以新位置为中心重新搜索
- **AND** 顶部"选择位置"入口显示已选位置名称

#### Scenario: 恢复当前位置
- **GIVEN** 用户选择了自定义位置
- **WHEN** 用户点击"恢复当前位置"按钮
- **THEN** 地图图钉回到用户真实位置
- **AND** 地点列表取消选中
- **AND** 顶部位置名称标签隐藏

### Requirement: 立即匹配按钮
The system SHALL provide a prominent "立即匹配" button with galaxy-themed styling.

#### Scenario: 默认态
- **GIVEN** 用户进入星系匹配主界面
- **THEN** 屏幕中央显示发光圆形"立即匹配"按钮
- **AND** 按钮外观：半透明紫色渐变填充 + 粉色/品红色发光外圈（#e879f9），带柔和光晕效果
- **AND** 按钮内容：白色闪电图标（⚡）+ 白色文字"立即匹配"
- **AND** 默认态有呼吸脉冲光效（2-3秒周期）

#### Scenario: 按下态
- **GIVEN** 用户按下"立即匹配"按钮
- **THEN** 按钮缩小至0.95 + 光效增强/亮度提升

#### Scenario: 结果态
- **GIVEN** 搜索完成后
- **THEN** "立即匹配"按钮移至底部，文案改为"换一批"
- **AND** 支持再次点击触发重新搜索

#### Scenario: 换一批冷却
- **GIVEN** 用户点击"换一批"按钮
- **THEN** 每次刷新后冷却10秒
- **AND** 冷却期间按钮置灰并显示倒计时（如"换一批 (8s)"）
- **AND** 倒计时结束后按钮恢复可点击状态

### Requirement: 空状态处理
The system SHALL display an empty state when no nearby users are found.

#### Scenario: 300米内无用户
- **GIVEN** 搜索完成后300米内无匹配用户
- **THEN** 显示空状态插画 + 文案"周围暂无小伙伴，试试换个位置？"
- **AND** 显示📍选择位置引导按钮

### Requirement: 传纸条功能
The system SHALL provide a note-passing feature for initial contact.

#### Scenario: 打开传纸条弹窗
- **GIVEN** 用户在个人资料页面
- **WHEN** 用户点击"传纸条"按钮
- **THEN** 弹出纸条输入弹窗（模拟纸质信封样式，高度占屏幕60%）

#### Scenario: 输入纸条内容
- **GIVEN** 传纸条弹窗已打开
- **THEN** 文本输入区模拟信纸样式（横线背景）
- **AND** 字数限制200字，右下角实时显示"已输入X/200字"
- **AND** 键盘弹出时弹窗自动上移并缩小高度至50%

#### Scenario: 发送纸条
- **GIVEN** 用户输入了纸条内容
- **WHEN** 用户点击"发送"按钮
- **THEN** 纸条飞行抛物线动画（模拟真实纸条飞出效果，500ms）
- **AND** 弹窗关闭，自动跳转至消息-传纸条聊天页
- **AND** 顶部显示绿色toast"纸条已送达"（自动消失2秒）

### Requirement: 顶部导航栏
The system SHALL provide a navigation bar for the nearby module.

#### Scenario: 导航栏元素
- **GIVEN** 用户在星系匹配主界面
- **THEN** 顶部导航栏显示：返回按钮（左）、标题"身边人"（中）、选择位置按钮📍 + 刷新按钮（右）
- **AND** 选择位置按钮始终显示📍图标
- **AND** 选中自定义位置后图标下方显示小字位置名称标签（单行，超出截断）

### Requirement: 异常处理
The system SHALL handle various error scenarios gracefully.

#### Scenario: 定位权限未授予
- **GIVEN** 用户未授权定位权限
- **WHEN** 用户进入身边人模块
- **THEN** 弹出权限申请弹窗
- **AND** 若用户拒绝，引导用户前往设置开启定位

#### Scenario: 定位失败
- **GIVEN** 定位过程中发生错误
- **THEN** 提示"定位失败，请检查定位服务"

#### Scenario: 网络异常
- **GIVEN** 网络连接异常
- **THEN** 提示"网络异常，无法获取周围用户"

#### Scenario: 加载超时
- **GIVEN** 加载时间超过8秒
- **THEN** 加载页底部显示"返回"文字按钮
- **AND** 用户可点击退出加载状态

## MODIFIED Requirements

### Requirement: 首页身边人入口
The home page SHALL navigate to the nearby module when the nearby card is clicked.

#### Scenario: 点击身边人入口
- **GIVEN** 用户在首页
- **WHEN** 用户点击"身边人"功能卡片
- **THEN** 跳转到身边人模块主页面

### Requirement: 路由集成
The router SHALL include routes for the nearby module.

#### Scenario: 路由配置
- **GIVEN** 用户导航到身边人相关页面
- **THEN** 支持以下路由：
  - `/nearby` - 身边人主页面
  - `/nearby-search` - 身边人搜索页
  - `/nearby-result` - 身边人结果页

## REMOVED Requirements
None.
