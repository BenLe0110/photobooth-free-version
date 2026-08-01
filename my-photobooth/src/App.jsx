import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import PhotoBoothPage from './pages/PhotoBoothPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Dedicated Photobooth Route */}
        <Route path="/photobooth" element={<PhotoBoothPage />} />
      </Routes>
    </BrowserRouter>
  );
}