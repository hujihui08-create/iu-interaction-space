@echo off
chcp 65001 >nul
cls

echo ========================================
echo   📤 IU 交互空间 - 快速分享
echo ========================================
echo.
echo 请选择分享方式：
echo.
echo   [1] Netlify 拖拽部署（最简单，5分钟）
echo   [2] GitHub Pages（免费永久）
echo   [3] Vercel（速度最快）
echo   [4] 只打包项目文件
echo.
echo ========================================
echo.
set /p choice=请输入选项 (1-4):

if "%choice%"=="1" goto netlify
if "%choice%"=="2" goto github
if "%choice%"=="3" goto vercel
if "%choice%"=="4" goto zip
goto end

:netlify
echo.
echo ========================================
echo   🎯 Netlify 拖拽部署
echo ========================================
echo.
echo 步骤：
echo.
echo   1. 我先帮你打包项目文件
echo   2. 自动打开 Netlify 网站
echo   3. 把 zip 文件拖上去就行
echo.
pause

call :create_zip
echo.
echo ✓ 打包完成：iu-interaction-space.zip
echo.
echo 正在打开 Netlify...
start https://app.netlify.com/drop
echo.
echo ========================================
echo   ✅ 完成！
echo ========================================
echo.
echo 接下来：
echo   1. 把生成的 zip 文件拖到 Netlify 网页上
echo   2. 等待 1-2 分钟部署完成
echo   3. 复制链接分享给朋友！
echo.
echo 详细教程看：如何分享给别人.md
echo.
goto end

:github
echo.
echo ========================================
echo   🎯 GitHub Pages 部署
echo ========================================
echo.
echo 正在打开部署脚本...
call deploy-to-github.bat
goto end

:vercel
echo.
echo ========================================
echo   🎯 Vercel 部署
echo ========================================
echo.
echo 步骤：
echo.
echo   1. 先推送到 GitHub（运行 deploy-to-github.bat）
echo   2. 然后在 Vercel 导入项目
echo.
echo 正在打开 Vercel...
start https://vercel.com/new
echo.
echo 详细教程看：如何分享给别人.md
echo.
goto end

:zip
echo.
echo ========================================
echo   📦 只打包项目文件
echo ========================================
echo.
call :create_zip
echo.
echo ✓ 打包完成：iu-interaction-space.zip
echo.
echo 你可以：
echo   - 手动上传到 Netlify
echo   - 或者通过其他方式分享
echo.
goto end

:create_zip
echo.
echo 正在打包项目文件...
if exist "iu-interaction-space.zip" del "iu-interaction-space.zip"
powershell -Command "Compress-Archive -Path * -DestinationPath iu-interaction-space.zip -Force"
goto :eof

:end
echo.
pause
