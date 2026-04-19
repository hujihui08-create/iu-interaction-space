# 歌曲匹配喜欢功能重构计划

## 需求分析

当前歌曲匹配结果页 (`song-match-result-preview.html`) 的喜欢按钮位于每个用户卡片上，表示对用户的喜欢。

参考电影台词结果页 (`movie-quote-result-preview.html`)，喜欢按钮应该针对**歌曲本身**（位于歌曲信息展示区域的右上角），而不是针对用户。

## 具体修改内容

### 1. 移除用户卡片上的喜欢按钮

**位置**: `song-match-result-preview.html` 中的 UserCard 组件

**修改**:
- 移除 UserCard 组件中的 `isLiked` 和 `onLike` 属性
- 移除 UserCard 中的喜欢按钮区域（包含 HeartIcon 和 "喜欢/已喜欢" 文字）
- 将 "传纸条" 按钮恢复为全宽样式（移除 flex-1，改为 w-full）

### 2. 在歌曲信息区域添加喜欢按钮

**位置**: `song-match-result-preview.html` 中的歌曲信息展示区域

**修改**:
- 在歌曲信息区域的右上角（歌词展示区域）添加喜欢按钮
- 参考电影台词结果页的实现方式：
  - 使用 HeartIcon 组件
  - 按钮样式：圆形按钮，背景 `bg-white/[0.04]`，边框 `border-white/[0.08]`
  - 位置：歌词展示区域的右上角 (`absolute top-3 right-3`)
  - 点击动画：`animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}`
  - 喜欢状态：`isLiked ? "text-[#F1A7C5] fill-[#F1A7C5]" : "text-white/60"`

### 3. 状态管理调整

**修改**:
- 在 SongMatchResultPage 组件中，将 `likedUsers` 状态改为 `isSongLiked` 状态
- 修改 `handleLike` 函数为 `handleSongLike`，用于切换歌曲的喜欢状态

## 实现步骤

1. 修改 UserCard 组件，移除喜欢按钮相关代码
2. 在 SongMatchResultPage 中修改状态管理（likedUsers → isSongLiked）
3. 在歌词展示区域添加喜欢按钮（参考电影台词结果页的实现）
4. 测试验证

## 参考代码

电影台词结果页的喜欢按钮实现：
```jsx
<motion.button
  className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08] z-20 pointer-events-auto"
  animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
  transition={{ duration: 0.3 }}
  whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
  whileTap={{ scale: 0.9 }}
  onClick={handleLikeClick}
>
  <Heart
    size={18}
    className={isLiked ? "text-[#F1A7C5] fill-[#F1A7C5]" : "text-white/60"}
  />
</motion.button>
```
