# SoulStar 组件设计规范

## 1. 设计系统概述

### 1.1 设计理念
- **风格**: 治愈系、星空主题、毛玻璃质感
- **氛围**: 柔和、梦幻、科技感与温暖并存
- **核心元素**: 渐变色彩、圆角、毛玻璃、微光效果

### 1.2 技术栈
- **框架**: React + TypeScript
- **样式**: Tailwind CSS v4
- **动画**: Motion (Framer Motion)
- **图标**: Lucide React

---

## 2. 色彩系统

### 2.1 主色调（品牌色）
| 名称 | 色值 | 用途 |
|------|------|------|
| 紫色 | `#B39EEB` | 主按钮、高亮、图标 |
| 粉色 | `#F1A7C5` | 辅助色、心形、选中态 |
| 黄色 | `#FDE0A6` | 点缀、星星、温暖元素 |
| 青色 | `#A3D9E8` | 冷色调平衡、在线状态 |

### 2.2 背景色
| 名称 | 色值 | 用途 |
|------|------|------|
| 主背景 | `#1E1B38` | 页面主背景 |
| 渐变起始 | `#1C1936` | 背景渐变 |
| 渐变中间 | `#2B2455` | 背景渐变 |
| 渐变结束 | `#16142E` | 背景渐变 |

### 2.3 功能色
| 名称 | 色值 | 用途 |
|------|------|------|
| 在线绿 | `#22D59C` | 在线状态指示 |
| 微信绿 | `#22D59C` | 微信登录按钮 |
| QQ蓝 | `#00A4FF` | QQ登录按钮 |
| 微博红 | `#E6162D` | 微博登录按钮 |

### 2.4 文字色阶
| 层级 | 透明度 | 用途 |
|------|--------|------|
| 主文字 | `text-white` (100%) | 标题、重要文字 |
| 次级 | `text-white/90` | 用户名 |
| 三级 | `text-white/70` | 描述文字 |
| 四级 | `text-white/60` | 辅助信息 |
| 五级 | `text-white/40` | 占位符、时间 |
| 六级 | `text-white/30` | 禁用、提示 |
| 七级 | `text-white/20` | 分割线、背景文字 |

---

## 3. 圆角系统

| Token | 值 | 用途 |
|-------|-----|------|
| `rounded-full` | 9999px | 圆形按钮、头像、标签 |
| `rounded-[36px]` | 36px | 大卡片、弹窗 |
| `rounded-[32px]` | 32px | 中卡片、Banner |
| `rounded-[28px]` | 28px | 小卡片、菜单项 |
| `rounded-[24px]` | 24px | 统计卡片、按钮 |
| `rounded-[22px]` | 22px | 底部导航中心按钮 |
| `rounded-[18px]` | 18px | 图标容器 |
| `rounded-[16px]` | 16px | 小图标容器 |
| `rounded-2xl` | 16px | 消息气泡 |
| `rounded-full` | 50% | 头像、状态点 |

---

## 4. 阴影系统

### 4.1 阴影值
```css
/* 主阴影 - 卡片、弹窗 */
shadow-deep: 0 24px 64px -12px rgba(0,0,0,0.3)

/* 按钮发光 */
shadow-primary: 0 8px 32px rgba(179,158,235,0.4)

/* 小按钮阴影 */
shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1)

/* 中心按钮特殊阴影 */
box-shadow: 0 8px 24px rgba(179,158,235,0.4)
```

### 4.2 发光效果
```css
/* 紫色发光 */
box-shadow: 0 0 24px rgba(179,158,235,0.15)

/* 头像光晕 */
blur-xl + opacity: 0.3 + 渐变背景
```

---

## 5. 间距系统

### 5.1 页面间距
| 场景 | 值 |
|------|-----|
| 页面内边距（移动端） | `px-4` (16px) |
| 页面内边距（桌面端） | `px-8` (32px) |
| 卡片内边距 | `p-6` (24px) |
| 小卡片内边距 | `p-4` (16px) |
| 大卡片内边距 | `p-8` (32px) |

