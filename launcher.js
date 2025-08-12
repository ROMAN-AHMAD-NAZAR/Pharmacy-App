#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');

console.log('🏥 Al Shifa Medicose - Pharmacy Management System');
console.log('Starting application...\n');

// Get the directory where the executable is located
const appDir = path.dirname(process.execPath);
const isPackaged = process.pkg !== undefined;

// Set paths based on whether we're running as packaged executable or not
const backendPath = isPackaged 
  ? path.join(appDir, 'backend', 'server.js')
  : path.join(__dirname, 'backend', 'server.js');

const frontendDir = isPackaged 
  ? appDir 
  : __dirname;

// Database path in user's documents folder for persistence
const os = require('os');
const userDataPath = path.join(os.homedir(), 'AlShifaMedicose');
const dbPath = path.join(userDataPath, 'pharmacy.db');
const backupDir = path.join(userDataPath, 'backups');

// Ensure directories exist
if (!fs.existsSync(userDataPath)) {
  fs.mkdirSync(userDataPath, { recursive: true });
}
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Initialize database if it doesn't exist
function initializeDatabase() {
  const originalDbPath = path.join(__dirname, 'backend', 'pharmacy.db');
  
  if (!fs.existsSync(dbPath) && fs.existsSync(originalDbPath)) {
    fs.copyFileSync(originalDbPath, dbPath);
    console.log('✅ Database initialized');
  }
}

// Create backup
function createBackup() {
  if (!fs.existsSync(dbPath)) return;
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(backupDir, `pharmacy-backup-${timestamp}.db`);
  
  try {
    fs.copyFileSync(dbPath, backupPath);
    console.log('💾 Backup created');
  } catch (error) {
    console.error('Backup failed:', error.message);
  }
}

// Start backend server
function startBackend() {
  return new Promise((resolve, reject) => {
    console.log('🚀 Starting backend server...');
    
    const env = { 
      ...process.env, 
      DB_PATH: dbPath,
      PORT: '4000'
    };
    
    const backend = spawn(process.execPath, [backendPath], {
      env,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    backend.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('Server running on port 4000')) {
        console.log('✅ Backend server started on port 4000');
        resolve();
      }
    });
    
    backend.stderr.on('data', (data) => {
      console.error('Backend Error:', data.toString());
    });
    
    backend.on('error', (error) => {
      console.error('Failed to start backend:', error.message);
      reject(error);
    });
    
    // Timeout after 10 seconds
    setTimeout(() => {
      console.log('✅ Backend server should be running');
      resolve();
    }, 10000);
  });
}

