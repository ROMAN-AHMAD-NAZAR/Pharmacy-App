# Al Shifa Medicose - Pharmacy Management System Launcher
# PowerShell Version

Write-Host "🏥 Al Shifa Medicose - Pharmacy Management System" -ForegroundColor Cyan
Write-Host "Starting application..." -ForegroundColor Yellow
Write-Host ""

# Get the directory where this script is located
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

# Check if Node.js is installed
try {
    $nodeVersion = node --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
        Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if npm is available
try {
    $npmVersion = npm --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ npm is not available" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not available" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if the application is built
if (-not (Test-Path ".next")) {
    Write-Host "🔨 Building the application..." -ForegroundColor Yellow
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Build failed" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✅ Build completed" -ForegroundColor Green
}

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = New-Object System.Net.Sockets.TcpClient
        $connection.Connect("localhost", $Port)
        $connection.Close()
        return $true
    } catch {
        return $false
    }
}

# Start backend server
Write-Host "🚀 Starting backend server..." -ForegroundColor Yellow
if (Test-Port 4000) {
    Write-Host "⚠️ Port 4000 is already in use. Backend may already be running." -ForegroundColor Yellow
} else {
    Start-Process -FilePath "node" -ArgumentList "backend/server.js" -WindowStyle Minimized
    Start-Sleep -Seconds 3
}

# Start frontend server
Write-Host "🚀 Starting frontend server..." -ForegroundColor Yellow
if (Test-Port 3000) {
    Write-Host "⚠️ Port 3000 is already in use. Frontend may already be running." -ForegroundColor Yellow
} else {
    Start-Process -FilePath "npm" -ArgumentList "start" -WindowStyle Minimized
    Start-Sleep -Seconds 5
}

# Wait for servers to start
Write-Host "⏳ Waiting for servers to start..." -ForegroundColor Yellow
$maxAttempts = 30
$attempt = 0

do {
    Start-Sleep -Seconds 2
    $attempt++
    $backendRunning = Test-Port 4000
    $frontendRunning = Test-Port 3000
    
    if ($backendRunning -and $frontendRunning) {
        Write-Host "✅ Both servers are running!" -ForegroundColor Green
        break
    }
    
    if ($attempt -ge $maxAttempts) {
        Write-Host "⚠️ Timeout waiting for servers to start" -ForegroundColor Yellow
        break
    }
} while (-not ($backendRunning -and $frontendRunning))

# Open browser
Write-Host "🌐 Opening browser..." -ForegroundColor Yellow
try {
    Start-Process "http://localhost:3000"
    Write-Host "✅ Browser opened" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Could not open browser automatically" -ForegroundColor Yellow
    Write-Host "Please open your browser and go to: http://localhost:3000" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "🎉 Al Shifa Medicose is now running!" -ForegroundColor Green
Write-Host "📍 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "📍 Backend API: http://localhost:4000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Enter to close this window (servers will continue running)" -ForegroundColor Yellow
Read-Host 