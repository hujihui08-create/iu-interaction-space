# IU 交互空间 - 演示包

这是一个完整的 IU 交互空间交互演示项目，包含所有模块的页面原型和交互流程。

## 📱 项目简介

IU 交互空间是一个社交平台，包含以下核心模块：

- **登录注册** - 验证码/密码登录、第三方登录
- **社交空间** - 地图选点、活动发布、搭搭创建
- **消息中心** - 5 类消息分类、聊天详情、系统消息
- **社友圈** - 动态发布、评论互动、话题聚合
- **附近发现** - 位置搜索、结果筛选
- **兴趣匹配** - 歌曲匹配、电影台词、条件匹配
- **迹遇（邂逅）** - 动态流、打卡、用户资料
- **个人中心** - 资料管理、设置、好友、访客
- **礼物商城** - 虚拟/实物礼物、订单管理
- **商家入驻** - 入驻申请、审核、后台管理

## 🚀 快速开始

### 方法 1: 直接打开（推荐）

直接在浏览器中打开 `index.html` 文件即可开始体验。

```bash
# Windows
start index.html

# Mac
open index.html

# Linux
xdg-open index.html
```

### 方法 2: 使用本地服务器

```bash
# 安装依赖（可选）
npm install

# 启动本地服务器
npm start

# 或使用 live-server
npm run serve
```

然后在浏览器中访问：http://localhost:8080

## 📁 项目结构

```
.
├── index.html                    # 演示入口页面
├── login-preview.html            # 登录页面
├── onboarding-preview.html       # 引导页面
├── profile-setup-preview.html    # 完善资料页面
├── home-preview.html             # 首页
├── *.html                        # 其他所有预览页面
├── assets/
│   ├── local-images/             # 本地图片资源
│   │   ├── avatar-fallback-*.png # 默认头像
│   │   ├── pravatar-*.jpg        # 占位头像
│   │   └── img_*.jpg             # 各种图片
│   │   └── manifest.json         # 图片清单
├── components/                   # React 组件
├── data/                         # 模拟数据
└── README.md                     # 本文件
```

## 🎯 演示流程

### 完整用户体验流程

1. **登录页面** → `login-preview.html`
2. **引导页面** → `onboarding-preview.html`
3. **完善资料** → `profile-setup-preview.html`
4. **首页** → `home-preview.html`
5. **社交空间** → `social-space-preview.html`
6. **附近发现** → `nearby-preview.html`
7. **兴趣匹配** → 歌曲/电影/条件匹配
8. **消息中心** → `message-center-preview.html`
9. **个人中心** → `personal-center-preview.html`

### 模块分类

所有页面按功能模块分类，可在 `index.html` 中查看完整的模块列表和页面映射关系。

## 🔗 页面链接

所有页面之间的跳转链接已在 `index.html` 中完整列出，包括：

- 核心页面（登录、引导、完善资料、首页）
- 社交空间模块（7 个页面）
- 消息中心模块（6 个页面）
- 社友圈模块（10 个页面）
- 礼物与商城模块（6 个页面）
- 商家入驻模块（4 个页面）
- 以及其他所有功能页面

## 📋 技术栈

- **前端框架**: React 18
- **UI 库**: Tailwind CSS
- **动画库**: Framer Motion
- **转译工具**: Babel
- **字体**: Inter (Google Fonts)

## 🌐 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 📝 注意事项

1. 所有页面均为静态演示，数据为模拟数据
2. 页面使用 CDN 加载 React 和 Tailwind CSS，需要网络连接
3. 建议在桌面浏览器中体验，移动端适配正在优化中
4. 部分功能可能需要本地服务器环境才能正常工作

## 📞 联系方式

如有问题或建议，请联系开发团队。

---

**版本**: 1.0.0  
**更新日期**: 2026-04-19  
**状态**: ✅ 所有核心功能已完成演示