### 5.2 元素间距
| 场景 | 值 |
|------|-----|
| 卡片间隙 | `gap-4` (16px) |
| 列表项间隙 | `space-y-3` (12px) |
| 大列表间隙 | `space-y-6` (24px) |
| 图标文字间隙 | `gap-2` (8px) |

---

## 6. 组件规范

### 6.1 按钮 Button

#### 主按钮（渐变）
```tsx
<button className="
  px-6 py-2.5 
  rounded-full 
  bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] 
  text-sm font-bold 
  shadow-primary
  flex items-center gap-2
">
  按钮文字
</button>
```

#### 次按钮（描边）
```tsx
<button className="
  px-6 py-2.5 
  rounded-full 
  bg-white/[0.05] 
  border border-white/[0.08] 
  text-sm font-bold 
  hover:bg-white/[0.1] 
  transition-all
  flex items-center gap-2
">
  按钮文字
</button>
```

#### 图标按钮
```tsx
<button className="
  w-10 h-10 
  rounded-full 
  bg-white/[0.05] 
  border border-white/10 
  flex items-center justify-center 
  text-white/40
">
  <Icon size={18} />
</button>
```

#### 底部导航中心按钮
```tsx
<motion.button className="relative -mt-10">
  <div className="
    w-14 h-14 
    rounded-[22px] 
    bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] 
    flex items-center justify-center 
    shadow-[0_8px_24px_rgba(179,158,235,0.4)] 
    border border-white/20
  ">
    <Plus size={28} className="text-white" />
  </div>
</motion.button>
```

### 6.2 卡片 Card

#### 标准卡片
```tsx
<motion.div className="
  p-6 
  rounded-[32px] 
  bg-white/[0.03] 
  backdrop-blur-xl 
  border border-white/[0.06] 
  shadow-xl
">
  内容
</motion.div>
```

#### 功能卡片（IU空间）
```tsx
<motion.div className="
  relative 
  overflow-hidden 
  rounded-[32px] 
  p-5 
  border border-white/10 
  shadow-lg 
  cursor-pointer
  flex flex-col justify-between
" style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)" }}>
  {/* 背景渐变遮罩 */}
  <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-[#A3D9E8] to-[#B39EEB]" />
  
  {/* 内容 */}
  <div className="relative z-10">
    <h3 className="text-lg font-extrabold text-white mb-1">标题</h3>
    <p className="text-white/40 text-[11px] font-medium tracking-wider">副标题</p>
  </div>
  
  {/* 图标 */}
  <div className="relative z-10 flex justify-end">
    <div className="
      w-12 h-12 
      rounded-[18px] 
      flex items-center justify-center 
      bg-gradient-to-br from-[#A3D9E8] to-[#B39EEB] 
      shadow-primary 
      border border-white/20
    ">
      <Icon size={24} className="text-white" fill="white" fillOpacity={0.2} />
    </div>
  </div>
</motion.div>
```

#### 弹窗卡片
```tsx
<motion.div className="
  w-full max-w-xs 
  bg-white/[0.05] 
  rounded-[36px] 
  p-8 
  border border-white/10 
  shadow-deep 
  text-center 
  relative 
  overflow-hidden
">
  {/* 装饰光晕 */}
  <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#B39EEB]/20 rounded-full blur-2xl" />
  <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[#F1A7C5]/20 rounded-full blur-2xl" />
  
  {/* 内容 */}
  <div className="relative z-10">
    内容
  </div>
</motion.div>
```

### 6.3 输入框 Input

#### 标准输入框
```tsx
<div className="
  flex items-center gap-3 
  rounded-[24px] 
  px-5 py-4 
  border border-white/[0.06] 
  bg-white/[0.02]
  transition-all duration-300
  focus-within:border-[#B39EEB]/50 
  focus-within:bg-white/[0.06] 
  focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]
">
  <Icon size={20} className="text-[#B39EEB]/70 shrink-0" />
  <input 
    type="text"
    placeholder="请输入"
    className="
      flex-1 
      bg-transparent 
      text-white 
      placeholder-white/25 
      outline-none 
      font-medium
      text-base
    "
  />
</div>
```

