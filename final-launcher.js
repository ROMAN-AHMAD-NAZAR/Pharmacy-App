#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');
const os = require('os');

console.log('🏥 Al Shifa Medicose - Pharmacy Management System');
console.log('==================================================');
console.log('Starting application...\n');

// Get the directory where the executable is located
const appDir = path.dirname(process.execPath);
const isPackaged = process.pkg !== undefined;

// Set paths based on whether we're running as packaged executable or not
let backendPath, frontendDir, nodeModulesPath;

if (isPackaged) {
  // For packaged executable, use the app directory
  backendPath = path.join(appDir, 'backend', 'server.js');
  frontendDir = appDir;
  nodeModulesPath = path.join(appDir, 'node_modules');
} else {
  // For development, use the current directory
  backendPath = path.join(__dirname, 'backend', 'server.js');
  frontendDir = __dirname;
  nodeModulesPath = path.join(__dirname, 'node_modules');
}

// Database path in user's documents folder for persistence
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
    
    if (!fs.existsSync(backendPath)) {
      console.error('❌ Backend file not found:', backendPath);
      reject(new Error('Backend file not found'));
      return;
    }
    
    const env = { 
      ...process.env, 
      DB_PATH: dbPath,
      PORT: '4000'
    };
    
    const backend = spawn(process.execPath, [backendPath], {
      env,
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: path.dirname(backendPath)
    });
    
    backend.stdout.on('data', (data) => {
      const output = data.toString();
      console.log('Backend:', output.trim());
      if (output.includes('Server running on port 4000')) {
        console.log('✅ Backend server started on port 4000');
        resolve();
      }
    });
    
    backend.stderr.on('data', (data) => {
      const error = data.toString();
      if (!error.includes('warn') && !error.includes('DeprecationWarning')) {
        console.error('Backend Error:', error);
      }
    });
    
    backend.on('error', (error) => {
      console.error('Failed to start backend:', error.message);
      reject(error);
    });
    
    // Timeout after 15 seconds
    setTimeout(() => {
      console.log('✅ Backend server should be running');
      resolve();
    }, 15000);
  });
}

// Start Next.js server using the embedded Node.js
function startFrontend() {
  return new Promise((resolve, reject) => {
    console.log('🚀 Starting frontend server...');
    
    if (!fs.existsSync(frontendDir)) {
      console.error('❌ Frontend directory not found:', frontendDir);
      reject(new Error('Frontend directory not found'));
      return;
    }
    
    let frontendProcess = null;
    let resolved = false;
    
    const tryStartFrontend = (attempt = 1) => {
      if (resolved) return;
      
      try {
        console.log(`Frontend attempt ${attempt}:`);
        
        // Use the embedded Node.js to run Next.js directly
        const nextBin = path.join(nodeModulesPath, '.bin', 'next.cmd');
        const nextJs = path.join(nodeModulesPath, '.bin', 'next');
        
        // Try Windows .cmd first, then Unix version
        const nextPath = fs.existsSync(nextBin) ? nextBin : nextJs;
        
        if (fs.existsSync(nextPath)) {
          console.log(`Trying: ${nextPath} start`);
          frontendProcess = spawn(nextPath, ['start'], {
            cwd: frontendDir,
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: false,
            env: { 
              ...process.env, 
              NODE_ENV: 'production',
              PORT: '3000'
            }
          });
        } else {
          // Fallback: try using the embedded Node.js to run next directly
          console.log('Trying: node next start');
          const nextModule = path.join(nodeModulesPath, 'next', 'dist', 'bin', 'next');
          frontendProcess = spawn(process.execPath, [nextModule, 'start'], {
            cwd: frontendDir,
            stdio: ['pipe', 'pipe', 'pipe'],
            shell: false,
            env: { 
              ...process.env, 
              NODE_ENV: 'production',
              PORT: '3000'
            }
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
    
    // Timeout after 25 seconds
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        console.log('✅ Frontend server should be running');
        resolve();
      }
    }, 25000);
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