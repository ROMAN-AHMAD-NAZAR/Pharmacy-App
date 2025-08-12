@echo off
title Building Al Shifa Medicose Executable

echo 🏥 Al Shifa Medicose - Building Executable
echo ===========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Install backend dependencies if needed
if not exist "backend\node_modules" (
    echo 📦 Installing backend dependencies...
    cd backend
    npm install
    cd ..
    if errorlevel 1 (
        echo ❌ Failed to install backend dependencies
        pause
        exit /b 1
    )
)

echo ✅ Dependencies installed
echo.

REM Run the build script
echo 🔨 Starting build process...
node build-exe.js

if errorlevel 1 (
    echo.
    echo ❌ Build failed
    echo Please check the error messages above
    pause
    exit /b 1
)

echo.
echo 🎉 Build completed successfully!
echo.
echo 📁 Generated files:
echo - Al-Shifa-Medicose.exe
echo - start-pharmacy-simple.bat
echo.
echo 📋 Usage:
echo 1. Double-click Al-Shifa-Medicose.exe
echo 2. Or double-click start-pharmacy-simple.bat
echo.
echo 🌐 The application will be available at:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:4000
echo.
pause 