#### 搜索框
```tsx
<div className="
  flex items-center gap-2 
  bg-white/[0.03] 
  border border-white/[0.08] 
  rounded-full 
  px-4 py-2
">
  <Search size={16} className="text-white/20" />
  <input 
    type="text" 
    placeholder="搜索..."
    className="
      bg-transparent 
      outline-none 
      text-xs 
      w-full 
      placeholder-white/20
    "
  />
</div>
```

### 6.4 头像 Avatar

#### 标准头像
```tsx
<div className="relative">
  {/* 光晕背景 */}
  <motion.div 
    className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] blur-xl opacity-30"
    animate={{ scale: [1, 1.2, 1] }}
    transition={{ duration: 4, repeat: Infinity }}
  />
  
  {/* 头像容器 */}
  <div className="
    relative 
    w-28 h-28 
    rounded-full 
    p-1.5 
    bg-gradient-to-br from-[#B39EEB] via-[#F1A7C5] to-[#FDE0A6] 
    shadow-2xl
  ">
    <img 
      src={avatarUrl}
      className="w-full h-full rounded-full object-cover border-4 border-[#1E1B38]" 
      alt="Avatar" 
    />
    
    {/* 状态指示 */}
    <div className="
      absolute bottom-1 right-1 
      w-6 h-6 
      rounded-full 
      bg-[#B39EEB] 
      border-2 border-[#1E1B38] 
      flex items-center justify-center
    ">
      <Star size={12} fill="white" className="text-white" />
    </div>
  </div>
</div>
```

#### 小头像（带在线状态）
```tsx
<div className="relative shrink-0">
  <img 
    src={avatarUrl} 
    alt={name} 
    className="
      w-12 h-12 
      rounded-full 
      object-cover 
      border border-white/10 
      shadow-sm
    " 
  />
  {online && (
    <div className="
      absolute bottom-0 right-0 
      w-3 h-3 
      bg-[#22D59C] 
      rounded-full 
      border-2 border-[#1E1B38] 
    " />
  )}
</div>
```

### 6.5 标签 Tag

#### 话题标签
```tsx
<span className="
  px-3 py-1.5 
  rounded-full 
  bg-[#B39EEB]/10 
  text-[#B39EEB] 
  border border-[#B39EEB]/20 
  text-[11px] 
  font-bold
">
  # 话题
</span>
```

#### 普通标签
```tsx
<span className="
  px-3 py-1.5 
  rounded-full 
  bg-white/[0.04] 
  border border-white/[0.06] 
  text-xs 
  text-white/60
">
  标签文字
</span>
```

### 6.6 消息气泡

#### 接收消息
```tsx
<div className="
  max-w-[80%] 
  rounded-2xl 
  rounded-tl-none 
  bg-white/[0.05] 
  border border-white/[0.08] 
  p-3 
  text-sm 
  text-white/90
">
  消息内容
</div>
```

#### 发送消息
```tsx
<div className="
  max-w-[80%] 
  rounded-2xl 
  rounded-tr-none 
  bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] 
  p-3 
  text-sm 
  text-white 
  font-medium 
  shadow-md
">
  消息内容
</div>
```

### 6.7 导航栏

#### 移动端底部导航
```tsx
<nav className="
  fixed bottom-0 left-0 right-0 
  z-30 
  pb-6 pt-3 px-4
  rounded-t-[32px]
" style={{
  background: "rgba(30, 27, 56, 0.6)",
  backdropFilter: "blur(32px)",
  WebkitBackdropFilter: "blur(32px)",
  borderTop: "1px solid rgba(255, 255, 255, 0.08)"
}}>
  <div className="flex items-center justify-around relative">
    {/* 导航项 */}
  </div>
</nav>
```

### 6.8 浮动按钮 FAB

```tsx
<motion.button className="
  fixed bottom-28 right-6 
  w-16 h-16 
  rounded-full 
  bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] 
  shadow-primary 
  border border-white/20 
  flex items-center justify-center 
  z-50 
  overflow-hidden 
  group
">
  {/* 悬停遮罩 */}
  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
  
  {/* 旋转装饰 */}
  <motion.div
    animate={{ rotate: [0, 360] }}
    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
    className="absolute inset-0 opacity-20"
  >
    <Sparkles className="absolute top-2 left-2 text-white" size={12} />
    <Sparkles className="absolute bottom-2 right-2 text-white" size={12} />
  </motion.div>
  
  {/* 图标 */}
  <Mic2 size={28} className="text-white relative z-10" />
</motion.button>
```

