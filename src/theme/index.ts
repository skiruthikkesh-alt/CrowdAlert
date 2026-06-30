// CrowdAlert — Next-Gen Cyber-Safety Design System

export const Colors = {
  // Modern Midnight backgrounds - clearer and more attractive
  background: 'transparent', // Make screens transparent for animated background
  backgroundDark: '#0A0E17', // Solid dark base when needed
  surface: '#151C2C',    // Distinct elevated surface
  card: '#1E293B',       // Slate 800 - clear card boundaries
  cardAlt: '#151C2C',
  border: '#334155',     // Slate 700 - crisp borders
  borderBright: '#475569',

  // Electric brand neon
  primary: '#3B82F6',       // Brighter, clearer Blue
  primaryLight: '#60A5FA',  
  primaryDark: '#1E3A8A',
  accent: '#A855F7',        // Clear Violet

  // Neon status glow colours
  danger: '#EF4444',        // Crisp Red
  dangerLight: '#F87171',
  dangerBg: 'rgba(239, 68, 68, 0.1)',

  warning: '#F59E0B',       // Clear Amber
  warningLight: '#FBBF24',  
  warningBg: 'rgba(245, 158, 11, 0.1)',

  safe: '#10B981',          // Emerald Green
  safeLight: '#34D399',
  safeBg: 'rgba(16, 185, 129, 0.1)',

  info: '#0EA5E9',          // Sky Blue
  infoBg: 'rgba(14, 165, 233, 0.1)',

  // Text hierarchy - improved legibility
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  white: '#FFFFFF',
  transparent: 'transparent',

  // UI Elements
  inputBg: 'rgba(15, 23, 42, 0.85)',
  tabBar: 'rgba(10, 14, 23, 0.88)',
  tabBarBorder: 'rgba(30, 41, 59, 0.7)',
  overlay: 'rgba(11, 15, 25, 0.85)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 22,
  full: 999,
};

export const Typography = {
  h1: { fontSize: 32, fontWeight: '900' as const, color: Colors.textPrimary, letterSpacing: 0.5 },
  h2: { fontSize: 25, fontWeight: '800' as const, color: Colors.textPrimary },
  h3: { fontSize: 19, fontWeight: '700' as const, color: Colors.textPrimary },
  h4: { fontSize: 16, fontWeight: '700' as const, color: Colors.textPrimary },
  body: { fontSize: 15, fontWeight: '400' as const, color: Colors.textPrimary },
  bodyMd: { fontSize: 13, fontWeight: '400' as const, color: Colors.textSecondary, lineHeight: 20 },
  caption: { fontSize: 11, fontWeight: '500' as const, color: Colors.textMuted },
  label: { fontSize: 12, fontWeight: '700' as const, color: Colors.textSecondary, letterSpacing: 1 },
};

export const Shadows = {
  card: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  button: {
    shadowColor: '#2979FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  sos: {
    shadowColor: '#FF1744',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 20,
  },
  cyan: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
};
