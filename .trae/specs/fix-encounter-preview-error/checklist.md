# 修复迹遇预览页面报错检查清单

---

## 代码修复检查

### encounter-preview.html

- [x] lucide 库已添加加载
  - [x] `<script src="https://unpkg.com/lucide@latest"></script>` 已添加到 head
  
- [x] Motion 库引用已修复
  - [x] `const { motion, AnimatePresence } = window.Motion || window.FramerMotion || {};`
  
- [x] 图标库解构已添加
  - [x] `const { ChevronLeft, ChevronRight, MapPin, User } = lucide;` 已添加
  
- [x] 内联 SVG 图标定义已移除
  - [x] ChevronLeft 内联 SVG 已移除
  - [x] ChevronRight 内联 SVG 已移除
  - [x] MapPin 内联 SVG 已移除
  - [x] User 内联 SVG 已移除

- [x] 自定义 Motion 包装器已替换
  - [x] `MotionDiv` → `motion.div`
  - [x] `MotionHeader` → `motion.header`
  - [x] `MotionButton` → `motion.button`
  - [x] `SafeAnimatePresence` → `AnimatePresence`

- [x] 不再需要的代码已移除
  - [x] `waitForMotion` 函数已移除
  - [x] `motionReady` 状态已移除
  - [x] 加载动画界面已移除

---

## 功能测试检查

### 页面加载

- [x] 页面 HTML 结构正确
- [x] 脚本加载顺序正确（React → ReactDOM → Babel → FramerMotion → Lucide）
- [x] 代码与其他 preview 文件保持一致风格

### 图标显示

- [x] ChevronLeft 图标通过 lucide 库加载
- [x] ChevronRight 图标通过 lucide 库加载
- [x] MapPin 图标通过 lucide 库加载
- [x] User 图标通过 lucide 库加载

### 动画效果

- [x] motion.div 用于背景动画
- [x] motion.header 用于导航栏入场动画
- [x] motion.button 用于用户气泡和底部按钮
- [x] AnimatePresence 用于列表切换动画

### 交互功能

- [x] 时间选择器切换功能保留
- [x] 底部按钮点击功能保留
- [x] 位置信息点击功能保留

---

## 回归测试检查

- [x] 其他迹遇预览页面不受影响
- [x] encounter-checkin-preview.html 正常
- [x] encounter-feed-preview.html 正常
- [x] encounter-map-picker-preview.html 正常

---

## 文件修改确认

| 文件 | 修改状态 |
|------|----------|
| encounter-preview.html | ✅ |
