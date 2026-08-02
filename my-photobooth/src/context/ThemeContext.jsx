import React, { createContext, useContext, useState, useEffect } from 'react';

// Define theme color presets using CSS variable values
export const THEMES = {
  light: {
    name: 'Classic Light',
    bgGradient: 'linear-gradient(135deg, #a8c0ff 0%, #3f2b96 100%)',
    cardBg: 'rgba(255, 255, 255, 0.92)',
    textColor: '#1f2937',
    primaryBtn: '#ff4757',
    primaryBtnHover: '#ff6b81',
  },
  dark: {
    name: 'Neon Dark',
    bgGradient: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    cardBg: 'rgba(17, 24, 39, 0.92)',
    textColor: '#f9fafb',
    primaryBtn: '#00cec9',
    primaryBtnHover: '#81ecec',
  },
  retro: {
    name: 'Retro Sepia',
    bgGradient: 'linear-gradient(135deg, #d4a373 0%, #fefae0 100%)',
    cardBg: 'rgba(250, 237, 205, 0.95)',
    textColor: '#332922',
    primaryBtn: '#bc6c25',
    primaryBtnHover: '#dda15e',
  },
  pastel: {
    name: 'Pastel Dream',
    bgGradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)',
    cardBg: 'rgba(255, 255, 255, 0.95)',
    textColor: '#4a4e69',
    primaryBtn: '#ff758f',
    primaryBtnHover: '#ffb3c1',
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('light');

  // Update CSS Variables on root document whenever theme changes
  useEffect(() => {
    const theme = THEMES[currentTheme];
    const root = document.documentElement;

    root.style.setProperty('--app-bg-gradient', theme.bgGradient);
    root.style.setProperty('--card-bg', theme.cardBg);
    root.style.setProperty('--text-color', theme.textColor);
    root.style.setProperty('--primary-btn', theme.primaryBtn);
    root.style.setProperty('--primary-btn-hover', theme.primaryBtnHover);
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{ currentTheme, setCurrentTheme, THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook for easy access inside components
export const useTheme = () => useContext(ThemeContext);