// Start Next.js server
function startFrontend() {
  return new Promise((resolve, reject) => {
    console.log('🚀 Starting frontend server...');
    
    let frontendProcess = null;
    let resolved = false;
    
    const tryStartFrontend = (attempt = 1) => {
      if (resolved) return;
      
      try {
        // Check if we're in a packaged environment
        if (isPackaged) {
          // Use the Next.js binary directly in packaged mode
          const nextBin = path.join(frontendDir, 'node_modules', '.bin', process.platform === 'win32' ? 'next.cmd' : 'next');
          frontendProcess = spawn(nextBin, ['start'], {
            cwd: frontendDir,
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: true,
            env: {
              ...process.env,
              NODE_ENV: 'production',
              PORT: '3000'
            }
          });
        } else {
          // For development, use the direct next binary
          const nextBin = path.join(frontendDir, 'node_modules', '.bin', 'next.cmd');
          const nextJs = path.join(frontendDir, 'node_modules', '.bin', 'next');
          
          // Try Windows .cmd first, then Unix version
          const nextPath = fs.existsSync(nextBin) ? nextBin : nextJs;
          
          frontendProcess = spawn(nextPath, ['start'], {
            cwd: frontendDir,
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: true
          });
        }
        
        frontendProcess.stdout.on('data', (data) => {
          const output = data.toString();
          console.log('Frontend:', output.trim());
          if (output.includes('Ready') || output.includes('started server') || output.includes('Local:') || output.includes('localhost:3000')) {
            if (!resolved) {
              resolved = true;
              console.log('✅ Frontend server started on port 3000');
              resolve();
            }
          }
        });
        
        frontendProcess.stderr.on('data', (data) => {
          const error = data.toString();
          if (!error.includes('warn') && !error.includes('DeprecationWarning') && !error.includes('ExperimentalWarning')) {
            console.error('Frontend Error:', error);
          }
        });
        
        frontendProcess.on('error', (error) => {
          console.error(`Frontend attempt ${attempt} failed:`, error.message);
          if (attempt < 3) {
            setTimeout(() => tryStartFrontend(attempt + 1), 2000);
          } else {
            if (!resolved) {
              resolved = true;
              console.log('⚠️ Frontend server may not be running properly, but continuing...');
              resolve();
            }
          }
        });
        
        frontendProcess.on('exit', (code) => {
          if (code !== 0 && !resolved) {
            console.error(`Frontend process exited with code ${code}`);
            if (attempt < 3) {
              setTimeout(() => tryStartFrontend(attempt + 1), 2000);
            } else {
              resolved = true;
              console.log('⚠️ Frontend server may not be running properly, but continuing...');
              resolve();
            }
          }
        });
        
      } catch (error) {
        console.error(`Frontend startup error (attempt ${attempt}):`, error.message);
        if (attempt < 3) {
          setTimeout(() => tryStartFrontend(attempt + 1), 2000);
        } else {
          if (!resolved) {
            resolved = true;
            console.log('⚠️ Frontend server may not be running properly, but continuing...');
            resolve();
          }
        }
      }
    };
    
    tryStartFrontend();
    
    // Timeout after 20 seconds
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        console.log('✅ Frontend server should be running');
        resolve();
      }
    }, 20000);
  });
}

// Health check for frontend server
function checkFrontendHealth() {
  return new Promise((resolve) => {
    const http = require('http');
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/',
      method: 'GET',
      timeout: 5000
    };
    
    const req = http.request(options, (res) => {
      if (res.statusCode === 200 || res.statusCode === 404) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
    
    req.on('error', () => {
      resolve(false);
    });
    
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    
    req.end();
  });
}

// Open browser
function openBrowser() {
  const { exec } = require('child_process');
  const url = 'http://localhost:3000';
  
  console.log('🌐 Opening browser...');
  
  // Check if frontend is actually running before opening browser
  checkFrontendHealth().then((isRunning) => {
    if (isRunning) {
      // Cross-platform browser opening
      const command = process.platform === 'win32' ? `start ${url}` :
                     process.platform === 'darwin' ? `open ${url}` :
                     `xdg-open ${url}`;
      
      exec(command, (error) => {
        if (error) {
          console.log(`Please open your browser and go to: ${url}`);
        } else {
          console.log('✅ Browser opened');
        }
      });
    } else {
      console.log(`⚠️ Frontend server may not be running. Please check: ${url}`);
    }
  });
}

// Main startup sequence
async function startApplication() {
  try {
    // Initialize database and create backup
    initializeDatabase();
    createBackup();
    
    // Start servers
    await startBackend();
    await startFrontend();
    
    // Open browser after a short delay
    setTimeout(openBrowser, 3000);
    
    console.log('\n🎉 Al Shifa Medicose is now running!');
    console.log('📍 Frontend: http://localhost:3000');
    console.log('📍 Backend API: http://localhost:4000');
    console.log('💾 Database: ' + dbPath);
    console.log('📁 Backups: ' + backupDir);
    console.log('\nPress Ctrl+C to stop the application');
    
  } catch (error) {
    console.error('❌ Failed to start application:', error.message);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down Al Shifa Medicose...');
  createBackup();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down Al Shifa Medicose...');
  createBackup();
  process.exit(0);
});

// Start the application
startApplication();
