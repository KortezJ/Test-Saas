/**
 * Visibility policy for the desktop shell.
 *
 * Base Undetectable mode covers three things at once: screen-share protection
 * (setContentProtection), no taskbar button, and no Alt-Tab entry. It does not
 * hide the process from Task Manager — every process is enumerated by the OS,
 * and hiding from that list requires a kernel driver.
 */

/** Exit code used to ask the dev harness to respawn Electron without restarting Vite. */
export const RELAUNCH_EXIT_CODE = 75;

/**
 * Window-chrome hiding is not a separate preference: it is part of Undetectable
 * mode, so turning that mode off restores the normal taskbar/Alt-Tab presence.
 *
 * Hiding also requires the tray icon, which is the only way back into an app
 * with no taskbar button. When the tray is unavailable we keep normal window
 * chrome so the user cannot lose access to the app.
 */
export function shouldHideWindowChrome({ undetectable, trayAvailable = true } = {}) {
  return Boolean(undetectable) && Boolean(trayAvailable);
}

/**
 * True when a launch-time setting differs from the value the running process
 * was started with. Both window chrome and hardware acceleration are fixed at
 * startup, so they share the same restart prompt.
 */
export function needsRestart({
  appliedHiddenChrome,
  hiddenChrome,
  appliedHardwareAcceleration,
  hardwareAcceleration,
} = {}) {
  return Boolean(hiddenChrome) !== Boolean(appliedHiddenChrome)
    || Boolean(hardwareAcceleration) !== Boolean(appliedHardwareAcceleration);
}

export function resolveWindowChrome({ platform = process.platform, hideFromSystem } = {}) {
  const hidden = Boolean(hideFromSystem);
  return {
    skipTaskbar: hidden,
    // WS_EX_TOOLWINDOW is the only reliable way to drop a window from Alt-Tab
    // on Windows. Electron only accepts this window type there.
    type: hidden && platform === 'win32' ? 'toolbar' : undefined,
  };
}
