# PWA 图标生成指南

## 📱 所需图标尺寸

PWA 需要以下尺寸的图标：
- 72x72
- 96x96
- 128x128
- 144x144
- 152x152
- 192x192
- 384x384
- 512x512

## 🎨 图标设计要求

1. **正方形图标**：所有图标必须是正方形
2. **PNG 格式**：透明背景或纯色背景
3. **清晰可见**：图标内容在缩小后仍清晰可辨
4. **推荐设计**：
   - 使用 IU 交互空间的 Logo
   - 或使用紫色渐变背景 + 白色图标
   - 避免过多细节

## 🛠️ 生成方法

### 方法 1: 使用在线工具（推荐）

1. 准备一个 512x512 的 PNG 图标
2. 访问 https://realfavicongenerator.net/
3. 上传图标文件
4. 选择 "Android Chrome" 和 "iOS Safari"
5. 下载生成的图标包
6. 将所有图标复制到 `assets/local-images/` 目录
7. 重命名为：`pwa-icon-72.png`, `pwa-icon-96.png` 等

### 方法 2: 使用 Photoshop

1. 创建 512x512 的新文档
2. 设计图标
3. 使用 "图像大小" 功能生成不同尺寸
4. 分别保存为 PNG 文件

### 方法 3: 使用 Figma

1. 创建 512x512 的 Frame
2. 设计图标
3. 使用 "Export" 功能导出多个尺寸
4. 选择 PNG 格式

### 方法 4: 使用 Node.js 脚本

```bash
# 安装 sharp
npm install sharp

# 创建 generate-icons.js
```

```javascript
const sharp = require('sharp');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
  for (const size of sizes) {
    await sharp('icon-512.png')
      .resize(size, size)
      .toFile(`assets/local-images/pwa-icon-${size}.png`);
    console.log(`Generated ${size}x${size}`);
  }
}

generateIcons();
```

## 📝 临时方案

如果暂时没有专用图标，可以：
1. 使用现有的头像图片临时替代
2. 使用纯色正方形图片
3. 使用在线生成器快速创建

## ✅ 验证图标

使用 Chrome DevTools 验证：
1. 打开 Chrome
2. 按 F12 打开开发者工具
3. 切换到 "Application" 标签
4. 点击 "Manifest" 查看图标加载情况
5. 确保所有尺寸的图标都显示为 "OK"

## 🎨 图标设计建议

**配色方案**：
- 主色：#B39EEB (紫色)
- 辅色：#F1A7C5 (粉色)
- 背景：#1E1B38 (深蓝)

**设计元素**：
- 简洁的几何图形
- IU 字母组合
- 社交相关的图标（对话气泡、心形等）

## 📦 文件命名规范

```
assets/local-images/
├── pwa-icon-72.png
├── pwa-icon-96.png
├── pwa-icon-128.png
├── pwa-icon-144.png
├── pwa-icon-152.png
├── pwa-icon-192.png
├── pwa-icon-384.png
└── pwa-icon-512.png
```

## 🔗 相关资源

- [MDN Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Google PWA Icons Guide](https://web.dev/add-manifest/)
- [Favicon Generator](https://realfavicongenerator.net/)
- [PWA Assets Generator](https://github.com/elegantapp/pwa-assets-generator)
