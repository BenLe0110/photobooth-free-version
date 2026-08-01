import React from 'react';
import './AppContainer.css';

// { children } represents whatever content you place inside <AppContainer>...</AppContainer>
export default function AppContainer({ children }) {
  return (
    <div className="app-container">
      {children}
    </div>
  );
}