import { useState, useEffect, useRef, useCallback } from 'react';
import { requestCameraStream, stopStream, isSupported } from './index';

// useCamera hook: returns stream, start, stop, error, isSupported
export function useCamera({ constraints = { video: true, audio: false }, autoStart = false } = {}) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const startingRef = useRef(false);

  const start = useCallback(async () => {
    if (!isSupported()) {
      setError(new Error('Camera not supported'));
      return;
    }
    if (startingRef.current) return;
    startingRef.current = true;
    setError(null);
    try {
      const s = await requestCameraStream(constraints);
      setStream(s);
    } catch (err) {
      setError(err);
    } finally {
      startingRef.current = false;
    }
  }, [constraints]);

  const stop = useCallback(() => {
    if (stream) {
      stopStream(stream);
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (autoStart) {
      const t = setTimeout(() => start(), 0);
      return () => {
        clearTimeout(t);
        stop();
      };
    }
    return () => stop();
  }, [autoStart, start, stop]);

  return { stream, start, stop, error, isSupported: isSupported() };
}
