import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import './ResultPage.css';

export default function ResultPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve state passed from PhotoBoothPage
  const photos = location.state?.photos || [];
  const layout = location.state?.selectedLayout || 'strip-4x1';

  return (
    <AppContainer>
      <div className="result-card">
        <h2>🎉 Your Photo Strip is Ready!</h2>
        <p className="subtitle">Here is your customized photobooth strip</p>

        {/* Completed Photo Strip Layout */}
        <div className="strip-wrapper">
          <div className={`completed-strip ${layout}`}>
            {photos.map((photoSrc, idx) => (
              <div key={idx} className="final-photo">
                <img src={photoSrc} alt={`Final shot ${idx + 1}`} />
              </div>
            ))}
            <footer className="strip-footer">
              <span>REACT PHOTOBOOTH • 2026</span>
            </footer>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="secondary-btn" onClick={() => navigate('/photobooth', { state: { selectedLayout: layout } })}>
            🔄 Retake Shots
          </button>
          <button className="primary-btn" onClick={() => navigate('/')}>
            🏠 Back to Home
          </button>
        </div>
      </div>
    </AppContainer>
  );
}