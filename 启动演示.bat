@echo off
chcp 65001 >nul
cls
echo ========================================
echo   IU 交互空间 - 演示包启动器
echo ========================================
echo.
echo 正在启动演示服务器...
echo.

REM 检查是否安装了 Node.js
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo ✓ 检测到 Node.js
    echo.
    echo 正在启动 HTTP 服务器...
    echo 访问地址：http://localhost:8080
    echo 按 Ctrl+C 停止服务器
    echo.
    npx http-server -p 8080 -c-1 -o index.html
    goto :end
)

REM 检查是否安装了 Python
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo ✓ 检测到 Python
    echo.
    echo 正在启动 Python HTTP 服务器...
    echo 访问地址：http://localhost:8080
    echo 按 Ctrl+C 停止服务器
    echo.
    python -m http.server 8080
    start http://localhost:8080
    goto :end
)

REM 如果都没有，直接打开 HTML 文件
echo 未检测到 Node.js 或 Python
echo.
echo 正在直接打开 index.html...
start index.html
echo.
echo ✓ 已在浏览器中打开演示页面
echo.

:end
pause
