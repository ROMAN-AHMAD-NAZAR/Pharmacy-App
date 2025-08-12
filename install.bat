@echo off
REM Al Shifa Medicose Pharmacy Management System - Installation Script for Windows
REM This script automates the installation process for Windows systems

echo 🚀 Al Shifa Medicose Pharmacy Management System - Installation
echo ================================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v18.0.0 or higher first.
    echo    Visit: https://nodejs.org/
    pause
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1,2,3 delims=." %%a in ('node --version') do set NODE_VERSION=%%a
set NODE_VERSION=%NODE_VERSION:~1%
if %NODE_VERSION% LSS 18 (
    echo ❌ Node.js version 18.0.0 or higher is required. Current version: 
    node --version
    echo    Please update Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ npm version: 
npm --version

REM Install pnpm globally (optional but recommended)
echo 📦 Installing pnpm globally for faster package management...
npm install -g pnpm

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
npm install

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
npm install
cd ..

REM Create .env.local file if it doesn't exist
if not exist .env.local (
    echo 🔧 Creating environment configuration file...
    (
        echo # Database Configuration
        echo DATABASE_URL=./backend/pharmacy.db
        echo.
        echo # Server Configuration
        echo PORT=4000
        echo NEXT_PUBLIC_API_URL=http://localhost:4000
        echo.
        echo # Environment
        echo NODE_ENV=development
    ) > .env.local
    echo ✅ Created .env.local file
)

REM Check if ports are available (Windows)
echo 🔍 Checking if required ports are available...

REM Check port 3000
netstat -an | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo ⚠️  Port 3000 is already in use. Please free up port 3000 or change the configuration.
)

REM Check port 4000
netstat -an | findstr :4000 >nul
if %errorlevel% equ 0 (
    echo ⚠️  Port 4000 is already in use. Please free up port 4000 or change the configuration.
)

echo ✅ Installation completed successfully!
echo.
echo 🎉 Next steps:
echo 1. Start the development server: npm run dev
echo 2. Open your browser and go to: http://localhost:3000
echo 3. Login with any email and password (development mode)
echo.
echo 📚 For more information, see README.md
echo.
echo 🔧 Available commands:
echo    npm run dev          - Start development server
echo    npm run build        - Build for production
echo    npm run start        - Start production server
echo    npm run lint         - Run ESLint
echo.
echo 📞 For support, check the README.md file or create an issue in the repository.
pause 