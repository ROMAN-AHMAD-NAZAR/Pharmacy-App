@echo off
title Al Shifa Medicose - Pharmacy Management System

echo 🏥 Al Shifa Medicose - Pharmacy Management System
echo Starting application...
echo.

REM Get the directory where this batch file is located
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not available
    pause
    exit /b 1
)

REM Check if the application is built
if not exist ".next" (
    echo 🔨 Building the application...
    npm run build
    if errorlevel 1 (
        echo ❌ Build failed
        pause
        exit /b 1
    )
)

REM Start backend server
echo 🚀 Starting backend server...
start "Backend Server" cmd /c "cd /d "%SCRIPT_DIR%" && node backend/server.js"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server
echo 🚀 Starting frontend server...
start "Frontend Server" cmd /c "cd /d "%SCRIPT_DIR%" && npm start"

REM Wait for servers to start
echo ⏳ Waiting for servers to start...
timeout /t 10 /nobreak >nul

REM Open browser
echo 🌐 Opening browser...
start http://localhost:3000

echo.
echo 🎉 Al Shifa Medicose is now running!
echo 📍 Frontend: http://localhost:3000
echo 📍 Backend API: http://localhost:4000
echo.
echo Press any key to close this window (servers will continue running)
pause >nul 