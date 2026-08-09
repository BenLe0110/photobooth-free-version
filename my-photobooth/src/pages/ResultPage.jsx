import { useNavigate, useLocation } from 'react-router-dom';
import { useRef } from 'react';
import AppContainer from '../components/AppContainer';
import './ResultPage.css';

export default function ResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stripRef = useRef(null);

  // Retrieve state passed from PhotoBoothPage
  const photos = location.state?.photos || [];
  const layout = location.state?.selectedLayout || 'strip-4x1';

  // Download functionality
  const handleDownload = async () => {
    const stripElement = stripRef.current;
    if (!stripElement) return;

    try {
      // Create a canvas to draw the photo strip
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Get the dimensions based on layout
      let width, height;
      switch (layout) {
        case 'strip-4x1':
          width = 200;
          height = 520; // 4 photos + footer
          break;
        case 'grid-2x2':
          width = 340;
          height = 380; // 2x2 grid + footer
          break;
        case 'polaroid':
          width = 360;
          height = 400; // polaroid grid + footer
          break;
        default:
          width = 200;
          height = 520;
      }

      canvas.width = width;
      canvas.height = height;

      // Draw background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Load and draw images
      const loadImage = (src) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      };

      const loadedImages = await Promise.all(photos.map(loadImage));

      // Draw images based on layout
      if (layout === 'strip-4x1') {
        const photoHeight = 120;
        const padding = 10;
        loadedImages.forEach((img, idx) => {
          const y = padding + idx * (photoHeight + padding);
          ctx.drawImage(img, padding, y, width - 2 * padding, photoHeight);
        });
      } else if (layout === 'grid-2x2') {
        const photoSize = 140;
        const padding = 10;
        const positions = [
          { x: padding, y: padding },
          { x: width / 2 + padding / 2, y: padding },
          { x: padding, y: photoSize + padding * 2 },
          { x: width / 2 + padding / 2, y: photoSize + padding * 2 }
        ];
        loadedImages.forEach((img, idx) => {
          ctx.drawImage(img, positions[idx].x, positions[idx].y, photoSize, photoSize);
        });
      } else if (layout === 'polaroid') {
        const photoSize = 150;
        const padding = 12;
        const positions = [
          { x: padding, y: padding },
          { x: width / 2 + padding / 2, y: padding },
          { x: padding, y: photoSize + padding * 2 },
          { x: width / 2 + padding / 2, y: photoSize + padding * 2 }
        ];
        loadedImages.forEach((img, idx) => {
          // Draw polaroid border
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(positions[idx].x - 4, positions[idx].y - 4, photoSize + 8, photoSize + 8);
          ctx.strokeStyle = '#e5e7eb';
          ctx.lineWidth = 2;
          ctx.strokeRect(positions[idx].x - 4, positions[idx].y - 4, photoSize + 8, photoSize + 8);
          
          // Draw image
          ctx.drawImage(img, positions[idx].x, positions[idx].y, photoSize, photoSize);
          
          // Draw polaroid bottom area
          ctx.fillStyle = '#f9fafb';
          ctx.fillRect(positions[idx].x, positions[idx].y + photoSize, photoSize, 30);
        });
      }

      // Draw footer
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('REACT PHOTOBOOTH • 2026', width / 2, height - 10);

      // Convert to blob and download
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '-');
        link.download = `beautyful-memory-${timestamp}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Please try again.');
    }
  };

  return (
    <AppContainer>
      <div className="result-card" role="main">
        <h2>🎉 Your Photo Strip is Ready!</h2>
        <p className="subtitle">Here is your customized photobooth strip</p>

        {/* Completed Photo Strip Layout */}
        <div className="strip-wrapper" role="region" aria-label="Completed photo strip">
          <div ref={stripRef} className={`completed-strip ${layout}`}>
            {photos.map((photoSrc, idx) => (
              <div key={idx} className="final-photo">
                <img src={photoSrc} alt={`Final photo ${idx + 1}`} />
              </div>
            ))}
            <footer className="strip-footer">
              <span>REACT PHOTOBOOTH • 2026</span>
            </footer>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons" role="group" aria-label="Action buttons">
          <button 
            className="download-btn" 
            onClick={handleDownload}
            aria-label="Download photo strip"
          >
            📥 Download
          </button>
          <button 
            className="secondary-btn" 
            onClick={() => navigate('/photobooth', { state: { selectedLayout: layout } })}
            aria-label="Retake all photos"
          >
            🔄 Retake Shots
          </button>
          <button 
            className="primary-btn" 
            onClick={() => navigate('/')}
            aria-label="Return to home page"
          >
            🏠 Back to Home
          </button>
        </div>
      </div>
    </AppContainer>
  );
}