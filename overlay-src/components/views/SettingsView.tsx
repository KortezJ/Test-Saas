import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { KeyboardIcon } from '../Icons';
import { loadKeybinds, humanizeAcceleratorPretty, type KeybindMap } from '../../lib/keybinds';

const SettingsView: React.FC = () => {
  const [backgroundTheme, setBackgroundTheme] = useState(() => localStorage.getItem('background_theme') || 'transparent');
  const [overlayScale, setOverlayScale] = useState(() => parseFloat(localStorage.getItem('overlay_scale') || '1.0'));
  const [keybinds, setKeybinds] = useState<KeybindMap>(() => loadKeybinds());

  useEffect(() => {
    const handleStorage = () => setKeybinds(loadKeybinds());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleThemeChange = (theme: string) => {
    setBackgroundTheme(theme);
    localStorage.setItem('background_theme', theme);
    window.dispatchEvent(new CustomEvent('backgroundThemeChanged', { detail: theme }));
    window.dispatchEvent(new Event('storage'));
  };

  const handleScaleChange = (scale: number) => {
    setOverlayScale(scale);
    localStorage.setItem('overlay_scale', String(scale));
    window.dispatchEvent(new CustomEvent('overlayScaleChanged', { detail: scale }));
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.title}>App Preferences</h2>
        <p style={styles.subtitle}>Customize your HeySolvely experience and overlay behavior.</p>
      </header>

      <div style={styles.grid}>
        <GlassCard style={styles.card}>
          <h3 style={styles.cardTitle}>Appearance</h3>
          <div style={styles.settingRow}>
            <div>
              <div style={styles.label}>Background Theme</div>
              <div style={styles.hint}>Choose between transparent glass or light black.</div>
            </div>
            <div style={styles.themeToggle}>
              <button 
                onClick={() => handleThemeChange('transparent')}
                style={{...styles.themeBtn, ...(backgroundTheme === 'transparent' ? styles.themeBtnActive : {})}}
              >
                Transparent
              </button>
              <button 
                onClick={() => handleThemeChange('light-black')}
                style={{...styles.themeBtn, ...(backgroundTheme === 'light-black' ? styles.themeBtnActive : {})}}
              >
                Charcoal
              </button>
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.settingRow}>
            <div>
              <div style={styles.label}>Overlay Scale</div>
              <div style={styles.hint}>Adjust the size of the floating window ({Math.round(overlayScale * 100)}%)</div>
            </div>
            <input 
              type="range" 
              min="0.75" 
              max="1.5" 
              step="0.05" 
              value={overlayScale} 
              onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
              style={styles.slider}
            />
          </div>
        </GlassCard>

        <GlassCard style={styles.card}>
          <div style={styles.keybindHeader}>
             <KeyboardIcon size={20} color="#3b82f6" />
             <h3 style={styles.cardTitle}>Global Hotkeys</h3>
          </div>
          <div style={styles.settingRow}>
            <div>
              <div style={styles.label}>Summon Overlay</div>
              <div style={styles.hint}>Toggle the floating interface globally.</div>
            </div>
            <div style={styles.kbd}>{humanizeAcceleratorPretty(keybinds.toggleOverlay)}</div>
          </div>
          
          <div style={styles.divider} />
          
          <div style={styles.settingRow}>
             <div>
              <div style={styles.label}>Ask AI</div>
              <div style={styles.hint}>Trigger AI analysis and prompt.</div>
            </div>
            <div style={styles.kbd}>{humanizeAcceleratorPretty(keybinds.askAi)}</div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '40px 60px',
    maxWidth: '1000px',
    margin: '0 auto',
    animation: 'fadeIn 0.3s ease-out',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.4)',
    margin: 0,
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  card: {
    padding: '24px 32px',
  },
  cardTitle: {
    fontSize: '16px',
    fontWeight: 700,
    margin: '0 0 24px 0',
    color: '#fff',
  },
  settingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '24px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '4px',
  },
  hint: {
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.3)',
  },
  themeToggle: {
    display: 'flex',
    background: 'rgba(255, 255, 255, 0.05)',
    padding: '4px',
    borderRadius: '12px',
    gap: '4px',
  },
  themeBtn: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  themeBtnActive: {
    background: 'rgba(255, 255, 255, 0.1)',
    color: '#fff',
  },
  divider: {
    height: '1px',
    background: 'rgba(255, 255, 255, 0.05)',
    margin: '24px 0',
  },
  slider: {
    width: '160px',
  },
  keybindHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  kbd: {
    padding: '6px 12px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    fontSize: '12px',
    fontFamily: 'monospace',
    color: '#3b82f6',
    fontWeight: 600,
  }
};

export default SettingsView;
