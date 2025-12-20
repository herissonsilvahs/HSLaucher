export const colors = {
  background: {
    primary: '#0a0a0f',
    secondary: '#12121a',
    tertiary: '#1a1a24',
    card: '#1a1a24',
    cardHover: '#222230',
    overlay: 'rgba(10, 10, 15, 0.85)',
  },
  accent: {
    primary: '#00ff88',
    secondary: '#00cc6a',
    tertiary: '#009950',
    muted: 'rgba(0, 255, 136, 0.15)',
    glow: 'rgba(0, 255, 136, 0.3)',
  },
  text: {
    primary: '#ffffff',
    secondary: '#aaaaaa',
    tertiary: '#666666',
    muted: '#444444',
    inverse: '#0a0a0f',
  },
  border: {
    primary: '#2a2a3a',
    secondary: '#1a1a24',
    accent: '#00ff88',
  },
  status: {
    success: '#00ff88',
    warning: '#ffaa00',
    error: '#ff4466',
    info: '#00aaff',
  },
  gradient: {
    card: ['rgba(26, 26, 36, 0.9)', 'rgba(18, 18, 26, 0.95)'],
    header: ['rgba(10, 10, 15, 0)', 'rgba(10, 10, 15, 1)'],
    accent: ['#00ff88', '#00cc6a'],
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '800' as const,
    letterSpacing: 1,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    letterSpacing: 0.5,
  },
  label: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const theme = {
  colors,
  spacing,
  borderRadius,
  typography,
  shadows,
};

export type Theme = typeof theme;



