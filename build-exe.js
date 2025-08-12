#!/usr/bin/env node

const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔨 Building Al Shifa Medicose Executable');
console.log('=========================================\n');

// Check if pkg is installed
function checkPkg() {
  try {
    execSync('pkg --version', { stdio: 'pipe' });
    return true;
  } catch (error) {
    return false;
  }
}

// Install pkg if not available
function installPkg() {
  return new Promise((resolve, reject) => {
    console.log('📦 Installing pkg...');
    
    const install = spawn('npm', ['install', '-g', 'pkg'], {
      stdio: 'inherit',
      shell: true
    });
    
    install.on('close', (code) => {
      if (code === 0) {
        console.log('✅ pkg installed successfully');
        resolve();
      } else {
        console.log('❌ Failed to install pkg');
        reject(new Error('pkg installation failed'));
      }
    });
  });
}

// Build the Next.js application
function buildNextApp() {
  return new Promise((resolve, reject) => {
    console.log('🔨 Building Next.js application...');
    
    const build = spawn('npm', ['run', 'build'], {
      stdio: 'inherit',
      shell: true
    });
    
    build.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Next.js application built successfully');
        resolve();
      } else {
        console.log('❌ Next.js build failed');
        reject(new Error('Next.js build failed'));
      }
    });
  });
}

// Package the application
function packageApp() {
  return new Promise((resolve, reject) => {
    console.log('📦 Packaging application...');
    
    const pkg = spawn('pkg', [
      'pharmacy-launcher.js',
      '--target', 'node18-win-x64',
      '--output', 'Al-Shifa-Medicose.exe',
      '--assets', 'backend/**/*',
      '--assets', '.next/**/*',
      '--assets', 'public/**/*',
      '--assets', 'components/**/*',
      '--assets', 'app/**/*',
      '--assets', 'lib/**/*',
      '--assets', 'hooks/**/*',
      '--assets', 'styles/**/*',
      '--assets', 'node_modules/**/*'
    ], {
      stdio: 'inherit',
      shell: true
    });
    
    pkg.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Application packaged successfully');
        resolve();
      } else {
        console.log('❌ Packaging failed');
        reject(new Error('Packaging failed'));
      }
    });
  });
}

// Create a simple launcher script
function createLauncherScript() {
  const launcherContent = `@echo off
title Al Shifa Medicose - Pharmacy Management System

echo 🏥 Al Shifa Medicose - Pharmacy Management System
echo Starting application...
echo.

REM Get the directory where this batch file is located
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

REM Check if the executable exists
if not exist "Al-Shifa-Medicose.exe" (
    echo ❌ Al-Shifa-Medicose.exe not found
    echo Please ensure the executable is in the same directory as this batch file
    pause
    exit /b 1
)

REM Start the application
echo 🚀 Starting Al Shifa Medicose...
Al-Shifa-Medicose.exe

pause
`;

  fs.writeFileSync('start-pharmacy-simple.bat', launcherContent);
  console.log('✅ Created simple launcher script: start-pharmacy-simple.bat');
}

// Main build process
async function main() {
  try {
    // Check if pkg is available
    if (!checkPkg()) {
      console.log('⚠️ pkg not found. Installing...');
      await installPkg();
    }
    
    // Build the Next.js application
    await buildNextApp();
    
    // Package the application
    await packageApp();
    
    // Create launcher script
    createLauncherScript();
    
    console.log('\n🎉 Build completed successfully!');
    console.log('\n📁 Generated files:');
    console.log('- Al-Shifa-Medicose.exe (Main executable)');
    console.log('- start-pharmacy-simple.bat (Simple launcher)');
    console.log('\n📋 Usage:');
    console.log('1. Double-click Al-Shifa-Medicose.exe');
    console.log('2. Or double-click start-pharmacy-simple.bat');
    console.log('\n🌐 The application will be available at:');
    console.log('- Frontend: http://localhost:3000');
    console.log('- Backend: http://localhost:4000');
    
  } catch (error) {
    console.error('\n❌ Build failed:', error.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('1. Ensure Node.js version 18+ is installed');
    console.log('2. Check if all dependencies are installed: npm install');
    console.log('3. Try running as administrator (Windows)');
    console.log('4. Check the console output for specific errors');
    process.exit(1);
  }
}

// Run the build process
main(); 