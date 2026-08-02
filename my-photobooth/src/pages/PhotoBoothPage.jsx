import { useState, useRef, useEffect } from 'react';
import { useCamera } from '../camera/useCamera';
import { useNavigate, useLocation } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import './PhotoBoothPage.css';

export default function PhotoBoothPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const layout = location.state?.selectedLayout || 'strip-4x1';

  // Mode Selection State: 'manual' or 'auto'
  const [captureMode, setCaptureMode] = useState('manual');

  // Configurable Timer Options for Auto Mode
  const [timerInterval, setTimerInterval] = useState(3); 
  const [countdown, setCountdown] = useState(null); 
  const [isCapturingSequence, setIsCapturingSequence] = useState(false);
  const [shots, setShots] = useState([]);

  const mockColors = ['#ff7675', '#74b9ff', '#55efc4', '#a29bfe'];

  const shotsRef = useRef([]);
  const videoRef = useRef(null);
  const { stream, error: cameraError, isSupported: cameraSupported } = useCamera({ autoStart: true });

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (v.srcObject !== stream) {
      try {
        v.srcObject = stream;
      } catch (e) {
        console.warn('Failed to set video srcObject', e);
      }
    }

    // Attempt to play (some browsers block autoplay without explicit play call)
    if (stream) {
      const p = v.play();
      if (p && typeof p.then === 'function') {
        p.catch((err) => {
          // Autoplay blocked or other play error; show non-fatal warning
          console.warn('Video play() rejected:', err);
        });
      }
    }
  }, [stream]);

  // Expose camera errors in UI
  useEffect(() => {
    if (cameraError) {
      // eslint-disable-next-line no-console
      console.warn('Camera error:', cameraError);
    }
  }, [cameraError]);

  // Helper function to capture a single photo
  const captureSingleShot = () => {
    const currentCount = shotsRef.current.length;
    if (currentCount >= 4) return null;

    // If there's a live camera stream, capture from the video element
    if (stream && videoRef.current) {
      const video = videoRef.current;
      const w = video.videoWidth || 400;
      const h = video.videoHeight || 300;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      try {
        ctx.drawImage(video, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/png');
        const updated = [...shotsRef.current, dataUrl];
        setShots(updated);
        shotsRef.current = updated;
        return updated;
      } catch (e) {
        // fall through to mock image on error
        // eslint-disable-next-line no-console
        console.warn('Camera capture failed, falling back to mock image', e);
      }
    }

    // Fallback: generate a mock SVG image
    const bg = mockColors[currentCount];
    const mockImageSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
        <rect width="100%" height="100%" fill="${bg}"/>
        <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="#ffffff">
          Shot #${currentCount + 1}
        </text>
        <text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#ffffff" opacity="0.8">
          📸 Blank Photo
        </text>
      </svg>
    `)}`;

    const updated = [...shotsRef.current, mockImageSvg];
    setShots(updated);
    shotsRef.current = updated;
    return updated;
  };

  // 🔴 1. Manual Capture Handler
  const handleManualSnap = () => {
    if (shots.length >= 4) return;

    const updatedShots = captureSingleShot();

    // On 4th photo, navigate automatically to the Result page
    if (updatedShots && updatedShots.length === 4) {
      setTimeout(() => {
        navigate('/result', {
          state: { photos: updatedShots, selectedLayout: layout },
        });
      }, 600);
    }
  };

  // 🤖 2. Automated Burst Sequence Handler
  const startAutomatedSequence = async () => {
    setIsCapturingSequence(true);
    setShots([]); 

    for (let i = 0; i < 4; i++) {
      // Countdown (3.. 2.. 1..)
      for (let c = timerInterval; c > 0; c--) {
        setCountdown(c);
        await new Promise((res) => setTimeout(res, 1000));
      }

      setCountdown(null);
      const updatedShots = captureSingleShot();

      if (i < 3) {
        await new Promise((res) => setTimeout(res, 800));
      } else {
        setTimeout(() => {
          navigate('/result', {
            state: { photos: updatedShots, selectedLayout: layout },
          });
        }, 800);
      }
    }

    setIsCapturingSequence(false);
  };

  return (
    <AppContainer>
      <div className="photobooth-card">
        <header className="booth-header">
          <button
            className="exit-btn"
            onClick={() => navigate('/select-layout')}
            disabled={isCapturingSequence}
          >
            ← Change Layout
          </button>
          <h2>Photo Booth ({layout === 'grid-2x2' ? '2x2 Grid' : '4x1 Strip'})</h2>
        </header>

        <div className="studio-container">
          {/* Main Live View with Countdown Overlay */}
          <div className="camera-section">
            <div className="webcam-box">
              {cameraSupported ? (
                <video ref={videoRef} className="live-video" autoPlay playsInline muted />
              ) : (
                <p>📸 Live Camera View Simulation</p>
              )}
              <span>{shots.length} / 4 Shots Taken</span>

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="countdown-overlay">
                  <span className="countdown-number">{countdown}</span>
                </div>
              )}
            </div>

            {/* Mode Switcher: Manual vs Auto */}
            <div className="mode-selector">
              <button
                className={`mode-tab ${captureMode === 'manual' ? 'active' : ''}`}
                onClick={() => setCaptureMode('manual')}
                disabled={isCapturingSequence || shots.length > 0}
              >
                👆 Manual Click
              </button>
              <button
                className={`mode-tab ${captureMode === 'auto' ? 'active' : ''}`}
                onClick={() => setCaptureMode('auto')}
                disabled={isCapturingSequence || shots.length > 0}
              >
                ⏱️ Auto Burst Mode
              </button>
            </div>

            {/* Configurable Timer (Only shown in Auto Mode) */}
            {captureMode === 'auto' && (
              <div className="timer-selector">
                <label>Countdown Interval:</label>
                <div className="timer-options">
                  {[3, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      className={`timer-btn ${timerInterval === sec ? 'active' : ''}`}
                      onClick={() => setTimerInterval(sec)}
                      disabled={isCapturingSequence}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Main Dynamic Action Button */}
            {captureMode === 'manual' ? (
              <button
                className="snap-btn"
                onClick={handleManualSnap}
                disabled={shots.length >= 4}
              >
                {shots.length >= 4 ? 'Processing...' : `📸 Take Snapshot (${shots.length + 1}/4)`}
              </button>
            ) : (
              <button
                className="snap-btn"
                onClick={startAutomatedSequence}
                disabled={isCapturingSequence}
              >
                {isCapturingSequence
                  ? `Capturing Shot ${shots.length + 1} of 4...`
                  : '🚀 Start Automated Session'}
              </button>
            )}
          </div>

          {/* Photo Strip Preview Container */}
          <div className={`strip-preview ${layout}`}>
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="photo-slot">
                {shots[index] ? (
                  <img src={shots[index]} alt={`Shot ${index + 1}`} />
                ) : (
                  <span>Slot #{index + 1}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppContainer>
  );
}