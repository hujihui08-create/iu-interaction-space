# 📱 IU交互空间 - App打包指南

## 方法一：PWA（推荐，最简单）✅

### 前置条件
- 你的项目已经配置好 PWA！
- 有 `manifest.json` 和 PWA 图标

### 使用步骤

#### 1. 部署到 GitHub Pages
```bash
# 运行 deploy-to-github.bat
# 或手动提交到 GitHub
```

#### 2. 启用 GitHub Pages
1. 访问你的 GitHub 仓库
2. Settings → Pages
3. Source: Deploy from a branch
4. Branch: main, Folder: / (root)
5. Save

#### 3. 在手机上安装
1. 手机浏览器访问你的 GitHub Pages 链接
2. 点击菜单 → 添加到主屏幕
3. 完成！现在就像原生App一样使用

---

## 方法二：Capacitor 打包原生App 📦

### Android 打包步骤

#### 1. 安装依赖
```bash
# 使用 capacitor 配置
copy package-capacitor.json package.json
npm install
```

#### 2. 初始化 Capacitor
```bash
npm run cap:init
# App name: IU交互空间
# Package name: com.iu.interaction.space
```

#### 3. 添加 Android 平台
```bash
npm run cap:add:android
```

#### 4. 同步代码
```bash
npm run cap:sync
```

#### 5. 打开 Android Studio 构建
```bash
npm run cap:open:android
```

在 Android Studio 中：
- Build → Build Bundle(s) / APK(s) → Build APK(s)
- 生成的 APK 文件可直接安装到手机

---

## 方法三：使用在线打包工具 🌐

### Web2App / Web2Apk
- https://web2app.com/
- https://gonative.io/
- 上传你的 HTML 文件，一键生成 APK/IPA

### 使用方法
1. 打包整个项目为 ZIP
2. 上传到在线平台
3. 配置 App 名称、图标
4. 下载生成的安装包

---

## 方法四：Cordova（传统方案）📱

### 快速开始
```bash
npm install -g cordova
cordova create iu-app com.iu.interaction "IU交互空间"
cd iu-app
# 复制所有 HTML 文件到 www/ 目录
cordova platform add android
cordova build android
```

---

## 🎯 推荐方案对比

| 方案 | 难度 | 体验 | 适合场景 |
|------|------|------|----------|
| **PWA** | ⭐ | ⭐⭐⭐⭐ | 快速原型展示 |
| **Capacitor** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 正式App打包 |
| **在线工具** | ⭐ | ⭐⭐⭐ | 临时演示 |
| **Cordova** | ⭐⭐ | ⭐⭐⭐ | 传统项目 |

---

## 📱 快速测试（当前项目）

### 立即启动本地服务器
```bash
npm start
```

### 访问地址
```
http://localhost:8080
```

### 手机测试
- 确保手机和电脑在同一WiFi
- 电脑IP:8080 访问（如 http://192.168.1.100:8080）
- 添加到主屏幕

---

## 🔧 配置文件说明

### `manifest.json`
- App 名称、图标、主题色
- 已配置好，可直接使用

### `capacitor.config.json`
- Capacitor 配置
- webDir 指向当前目录

### `package-capacitor.json`
- Capacitor 依赖配置
- 可替换原 package.json 使用

---

## 🚀 下一步

1. **快速原型** → 使用 PWA + GitHub Pages
2. **正式打包** → 使用 Capacitor + Android Studio
3. **临时演示** → 使用在线打包工具

需要我帮你配置具体的某个方案吗？
