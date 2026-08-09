// Filter definitions and canvas application logic

export const FILTERS = {
  none: {
    id: 'none',
    name: 'No Filter',
    description: 'Original photo without effects',
    cssFilter: 'none',
    previewColor: '#ffffff',
  },
  grayscale: {
    id: 'grayscale',
    name: 'Grayscale',
    description: 'Classic black and white effect',
    cssFilter: 'grayscale(100%)',
    previewColor: '#808080',
  },
  sepia: {
    id: 'sepia',
    name: 'Sepia',
    description: 'Vintage brown tone effect',
    cssFilter: 'sepia(100%)',
    previewColor: '#704214',
  },
  'color-adjust': {
    id: 'color-adjust',
    name: 'Color Adjust',
    description: 'Adjust brightness, contrast, and saturation',
    cssFilter: 'none', // Dynamic based on params
    previewColor: '#4a90e2',
    hasParams: true,
  },
  vignette: {
    id: 'vignette',
    name: 'Vignette',
    description: 'Dark edges for vintage look',
    cssFilter: 'none', // Applied via overlay
    previewColor: '#1a1a1a',
  },
};

// Default parameters for color adjustments
export const DEFAULT_FILTER_PARAMS = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
};

// Get CSS filter string for preview
export function getCssFilter(filterId, params = DEFAULT_FILTER_PARAMS) {
  const filter = FILTERS[filterId];
  if (!filter) return 'none';

  switch (filterId) {
    case 'grayscale':
      return 'grayscale(100%)';
    case 'sepia':
      return 'sepia(100%)';
    case 'color-adjust':
      return `brightness(${params.brightness}%) contrast(${params.contrast}%) saturate(${params.saturation}%)`;
    case 'vignette':
      return 'none'; // Vignette is applied via overlay
    default:
      return 'none';
  }
}

// Apply filter to canvas context for permanent capture
export function applyFilterToCanvas(ctx, filterId, params = DEFAULT_FILTER_PARAMS) {
  switch (filterId) {
    case 'grayscale':
      ctx.filter = 'grayscale(100%)';
      break;
    case 'sepia':
      ctx.filter = 'sepia(100%)';
      break;
    case 'color-adjust':
      ctx.filter = `brightness(${params.brightness}%) contrast(${params.contrast}%) saturate(${params.saturation}%)`;
      break;
    case 'vignette':
      ctx.filter = 'none';
      break;
    default:
      ctx.filter = 'none';
  }
}

// Apply vignette effect to canvas (post-processing)
export function applyVignetteToCanvas(ctx, width, height) {
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) / 1.5
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.1)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

// Check if filter requires post-processing
export function needsPostProcessing(filterId) {
  return filterId === 'vignette';
}

// Check if filter has adjustable parameters
export function hasAdjustableParams(filterId) {
  return FILTERS[filterId]?.hasParams || false;
}
