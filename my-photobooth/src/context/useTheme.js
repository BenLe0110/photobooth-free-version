import { useContext } from 'react';
import { ThemeContext } from './contextRoot';

export const useTheme = () => useContext(ThemeContext);
