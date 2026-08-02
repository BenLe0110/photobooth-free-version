import React from 'react';
import { useNavigate } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import { useTheme } from '../context/ThemeContext';
import './SettingsPage.css';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { currentTheme, setCurrentTheme, THEMES } = useTheme();

  return (
    <AppContainer>
      <div className="settings-card">
        <header className="settings-header">
          <button className="exit-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <h2>⚙️ App Settings</h2>
        </header>

        <div className="theme-section">
          <h3>Choose Theme</h3>
          <p className="subtitle">Select a color scheme for your photobooth studio</p>

          <div className="theme-options">
            {Object.keys(THEMES).map((key) => {
              const theme = THEMES[key];
              return (
                <div
                  key={key}
                  className={`theme-pill ${currentTheme === key ? 'active' : ''}`}
                  onClick={() => setCurrentTheme(key)}
                >
                  <div
                    className="theme-preview-swatch"
                    style={{ background: theme.bgGradient }}
                  />
                  <span>{theme.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppContainer>
  );
}