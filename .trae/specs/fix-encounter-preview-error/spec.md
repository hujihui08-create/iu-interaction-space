# 修复迹遇预览页面报错 Spec

## Why
迹遇预览页面 `encounter-preview.html` 每次加载时都会产生 2 条错误日志：
1. `net::ERR_ABORTED` - 页面加载被中止
2. `Minified React error #130` - React 渲染错误，表示对象作为 React 子元素无效

这导致页面无法正常显示，影响用户体验。

## What Changes
- 修复 `encounter-preview.html` 中的 React/Motion 库引用问题
- 添加缺失的 `lucide` 图标库加载
- 修复 Motion 库解构赋值问题
- 添加错误处理和降级方案

## Impact
- Affected specs: encounter-module
- Affected code: encounter-preview.html

## ADDED Requirements
### Requirement: 修复 React 渲染错误
The system SHALL 确保 encounter-preview.html 页面能够正常加载和渲染，不产生错误日志。

#### Scenario: 页面正常加载
- **WHEN** 用户打开 encounter-preview.html 页面
- **THEN** 页面应该正常显示，不产生 ERR_ABORTED 错误
- **AND** 不产生 React error #130 错误

#### Scenario: 图标正常显示
- **WHEN** 页面加载完成
- **THEN** 所有图标（ChevronLeft, MapPin, User 等）应该正常显示

#### Scenario: 动画正常播放
- **WHEN** 页面加载完成
- **THEN** Motion 动画应该正常播放（气泡浮动、背景动画等）

## MODIFIED Requirements
### Requirement: 库加载方式
**修改前**: 使用 `window.Motion || window.FramerMotion` 获取 Motion 库
**修改后**: 
- 添加 `lucide` 库加载
- 使用与 encounter-checkin-preview.html 一致的库加载方式
- 修复 Motion 库解构赋值

## REMOVED Requirements
无
