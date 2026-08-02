import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import ThemeSelector from './components/ThemeSelector';

import LandingPage from './pages/LandingPage';
import LayoutPage from './pages/LayoutPage';
import PhotoBoothPage from './pages/PhotoBoothPage';
import ResultPage from './pages/ResultPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        {/* Floating Theme Switcher Top Right */}
        <ThemeSelector />

        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/select-layout" element={<LayoutPage />} />
          <Route path="/photobooth" element={<PhotoBoothPage />} />
          <Route path="/result" element={<ResultPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}