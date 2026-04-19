# 修复登录跳转白屏问题 Spec

## Why
用户在登录页面点击"进入星球"按钮后，跳转到引导页时出现白屏问题。这可能是由于页面资源加载失败、React/Motion库加载错误或脚本执行异常导致的。需要诊断并修复此问题，确保登录流程正常运行。

## What Changes
- 诊断登录跳转白屏问题的根本原因
- 修复资源加载问题（CDN链接、脚本加载顺序）
- 修复React/Motion库的引用问题
- 添加错误处理和加载状态提示
- 确保所有跳转链接正确
- **同步检查所有其他页面是否存在相同问题**

## Impact
- 修改文件：login-preview.html, onboarding-preview.html
- 可能影响的文件：profile-setup-preview.html, forgot-password-preview.html
- **需要检查的所有页面：home-preview.html, nearby-preview.html, encounter-preview.html, worry-crusher-preview.html, community-preview.html 等所有HTML文件**

## ADDED Requirements

### Requirement: 诊断白屏问题
The system SHALL diagnose the white screen issue:

#### Scenario: 检查资源加载
- **GIVEN** 用户访问登录页面
- **THEN** 检查所有CDN资源是否正确加载
- **AND** 检查React、ReactDOM、Motion库是否可用
- **AND** 检查Babel是否正确编译JSX

#### Scenario: 检查脚本执行
- **GIVEN** 页面加载完成
- **THEN** 检查控制台是否有JavaScript错误
- **AND** 检查React组件是否正确渲染

### Requirement: 修复资源加载
The system SHALL fix resource loading issues:

#### Scenario: 添加资源加载错误处理
- **GIVEN** CDN资源加载失败
- **THEN** 显示友好的错误提示
- **AND** 提供重试机制

#### Scenario: 确保库正确加载
- **GIVEN** 页面使用React和Motion
- **THEN** 确保库按正确顺序加载
- **AND** 添加库加载完成的检测机制

### Requirement: 修复跳转逻辑
The system SHALL fix navigation logic:

#### Scenario: 验证跳转链接
- **GIVEN** 用户点击"进入星球"按钮
- **THEN** 验证目标页面文件存在
- **AND** 确保跳转链接正确无误

#### Scenario: 添加跳转过渡
- **GIVEN** 用户执行登录操作
- **THEN** 添加页面过渡动画
- **AND** 确保过渡期间显示加载状态

### Requirement: 添加调试信息
The system SHALL add debugging information:

#### Scenario: 控制台日志
- **GIVEN** 开发调试模式
- **THEN** 输出关键步骤的日志信息
- **AND** 便于定位问题

### Requirement: 同步检查所有页面
The system SHALL check all other pages for similar issues:

#### Scenario: 检查所有HTML文件的CDN引用
- **GIVEN** 项目包含多个HTML预览文件
- **THEN** 检查所有文件是否使用正确的Motion库引用
- **AND** 修复所有错误的 `motion@10.16.4` 引用为 `framer-motion@10.16.4`

#### Scenario: 检查所有页面的window.Motion引用
- **GIVEN** 页面使用Motion库
- **THEN** 确保所有 `window.Motion` 引用都有空对象兜底 `window.Motion || {}`
- **AND** 防止因库加载失败导致的解构错误

## MODIFIED Requirements
无

## REMOVED Requirements
无
