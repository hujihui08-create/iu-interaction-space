# 修复歌曲匹配结果页动画跳动和条件搜索白屏问题

## 问题分析

### 问题1：歌曲匹配结果页动画一直在跳

**原因分析**：
在 `song-match-result-preview.html` 中，用户卡片组件的动画配置使用了 `delay` 属性，但 `delay` 值在每次渲染时都会重新计算，导致动画不断重新触发。

**具体代码位置**：
- 行 449：`delay={0.25 + index * 0.1}`
- UserCard 组件接收 `delay` 属性并用于动画

**问题代码**：
```jsx
{matchedUsers.map((user, index) => (
  <UserCard
    key={user.id}
    ...
    delay={0.25 + index * 0.1}  // 每次渲染都会重新计算
  />
))}
```

### 问题2：条件搜索页面白屏

**原因分析**：
`condition-match-search-preview.html` 中可能存在以下问题之一：
1. `window.Motion` 未正确加载
2. 存在 JavaScript 语法错误
3. React 组件渲染错误

需要检查：
- Framer Motion CDN 是否正确加载
- 是否有未定义的变量或函数
- 图标组件是否正确使用

## 修复方案

### 修复1：歌曲匹配结果页动画跳动

**方案**：使用 `useMemo` 或固定延迟值，避免每次渲染重新计算延迟

**具体步骤**：
1. 在 `SongMatchResultPage` 组件中使用 `useMemo` 缓存用户列表的延迟值
2. 或者将延迟值作为静态属性存储在用户数据中

**修改代码**：
```jsx
// 使用 useMemo 缓存延迟值
const usersWithDelay = useMemo(() => {
  return matchedUsers.map((user, index) => ({
    ...user,
    delay: 0.25 + index * 0.1
  }));
}, [matchedUsers]);

// 渲染时使用缓存的延迟值
{usersWithDelay.map((user) => (
  <UserCard
    key={user.id}
    ...
    delay={user.delay}  // 使用缓存的延迟值
  />
))}
```

### 修复2：条件搜索页面白屏

**方案**：检查并修复 JavaScript 错误

**具体步骤**：
1. 检查 `window.Motion` 是否正确加载
2. 检查所有图标组件是否正确定义
3. 检查是否有语法错误
4. 添加错误边界处理

**需要检查的代码**：
- 行 56：`const { motion, AnimatePresence } = window.Motion;`
- 所有图标组件定义
- 事件处理函数

## 验证步骤

1. 打开歌曲匹配结果页
2. 验证用户卡片动画只播放一次，不再跳动
3. 打开条件匹配搜索页
4. 验证页面正常显示，无白屏
5. 测试所有交互功能（搜索、筛选、选择等）
