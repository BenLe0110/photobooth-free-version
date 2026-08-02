import { useTheme } from '../context/useTheme';
import './ThemeSelector.css';

export default function ThemeSelector() {
  const { currentTheme, setCurrentTheme, THEMES } = useTheme();

  return (
    <div className="theme-dropdown-container">
      <span className="theme-icon">🎨</span>
      <select
        value={currentTheme}
        onChange={(e) => setCurrentTheme(e.target.value)}
        className="theme-dropdown"
      >
        {Object.keys(THEMES).map((key) => (
          <option key={key} value={key}>
            {THEMES[key].name}
          </option>
        ))}
      </select>
    </div>
  );
}