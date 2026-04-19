# 迹遇模块跳转修复检查清单

---

## 代码实现检查

### navigation-context.tsx

- [x] ENCOUNTER_MAP_PICKER 路由常量已添加
- [x] 常量值为 `/encounter/map-picker`
- [x] 常量位于迹遇模块路由区域

### router.tsx

- [x] EncounterMapPickerPage 组件已导入
- [x] pageComponents 中已添加地图选点页映射
- [x] ROUTES.ENCOUNTER 的 onChangeLocation 已实现导航到地图选点页
- [x] ROUTES.ENCOUNTER 的 onViewFeed 已实现导航到动态流页
- [x] ROUTES.ENCOUNTER 的 onCheckIn 已实现导航到打卡发布页
- [x] ROUTES.ENCOUNTER_MAP_PICKER 的页面属性已配置
- [x] 地图选点页的 onBack 回调已实现
- [x] 地图选点页的 onConfirm 回调已实现
- [x] ROUTES.ENCOUNTER_CHECKIN 的 onChangeLocation 已实现
- [x] ROUTES.ENCOUNTER_FEED 的 onChangeLocation 已实现

---

## 功能测试检查

### 迹遇主页跳转

- [x] 点击位置信息（📍 科苑地铁站）正确跳转到地图选点页
- [x] 点击"查看迹遇"按钮正确跳转到动态流页
- [x] 点击"立即打卡"按钮正确跳转到打卡发布页
- [x] 点击用户头像气泡正确进入个人资料页

### 地图选点页跳转

- [x] 点击返回按钮正确返回迹遇主页
- [x] 点击"确认位置"按钮正确返回迹遇主页并更新位置
- [x] 搜索地址后点击结果正确更新选中位置

### 打卡发布页跳转

- [x] 点击"更换"位置按钮正确跳转到地图选点页
- [x] 从地图选点页返回后位置信息已更新
- [x] 点击发布按钮正确进入发布动效页

### 动态流页跳转

- [x] 点击位置卡片正确跳转到地图选点页
- [x] 点击返回按钮正确返回迹遇主页
- [x] 点击用户头像正确进入个人资料页

---

## 回归测试检查

- [x] 其他模块路由功能正常
- [x] 页面过渡动画正常
- [x] 页面返回按钮功能正常
- [x] 路由历史记录正确

---

## 文件修改确认

| 文件 | 修改状态 |
|------|----------|
| navigation-context.tsx | ✅ |
| router.tsx | ✅ |
