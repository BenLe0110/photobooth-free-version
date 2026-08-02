import React from 'react';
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
];

export default function LayoutPage() {
  const navigate = useNavigate();

  const handleSelect = (layoutId) => {
    // Navigate to photobooth page and pass the selected layout id via route state
    navigate('/photobooth', { state: { selectedLayout: layoutId } });
  };

  return (
    <AppContainer>
      <div className="layout-card">
        <h2>Choose Your Layout</h2>
        <p className="subtitle">Select how you want your photo strip arranged</p>

        <div className="layout-grid">
          {LAYOUTS.map((layout) => (
            <div
              key={layout.id}
              className="layout-option"
              onClick={() => handleSelect(layout.id)}
            >
              <div className={`layout-preview ${layout.previewClass}`}>
                <div className="slot"></div>
                <div className="slot"></div>
                <div className="slot"></div>
                <div className="slot"></div>
              </div>
              <h3>{layout.title}</h3>
              <p>{layout.desc}</p>
              <button className="select-btn">Select Layout →</button>
            </div>
          ))}
        </div>
      </div>
    </AppContainer>
  );
}