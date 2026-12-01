// main.js - Electron main process for folder app with toggle modes

const { app, BrowserWindow, ipcMain, Tray, Menu } = require('electron');
const path = require('path');

let mainWindow;
let tray = null;
let detectedMode = true; // starts in detectable mode
let alwaysOnTop = true;

// Store tracking state - whether we're being tracked in task manager
let trackingEnabled = true;

// Overlay invisibility state - whether content is hidden from screenshare
let overlayInvisible = false;

// Create the main window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
    alwaysOnTop: alwaysOnTop,
    show: false, // start hidden, show when ready
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      enableRemoteModule: false,
      // Disable default websecurity for our use case
      webSecurity: false
    }
  });

  // Load the index.html of the app
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Remove from taskbar by default (undetectable mode)
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Initialize tray
    if (process.platform === 'win32') {
      const iconPath = path.join(__dirname, 'assets', 'icon.png');
      try {
        tray = new Tray(iconPath);
        const contextMenu = Menu.buildFromTemplate([
          { label: 'Toggle Detectable Mode', click: () => toggleMode() },
          { label: 'Toggle Tracking', click: () => toggleTracking() },
          { label: 'Toggle Invisible Overlay', click: () => toggleOverlayInvisible() },
          { label: 'Always on Top: ' + (alwaysOnTop ? 'On' : 'Off'), click: () => toggleAlwaysOnTop() },
          { label: 'Quit', click: () => app.quit() }
        ]);
        tray.setToolTip('Folder App');
        tray.setContextMenu(contextMenu);
      } catch (e) {
        console.log('No tray icon found, continuing without');
      }
    }
  });
}

// Toggle between detectable and undetectable modes
function toggleMode() {
  detectedMode = !detectedMode;
  
  // Update window properties based on mode
  if (detectedMode) {
    // Detectable mode - normal appearance
    mainWindow.setVisibleOnAllWorkspaces(true);
    mainWindow.setSkipTaskbar(false);
    // Show in task manager
    mainWindow.webContents.send('mode-updated', { mode: 'detected' });
  } else {
    // Undetectable mode - hide from taskbar, reduce visibility
    mainWindow.setSkipTaskbar(true);
    mainWindow.setVisibleOnAllWorkspaces(false);
    // Keep window alive but hidden from task manager
    // Restart the app so it can work best in undetectable mode
    mainWindow.webContents.send('mode-updated', { mode: 'undetectable' });
    
    // Restart app after a brief moment to reinitialize state
    setTimeout(() => {
      app.relaunch();
      app.quit();
    }, 1000);
  }
  
  console.log(`Mode toggled to: ${detectedMode ? 'detected' : 'undetectable'}`);
}

// Toggle tracking in task manager
function toggleTracking() {
  trackingEnabled = !trackingEnabled;
  
  if (trackingEnabled) {
    // Enable tracking - show in task manager
    mainWindow.setSkipTaskbar(false);
    mainWindow.webContents.send('tracking-updated', { enabled: true });
  } else {
    // Disable tracking - hide from task manager
    mainWindow.setSkipTaskbar(true);
    mainWindow.webContents.send('tracking-updated', { enabled: false });
  }
  
  console.log(`Tracking ${trackingEnabled ? 'enabled' : 'disabled'}`);
}

// Toggle always on top
function toggleAlwaysOnTop() {
  alwaysOnTop = !alwaysOnTop;
  mainWindow.setAlwaysOnTop(alwaysOnTop);
  
  // Update tray menu
  if (tray) {
    const template = [
      { label: 'Toggle Detectable Mode', click: () => toggleMode() },
      { label: 'Toggle Tracking ${trackingEnabled ? 'Enabled' : 'Disabled'}', click: () => toggleTracking() },
      { label: 'Always on Top: ${alwaysOnTop ? 'On' : 'Off'}', click: () => toggleAlwaysOnTop() },
      { label: 'Quit', click: () => app.quit() }
    ];
    tray.setContextMenu(Menu.buildFromTemplate(template));
  }
  
  console.log(`Always on top: ${alwaysOnTop}`);
}

// Toggle overlay invisibility (for screenshare/recording)
function toggleOverlayInvisible() {
  overlayInvisible = !overlayInvisible;
  
  if (mainWindow) {
    // When invisible mode is on, load a special minimal HTML that's
    // designed to not be capturable by screenshare tools
    if (overlayInvisible) {
      mainWindow.webContents.loadURL(
        path.join(__dirname, 'index-invisible.html')
      );
    } else {
      // Reload normal UI
      mainWindow.loadFile(path.join(__dirname, 'index.html'));
    }
  }
  
  console.log(`Overlay invisible: ${overlayInvisible}`);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});