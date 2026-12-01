import { useEffect, useState } from 'react';
import Mark from './Mark.jsx';
import './TitleBar.css';

function ProfileIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.6" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M4.8 19.4c.9-3.3 3.7-5.2 7.2-5.2s6.3 1.9 7.2 5.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Custom title bar. The window is frameless, so this owns the drag region and
 * the minimize / maximize / close controls for every view.
 *
 * @param {boolean} showProfile Profile button on the left (dashboard only).
 * @param {boolean} showLogo    App mark on the right (dashboard only).
 */
export default function TitleBar({ showProfile = false, showLogo = false }) {
  const [maximized, setMaximized] = useState(false);
  const win = window.app?.win;

  useEffect(() => win?.onMaximizedChange?.(setMaximized), [win]);

  return (
    <header className="titlebar">
      <div className="titlebar-inner">
        <div className="titlebar-left">
          {showProfile && (
            <div className="profile-wrap">
              <button type="button" className="profile-btn" aria-label="Profile">
                <span className="profile-avatar">
                  <ProfileIcon />
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="titlebar-actions">
          {showLogo && (
            <div className="titlebar-logo" aria-label="HeySolvely">
              <Mark size={24} />
            </div>
          )}

          <div className="titlebar-controls" role="group" aria-label="Window controls">
            <button
              type="button"
              className="win-btn win-minimize"
              aria-label="Minimize"
              onClick={() => win?.minimize()}
            />
            <button
              type="button"
              className={`win-btn win-maximize${maximized ? ' win-restore' : ''}`}
              aria-label={maximized ? 'Restore' : 'Maximize'}
              onClick={() => win?.toggleMaximize()}
            />
            <button
              type="button"
              className="win-btn win-close"
              aria-label="Close"
              onClick={() => win?.close()}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
