@echo off
chcp 65001 >nul
cls

echo ========================================
echo   IU 交互空间 - 本地服务器启动
echo ========================================
echo.

echo [1/3] 检查 Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装
    echo 请先安装: https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js 已安装
echo.

echo [2/3] 安装依赖...
if not exist "node_modules" (
    call npm install
)
echo ✓ 依赖已就绪
echo.

echo [3/3] 启动服务器...
echo.
echo ========================================
echo   服务器已启动！
echo ========================================
echo.
echo 本地访问: http://localhost:8080
echo.
echo 手机访问: http://[你的电脑IP]:8080
echo.
echo 提示：
echo   - 按 Ctrl+C 停止服务器
echo   - 确保手机和电脑在同一WiFi
echo.
echo ========================================
echo.

call npm start

pause
