const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  createBackup: () => ipcRenderer.invoke('create-backup'),
  openBackupFolder: () => ipcRenderer.invoke('open-backup-folder'),
  getAppVersion: () => ipcRenderer.invoke('get-app-version')
});
