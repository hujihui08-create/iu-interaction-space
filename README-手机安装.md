# 📱 手机安装完整指南

## 🎯 重要说明

**PWA 不是传统的安装包（APK）**，而是通过浏览器直接安装：
- ❌ 没有 APK 文件可下载
- ✅ 通过网址访问后添加到主屏幕
- ✅ 像普通 App 一样使用

---

## 🚀 快速安装（推荐方式）

### 方式 1：扫描二维码（最简单）

1. **在电脑上打开**：
   - 双击 `启动演示.bat` 启动服务器
   - 在浏览器打开：http://localhost:8080/install-mobile.html
   
2. **手机扫描二维码**：
   - 打开手机相机或微信
   - 扫描屏幕上的二维码
   
3. **添加到主屏幕**：
   - Android: Chrome > 菜单 > 添加到主屏幕
   - iOS: Safari > 分享 > 添加到主屏幕

### 方式 2：手动输入网址

**Android 用户**：
```
1. 确保手机和电脑在同一 WiFi
2. 在电脑运行：ipconfig（获取 IP 地址）
3. 手机浏览器访问：http://你的 IP:8080
4. 添加到主屏幕
```

**iOS 用户**（需要 HTTPS）：
```
1. 在电脑运行：npm install -g ngrok
2. 运行：ngrok http 8080
3. 复制 HTTPS 地址
4. Safari 打开 > 分享 > 添加到主屏幕
```

---

## 📋 详细安装步骤

### Android 手机

#### 步骤 1：启动服务器
双击 **`启动演示.bat`** 或运行：
```bash
npm start
```

#### 步骤 2：获取电脑 IP
在电脑运行：
```bash
ipconfig
```
找到 IPv4 地址，例如：`192.168.1.100`

#### 步骤 3：手机访问
在手机 Chrome 浏览器输入：
```
http://192.168.1.100:8080
```

#### 步骤 4：添加到主屏幕
1. 点击右上角三个点
2. 选择"添加到主屏幕"
3. 确认添加
4. 完成！

### iPhone (iOS)

由于 iOS 要求 HTTPS，需要使用 ngrok：

#### 步骤 1：安装 ngrok
```bash
npm install -g ngrok
```

#### 步骤 2：启动隧道
```bash
ngrok http 8080
```

#### 步骤 3：获取 HTTPS 地址
ngrok 会显示类似：
```
https://abc123.ngrok.io
```

#### 步骤 4：Safari 访问
1. 打开 Safari
2. 访问 HTTPS 地址
3. 点击分享按钮
4. 选择"添加到主屏幕"
5. 点击右上角"添加"

---

## 🔧 故障排查

### 无法访问？

**检查**：
- ✅ 手机和电脑在同一 WiFi
- ✅ 防火墙未阻止 8080 端口
- ✅ IP 地址正确

**解决**：
```bash
# Windows 关闭防火墙临时测试
netsh advfirewall set allprofiles state off

# 重新获取 IP
ipconfig
```

### 二维码不显示？

**解决**：
1. 刷新页面
2. 检查网络连接
3. 手动输入网址访问

### iOS 无法安装？

**原因**：不是 HTTPS

**解决**：
- 使用 ngrok 创建 HTTPS 隧道
- 或部署到 Vercel/Netlify

---

## 🌐 部署到公网（最佳体验）

### 使用 Vercel（推荐）

```bash
# 1. 安装 Vercel
npm install -g vercel

# 2. 部署项目
vercel

# 3. 获得 HTTPS 地址
# https://your-project.vercel.app

# 4. 分享给用户
# 用户直接访问并添加到主屏幕
```

### 使用 Netlify

1. 访问：https://app.netlify.com/drop
2. 拖拽整个项目文件夹
3. 获得 HTTPS 地址
4. 分享给用户

---

## 📱 安装后效果

✅ 主屏幕出现应用图标  
✅ 点击图标独立窗口打开  
✅ 无浏览器地址栏  
✅ 全屏沉浸式体验  
✅ 支持离线访问  

---

## 🎯 快速测试

**最简单的方式**：

1. 打开 [`install-mobile.html`](./install-mobile.html)
2. 手机扫描二维码
3. 按提示添加

**查看二维码页面**：
```bash
# 启动服务器后访问
http://localhost:8080/install-mobile.html
```

---

## 📖 相关文档

- [`手机安装指南.md`](./手机安装指南.md) - 详细安装说明
- [`PWA 安装指南.md`](./PWA 安装指南.md) - PWA 完整指南
- [`PWA 快速测试指南.md`](./PWA 快速测试指南.md) - 测试步骤

---

## 💡 提示

- **开发测试**：使用局域网访问（Android）
- **iOS 测试**：必须使用 ngrok 或部署
- **生产环境**：部署到 Vercel/Netlify
- **分享方便**：部署后分享网址即可

---

**状态**: ✅ 所有文件已就绪  
**二维码页面**: http://localhost:8080/install-mobile.html  
**更新时间**: 2026-04-19
