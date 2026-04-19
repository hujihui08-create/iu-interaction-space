# 修复迹遇功能白屏问题计划

## 问题描述
迹遇功能点击后展示白屏

## 问题分析

通过代码审查发现以下潜在问题：

1. **CDN 依赖加载问题**：`encounter-preview.html` 使用 CDN 加载 React、Motion 和 Lucide，可能存在加载失败或版本不兼容问题
2. **缺少错误处理**：组件中没有对 CDN 加载失败进行处理
3. **Motion 库引用问题**：代码中使用 `window.Motion` 引用，但 CDN 加载的可能是 `window.motion`（小写）

## 修复步骤

### 步骤 1: 修复 encounter-preview.html 中的 Motion 库引用
- 检查并修复 `window.Motion` 引用，改为正确的 `window.motion`
- 添加 CDN 加载失败检测

### 步骤 2: 添加错误处理和降级方案
- 添加 try-catch 包裹组件渲染
- 如果 CDN 加载失败，显示友好的错误提示

### 步骤 3: 验证其他迹遇页面
- 检查 `encounter-checkin-preview.html`
- 检查 `encounter-feed-preview.html`
- 确保所有预览文件使用一致的依赖加载方式

### 步骤 4: 测试修复
- 在浏览器中打开预览文件
- 验证迹遇功能正常显示
- 测试页面交互（时间切换、按钮点击等）

## 预期结果
- 迹遇主页正常显示，不再出现白屏
- 用户气泡、时间选择器、底部按钮等组件正常渲染
- 页面交互正常（点击、切换等）
