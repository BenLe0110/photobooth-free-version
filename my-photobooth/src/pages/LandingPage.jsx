import { useNavigate } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <AppContainer>
      <div className="landing-card" role="main">
        <span className="badge" aria-label="Application type">Web Camera App</span>
        <div className="icon" aria-hidden="true">📸</div>
        <h1>React Photobooth</h1>
        <p>
          Capture moments, apply real-time filters, and create your own custom 4-photo booth strip right in your browser.
        </p>
        <button 
          className="start-btn" 
          onClick={() => navigate('/select-layout')}
          aria-label="Start photobooth session"
        >
          Start Photobooth 🚀
        </button>
      </div>
    </AppContainer>
  );
}