// Simple web camera utilities (getUserMedia wrapper)

export function isSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function';
}

export async function requestCameraStream(constraints = { video: true, audio: false }) {
  if (!isSupported()) throw new Error('Camera API (getUserMedia) not supported in this environment');
  
  console.log('Requesting camera with constraints:', constraints);
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    console.log('Camera stream obtained successfully');
    console.log('Stream tracks:', stream.getTracks());
    console.log('Stream video tracks:', stream.getVideoTracks());
    console.log('Stream audio tracks:', stream.getAudioTracks());
    
    if (stream.getVideoTracks().length === 0) {
      console.warn('No video tracks in stream!');
    }
    
    return stream;
  } catch (error) {
    console.error('getUserMedia error:', error);
    throw error;
  }
}

export function stopStream(stream) {
  if (!stream) return;
  stream.getTracks().forEach((t) => t.stop());
}