---

## 7. 布局规范

### 7.1 页面结构
```tsx
<div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
  {/* 全局背景 */}
  <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />
  
  {/* 装饰光晕 */}
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#F1A7C5]/10 rounded-full blur-[120px]" />
    <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#A3D9E8]/10 rounded-full blur-[140px]" />
    <div className="absolute -bottom-40 left-0 w-96 h-96 bg-[#B39EEB]/15 rounded-full blur-[100px]" />
  </div>
  
  {/* 内容区域 */}
  <main className="relative z-10 flex-1">
    {/* 页面内容 */}
  </main>
</div>
```

### 7.2 内容容器
```tsx
// 移动端
<div className="max-w-[440px] mx-auto px-4">
  内容
</div>

// 桌面端
<div className="max-w-4xl mx-auto px-8">
  内容
</div>
```

---

## 8. 毛玻璃效果

### 8.1 标准毛玻璃
```css
backdrop-filter: blur(24px);
-webkit-backdrop-filter: blur(24px);
background: rgba(255, 255, 255, 0.02);
border: 1px solid rgba(255, 255, 255, 0.08);
```

### 8.2 强毛玻璃（弹窗）
```css
backdrop-filter: blur(32px);
-webkit-backdrop-filter: blur(32px);
background: rgba(255, 255, 255, 0.03);
border: 1px solid rgba(255, 255, 255, 0.1);
```

### 8.3 弱毛玻璃
```css
backdrop-filter: blur(20px);
background: rgba(255, 255, 255, 0.03);
```

---

## 9. 字体规范

### 9.1 字体族
- **主字体**: 系统默认无衬线字体
- **字重**: 400 (normal), 500 (medium), 600 (semibold), 700 (bold), 800 (extrabold)

### 9.2 字号层级
| 层级 | 尺寸 | 用途 |
|------|------|------|
| 标题1 | `text-2xl` (24px) | 页面大标题 |
| 标题2 | `text-xl` (20px) | 区块标题 |
| 标题3 | `text-lg` (18px) | 卡片标题 |
| 正文 | `text-base` (16px) | 主要文字 |
| 小字 | `text-sm` (14px) | 次要文字 |
| 极小 | `text-xs` (12px) | 标签、时间 |
| 微型 | `text-[10px]` (10px) | 辅助信息 |

### 9.3 字重使用
| 字重 | 值 | 用途 |
|------|-----|------|
| 常规 | `font-medium` (500) | 正文 |
| 半粗 | `font-semibold` (600) | 按钮、导航 |
| 粗体 | `font-bold` (700) | 标题、强调 |
| 特粗 | `font-extrabold` (800) | 大标题、数字 |

---

## 10. 图标规范

### 10.1 图标尺寸
| 场景 | 尺寸 |
|------|------|
| 大图标 | `size={32}` |
| 中图标 | `size={24}` |
| 小图标 | `size={20}` |
| 微图标 | `size={16}` |
| 极小图标 | `size={12}` |

### 10.2 图标颜色
- 主图标: `text-white` 或渐变色
- 次级图标: `text-white/70`
- 辅助图标: `text-white/40`
- 禁用图标: `text-white/20`
- 品牌图标: `text-[#B39EEB]` 或 `text-[#F1A7C5]`

---

## 11. 响应式断点

| 断点 | 值 | 用途 |
|------|-----|------|
| 移动端 | `< 768px` | 底部导航、单列布局 |
| 平板 | `768px - 1024px` | 侧边栏收起 |
| 桌面 | `> 1024px` | 完整侧边栏、多列布局 |
| 大屏 | `> 1280px` | 右侧边栏显示 |

---

## 12. 最佳实践

1. **一致性**: 严格遵循圆角、间距、色彩规范
2. **层次感**: 通过透明度变化创建视觉层级
3. **动效**: 所有交互元素都应有适当的 Motion 动画
4. **可访问性**: 确保文字对比度足够
5. **性能**: 使用 `transform` 和 `opacity` 进行动画
