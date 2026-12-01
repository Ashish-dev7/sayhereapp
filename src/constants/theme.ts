import { Platform } from 'react-native';

export const Colors = {
  background: '#F3F8FF',
  card: '#FFFFFF',
  primary: '#6C9ED8',
  primaryDark: '#4D82C1',
  secondary: '#DCEBFA',
  accent: '#A9C9ED',
  text: '#25364A',
  mutedText: '#8293A8',
  border: '#DFEAF5',
  white: '#FFFFFF',
  danger: '#D96B6B',
  dangerBg: '#FDF0F0',
  success: '#5AA882',
  successBg: '#EDF7F2',
  warning: '#D99B52',
  warningBg: '#FDF5EB',
  overlay: 'rgba(37, 54, 74, 0.45)',
} as const;

export const Gradients = {
  skySoft: ['#F3F8FF', '#E4EFFC'] as const,
  headerBlue: ['#DCEBFA', '#F3F8FF'] as const,
  primaryButton: ['#7BA9DF', '#5D8FC9'] as const,
  cardHighlight: ['#FFFFFF', '#F7FBFF'] as const,
  welcomeHero: ['#DCEBFA', '#EDF4FD', '#F3F8FF'] as const,
};

export const Typography = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, serif',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'system-ui, -apple-system, sans-serif',
  }),
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#6C9ED8',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#6C9ED8',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
  }),
  soft: Platform.select({
    ios: {
      shadowColor: '#25364A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#25364A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
  }),
};
