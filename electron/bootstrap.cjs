import('./main.js').catch((error) => {
  console.error('[main] Failed to load Electron main process:', error?.stack || error);
  setTimeout(() => process.exit(1), 50);
});
