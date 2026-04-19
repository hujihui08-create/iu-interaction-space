# 迹遇模块跳转修复任务列表

---

## 任务 1: 添加地图选点页路由常量 ✅

**描述**: 在 navigation-context.tsx 中添加地图选点页路由常量

### 子任务:
- [x] 1.1 在 ROUTES 对象中添加 ENCOUNTER_MAP_PICKER 常量
  - 路径: `/encounter/map-picker`
  - 位置: 迹遇模块路由常量区域

---

## 任务 2: 完善迹遇主页路由配置 ✅

**描述**: 在 router.tsx 中完善迹遇主页的页面属性回调函数

### 子任务:
- [x] 2.1 导入 EncounterMapPickerPage 组件
- [x] 2.2 在 pageComponents 中添加地图选点页映射
- [x] 2.3 完善 ROUTES.ENCOUNTER 的 onChangeLocation 回调
  - 实现导航到地图选点页
- [x] 2.4 验证 onViewFeed 回调（应导航到动态流页）
- [x] 2.5 验证 onCheckIn 回调（应导航到打卡发布页）

---

## 任务 3: 完善地图选点页路由配置 ✅

**描述**: 在 router.tsx 中添加地图选点页的路由配置和页面属性

### 子任务:
- [x] 3.1 在 pageComponents 中添加地图选点页组件映射
- [x] 3.2 在 getPageProps 中添加 ROUTES.ENCOUNTER_MAP_PICKER 的处理
  - 实现 onBack 回调（返回上一页）
  - 实现 onConfirm 回调（确认位置后返回）

---

## 任务 4: 完善打卡发布页路由配置 ✅

**描述**: 在 router.tsx 中完善打卡发布页的 onChangeLocation 回调

### 子任务:
- [x] 4.1 完善 ROUTES.ENCOUNTER_CHECKIN 的 onChangeLocation 回调
  - 实现导航到地图选点页
  - 选择位置后应更新打卡页的位置信息

---

## 任务 5: 完善动态流页路由配置 ✅

**描述**: 在 router.tsx 中完善动态流页的 onChangeLocation 回调

### 子任务:
- [x] 5.1 完善 ROUTES.ENCOUNTER_FEED 的 onChangeLocation 回调
  - 实现导航到地图选点页
  - 选择位置后应刷新动态流

---

## 任务 6: 测试验证 ✅

**描述**: 验证所有跳转功能正常工作

### 子任务:
- [x] 6.1 测试迹遇主页位置信息点击跳转
- [x] 6.2 测试地图选点页确认位置返回
- [x] 6.3 测试迹遇主页"查看迹遇"按钮跳转
- [x] 6.4 测试迹遇主页"立即打卡"按钮跳转
- [x] 6.5 测试打卡发布页位置切换跳转
- [x] 6.6 测试动态流页位置切换跳转

---

## 任务依赖关系

```
任务1 (添加路由常量) ✅
  │
  ├──→ 任务2 (完善迹遇主页配置) ✅
  │      │
  │      ├──→ 任务3 (完善地图选点页配置) ✅
  │      │
  │      ├──→ 任务4 (完善打卡发布页配置) ✅
  │      │
  │      └──→ 任务5 (完善动态流页配置) ✅
  │
  └──→ 任务6 (测试验证) ✅
```

---

## 修改文件清单

| 文件 | 路径 | 操作 |
|------|------|------|
| navigation-context.tsx | 根目录 | 添加路由常量 |
| router.tsx | 根目录 | 完善路由配置 |
