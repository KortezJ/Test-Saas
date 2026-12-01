# Legacy toggle prototype

These files are the old standalone "folder app" prototype, not part of the
shipping HeySolvely app.

- The app entry point is `electron/bootstrap.cjs` → `electron/main.js`.
- The renderer entry point is the root `index.html` → `src/main.jsx`.
- Nothing in the current app imports these files.

They were archived instead of deleted because this workspace is not a git
repository. Safe to remove entirely once you've confirmed you don't need them.

Why they were archived:

- `main.js` contains the old "Task Manager tracking" toggles, which only ever
  called `BrowserWindow.setSkipTaskbar()`. That hides the taskbar button, not
  the process in Task Manager.
- `index.html` and `index-invisible.html` are the prototype UI.
- `preload.js` is the prototype bridge for those pages.
