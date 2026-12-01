import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { CheckIcon } from '../Icons';

const ProfileView: React.FC = () => {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('user_email');
    const savedName = localStorage.getItem('user_name');
    if (savedEmail) setEmail(savedEmail);
    if (savedName) setDisplayName(savedName);
    else if (savedEmail) setDisplayName(savedEmail.split('@')[0] || "");
  }, []);

  const handleUpdateProfile = () => {
    localStorage.setItem('user_name', displayName);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.title}>Account Identity</h2>
        <p style={styles.subtitle}>Manage your public profile and account credentials.</p>
      </header>

      <GlassCard style={styles.card}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Display Name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={styles.input}
            placeholder="How should we call you?"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input
            value={email}
            disabled
            style={{ ...styles.input, opacity: 0.5, cursor: 'not-allowed' }}
          />
          <div style={styles.hint}>Email cannot be changed via the app for security.</div>
        </div>

        <div style={styles.divider} />

        <div style={styles.footer}>
          <button onClick={handleUpdateProfile} style={styles.saveBtn}>
            Save Changes
          </button>
        </div>
      </GlassCard>

      {showSuccessToast && (
        <div style={styles.toast}>
          <CheckIcon size={16} color="#10b981" />
          <span>Profile updated successfully!</span>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '40px 60px',
    maxWidth: '800px',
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
  card: {
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  input: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '12px 16px',
    color: '#fff',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s ease',
  },
  hint: {
    fontSize: '11px',
    color: 'rgba(255, 255, 255, 0.2)',
    marginTop: '4px',
  },
  divider: {
    height: '1px',
    background: 'rgba(255, 255, 255, 0.05)',
    margin: '8px 0',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  saveBtn: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 24px',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
  },
  toast: {
    position: 'fixed',
    bottom: '40px',
    right: '40px',
    background: 'rgba(10, 10, 10, 0.9)',
    backdropFilter: 'blur(20px)',
    padding: '12px 20px',
    borderRadius: '12px',
    border: '1px solid rgba(16, 185, 129, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    zIndex: 1000,
  }
};

export default ProfileView;
