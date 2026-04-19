# 首页社交空间西安地图展示 Spec

## Why
首页社交空间的地图区域目前使用网格背景作为占位，需要替换为真实的西安市地图预览，以提升用户体验和地域归属感。

## What Changes
- 将社交空间地图的网格背景替换为西安市地图图片
- 添加地图遮罩和渐变效果，保持整体视觉风格
- 保留用户头像、定位标记等交互元素
- 添加地图加载状态处理

## Impact
- 修改文件：home-page.tsx, home-preview.html
- 新增资源：西安市地图图片（使用静态图片或地图API）
- 视觉风格：保持现有的毛玻璃效果和渐变遮罩

## ADDED Requirements

### Requirement: 西安地图展示
The system SHALL display Xi'an city map in the social space section:

#### Scenario: 地图图片显示
- **GIVEN** 用户进入首页
- **THEN** 社交空间区域应显示西安市地图作为背景
- **AND** 地图应覆盖整个地图容器区域
- **AND** 地图应使用合适的缩放级别显示西安市区

#### Scenario: 地图视觉效果
- **GIVEN** 地图显示
- **THEN** 应应用以下视觉效果：
  - 顶部渐变遮罩（从背景色到透明）
  - 底部渐变遮罩（从透明到背景色）
  - 暗色叠加层（rgba(30, 27, 56, 0.3)）
  - 保持毛玻璃边框效果

#### Scenario: 地图交互元素
- **GIVEN** 地图作为背景
- **THEN** 以下元素应正常显示在地图上方：
  - 中心定位标记（带呼吸动画）
  - 周围用户头像（带浮动动画）
  - "附近 128 人"标签
  - 点击事件应触发跳转到社交空间页面

#### Scenario: 地图加载状态
- **GIVEN** 地图图片加载中
- **THEN** 显示占位网格背景
- **WHEN** 地图加载完成
- **THEN** 淡入显示地图（duration: 0.5s）

## MODIFIED Requirements

### Requirement: 社交空间地图组件
The social space map component SHALL be modified to:

#### Scenario: 背景替换
- **GIVEN** 地图容器渲染
- **THEN** 使用西安市地图图片替代网格背景
- **AND** 网格背景作为加载占位符

#### Scenario: 视觉层次
- **GIVEN** 地图显示
- **THEN** 层次顺序为：
  1. 西安市地图图片（底层）
  2. 暗色叠加层
  3. 渐变遮罩（顶部/底部）
  4. 装饰圆点
  5. 中心定位标记
  6. 用户头像
  7. 标签（顶层）

## REMOVED Requirements
无

## 地图资源

### 方案一：静态图片
- 使用西安市卫星地图或矢量地图截图
- 推荐尺寸：800x600px
- 格式：WebP 或 JPG
- 建议：使用深色风格的地图以匹配应用主题

### 方案二：地图API
- 使用高德地图或百度地图静态图API
- 中心坐标：西安市（108.9398, 34.3416）
- 缩放级别：11-12
- 样式：深色主题

## 实现示例

```tsx
// 地图背景样式
<div 
  className="absolute inset-0"
  style={{
    backgroundImage: `url('/xian-map.jpg')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }}
/>

// 暗色叠加层
<div className="absolute inset-0 bg-[#1E1B38]/30" />

// 顶部渐变遮罩
<div 
  className="absolute top-0 left-0 right-0 h-20"
  style={{
    background: 'linear-gradient(to bottom, #1E1B38, transparent)',
  }}
/>

// 底部渐变遮罩
<div 
  className="absolute bottom-0 left-0 right-0 h-20"
  style={{
    background: 'linear-gradient(to top, #1E1B38, transparent)',
  }}
/>
```
