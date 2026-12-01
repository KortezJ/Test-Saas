import React from 'react';

export const glassSurface: React.CSSProperties = {
  backgroundColor: 'rgba(10, 10, 10, 0.75)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)',
  border: '1px solid rgba(200, 200, 200, 0.4)',
  borderTop: '1px solid rgba(220, 220, 220, 0.6)',
};

interface GlassProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  hoverEffect?: boolean;
}

const GlassCard: React.FC<GlassProps> = ({ children, style, onClick, hoverEffect = false }) => {
  return (
    <div
      onClick={onClick}
      className={hoverEffect ? "glass-hover" : ""}
      style={{
        ...defaultStyles.card,
        ...style,
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      {children}
    </div>
  );
};

const defaultStyles: Record<string, React.CSSProperties> = {
  card: {
    ...glassSurface,
    borderRadius: '24px', // Smooth corners

    // The Inner Glow (Depth)
    boxShadow: `
      0 20px 40px rgba(0, 0, 0, 0.4), 
      inset 0 0 0 1px rgba(255, 255, 255, 0.05)
    `,
    color: 'white',
    overflow: 'hidden',
    transition: 'all 0.2s ease-out',
  }
};

export default GlassCard;






















