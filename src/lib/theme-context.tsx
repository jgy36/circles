import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeId = 'dark' | 'light' | 'sunset' | 'ocean' | 'forest';

export type ThemeColors = {
  bg: string;
  card: string;
  border: string;
  muted: string;
  accent: string;
  text: string;
  textSecondary: string;
};

export type Theme = {
  id: ThemeId;
  name: string;
  colors: ThemeColors;
};

export const themes: Record<ThemeId, Theme> = {
  dark: {
    id: 'dark',
    name: 'Dark',
    colors: {
      bg: '#0C0A09',
      card: '#1C1917',
      border: '#292524',
      muted: '#78716C',
      accent: '#FF7B4A',
      text: '#FAFAF9',
      textSecondary: '#A8A29E',
    },
  },
  light: {
    id: 'light',
    name: 'Light',
    colors: {
      bg: '#FAFAFA',
      card: '#FFFFFF',
      border: '#E5E5E5',
      muted: '#737373',
      accent: '#FF7B4A',
      text: '#171717',
      textSecondary: '#525252',
    },
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    colors: {
      bg: '#1A1025',
      card: '#2D1B3D',
      border: '#3D2952',
      muted: '#9D8AA5',
      accent: '#FF6B9D',
      text: '#F5E6F5',
      textSecondary: '#C5A8C5',
    },
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    colors: {
      bg: '#0A1628',
      card: '#152238',
      border: '#1E3A5F',
      muted: '#6B8CAE',
      accent: '#00D4FF',
      text: '#E6F4F9',
      textSecondary: '#A8C8D8',
    },
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    colors: {
      bg: '#0D1A0F',
      card: '#1A2F1C',
      border: '#2A4A2E',
      muted: '#7BA97F',
      accent: '#4ADE80',
      text: '#E6F5E6',
      textSecondary: '#A8D4A8',
    },
  },
};

type ThemeContextType = {
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  colors: ThemeColors;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@circlez_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>('dark');

  useEffect(() => {
    // Load saved theme on mount
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((savedTheme) => {
      if (savedTheme && themes[savedTheme as ThemeId]) {
        setThemeIdState(savedTheme as ThemeId);
      }
    });
  }, []);

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    AsyncStorage.setItem(THEME_STORAGE_KEY, id);
  };

  const theme = themes[themeId];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeId,
        setThemeId,
        colors: theme.colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Hook to get navigation theme for React Navigation
export function useNavigationTheme() {
  const { colors, themeId } = useTheme();

  return {
    dark: themeId !== 'light',
    colors: {
      primary: colors.accent,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400' as const,
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500' as const,
      },
      bold: {
        fontFamily: 'System',
        fontWeight: '700' as const,
      },
      heavy: {
        fontFamily: 'System',
        fontWeight: '900' as const,
      },
    },
  };
}
