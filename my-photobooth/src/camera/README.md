Camera module (web)

This folder provides a lightweight web camera abstraction for the photobooth app.

Files:
- index.js — getUserMedia wrapper: isSupported(), requestCameraStream(), stopStream()
- useCamera.js — React hook returning { stream, start, stop, error, isSupported }

Usage example (in a component):

import { useRef, useEffect } from 'react';
import { useCamera } from '../camera/useCamera';

function LiveView() {
  const { stream, start, stop, isSupported } = useCamera({ autoStart: true });
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div>
      {isSupported ? (
        <video ref={videoRef} autoPlay playsInline muted />
      ) : (
        <p>Camera not supported in this environment.</p>
      )}
    </div>
  );
}
