@echo off
chcp 65001 >nul
cls

echo ========================================
echo   IU 交互空间 - 快速部署工具
echo ========================================
echo.
echo 请选择部署方式:
echo.
echo   1. Vercel 部署（推荐，永久链接）
echo   2. Netlify 部署（简单，拖拽即可）
echo   3. ngrok 临时部署（快速，支持 HTTPS）
echo   4. 查看部署说明文档
echo   5. 退出
echo.
set /p choice=请输入选项 (1-5): 

if "%choice%"=="1" goto vercel
if "%choice%"=="2" goto netlify
if "%choice%"=="3" goto ngrok
if "%choice%"=="4" goto docs
if "%choice%"=="5" goto end

echo 无效选项，请重新输入
pause
goto :eof

:vercel
echo.
echo ========================================
echo   Vercel 部署
echo ========================================
echo.
echo 正在检查是否安装了 Vercel...
where vercel >nul 2>nul
if %errorlevel% equ 0 (
    echo ✓ Vercel 已安装
    echo.
    echo 开始部署...
    echo.
    vercel
    echo.
    echo ✅ 部署完成！
    echo.
    echo 请复制上面的链接分享给别人
    echo.
) else (
    echo ❌ Vercel 未安装
    echo.
    echo 正在安装 Vercel...
    echo.
    call npm install -g vercel
    echo.
    echo ✓ Vercel 安装完成
    echo.
    echo 开始部署...
    echo.
    vercel
    echo.
    echo ✅ 部署完成！
    echo.
    echo 请复制上面的链接分享给别人
    echo.
)
pause
goto :eof

:netlify
echo.
echo ========================================
echo   Netlify 部署
echo ========================================
echo.
echo 请使用以下方式之一：
echo.
echo 方式 1: 访问 https://app.netlify.com/drop
echo        将整个项目文件夹拖到网页上
echo.
echo 方式 2: 使用 Netlify CLI
echo        npm install -g netlify-cli
echo        netlify deploy --prod
echo.
echo 部署完成后，复制生成的链接即可分享
echo.
start https://app.netlify.com/drop
pause
goto :eof

:ngrok
echo.
echo ========================================
echo   ngrok 临时部署
echo ========================================
echo.
echo 正在检查是否安装了 ngrok...
where ngrok >nul 2>nul
if %errorlevel% equ 0 (
    echo ✓ ngrok 已安装
    echo.
) else (
    echo ❌ ngrok 未安装
    echo.
    echo 正在安装 ngrok...
    echo.
    call npm install -g ngrok
    echo.
    echo ✓ ngrok 安装完成
    echo.
)

echo 启动 ngrok 隧道...
echo.
echo 提示：ngrok 会显示一个 HTTPS 地址，复制该地址即可分享
echo.
start ngrok http 8080
echo.
echo ngrok 已启动，请在新窗口查看 HTTPS 地址
echo.
pause
goto :eof

:docs
echo.
echo ========================================
echo   部署说明文档
echo ========================================
echo.
echo 正在打开部署说明文档...
echo.
start "如何分享给别人.md"
echo.
echo 文档已打开，请查看详细部署步骤
echo.
pause
goto :eof

:end
echo.
echo 感谢使用，再见！
echo.
pause
