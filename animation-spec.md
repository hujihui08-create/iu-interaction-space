# SoulStar 动画设计规范

## 1. 动画库

- **主库**: Motion (Framer Motion v12+)
- **导入**: `import { motion, AnimatePresence } from "motion/react"`

## 2. 动画时长标准

| 类型 | 时长 | 使用场景 |
|------|------|----------|
| 瞬时 | 0.2s | 按钮点击、图标切换 |
| 快速 | 0.25s | Tab切换、输入框聚焦 |
| 标准 | 0.3s | 卡片入场、弹窗显示 |
| 缓慢 | 0.7s | 页面入场、重要元素 |
| 持续 | 3-10s | 背景动画、呼吸效果 |

## 3. 缓动函数

```typescript
// 标准弹簧
const springStandard = {
  type: "spring",
  stiffness: 300,
  damping: 25
};

// 弹性弹簧
const springBouncy = {
  type: "spring",
  stiffness: 400,
  damping: 20
};

// 柔和弹簧
const springSoft = {
  type: "spring",
  stiffness: 300,
  damping: 30
};

// 登录页特殊贝塞尔
const easeOutBack = [0.175, 0.885, 0.32, 1.275];

// 线性（旋转、持续动画）
const linear = "linear";

// 缓入缓出
const easeInOut = "easeInOut";
```

## 4. 入场动画模式

### 4.1 淡入上移（最常用）
```typescript
initial: { opacity: 0, y: 20 }
animate: { opacity: 1, y: 0 }
transition: { delay: index * 0.1 } // 级联延迟
```

### 4.2 缩放淡入
```typescript
initial: { opacity: 0, scale: 0.9, y: 20 }
animate: { opacity: 1, scale: 1, y: 0 }
transition: { 
  type: "spring", 
  stiffness: 300, 
  damping: 25,
  delay: 0.2 
}
```

### 4.3 从侧滑入
```typescript
initial: { opacity: 0, x: -50, scale: 0.5 }
animate: { opacity: 1, x: 0, scale: 1 }
transition: {
  delay: 0.6 + index * 0.08,
  type: "spring",
  stiffness: 400,
  damping: 20
}
```

### 4.4 弹窗入场
```typescript
initial: { opacity: 0, scale: 0.9 }
animate: { opacity: 1, scale: 1 }
exit: { opacity: 0, scale: 0.9 }
```

## 5. 交互动画

### 5.1 按钮点击
```typescript
whileTap: { scale: 0.9 }
// 或
whileTap: { scale: 0.97 }
```

### 5.2 悬停效果
```typescript
whileHover: { scale: 1.02, y: -4 }
// 或
whileHover: { scale: 1.05 }
// 或
whileHover: { scale: 1.1, rotate: 5 }
```

### 5.3 心形点赞
```typescript
animate={liked ? { scale: [1, 1.3, 0.9, 1.1, 1] } : { scale: 1 }}
```

### 5.4 旋转加载
```typescript
animate: { rotate: isRefreshing ? 360 : 0 }
transition: { duration: 1, repeat: Infinity, ease: "linear" }
```

## 6. 持续背景动画

### 6.1 呼吸缩放
```typescript
animate: { scale: [1, 1.2, 1] }
transition: { duration: 4, repeat: Infinity }
```

### 6.2 浮动效果
```typescript
animate: { 
  y: [0, -8, 0], 
  rotate: 360 
}
transition: { duration: 10, repeat: Infinity, ease: "linear" }
```

### 6.3 脉冲扩散
```typescript
animate: { scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }
transition: { duration: 3, repeat: Infinity }
```

### 6.4 星星闪烁
```typescript
animate: { opacity: [0.1, 0.5, 0.1], scale: [0.8, 1.2, 0.8] }
transition: { duration: 5, repeat: Infinity, ease: "easeInOut" }
```

### 6.5 流星效果
```typescript
initial: { x: 200, y: -200, opacity: 0 }
animate: { x: -400, y: 400, opacity: [0, 1, 0] }
transition: { duration: 1.5, repeat: Infinity, repeatDelay: 4 }
```

### 6.6 粒子上升
```typescript
animate: {
  y: [0, -180, -300],
  x: [0, 30, 0], // 或 -30
  opacity: [0, 0.8, 0],
  scale: [0.5, 1.2, 0.3]
}
transition: { duration: 6, repeat: Infinity, ease: "easeOut" }
```

### 6.7 文字闪烁
```typescript
animate: { opacity: [0.4, 1, 0.4] }
transition: { duration: 1.5, repeat: Infinity }
```

### 6.8 心跳效果
```typescript
animate: { scale: [1, 1.2, 1] }
transition: { duration: 2, repeat: Infinity }
```

### 6.9 行星轨道
```typescript
// 主星自转
animate: { rotate: 360 }
transition: { duration: 60, repeat: Infinity, ease: "linear" }

// 卫星椭圆轨道
animate: {
  x: [60, 0, -60, 0, 60],
  y: [0, -35, 0, 35, 0]
}
transition: { duration: 12, repeat: Infinity, ease: "linear" }
```

## 7. 布局动画

### 7.1 Tab 下划线共享布局
```typescript
// 使用 layoutId 实现平滑过渡
<motion.div layoutId="activeTab" />
```

### 7.2 列表重排
```typescript
// 配合 AnimatePresence 使用
<AnimatePresence>
  {items.map((item) => (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    />
  ))}
</AnimatePresence>
```

## 8. 手势动画

### 8.1 拖拽
```typescript
<motion.div
  drag
  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
  whileDrag={{ scale: 1.1 }}
/>
```

### 8.2 滑动切换
```typescript
// AnimatePresence mode="wait" 配合方向判断
<AnimatePresence mode="wait">
  <motion.div
    key={mode}
    initial={{ opacity: 0, x: mode === "A" ? -20 : 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: mode === "A" ? 20 : -20 }}
    transition={{ duration: 0.25 }}
  />
</AnimatePresence>
```

## 9. 复杂组合动画

### 9.1 浮动用户头像（Discovery）
```typescript
// 初始位置计算
const angle = (index / total) * Math.PI * 2;
const radius = 100 + Math.random() * 80;

initial: { 
  x: Math.cos(angle) * 500, 
  y: Math.sin(angle) * 500, 
  opacity: 0,
  scale: 0.5 
}
animate: { 
  x: [Math.cos(angle) * radius, Math.cos(angle + 0.5) * (radius + 20), Math.cos(angle) * radius], 
  y: [Math.sin(angle) * radius, Math.sin(angle + 0.5) * (radius - 20), Math.sin(angle) * radius],
  opacity: 1,
  scale: [1, 1.1, 1]
}
transition: { 
  duration: 8 + Math.random() * 5, 
  repeat: Infinity, 
  ease: "easeInOut",
  delay: index * 0.1
}
```

## 10. 性能优化建议

1. **使用 `transform` 和 `opacity`** - 避免触发重排
2. **合理设置 `will-change`** - 在动画元素上添加
3. **使用 `layoutId` 代替手动计算** - 更流畅的布局动画
4. **避免同时运行过多动画** - 限制持续动画数量
5. **使用 `AnimatePresence` 的 `mode="wait"`** - 避免布局抖动
