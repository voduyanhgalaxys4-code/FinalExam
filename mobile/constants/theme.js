export const THEMES = {
  dark: {
    background: '#101114',
    surface: '#191A1F',
    surfaceLight: '#24252C',
    primary: '#D6A84B',
    primaryDark: '#A77C2D',
    text: '#F3F0E8',
    textSecondary: '#A5A3A0',
    border: '#3A352B',
    success: '#75D69A',
    danger: '#FF7777',
    warning: '#E6B85C',
    tabBar: '#17181D',
    input: '#22232A',
    cardAccent: '#29251D',
    overlay: 'rgba(0, 0, 0, 0.58)',
  },
  light: {
    background: '#F5F2EA',
    surface: '#FFFFFF',
    surfaceLight: '#EEE9DD',
    primary: '#9A6B16',
    primaryDark: '#76500F',
    text: '#24211B',
    textSecondary: '#716B60',
    border: '#D9D0BE',
    success: '#237A4B',
    danger: '#B83D3D',
    warning: '#94620D',
    tabBar: '#FFFFFF',
    input: '#F2EEE5',
    cardAccent: '#E9DFC9',
    overlay: 'rgba(30, 25, 16, 0.34)',
  },
};

// Backward-compatible default palette for screens that still import COLORS.
export const COLORS = THEMES.dark;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const FONT_SIZE = {
  tiny: 10,
  small: 12,
  normal: 14,
  medium: 16,
  large: 20,
  title: 26,
  display: 32,
};
