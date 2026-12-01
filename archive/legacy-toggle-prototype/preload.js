// preload.js - Bridge between main and renderer with IPC

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that renderer can use
contextBridge.exposeInMainWorld('electronAPI', {
  // Mode toggle
  toggleMode: () => ipcRenderer.send('toggle-mode'),
  getMode: () => ipcRenderer.invoke('get-mode'),
  
  // Tracking toggle
  toggleTracking: () => ipcRenderer.send('toggle-tracking'),
  getTracking: () => ipcRenderer.invoke('get-tracking'),
  
  // Always on top
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  getAlwaysOnTop: () => ipcRenderer.invoke('get-always-on-top'),
  
  // Overlay invisible toggle
  toggleOverlayInvisible: () => ipcRenderer.send('toggle-overlay-invisible'),
  getOverlayInvisible: () => ipcRenderer.invoke('get-overlay-invisible')
})
