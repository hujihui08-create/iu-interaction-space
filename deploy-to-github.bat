@echo off
chcp 65001 >nul
cls

echo ========================================
echo   IU 交互空间 - GitHub 部署工具
echo ========================================
echo.
echo 此脚本将帮助您：
echo   1. 初始化 Git 仓库
echo   2. 提交所有文件
echo   3. 推送到 GitHub
echo   4. 使用 Vercel 自动部署
echo.
echo 提示：您需要先有 GitHub 账号
echo.
pause
echo.

echo ========================================
echo 步骤 1: 检查 Git 是否安装
echo ========================================
echo.

where git >nul 2>nul
if %errorlevel% equ 0 (
    echo ✓ Git 已安装
    echo.
) else (
    echo ❌ Git 未安装
    echo.
    echo 请先安装 Git: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo ========================================
echo 步骤 2: 初始化 Git 仓库
echo ========================================
echo.

git init
echo.
echo ✓ Git 仓库已初始化
echo.

echo ========================================
echo 步骤 3: 添加所有文件
echo ========================================
echo.

git add .
echo.
echo ✓ 所有文件已添加
echo.

echo ========================================
echo 步骤 4: 提交代码
echo ========================================
echo.

git commit -m "Initial commit - IU 交互空间"
echo.
echo ✓ 代码已提交
echo.

echo ========================================
echo 步骤 5: 重命名分支
echo ========================================
echo.

git branch -M main
echo.
echo ✓ 分支已重命名为 main
echo.

echo ========================================
echo 步骤 6: 配置远程仓库
echo ========================================
echo.
echo 请输入您的 GitHub 用户名:
set /p username=

if "%username%"=="" (
    echo ❌ 用户名不能为空
    pause
    exit /b 1
)

echo.
echo 正在配置远程仓库...
git remote remove origin >nul 2>nul
git remote add origin https://github.com/%username%/iu-interaction-space.git
echo.
echo ✓ 远程仓库已配置
echo.

echo ========================================
echo 步骤 7: 推送到 GitHub
echo ========================================
echo.
echo 提示：
echo   1. 如果还没有 GitHub 仓库，请先访问：
echo      https://github.com/new
echo   2. 创建仓库名：iu-interaction-space
echo   3. 选择 Public
echo   4. 不要勾选 "Initialize this repository"
echo.
echo 按回车继续推送...
pause >nul
echo.

git push -u origin main
if %errorlevel% equ 0 (
    echo.
    echo ✓ 推送成功！
    echo.
    echo 您的 GitHub 仓库地址：
    echo https://github.com/%username%/iu-interaction-space
    echo.
) else (
    echo.
    echo ⚠ 推送失败，请检查：
    echo   - GitHub 仓库是否已创建
    echo   - 用户名是否正确
    echo   - 是否有网络权限
    echo.
)

echo ========================================
echo 步骤 8: 部署到 Vercel（可选）
echo ========================================
echo.
echo 是否使用 Vercel 自动部署？(Y/n)
set /p deploy=

if /i "%deploy%"=="n" goto end

echo.
echo 正在打开 Vercel...
start https://vercel.com/new
echo.
echo 请在 Vercel 中：
echo   1. 点击 "Import Git Repository"
echo   2. 选择您的项目：iu-interaction-space
echo   3. 点击 "Deploy"
echo.
echo 部署完成后会获得链接：
echo https://iu-interaction-space.vercel.app
echo.

:end
echo ========================================
echo 完成！
echo ========================================
echo.
echo 下一步：
echo   1. 如果使用 GitHub Pages:
echo      Settings > Pages > Deploy from branch > main
echo.
echo   2. 如果使用 Vercel:
echo      在 vercel.com/new 导入项目
echo.
echo   3. 分享您的链接！
echo.
pause
