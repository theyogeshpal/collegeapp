// VCSG Academic Heritage Design System (Synced with vcsg_heritage.css)
export const COLORS = {
  // Primary Modern Academic Blue Palette
  primaryDeep: '#082552',    // Deep academic navy
  primary: '#0B3B82',        // Primary deep academic blue
  royal: '#1558B0',          // Royal university blue
  accent: '#2F80ED',         // Modern blue accent
  accentLight: '#569AFF',    // Soft light blue highlight
  blueSoft: '#EAF3FF',       // Light academic blue surface
  blueGlow: 'rgba(47, 128, 237, 0.25)',

  // Backgrounds & Neutral Surfaces
  background: '#F6F9FD',     // Soft academic white
  surface: '#FFFFFF',        // Clean white
  cardBackground: '#FFFFFF',
  surfaceLight: '#EDF2F9',
  
  // Refined Subtle Academic Gold
  gold: '#C89933',           // Subtle academic gold
  goldLight: '#E5B856',
  goldBadgeBg: 'rgba(200, 153, 51, 0.12)',
  goldBadgeText: '#8C6818',
  goldBorder: 'rgba(200, 153, 51, 0.35)',

  // Typography & Borders
  textPrimary: '#0B1930',     // Dark institutional slate
  textSecondary: '#2C3E50',
  textMuted: '#64748B',       // Modern slate muted
  textLight: '#FFFFFF',
  
  // Borders
  border: 'rgba(11, 59, 130, 0.12)',
  borderSoft: 'rgba(0, 0, 0, 0.08)',
  borderLight: '#E2E8F0',

  // Status & Accents
  success: '#10B981',
  danger: '#EF4444',
  
  // Navigation
  tabActive: '#0B3B82',
  tabInactive: '#64748B',
  centerButtonBg: '#0B3B82',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 9999,
  full: 9999,
};

export const SHADOWS = {
  small: {
    shadowColor: '#082552',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: '#082552',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  card: {
    shadowColor: '#082552',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  cardHover: {
    shadowColor: '#082552',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 8,
  },
  floating: {
    shadowColor: '#0B3B82',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
};
