export type ThemeId = 'sky' | 'sakura' | 'sage' | 'lavender' | 'peach';

export interface AppTheme {
  id: ThemeId;
  name: string;
  emoji: string;
  colors: {
    background: string;
    card: string;
    primary: string;
    primaryDark: string;
    secondary: string;
    accent: string;
    text: string;
    mutedText: string;
    border: string;
    white: string;
    danger: string;
    dangerBg: string;
    success: string;
    successBg: string;
    warning: string;
    warningBg: string;
    overlay: string;
  };
  gradients: {
    skySoft: readonly [string, string];
    headerBlue: readonly [string, string];
    primaryButton: readonly [string, string];
    cardHighlight: readonly [string, string];
    welcomeHero: readonly [string, string, string];
  };
}

const SHARED_STATUS = {
  white: '#FFFFFF',
  danger: '#D96B6B',
  dangerBg: '#FDF0F0',
  success: '#5AA882',
  successBg: '#EDF7F2',
  warning: '#D99B52',
  warningBg: '#FDF5EB',
  overlay: 'rgba(37, 54, 74, 0.45)',
};

export const THEMES: Record<ThemeId, AppTheme> = {
  sky: {
    id: 'sky',
    name: 'Cloud Blue',
    emoji: '☁️',
    colors: {
      background: '#F3F8FF',
      card: '#FFFFFF',
      primary: '#6C9ED8',
      primaryDark: '#4D82C1',
      secondary: '#DCEBFA',
      accent: '#A9C9ED',
      text: '#25364A',
      mutedText: '#8293A8',
      border: '#DFEAF5',
      ...SHARED_STATUS,
    },
    gradients: {
      skySoft: ['#F3F8FF', '#E4EFFC'],
      headerBlue: ['#DCEBFA', '#F3F8FF'],
      primaryButton: ['#7BA9DF', '#5D8FC9'],
      cardHighlight: ['#FFFFFF', '#F7FBFF'],
      welcomeHero: ['#DCEBFA', '#EDF4FD', '#F3F8FF'],
    },
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura Pink',
    emoji: '🌸',
    colors: {
      background: '#FFF5F8',
      card: '#FFFFFF',
      primary: '#E580A7',
      primaryDark: '#C95E88',
      secondary: '#FCE3ED',
      accent: '#F4B6CE',
      text: '#4A2535',
      mutedText: '#9E7687',
      border: '#F7DCE6',
      ...SHARED_STATUS,
    },
    gradients: {
      skySoft: ['#FFF5F8', '#FCE9F0'],
      headerBlue: ['#FCE3ED', '#FFF5F8'],
      primaryButton: ['#EC93B5', '#D66B95'],
      cardHighlight: ['#FFFFFF', '#FFF8FA'],
      welcomeHero: ['#FCE3ED', '#FFF0F5', '#FFF5F8'],
    },
  },
  sage: {
    id: 'sage',
    name: 'Matcha Green',
    emoji: '🌿',
    colors: {
      background: '#F3FAF6',
      card: '#FFFFFF',
      primary: '#63A683',
      primaryDark: '#468866',
      secondary: '#DCF0E5',
      accent: '#A3D4BA',
      text: '#233D31',
      mutedText: '#779486',
      border: '#DAEBE2',
      ...SHARED_STATUS,
    },
    gradients: {
      skySoft: ['#F3FAF6', '#E5F4EC'],
      headerBlue: ['#DCF0E5', '#F3FAF6'],
      primaryButton: ['#76B795', '#529673'],
      cardHighlight: ['#FFFFFF', '#F7FCF9'],
      welcomeHero: ['#DCF0E5', '#EBF7F0', '#F3FAF6'],
    },
  },
  lavender: {
    id: 'lavender',
    name: 'Dreamy Lilac',
    emoji: '🪻',
    colors: {
      background: '#F7F5FF',
      card: '#FFFFFF',
      primary: '#9381E0',
      primaryDark: '#7360C5',
      secondary: '#EAE5FC',
      accent: '#C2B6F2',
      text: '#2E264D',
      mutedText: '#877FA6',
      border: '#E5DFF7',
      ...SHARED_STATUS,
    },
    gradients: {
      skySoft: ['#F7F5FF', '#ECE7FD'],
      headerBlue: ['#EAE5FC', '#F7F5FF'],
      primaryButton: ['#A494E8', '#806DD1'],
      cardHighlight: ['#FFFFFF', '#FAF9FF'],
      welcomeHero: ['#EAE5FC', '#F2EFFE', '#F7F5FF'],
    },
  },
  peach: {
    id: 'peach',
    name: 'Honey Peach',
    emoji: '🍑',
    colors: {
      background: '#FFF8F3',
      card: '#FFFFFF',
      primary: '#E59268',
      primaryDark: '#C87349',
      secondary: '#FDE8DB',
      accent: '#F5BEA1',
      text: '#4A3022',
      mutedText: '#A38373',
      border: '#F7E1D4',
      ...SHARED_STATUS,
    },
    gradients: {
      skySoft: ['#FFF8F3', '#FDEEE4'],
      headerBlue: ['#FDE8DB', '#FFF8F3'],
      primaryButton: ['#EC9F77', '#D67D52'],
      cardHighlight: ['#FFFFFF', '#FFFBF8'],
      welcomeHero: ['#FDE8DB', '#FFF2EA', '#FFF8F3'],
    },
  },
};

export const THEME_LIST: AppTheme[] = Object.values(THEMES);
