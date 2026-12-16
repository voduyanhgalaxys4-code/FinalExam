import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../services/storage';
import { THEMES } from '../constants/theme';

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = 'library-theme-mode';

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState('dark');
  const [isThemeLoading, setIsThemeLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const restoreTheme = async () => {
      try {
        const savedMode = await storage.getItem(THEME_STORAGE_KEY);
        if (active && (savedMode === 'dark' || savedMode === 'light')) {
          setMode(savedMode);
        }
      } catch (error) {
        // Keep the default dark theme if local theme storage is unavailable.
      } finally {
        if (active) setIsThemeLoading(false);
      }
    };
    restoreTheme();
    return () => { active = false; };
  }, []);

  const toggleTheme = async () => {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    setMode(nextMode);
    try {
      await storage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch (error) {
      // The current session still uses the selected theme.
    }
  };

  const value = useMemo(() => ({
    mode,
    isDark: mode === 'dark',
    colors: THEMES[mode],
    toggleTheme,
  }), [mode]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme phải được sử dụng bên trong ThemeProvider.');
  return context;
};
