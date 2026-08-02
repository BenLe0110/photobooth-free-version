import React from 'react';
import './AppContainer.css';

export default function AppContainer({ children }) {
  return (
    <div className="full-app-viewport">
      
      {/* 1. Fixed App Header (Top of Screen) */}
      <header className="global-app-header">
        <div className="header-brand">
          <span className="app-logo">📸 PhotoBooth</span>
        </div>
        <div className="header-status">
          <span className="online-badge">● LIVE</span>
        </div>
      </header>

      {/* 2. Middle Content Area (Scrolls if content is taller than screen) */}
      <main className="global-app-body">
        {children}
      </main>

      {/* 3. Fixed App Footer (Bottom of Screen) */}
      <footer className="global-app-footer">
        <div className="footer-notch">
          <div className="notch-bar"></div>
        </div>
        <p className="footer-credits">Mobile Photobooth App • Touch Ready</p>
      </footer>

    </div>
  );
}