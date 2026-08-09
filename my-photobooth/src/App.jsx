import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import ThemeSelector from './components/ThemeSelector';
import PageTransition from './components/PageTransition';

import LandingPage from './pages/LandingPage';
import LayoutPage from './pages/LayoutPage';
import PhotoBoothPage from './pages/PhotoBoothPage';
import ResultPage from './pages/ResultPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        {/* Skip to main content link for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Floating Theme Switcher Top Right */}
        <ThemeSelector />

        <PageTransition>
          <main id="main-content">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/select-layout" element={<LayoutPage />} />
              <Route path="/photobooth" element={<PhotoBoothPage />} />
              <Route path="/result" element={<ResultPage />} />
            </Routes>
          </main>
        </PageTransition>
      </BrowserRouter>
    </ThemeProvider>
  );
}