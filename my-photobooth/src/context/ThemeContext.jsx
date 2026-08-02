import { useState, useEffect } from 'react';
import { THEMES } from './themes';
import { ThemeContext } from './contextRoot';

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

