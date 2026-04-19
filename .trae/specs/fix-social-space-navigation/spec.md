# 社交空间模块导航集成修复 Spec

## Why
社交空间模块(M07)的所有页面组件已开发完成，但存在严重的导航断裂问题：
1. **router.tsx 中 SOCIAL_SPACE 主路由仍为占位页面(PlaceholderPage)**，未替换为实际实现的 SocialSpaceMapPage 组件
2. **12个社交空间子页面路由未注册到 pageComponents 映射**，导致无法通过 navigate() 跳转
3. **router.tsx 的 getPageProps() 中未配置任何社交空间路由的导航回调属性**（onBack/onNavigate/onPublishDada等）
4. **HTML预览文件各自独立运行**，各预览页之间无跳转能力，也无法返回首页

这导致用户从首页进入社交空间后看到的是占位页面"该功能正在开发中..."，且各子页面之间完全无法互相导航。

## What Changes
- **修改 router.tsx**：
  - 导入所有13个社交空间页面组件
  - 将 pageComponents 中 SOCIAL_SPACE 的 PlaceholderPage 替换为 SocialSpaceMapPage
  - 注册全部12个子页面路由到 pageComponents 映射
  - 为每个社交空间路由添加完整的 getPageProps 导航属性配置
- **修改/新增 HTML 预览文件**：
  - 创建统一导航入口 preview 文件（social-space-nav-preview.html），支持所有页面间跳转和返回首页
  - 或更新现有 preview 文件添加导航能力

## Impact
- Affected specs: social-space-module (依赖此修复才能正常使用)
- Affected code:
  - `router.tsx` - 核心路由注册和导航属性配置
  - 可能需要新建 `social-space-nav-preview.html` 统一导航预览

## ADDED Requirements

### Requirement: 社交空间主路由激活
系统 SHALL 将 SOCIAL_SPACE 路由从占位页面替换为实际实现的 SocialSpaceMapPage 组件。

#### Scenario: 用户从首页点击"社交空间"入口
- **WHEN** 用户在首页点击社交空间Tab/入口
- **THEN** 系统导航到 `/social-space` 并渲染 SocialSpaceMapPage 地图主界面（而非占位页面）

### Requirement: 子页面路由完整注册
系统 SHALL 在 router.tsx 的 pageComponents 中注册以下全部12个社交空间子页面路由：

| 路由常量 | 页面组件 |
|---------|---------|
| SOCIAL_SPACE_DADA_PUBLISH | SocialSpaceDadaPublishPage |
| SOCIAL_SPACE_ACTIVITY_PUBLISH | SocialSpaceActivityPublishPage |
| SOCIAL_SPACE_PREVIEW | SocialSpacePreviewPage (如不存在则新建) |
| SOCIAL_SPACE_PAYMENT | SocialSpacePaymentPage |
| SOCIAL_SPACE_RECOMMEND | SocialSpaceRecommendPage (如不存在则新建) |
| SOCIAL_SPACE_DADA_DETAIL | SocialSpaceDadaDetailPage |
| SOCIAL_SPACE_ACTIVITY_DETAIL | SocialSpaceActivityDetailPage |
| SOCIAL_SPACE_MANAGE | SocialSpaceManagePage |
| SOCIAL_SPACE_PARTICIPANTS | SocialSpaceParticipantsPage (如不存在则新建) |
| SOCIAL_SPACE_CHECKIN | SocialSpaceCheckInPage |
| SOCIAL_SPACE_ENCOUNTER_DETAIL | SocialSpaceEncounterDetailPage |
| SOCIAL_SPACE_SEARCH | SocialSpaceSearchPage |

#### Scenario: 从地图页点击发布搭搭
- **WHEN** 用户在地图主页面点击发布按钮并选择"搭搭"
- **THEN** 系统导航到 `/social-space/dada-publish` 并渲染搭搭发布表单页

### Requirement: 完整的导航属性配置
系统 SHALL 在 router.tsx 的 getPageProps() switch-case 中为每个社交空间路由配置完整的导航回调属性：

**SOCIAL_SPACE (地图主页)**:
```typescript
{
  onBack: () => goBack(),           // 返回首页
  onNavigate: (path) => navigate(path),  // 内部导航
  onPublishDada: () => navigate(ROUTES.SOCIAL_SPACE_DADA_PUBLISH),
  onPublishActivity: () => navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH),
  onCheckIn: () => navigate(ROUTES.SOCIAL_SPACE_CHECKIN),
  onViewDetail: (type, id) => {
    if (type === 'dada') navigate(ROUTES.SOCIAL_SPACE_DADA_DETAIL);
    else if (type === 'activity') navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL);
    else navigate(ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL);
  },
}
```

**其他子页面**: 每个页面都需要配置 onBack 回调（返回上一页）以及该页面特定的业务回调

### Requirement: 返回首页能力
系统 SHALL 确保所有社交空间页面都能正确返回到首页（HOME路由）。
- 地图主页的 onBack 应调用 goBack() 返回首页
- 各子页面的 onBack 应调用 goBack() 返回父页面
- 推荐页应提供"返回首页"按钮直接 navigate(ROUTES.HOME)

### Requirement: HTML预览导航支持（可选增强）
系统可提供一个统一的 HTML 预览入口文件，模拟完整的页面间导航流程。

## MODIFIED Requirements

### Requirement: Router 路由映射完整性
router.tsx 的 pageComponents 必须包含项目中所有已实现的页面组件，不允许已实现的页面仍显示为占位页面。

### Requirement: NavigationContext 路由常量与路由映射一致性
navigation-context.tsx 中定义的 ROUTES 常量必须在 router.tsx 中有对应的页面组件映射和属性配置。

## REMOVED Requirements
无
