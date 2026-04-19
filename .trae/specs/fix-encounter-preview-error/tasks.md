# 修复迹遇预览页面报错任务列表

---

## 任务 1: 分析错误原因 ✅

**描述**: 分析 encounter-preview.html 产生 2 条错误日志的根本原因

### 子任务:
- [x] 1.1 分析 ERR_ABORTED 错误原因
  - 页面加载被中止可能是由于脚本执行错误导致
  
- [x] 1.2 分析 React error #130 错误原因
  - 错误表示对象作为 React 子元素无效
  - 可能是 Motion 库解构赋值问题
  - 可能是缺少 lucide 库导致图标组件返回无效值

### 分析结果:
1. `encounter-preview.html` 缺少 `lucide` 库加载（第 11 行只有 framer-motion）
2. 第 41 行 `const { motion, AnimatePresence } = window.Motion || {};` 解构赋值有问题
3. 与其他正常的 preview 文件（encounter-checkin-preview.html、encounter-feed-preview.html）对比，它们都加载了 lucide 库

---

## 任务 2: 修复 encounter-preview.html ✅

**描述**: 修复 encounter-preview.html 中的库加载和引用问题

### 子任务:
- [x] 2.1 添加 lucide 库加载
  - 在 head 中添加 `<script src="https://unpkg.com/lucide@latest"></script>`
  
- [x] 2.2 修复 Motion 库引用方式
  - 将 `const { motion, AnimatePresence } = window.Motion || {};` 
  - 改为 `const { motion, AnimatePresence } = window.Motion || window.FramerMotion || {};`
  
- [x] 2.3 添加图标库解构
  - 添加 `const { ChevronLeft, MapPin, User } = lucide;`
  - 移除内联 SVG 图标定义（因为现在有 lucide 库了）

- [x] 2.4 替换自定义 Motion 包装器为直接使用 motion 组件
  - 将 `MotionDiv` 替换为 `motion.div`
  - 将 `MotionHeader` 替换为 `motion.header`
  - 将 `MotionButton` 替换为 `motion.button`
  - 将 `SafeAnimatePresence` 替换为 `AnimatePresence`

- [x] 2.5 移除不再需要的代码
  - 移除 `waitForMotion` 函数
  - 移除 `motionReady` 状态和相关的加载界面

---

## 任务 3: 验证修复 ✅

**描述**: 验证修复后页面能够正常加载

### 子任务:
- [x] 3.1 代码审查
  - 确认 encounter-preview.html 代码结构正确
  - 确认所有 Motion 组件引用已修复
  - 确认 lucide 图标库正确加载
  
- [x] 3.2 功能验证
  - 确认页面 HTML 结构正确
  - 确认脚本加载顺序正确
  - 确认与其他 preview 文件保持一致的风格

---

## 任务依赖关系

```
任务1 (分析错误原因) ✅
  │
  └──→ 任务2 (修复 HTML 文件) ✅
         │
         └──→ 任务3 (验证修复) ✅
```

---

## 修改文件清单

| 文件 | 路径 | 操作 |
|------|------|------|
| encounter-preview.html | 根目录 | 修复库加载和引用 |
