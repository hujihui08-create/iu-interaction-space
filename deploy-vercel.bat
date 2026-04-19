@echo off
chcp 65001 >nul
cls

echo ========================================
echo   IU 交互空间 - Vercel 部署
echo ========================================
echo.
echo 提示：首次部署需要登录 Vercel
echo.
echo 步骤 1: 登录 Vercel
echo 运行：vercel login
echo.
echo 按任意键继续...
pause >nul
echo.

echo 正在打开 Vercel 登录页面...
start https://vercel.com/login
echo.
echo 请在浏览器中登录 Vercel
echo.
echo 登录完成后，在下方按回车继续...
pause
echo.

echo ========================================
echo 步骤 2: 开始部署
echo ========================================
echo.
echo 提示：部署过程中会出现一些问题，请按以下回答：
echo.
echo   Set up and deploy?              → 输入 Y
echo   Which scope?                    → 直接回车
echo   Link to existing project?       → 输入 N
echo   What's your project's name?     → 输入 iu-interaction-space
echo   Which directory?                → 直接回车
echo   Override settings?              → 输入 N
echo.
echo 按回车开始部署...
pause >nul
echo.

echo 正在部署项目，请稍候...
echo.
vercel --prod

echo.
echo ========================================
echo 部署完成！
echo ========================================
echo.
echo 请复制上面的链接分享给别人
echo.
echo 例如：https://iu-interaction-space.vercel.app
echo.
pause
