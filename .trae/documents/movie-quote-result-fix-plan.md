# 电影台词匹配结果页修复计划

## 问题描述
1. **返回按钮无法返回** - 当前点击返回按钮只显示 alert，没有实际返回功能
2. **喜欢功能点击不了** - 喜欢按钮可能由于层级问题导致点击无效

## 问题分析

### 问题1：返回按钮无法返回
**当前代码（第394-396行）：**
```javascript
const handleBackClick = () => {
  alert("返回搜索页");
};
```
- 只是显示 alert，没有实际的页面跳转逻辑

**修复方案：**
使用 `window.history.back()` 或 `window.location.href` 实现实际返回功能

### 问题2：喜欢功能点击不了
**当前代码（第525-537行）：**
```javascript
<motion.button
  className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08]"
  ...
>
  <Heart
    size={18}
    className={isLiked ? "text-[#F1A7C5] fill-[#F1A7C5]" : "text-white/60"}
  />
</motion.button>
```

**可能原因：**
1. 按钮的 `z-index` 层级问题 - 按钮位于台词展示区域内，可能被其他元素遮挡
2. 父容器有 `overflow-hidden` 可能裁剪了点击区域

**修复方案：**
1. 给喜欢按钮添加 `z-10` 确保点击层级
2. 确保按钮的 `pointer-events-auto` 属性
3. 检查父容器是否影响了点击事件

## 修复步骤

### 步骤1：修复返回按钮功能
- 修改 `handleBackClick` 函数，使用 `window.history.back()` 返回上一页

### 步骤2：修复喜欢按钮点击问题
- 给喜欢按钮添加 `z-20` 提高层级
- 添加 `pointer-events-auto` 确保点击事件正常响应
- 检查并确保按钮不被其他元素遮挡

### 步骤3：验证修复
- 测试返回按钮是否正常返回
- 测试喜欢按钮是否可以正常点击切换状态
