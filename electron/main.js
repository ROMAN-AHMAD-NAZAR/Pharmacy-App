const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;
let backendProcess;
let nextProcess;

// Database and backup paths
const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'pharmacy.db');
const backupDir = path.join(userDataPath, 'backups');

// Ensure backup directory exists
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Initialize database if it doesn't exist
function initializeDatabase() {
  const originalDbPath = path.join(__dirname, '..', 'backend', 'pharmacy.db');
  
  if (!fs.existsSync(dbPath) && fs.existsSync(originalDbPath)) {
    fs.copyFileSync(originalDbPath, dbPath);
    console.log('Database initialized at:', dbPath);
  }
}

// Create backup of database
function createBackup() {
  if (!fs.existsSync(dbPath)) return;
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(backupDir, `pharmacy-backup-${timestamp}.db`);
  
  try {
    fs.copyFileSync(dbPath, backupPath);
    console.log('Backup created:', backupPath);
    
    // Keep only last 10 backups
    const backups = fs.readdirSync(backupDir)
      .filter(file => file.startsWith('pharmacy-backup-'))
      .map(file => ({
        name: file,
        path: path.join(backupDir, file),
        time: fs.statSync(path.join(backupDir, file)).mtime
      }))
      .sort((a, b) => b.time - a.time);
    
    if (backups.length > 10) {
      backups.slice(10).forEach(backup => {
        fs.unlinkSync(backup.path);
      });
    }
  } catch (error) {
    console.error('Backup failed:', error);
  }
}

// Start backend server
function startBackend() {
  const backendPath = isDev 
    ? path.join(__dirname, '..', 'backend', 'server.js')
    : path.join(process.resourcesPath, 'app', 'backend', 'server.js');
  
  // Set environment variable for database path
  const env = { ...process.env, DB_PATH: dbPath, PATH: process.env.PATH };
  
  // Use full path to node executable
  const nodePath = process.execPath;
  
  backendProcess = spawn(nodePath, [backendPath], {
    env,
    stdio: 'pipe',
    shell: false
  });
  
  backendProcess.stdout.on('data', (data) => {
    console.log('Backend:', data.toString());
  });
  
  backendProcess.stderr.on('data', (data) => {
    console.error('Backend Error:', data.toString());
  });
  
  backendProcess.on('close', (code) => {
    console.log('Backend process exited with code:', code);
  });
}

// Start Next.js server using node directly
function startNext() {
  const nextServerPath = isDev 
    ? path.join(__dirname, '..', 'node_modules', '.bin', 'next')
    : path.join(process.resourcesPath, 'app', 'node_modules', '.bin', 'next');
  
  const cwd = isDev ? path.join(__dirname, '..') : path.join(process.resourcesPath, 'app');
  const nodePath = process.execPath;
  
  if (isDev) {
    nextProcess = spawn(nodePath, [nextServerPath, 'dev'], {
      cwd,
      stdio: 'pipe',
      shell: false,
      env: { ...process.env, PATH: process.env.PATH }
    });
  } else {
    nextProcess = spawn(nodePath, [nextServerPath, 'start'], {
      cwd,
      stdio: 'pipe',
      shell: false,
      env: { ...process.env, PATH: process.env.PATH }
    });
  }
  
  nextProcess.stdout.on('data', (data) => {
    console.log('Next.js:', data.toString());
  });
  
  nextProcess.stderr.on('data', (data) => {
    console.error('Next.js Error:', data.toString());
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    show: false,
    titleBarStyle: 'default'
  });

  // Create application menu
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Create Backup',
          click: () => {
            createBackup();
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Backup Created',
              message: 'Database backup has been created successfully.',
              detail: `Backup location: ${backupDir}`
            });
          }
        },
        {
          label: 'Open Backup Folder',
          click: () => {
            shell.openPath(backupDir);
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Al Shifa Medicose',
              message: 'Al Shifa Medicose Pharmacy Management System',
              detail: 'Version 1.0.0\nA comprehensive pharmacy management solution.'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  // Show loading screen immediately
  mainWindow.loadURL('data:text/html,<html><body style="margin:0;padding:50px;font-family:Arial;text-align:center;background:#f5f5f5"><h2>🏥 Al Shifa Medicose</h2><p>Loading Pharmacy Management System...</p><div style="width:200px;height:4px;background:#ddd;margin:20px auto;border-radius:2px"><div style="width:0%;height:100%;background:#4CAF50;border-radius:2px;animation:load 3s ease-in-out infinite"></div></div><style>@keyframes load{0%{width:0%}50%{width:70%}100%{width:100%}}</style></body></html>');
  mainWindow.show();
  
  // Wait for servers to start, then load the app
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 3000);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Initialize database and create initial backup
  initializeDatabase();
  createBackup();
  
  // Start backend and frontend servers
  startBackend();
  startNext();
  
  // Create the main window
  createWindow();
  
  // Schedule automatic backups every 24 hours
  setInterval(createBackup, 24 * 60 * 60 * 1000);
});

app.on('window-all-closed', () => {
  // Kill backend and next processes
  if (backendProcess) {
    backendProcess.kill();
  }
  if (nextProcess) {
    nextProcess.kill();
  }
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  // Create final backup before closing
  createBackup();
});
