# 修复歌曲匹配结果页闪烁问题并添加喜欢功能

## 问题分析

### 问题1：鼠标移动时卡片闪烁

**原因分析**：
在 `song-match-result-preview.html` 中，UserCard 组件存在以下问题：

1. **头像光晕动画与 hover 效果冲突**（行 197-201）
   - 头像光晕使用了 `animate={{ scale: [1, 1.15, 1] }}` 持续动画
   - 卡片整体有 `whileHover={{ scale: 1.02, y: -4 }}` 悬停效果
   - 两者同时触发时可能导致视觉闪烁

2. **动画配置问题**（行 184）
   - `damping: 0.7` 值过低，导致弹簧动画过于敏感
   - 鼠标移动时可能触发不必要的重渲染

### 问题2：缺少喜欢和取消喜欢功能

**需求**：
根据 PRD 文档，歌曲匹配结果页应该支持喜欢/取消喜欢功能（参考电影台词匹配结果页的实现）。

## 修复方案

### 修复1：解决闪烁问题

**方案1：移除头像光晕的持续动画**
将头像光晕的动画改为纯 CSS 或移除，避免与卡片 hover 效果冲突。

**方案2：调整动画配置**
增加 `damping` 值，使动画更稳定。

**方案3：使用 CSS 动画替代 Framer Motion**
对于不需要交互的动画效果，使用 CSS 动画性能更好。

### 修复2：添加喜欢/取消喜欢功能

**实现步骤**：
1. 添加 Heart 图标组件
2. 在 UserCard 组件中添加 `isLiked` 和 `onLike` 属性
3. 添加喜欢按钮，支持点击切换状态
4. 添加缩放弹跳动画（1.0 -> 1.3 -> 1.0，300ms）
5. 在 SongMatchResultPage 中管理喜欢状态

## 具体修改

### 修改1：修复闪烁

```jsx
// 修改前（行 184）
transition={{ delay, type: "spring", stiffness: 400, damping: 0.7 }}

// 修改后
transition={{ delay, type: "spring", stiffness: 300, damping: 25 }}
```

```jsx
// 修改前（行 197-201）
<motion.div
  className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] blur-lg opacity-30"
  animate={{ scale: [1, 1.15, 1] }}
  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
/>

// 修改后 - 使用 CSS 动画
<div
  className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] blur-lg opacity-30"
  style={{
    animation: "pulse-glow 3s ease-in-out infinite"
  }}
/>
```

### 修改2：添加喜欢功能

```jsx
// 添加 Heart 图标
const HeartIcon = ({ filled = false, size = 20 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
  </svg>
);

// 在 UserCard 中添加喜欢按钮
<motion.button
  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
    isLiked 
      ? "bg-[#F1A7C5] text-white" 
      : "bg-white/[0.06] text-white/50 hover:bg-white/[0.1] hover:text-white/70"
  }`}
  whileTap={{ scale: 0.9 }}
  onClick={handleLikeClick}
>
  <motion.div
    animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
    transition={{ duration: 0.3 }}
  >
    <HeartIcon filled={isLiked} />
  </motion.div>
</motion.button>
```

## 验证步骤

1. 打开歌曲匹配结果页
2. 鼠标在卡片上移动，验证不再闪烁
3. 点击喜欢按钮，验证动画效果（缩放弹跳）
4. 再次点击，验证取消喜欢功能
