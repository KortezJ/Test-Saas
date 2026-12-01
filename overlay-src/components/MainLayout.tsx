import React from 'react';
import LiquidBackground from './LiquidBackground';
import { HomeIcon, ClockIcon, UserIcon, SettingsIcon, HelpCircleIcon } from './Icons';

interface MainLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout?: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, activeTab, onTabChange, onLogout }) => {
  return (
    <div style={styles.container}>
      <LiquidBackground />
      <div style={styles.charcoalLayer} />

      {/* Sidebar Navigation */}
      <aside style={styles.sidebar}>
        <div style={styles.logoContainer}>
          <div style={styles.logo}>V</div>
          <span style={styles.logoText}>HeySolvely</span>
        </div>

        <nav style={styles.nav}>
          <div style={styles.navGroup}>
            <div style={styles.navLabel}>MAIN</div>
            <button 
              onClick={() => onTabChange('dashboard')} 
              style={activeTab === 'dashboard' ? styles.navBtnActive : styles.navBtn}
            >
              <HomeIcon size={18} color={activeTab === 'dashboard' ? '#fff' : '#888'} />
              <span>Dashboard</span>
            </button>
            <button 
              onClick={() => onTabChange('history')} 
              style={activeTab === 'history' ? styles.navBtnActive : styles.navBtn}
            >
              <ClockIcon size={18} color={activeTab === 'history' ? '#fff' : '#888'} />
              <span>History</span>
            </button>
          </div>

          <div style={styles.navGroup}>
            <div style={styles.navLabel}>USER</div>
            <button 
              onClick={() => onTabChange('profile')} 
              style={activeTab === 'profile' ? styles.navBtnActive : styles.navBtn}
            >
              <UserIcon size={18} color={activeTab === 'profile' ? '#fff' : '#888'} />
              <span>Profile</span>
            </button>
            <button 
              onClick={() => onTabChange('settings')} 
              style={activeTab === 'settings' ? styles.navBtnActive : styles.navBtn}
            >
              <SettingsIcon size={18} color={activeTab === 'settings' ? '#fff' : '#888'} />
              <span>Settings</span>
            </button>
          </div>

          <div style={styles.navGroup}>
            <div style={styles.navLabel}>SUPPORT</div>
            <button 
              onClick={() => onTabChange('support')} 
              style={activeTab === 'support' ? styles.navBtnActive : styles.navBtn}
            >
              <HelpCircleIcon size={18} color={activeTab === 'support' ? '#fff' : '#888'} />
              <span>Support</span>
            </button>
          </div>
        </nav>

        <div style={styles.sidebarBottom}>
          <div style={styles.userPill}>
            <div style={styles.avatar}>
               <UserIcon size={14} color="#aaa" />
            </div>
            <div style={styles.userInfo}>
              <div style={styles.userName}>Kortez</div>
              <div style={styles.userPlan}>Pro Member</div>
            </div>
          </div>
          {onLogout && (
            <button onClick={onLogout} style={styles.logoutBtn}>
               Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={styles.content}>
        {children}
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    position: 'relative',
    backgroundColor: '#050505',
    color: '#fff',
    overflow: 'hidden',
    fontFamily: '"Plus Jakarta Sans", sans-serif',
  },
  charcoalLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(5, 5, 5, 0.85)',
    zIndex: 0,
    pointerEvents: 'none',
  },
  sidebar: {
    width: '260px',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRight: '1px solid rgba(255, 255, 255, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 10,
    padding: '24px 16px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '40px',
    padding: '0 8px',
  },
  logo: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '18px',
    color: '#fff',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#fff',
  },
  nav: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  navGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  navLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'rgba(255, 255, 255, 0.3)',
    letterSpacing: '0.1em',
    marginBottom: '8px',
    padding: '0 12px',
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left',
  },
  navBtnActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '10px',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.06)',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textAlign: 'left',
  },
  sidebarBottom: {
    paddingTop: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  userPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    cursor: 'pointer',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#fff',
  },
  userPlan: {
    fontSize: '11px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    padding: '8px',
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: '12px',
    cursor: 'pointer',
    transition: '0.2s',
  },
  content: {
    flex: 1,
    height: '100%',
    overflowY: 'auto',
    position: 'relative',
    zIndex: 1,
  },
};

export default MainLayout;
