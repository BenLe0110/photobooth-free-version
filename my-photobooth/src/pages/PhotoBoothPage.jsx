import React from 'react';
import { useNavigate } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import './PhotoBoothPage.css';

export default function PhotoBoothPage() {
  const navigate = useNavigate();

  return (
    <AppContainer>
      <div className="photobooth-card">
        <header className="booth-header">
          <button className="exit-btn" onClick={() => navigate('/')}>
            ← Exit to Home
          </button>
          <h2>Photo Booth Studio</h2>
        </header>

        <div className="camera-placeholder">
          <p>📷 Webcam feed will render here!</p>
        </div>
      </div>
    </AppContainer>
  );
}