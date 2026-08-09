import { useNavigate } from 'react-router-dom';
import AppContainer from '../components/AppContainer';
import './LayoutPage.css';

const LAYOUTS = [
  {
    id: 'strip-4x1',
    title: 'Classic Strip (4x1)',
    desc: '4 vertical photos stacked in a traditional photobooth strip.',
    previewClass: 'preview-4x1',
  },
  {
    id: 'grid-2x2',
    title: 'Quad Grid (2x2)',
    desc: '4 photos arranged in a modern 2x2 square grid.',
    previewClass: 'preview-2x2',
  },
  {
    id: 'polaroid',
    title: 'Polaroid Style',
    desc: 'Each photo with a classic white border like polaroid prints.',
    previewClass: 'preview-polaroid',
  },
];

export default function LayoutPage() {
  const navigate = useNavigate();

  const handleSelect = (layoutId) => {
    // Navigate to photobooth page and pass the selected layout id via route state
    navigate('/photobooth', { state: { selectedLayout: layoutId } });
  };

  return (
    <AppContainer>
      <div className="layout-card" role="main">
        <h2>Choose Your Layout</h2>
        <p className="subtitle">Select how you want your photo strip arranged</p>

        <div className="layout-grid" role="list" aria-label="Photo layout options">
          {LAYOUTS.map((layout) => (
            <div
              key={layout.id}
              className="layout-option"
              onClick={() => handleSelect(layout.id)}
              role="listitem"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(layout.id);
                }
              }}
              aria-label={`Select ${layout.title} layout`}
            >
              <div className={`layout-preview ${layout.previewClass}`} aria-hidden="true">
                <div className="slot"></div>
                <div className="slot"></div>
                <div className="slot"></div>
                <div className="slot"></div>
              </div>
              <h3>{layout.title}</h3>
              <p>{layout.desc}</p>
              <button className="select-btn" aria-label={`Select ${layout.title}`}>
                Select Layout →
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppContainer>
  );
}