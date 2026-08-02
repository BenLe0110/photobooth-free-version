// Simple web camera utilities (getUserMedia wrapper)

export function isSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function';
}

export async function requestCameraStream(constraints = { video: true, audio: false }) {
  if (!isSupported()) throw new Error('Camera API (getUserMedia) not supported in this environment');
  return await navigator.mediaDevices.getUserMedia(constraints);
}

export function stopStream(stream) {
  if (!stream) return;
  stream.getTracks().forEach((t) => t.stop());
}
