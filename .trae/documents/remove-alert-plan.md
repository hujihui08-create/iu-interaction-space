# 删除页面跳转提示弹窗计划

## 目标
删除 onboarding-preview.html 和 profile-setup-preview.html 中的 alert 提示弹窗，使页面跳转更加流畅。

## 需要修改的文件

### 1. onboarding-preview.html
**位置：** 约第 120-123 行
**当前代码：**
```javascript
const handleNext = () => {
    if (currentSlide < onboardingSlides.length - 1) {
        setDirection(1);
        setCurrentSlide(currentSlide + 1);
    } else {
        alert("引导完成！即将跳转到完善资料页");
        window.location.href = "profile-setup-preview.html";
    }
};
```
**修改方案：** 删除 `alert("引导完成！即将跳转到完善资料页");` 这一行

### 2. profile-setup-preview.html
**位置：** 约第 95-98 行
**当前代码：**
```javascript
const handleSubmit = () => {
    if (canSubmit) {
        alert("注册完成！即将跳转到首页");
        window.location.href = "home-preview.html";
    }
};
```
**修改方案：** 删除 `alert("注册完成！即将跳转到首页");` 这一行

## 实施步骤

1. 读取 onboarding-preview.html 文件，定位 handleNext 函数
2. 删除其中的 alert 弹窗代码
3. 读取 profile-setup-preview.html 文件，定位 handleSubmit 函数
4. 删除其中的 alert 弹窗代码
5. 验证修改后的文件可以正常运行

## 预期结果
- 引导页最后一页点击"开始完善资料"后直接跳转到资料页，无弹窗提示
- 资料页点击"完成"后直接跳转到首页，无弹窗提示
