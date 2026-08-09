import { useState, useEffect, useRef, useCallback } from 'react';
import { requestCameraStream, stopStream, isSupported } from './index';

const DEFAULT_CONSTRAINTS = { video: true, audio: false };

// useCamera hook: returns stream, start, stop, error, isSupported
export function useCamera({ constraints = DEFAULT_CONSTRAINTS, autoStart = false } = {}) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const startingRef = useRef(false);
  const streamRef = useRef(null);

  const stop = useCallback(() => {
    if (streamRef.current) {
      stopStream(streamRef.current);
      streamRef.current = null;
    }
    setStream(null);
  }, []);

  const start = useCallback(async () => {
    if (!isSupported()) {
      setError(new Error('Camera not supported'));
      return;
    }
    if (startingRef.current) return;
    startingRef.current = true;
    setError(null);
    try {
      console.log('Requesting camera stream with constraints:', constraints);
      // Stop existing stream before starting new one
      if (streamRef.current) {
        stopStream(streamRef.current);
        streamRef.current = null;
      }
      setStream(null);
      const s = await requestCameraStream(constraints);
      console.log('Camera stream acquired:', !!s);
      streamRef.current = s;
      setStream(s);
    } catch (err) {
      console.error('Failed to acquire camera stream:', err);
      setError(err);
    } finally {
      startingRef.current = false;
    }
  }, [constraints]);

  useEffect(() => {
    if (autoStart) {
      const t = setTimeout(() => {
        console.log('Auto-starting camera...');
        start();
      }, 100);

      return () => {
        clearTimeout(t);
        stop();
      };
    }

    return () => stop();
  }, [autoStart, start, stop]);

  return { stream, start, stop, error, isSupported: isSupported() };
}
