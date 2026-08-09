import { useState, useRef, useEffect, useCallback } from 'react';
import { useCamera } from '../camera/useCamera';
import { useNavigate, useLocation } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import LoadingSpinner from '../components/LoadingSpinner';
import FilterSelector from '../components/FilterSelector';
import { getCssFilter, applyFilterToCanvas, applyVignetteToCanvas, needsPostProcessing, DEFAULT_FILTER_PARAMS } from '../utils/filters';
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
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0);

  // Filter State
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [filterParams, setFilterParams] = useState(DEFAULT_FILTER_PARAMS);

  const mockColors = ['#ff7675', '#74b9ff', '#55efc4', '#a29bfe'];

  const shotsRef = useRef([]);
  const videoRef = useRef(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const startCameraRef = useRef(null);
  const { stream, error: cameraError, isSupported: cameraSupported, start: startCamera } = useCamera({ autoStart: false });

  // Update ref when startCamera changes
  useEffect(() => {
    startCameraRef.current = startCamera;
  }, [startCamera]);

  // Callback ref to detect when video element is mounted
  const setVideoRef = useCallback((element) => {
    if (element) {
      console.log('Video element mounted');
      videoRef.current = element;
      setIsVideoReady(true);
    }
  }, []);

  // Start camera when video element is ready
  useEffect(() => {
    if (isVideoReady && !stream && !cameraError && startCameraRef.current) {
      console.log('Video element ready, starting camera...');
      startCameraRef.current();
    }
  }, [isVideoReady, stream, cameraError]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) {
      console.log('Video ref not available');
      return;
    }

    console.log('Video element:', v);
    console.log('Current srcObject:', v.srcObject);
    console.log('New stream:', stream);

    if (v.srcObject !== stream) {
      try {
        v.srcObject = stream;
        console.log('Video srcObject set successfully:', !!stream);
        
        // Force video to reload
        v.load();
        
        // Log video state after setting srcObject
        setTimeout(() => {
          console.log('Video state after srcObject set:', {
            srcObject: v.srcObject,
            videoWidth: v.videoWidth,
            videoHeight: v.videoHeight,
            readyState: v.readyState,
            paused: v.paused,
            currentTime: v.currentTime,
            duration: v.duration
          });
        }, 100);
      } catch (e) {
        console.error('Failed to set video srcObject:', e);
      }
    }

    // Attempt to play (some browsers block autoplay without explicit play call)
    if (stream) {
      const p = v.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          console.log('Video playing successfully');
        }).catch((err) => {
          // Autoplay blocked or other play error; show non-fatal warning
          console.error('Video play() rejected:', err);
        });
      }
    }
  }, [stream]);

  // Handle camera loading state
  useEffect(() => {
    const updateLoadingState = () => {
      if (stream) {
        // Camera is ready
        setIsCameraLoading(false);
      } else if (cameraError) {
        // Camera failed to load
        setIsCameraLoading(false);
      } else if (!cameraSupported) {
        // Camera not supported
        setIsCameraLoading(false);
      } else if (isVideoReady) {
        // Video element is ready, camera should be starting
        setIsCameraLoading(false);
      }
    };
    
    updateLoadingState();
  }, [stream, cameraError, cameraSupported, isVideoReady]);

  // Expose camera errors in UI
  useEffect(() => {
    if (cameraError) {
      console.error('Camera error:', cameraError);
    }
  }, [cameraError]);

  // Debug camera state
  useEffect(() => {
    console.log('Camera state:', { stream: !!stream, error: cameraError, supported: cameraSupported });
    
    // Debug video element when stream changes
    if (videoRef.current && stream) {
      console.log('Video element state:', {
        videoWidth: videoRef.current.videoWidth,
        videoHeight: videoRef.current.videoHeight,
        readyState: videoRef.current.readyState,
        paused: videoRef.current.paused
      });
    }
  }, [stream, cameraError, cameraSupported]);

  // Helper function to capture a single photo
  const captureSingleShot = () => {
    const currentCount = shotsRef.current.length;
    if (currentCount >= 4) return null;

    // Update current shot index for progress tracking
    setCurrentShotIndex(currentCount + 1);

    // Trigger flash effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 150);

    setIsProcessingPhoto(true);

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
        // First draw the video without filter to ensure capture works
        ctx.drawImage(video, 0, 0, w, h);
        
        // If filter is selected, apply it by redrawing with filter
        if (selectedFilter !== 'none') {
          // Apply filter to canvas context
          applyFilterToCanvas(ctx, selectedFilter, filterParams);
          
          // Redraw video with filter applied
          ctx.drawImage(video, 0, 0, w, h);
          
          // Reset filter for post-processing
          ctx.filter = 'none';
          
          // Apply post-processing effects (like vignette)
          if (needsPostProcessing(selectedFilter)) {
            applyVignetteToCanvas(ctx, w, h);
          }
        }
        
        const dataUrl = canvas.toDataURL('image/png');
        const updated = [...shotsRef.current, dataUrl];
        setShots(updated);
        shotsRef.current = updated;
        setIsProcessingPhoto(false);
        return updated;
      } catch (e) {
        // fall through to mock image on error
        console.warn('Camera capture failed, falling back to mock image', e);
      }
    }

    // Fallback: generate a mock SVG image with filter applied
    const bg = mockColors[currentCount];
    const mockImageSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
        <defs>
          <filter id="filter-${currentCount}">
            ${selectedFilter === 'grayscale' ? '<feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0"/>' : ''}
            ${selectedFilter === 'sepia' ? '<feColorMatrix type="matrix" values="0.39 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0"/>' : ''}
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="${bg}" filter="${selectedFilter !== 'none' && selectedFilter !== 'color-adjust' && selectedFilter !== 'vignette' ? `url(#filter-${currentCount})` : ''}"/>
        <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="bold" fill="#ffffff">
          Shot #${currentCount + 1}
        </text>
        <text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#ffffff" opacity="0.8">
          📸 ${selectedFilter !== 'none' ? selectedFilter : 'Blank'} Photo
        </text>
      </svg>
    `)}`;

    const updated = [...shotsRef.current, mockImageSvg];
    setShots(updated);
    shotsRef.current = updated;
    setIsProcessingPhoto(false);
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

  // Reset progress when switching modes
  const handleModeSwitch = (mode) => {
    setCaptureMode(mode);
    setShots([]);
    shotsRef.current = [];
    setCurrentShotIndex(0);
  };

  // Filter change handlers
  const handleFilterChange = (filterId) => {
    setSelectedFilter(filterId);
  };

  const handleFilterParamChange = (param, value) => {
    if (param === 'reset') {
      setFilterParams(DEFAULT_FILTER_PARAMS);
    } else {
      setFilterParams(prev => ({
        ...prev,
        [param]: value
      }));
    }
  };

  // 🤖 2. Automated Burst Sequence Handler
  const startAutomatedSequence = async () => {
    setIsCapturingSequence(true);
    setShots([]);
    shotsRef.current = [];
    setCurrentShotIndex(0);
    setCountdown(null);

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
      <div className="photobooth-card" role="main">
        <header className="booth-header">
          <button
            className="exit-btn"
            onClick={() => navigate('/select-layout')}
            disabled={isCapturingSequence}
            aria-label="Change photo layout"
          >
            ← Change Layout
          </button>
          <h2>Photo Booth ({layout === 'grid-2x2' ? '2x2 Grid' : layout === 'polaroid' ? 'Polaroid Style' : '4x1 Strip'})</h2>
          {!stream && cameraSupported && (
            <button
              className="start-camera-btn"
              onClick={() => startCamera()}
              disabled={isCapturingSequence}
              aria-label="Start camera"
            >
              📷 Start Camera
            </button>
          )}
        </header>

        <div className="studio-container">
          {/* Main Live View with Countdown Overlay */}
          <div className="camera-section">
            <div className="webcam-box" role="region" aria-label="Camera view">
              {isCameraLoading ? (
                <div className="camera-loading" aria-live="polite">
                  <LoadingSpinner size="large" message="Initializing camera..." />
                </div>
              ) : cameraSupported ? (
                <>
                  <video 
                    ref={setVideoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    aria-label="Live camera feed"
                    style={selectedFilter !== 'none' ? { filter: getCssFilter(selectedFilter, filterParams) } : {}}
                    onLoadedMetadata={() => console.log('Video metadata loaded:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight)}
                    onCanPlay={() => console.log('Video can play')}
                    onPlaying={() => console.log('Video is playing')}
                    onError={(e) => console.error('Video error:', e)}
                    onStalled={() => console.warn('Video stalled')}
                    onSuspend={() => console.warn('Video suspended')}
                  />
                  {isProcessingPhoto && (
                    <div className="processing-overlay" aria-live="polite">
                      <LoadingSpinner size="medium" message="Processing photo..." />
                    </div>
                  )}
                </>
              ) : (
                <div className="camera-unavailable">
                  <p aria-label="Camera not available">📸 Camera unavailable</p>
                  <button 
                    className="retry-btn" 
                    onClick={() => startCamera()}
                    aria-label="Retry camera connection"
                  >
                    🔄 Start Camera
                  </button>
                </div>
              )}
              {cameraError && (
                <div className="camera-error" role="alert" aria-live="assertive">
                  <p>⚠️ Camera access failed</p>
                  <p className="error-detail">{cameraError.message}</p>
                  <button className="retry-btn" onClick={() => window.location.reload()} aria-label="Retry camera connection">
                    🔄 Retry
                  </button>
                </div>
              )}
              <span className="shot-counter" aria-live="polite" aria-label={`Photo progress: ${shots.length} of 4 shots taken`}>
                {shots.length} / 4 Shots Taken
              </span>

              {/* Countdown Overlay */}
              {countdown !== null && (
                <div className="countdown-overlay" aria-live="assertive" aria-label={`Countdown: ${countdown} seconds`}>
                  <span className="countdown-number">{countdown}</span>
                </div>
              )}

              {/* Flash Effect Overlay */}
              {showFlash && (
                <div className="flash-overlay" aria-hidden="true">
                  <div className="flash-effect"></div>
                </div>
              )}
            </div>

            {/* Mode Switcher: Manual vs Auto */}
            <div className="mode-selector" role="tablist" aria-label="Capture mode selection">
              <button
                className={`mode-tab ${captureMode === 'manual' ? 'active' : ''}`}
                onClick={() => handleModeSwitch('manual')}
                disabled={isCapturingSequence || shots.length > 0}
                role="tab"
                aria-selected={captureMode === 'manual'}
                aria-controls="capture-panel"
                aria-label="Manual capture mode"
              >
                👆 Manual Click
              </button>
              <button
                className={`mode-tab ${captureMode === 'auto' ? 'active' : ''}`}
                onClick={() => handleModeSwitch('auto')}
                disabled={isCapturingSequence || shots.length > 0}
                role="tab"
                aria-selected={captureMode === 'auto'}
                aria-controls="capture-panel"
                aria-label="Automatic burst mode"
              >
                ⏱️ Auto Burst Mode
              </button>
            </div>

            {/* Configurable Timer (Only shown in Auto Mode) */}
            {captureMode === 'auto' && (
              <div className="timer-selector" role="group" aria-label="Timer interval selection">
                <label htmlFor="timer-options">Countdown Interval:</label>
                <div className="timer-options" id="timer-options" role="radiogroup">
                  {[3, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      className={`timer-btn ${timerInterval === sec ? 'active' : ''}`}
                      onClick={() => setTimerInterval(sec)}
                      disabled={isCapturingSequence}
                      role="radio"
                      aria-checked={timerInterval === sec}
                      aria-label={`${sec} seconds countdown`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Filter Selector */}
            <FilterSelector
              selectedFilter={selectedFilter}
              onFilterChange={handleFilterChange}
              filterParams={filterParams}
              onFilterParamChange={handleFilterParamChange}
              disabled={isCapturingSequence}
            />

            {/* Main Dynamic Action Button */}
            {captureMode === 'manual' ? (
              <button
                className="snap-btn"
                onClick={handleManualSnap}
                disabled={shots.length >= 4}
                aria-label={`Take photo ${shots.length + 1} of 4`}
              >
                {shots.length >= 4 ? 'Processing...' : `📸 Take Snapshot (${shots.length + 1}/4)`}
              </button>
            ) : (
              <button
                className="snap-btn"
                onClick={startAutomatedSequence}
                disabled={isCapturingSequence}
                aria-label={isCapturingSequence ? `Capturing photo ${shots.length + 1} of 4` : 'Start automated photo session'}
              >
                {isCapturingSequence
                  ? `Capturing Shot ${shots.length + 1} of 4...`
                  : '🚀 Start Automated Session'}
              </button>
            )}
          </div>

          {/* Photo Strip Preview Container */}
          <div className={`strip-preview ${layout}`} role="region" aria-label="Photo strip preview">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="photo-slot" aria-label={`Photo slot ${index + 1}`}>
                {shots[index] ? (
                  <img src={shots[index]} alt={`Captured photo ${index + 1}`} />
                ) : (
                  <span aria-label={`Empty photo slot ${index + 1}`}>Slot #{index + 1}</span>
                )}
              </div>
            ))}
          </div>

          {/* Progress Indicator */}
          <div className="progress-indicator" role="progressbar" aria-valuenow={shots.length} aria-valuemin="0" aria-valuemax="4" aria-label="Photo capture progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${(shots.length / 4) * 100}%` }}
              ></div>
            </div>
            <div className="progress-steps">
              {[1, 2, 3, 4].map((step) => (
                <div 
                  key={step} 
                  className={`progress-step ${step <= shots.length ? 'completed' : ''} ${step === currentShotIndex ? 'current' : ''}`}
                  aria-label={`Step ${step} ${step <= shots.length ? 'completed' : step === currentShotIndex ? 'in progress' : 'pending'}`}
                >
                  {step <= shots.length ? '✓' : step}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppContainer>
  );
}