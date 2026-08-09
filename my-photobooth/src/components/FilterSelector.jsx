import { FILTERS, DEFAULT_FILTER_PARAMS, hasAdjustableParams } from '../utils/filters';
import './FilterSelector.css';

export default function FilterSelector({ selectedFilter, onFilterChange, filterParams, onFilterParamChange, disabled }) {
  return (
    <div className="filter-selector" role="group" aria-label="Photo filter selection">
      <label className="filter-label">Photo Filter:</label>
      
      <div className="filter-grid" role="radiogroup" aria-label="Available filters">
        {Object.values(FILTERS).map((filter) => (
          <button
            key={filter.id}
            className={`filter-option ${selectedFilter === filter.id ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.id)}
            disabled={disabled}
            role="radio"
            aria-checked={selectedFilter === filter.id}
            aria-label={`Select ${filter.name} filter`}
          >
            <div 
              className="filter-preview" 
              style={{ backgroundColor: filter.previewColor }}
              aria-hidden="true"
            >
              {filter.id !== 'none' && (
                <div className="filter-indicator" style={{ filter: filter.cssFilter !== 'none' ? filter.cssFilter : 'none' }}>
                  <span>📷</span>
                </div>
              )}
            </div>
            <span className="filter-name">{filter.name}</span>
          </button>
        ))}
      </div>

      {/* Adjustable Parameters for Color Adjust Filter */}
      {hasAdjustableParams(selectedFilter) && (
        <div className="filter-params" role="group" aria-label="Filter parameters">
          <div className="param-control">
            <label htmlFor="brightness">Brightness: {filterParams.brightness}%</label>
            <input
              id="brightness"
              type="range"
              min="0"
              max="200"
              value={filterParams.brightness}
              onChange={(e) => onFilterParamChange('brightness', parseInt(e.target.value))}
              disabled={disabled}
              aria-label="Adjust brightness"
            />
          </div>
          
          <div className="param-control">
            <label htmlFor="contrast">Contrast: {filterParams.contrast}%</label>
            <input
              id="contrast"
              type="range"
              min="0"
              max="200"
              value={filterParams.contrast}
              onChange={(e) => onFilterParamChange('contrast', parseInt(e.target.value))}
              disabled={disabled}
              aria-label="Adjust contrast"
            />
          </div>
          
          <div className="param-control">
            <label htmlFor="saturation">Saturation: {filterParams.saturation}%</label>
            <input
              id="saturation"
              type="range"
              min="0"
              max="200"
              value={filterParams.saturation}
              onChange={(e) => onFilterParamChange('saturation', parseInt(e.target.value))}
              disabled={disabled}
              aria-label="Adjust saturation"
            />
          </div>

          <button
            className="reset-params-btn"
            onClick={() => onFilterParamChange('reset', DEFAULT_FILTER_PARAMS)}
            disabled={disabled}
            aria-label="Reset filter parameters to default"
          >
            Reset to Default
          </button>
        </div>
      )}
    </div>
  );
}
