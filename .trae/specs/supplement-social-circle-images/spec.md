# 社交空间与社友圈图片补充 Spec

## Why
社友圈模块和社交空间模块的 HTML 预览文件中存在大量 `placehold.co` 纯色占位图（共124处），导致预览效果不够真实、缺乏视觉吸引力。同时，社交空间活动详情页虽已使用部分 Unsplash 图片，但需要统一规范和潜在优化。需要将所有占位图替换为高质量的真实图片，并确保所有模块图片质量一致，提升用户体验和演示效果。

## What Changes
- **替换所有社友圈相关文件中的 placehold.co 占位图为真实图片URL**（124处）
- **检查并优化社交空间活动详情页 (social-space-detail-preview.html) 的现有图片**，确保符合统一规范
- 使用免费、稳定、高质量的图片来源服务（如 Unsplash、Picsum 等）
- 根据内容语义选择匹配的图片主题（风景/美食/音乐/旅行/生活/活动等）
- 保持图片尺寸比例与原有占位图一致
- 确保图片加载速度快且稳定
- 统一所有模块的图片质量和风格标准

## Impact
- Affected specs: 社友圈模块 (social-circle-module) + 社交空间模块 (social-space-module)
- Affected code: 15个文件包含共124+处占位图/需优化的图片

## ADDED Requirements

### Requirement: 图片资源替换
系统 SHALL 将所有社友圈模块中的占位图替换为真实图片：

#### 图片来源规范
- 使用 **Unsplash** 或 **Picsum Photos** 提供的免费高质量图片 API
- 图片 URL 格式示例：
  - Unsplash: `https://images.unsplash.com/photo-{ID}?w={width}&h={height}&fit=crop`
  - Picsum: `https://picsum.photos/{width}/{height}?random={seed}`

#### 图片主题分类
根据动态内容类型匹配合适的图片主题：
1. **风景旅行类**：日出日落、山川河流、城市建筑、自然风光
2. **美食类**：美食摄影、饮品甜点、餐厅环境
3. **生活日常类**：咖啡阅读、宠物、家居、街拍
4. **音乐艺术类**：乐器、演出、艺术作品
5. **社交聚会类**：朋友聚会、活动场景、户外运动
6. **宠物类**：猫狗等可爱动物照片

#### 技术要求
- 图片尺寸保持与原占位图一致（宽度x高度）
- 使用 fit=crop 参数确保图片裁剪合适
- 添加 quality=80 优化加载速度
- 为同一组图片使用不同的 random seed 避免重复
- 确保图片 URL 可直接在浏览器访问

### Requirement: 数据一致性
系统 SHALL 确保替换后的数据一致性：

#### Scenario: 主页瀑布流图片展示
- **WHEN** 用户查看社友圈主页动态流
- **THEN** 每条动态的图片应展示真实的高质量图片，且图片主题与文字内容相匹配

#### Scenario: 详情页图片网格展示
- **WHEN** 用户点击动态进入详情页
- **THEN** 详情页的图片网格应展示清晰的真实图片，遵循1-9张布局规则

#### Scenario: 其他页面图片展示
- **WHEN** 用户浏览发布页/编辑页/搜索页/话题页/分享页等
- **THEN** 所有页面涉及的图片均应为真实图片，无占位符残留

#### Scenario: 社交空间详情页图片展示
- **WHEN** 用户查看社交空间的搭搭详情或活动详情
- **THEN** 封面图和所有相关图片应展示高质量的真实照片，且与活动主题匹配（如电影/约饭/徒步/桌游等）
- **AND** 图片尺寸、质量参数符合统一规范（fit=crop, q=80）

## MODIFIED Requirements

### Requirement: 模拟数据更新
修改以下文件中的模拟数据图片字段：

#### 社友圈模块（需替换占位图）

1. **social-circle-main-preview.html** (33处)
   - postsData 数组中的 images 字段
   - music 字段中的 cover 字段
   - video 字段中的 thumbnail 字段

2. **social-circle-detail-preview.html** (6处)
   - POST_DATA.images 数组
   - POST_DATA.video.coverUrl

3. **social-circle-edit-preview.html** (16处)
   - 编辑页预填充数据中的图片

4. **social-circle-topic-preview.html** (12处)
   - 话题聚合页的动态列表图片

5. **social-circle-publish-preview.html** (1处)
   - 发布页示例图片

6. **social-circle-search-preview.html** (1处)
   - 搜索结果示例图片

7. **social-circle-share-preview.html** (2处)
   - 分享预览卡缩略图

8. **data/social-circle-mock-data.ts** (2处)
   - TypeScript 模拟数据文件

9. **其他相关社友圈文件** (其余文件中的少量占位图)

#### 社交空间模块（需检查和优化）

10. **social-space-detail-preview.html** (约5-8处现有Unsplash图片)
    - DADA_DATA.coverImage（搭搭封面）
    - DADA_DETAIL_PATCH 中多个活动的 coverImage
    - ACTIVITY_DETAIL_PATCH 中多个活动的 coverImage
    - ACTIVITY_DATA.coverImage（活动封面）
    - **任务**：检查所有现有 Unsplash 图片是否符合规范，优化尺寸/质量参数，确保主题匹配
    - **可能需要**：补充缺失的图片字段（如活动详情页的图片画廊等）

## REMOVED Requirements
无

## Technical Notes

### 推荐图片来源
```javascript
// Unsplash 示例（推荐，质量最高）
const unsplashImage = (id, width, height) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&h=${height}&fit=crop&q=80`;

// Picsum Photos 示例（简单易用）
const picsumImage = (width, height, seed) =>
  `https://picsum.photos/${width}/${height}?random=${seed}&grayscale`;
```

### 常用 Unsplash Photo IDs（按主题分类）
**风景旅行**:
- 日出: 1470110112197-... (山景日出)
- 城市夜景: 1514539688045-...
- 海边: 1507525428034-b...
- 森林: 1441974231534-6...

**美食**:
- 咖啡: 1495474659995-...
- 甜品: 1551028835586-...
- 正餐: 1546069915659-...

**生活**:
- 阅读: 1481627834872-...
- 宠物:: 1543875280079-...
- 街拍: 1524506298227-...

**音乐**:
- 吉他: 1510936758945-...
- 音乐会: 1501282818540-...

### 图片优化建议
- 使用 WebP 格式（如支持）: `&fm=webp`
- 添加懒加载提示: `loading="lazy"`
- 提供 fallback 图片防止加载失败
- 考虑使用 CDN 加速国内访问

### 验证方法
1. 在浏览器中打开每个 HTML 文件
2. 检查所有图片是否正常显示（无裂图）
3. 确认图片主题与文字内容匹配
4. 测试图片加载速度（应在3秒内完成）
5. 验证不同屏幕尺寸下图片显示效果
