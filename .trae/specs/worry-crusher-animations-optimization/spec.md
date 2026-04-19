# 烦恼粉碎机动画优化 Spec

## Why
当前烦恼粉碎机的声波纹动画和录音按钮的视觉反馈不够精致，需要优化以提升用户体验，让交互更加流畅和愉悦。

## What Changes
- 优化声波纹动画效果（进入页面时的波浪动画）
- 优化录音按钮点击后的红色圆圈视觉反馈

## Impact
- 受影响文件：worry-crusher-page.tsx、worry-crusher-preview.html
- 依赖：Framer Motion动画库

## ADDED Requirements

### Requirement: 声波纹动画优化
The system SHALL provide an optimized sound wave animation when entering the voice input page.

#### Scenario: 待机动画
- **GIVEN** 用户进入语音输入页面
- **WHEN** 页面加载完成且未开始录音
- **THEN** 显示柔和的呼吸式波浪动画
- **AND** 波浪颜色为淡蓝色/天蓝色系（#87CEEB）
- **AND** 动画节奏舒缓，营造平静氛围

#### Scenario: 录音中动画
- **GIVEN** 用户长按麦克风开始录音
- **WHEN** 录音进行中
- **THEN** 波浪从中心向外扩散
- **AND** 波浪颜色随音量变化（淡蓝→粉色渐变）
- **AND** 波浪数量3-4个，间隔均匀
- **AND** 动画流畅无卡顿

### Requirement: 录音按钮视觉反馈优化
The system SHALL provide optimized visual feedback when the record button is pressed.

#### Scenario: 按钮按下效果
- **GIVEN** 用户按下麦克风按钮
- **WHEN** 按钮被按下
- **THEN** 按钮缩放至1.15倍（spring动画，stiffness: 400, damping: 20）
- **AND** 按钮颜色从蓝紫渐变变为粉色（#FF6B9D）
- **AND** 按钮周围出现柔和的光晕效果（box-shadow）

#### Scenario: 红色圆圈动画
- **GIVEN** 用户正在录音
- **WHEN** 录音进行中
- **THEN** 按钮周围出现红色/粉色同心圆扩散
- **AND** 圆圈从按钮边缘向外扩散
- **AND** 圆圈透明度从高到低渐变
- **AND** 圆圈颜色为粉色系（#FF6B9D，透明度0.6→0）
- **AND** 圆圈扩散范围控制在按钮周围100px内
- **AND** 动画周期1.5秒，循环播放

#### Scenario: 按钮释放效果
- **GIVEN** 用户松开麦克风按钮
- **WHEN** 录音结束
- **THEN** 红色圆圈动画消失
- **AND** 按钮恢复原始大小和颜色
- **AND** 过渡动画流畅（300ms）

## MODIFIED Requirements

### Requirement: 声波纹组件
**修改内容**：优化SoundWaves组件的动画效果

#### Scenario: 优化后的声波纹
- **GIVEN** 声波纹组件被渲染
- **WHEN** isRecording状态变化
- **THEN** 波浪动画更加柔和自然
- **AND** 颜色过渡更加平滑
- **AND** 避免过于刺眼的颜色变化

### Requirement: 麦克风按钮
**修改内容**：优化按钮的视觉反馈

#### Scenario: 优化后的按钮交互
- **GIVEN** 麦克风按钮被渲染
- **WHEN** 用户与按钮交互
- **THEN** 红色圆圈动画更加精致
- **AND** 按钮状态变化更加明显
- **AND** 整体视觉效果更加和谐

## REMOVED Requirements
无
