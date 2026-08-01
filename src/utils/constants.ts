import { FilterAdjustments, ImageProcessSettings, BatchPreset, WatermarkOptions } from '../types';

export const DEFAULT_FILTERS: FilterAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueRotate: 0,
  blur: 0,
  sharpen: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
  warmth: 0,
  vignette: 0,
};

export const DEFAULT_WATERMARK: WatermarkOptions = {
  enabled: false,
  type: 'text',
  text: 'PixelCraft Studio',
  color: '#ffffff',
  fontSize: 32,
  fontFamily: 'sans-serif',
  opacity: 0.7,
  position: 'bottom-right',
  rotation: 0,
  imageSrc: null,
  imageScale: 0.5,
};

export const DEFAULT_SETTINGS: ImageProcessSettings = {
  format: 'jpeg',
  resize: {
    mode: 'percentage',
    width: 1920,
    height: 1080,
    percentage: 100,
    lockAspectRatio: true,
    fitMode: 'contain',
    targetSizeKb: 500,
  },
  compression: {
    quality: 0.82,
    stripMetadata: true,
  },
  crop: null,
  cropPreset: 'custom',
  rotation: 0,
  flipH: false,
  flipV: false,
  filters: { ...DEFAULT_FILTERS },
  presetFilter: 'none',
  watermark: { ...DEFAULT_WATERMARK },
};

export const BATCH_PRESETS: BatchPreset[] = [
  {
    id: 'web-opt',
    name: 'Web Optimizer',
    description: 'Convert to WEBP at 80% quality, metadata stripped for fast web loading',
    iconName: 'Zap',
    settings: {
      format: 'webp',
      compression: { quality: 0.8, stripMetadata: true },
    },
  },
  {
    id: 'social-square',
    name: 'Social Media 1:1',
    description: 'Crop to 1:1 Square, 1080x1080 JPEG high quality',
    iconName: 'Instagram',
    settings: {
      format: 'jpeg',
      cropPreset: '1:1',
      resize: {
        mode: 'dimensions',
        width: 1080,
        height: 1080,
        percentage: 100,
        lockAspectRatio: true,
        fitMode: 'contain',
        targetSizeKb: 500,
      },
      compression: { quality: 0.88, stripMetadata: true },
    },
  },
  {
    id: 'compress-max',
    name: 'Ultra Compression',
    description: 'Reduce file size up to 80% using WEBP 50% quality',
    iconName: 'FileArchive',
    settings: {
      format: 'webp',
      resize: {
        mode: 'percentage',
        width: 1920,
        height: 1080,
        percentage: 75,
        lockAspectRatio: true,
        fitMode: 'contain',
        targetSizeKb: 200,
      },
      compression: { quality: 0.55, stripMetadata: true },
    },
  },
  {
    id: 'pdf-export',
    name: 'Batch to PDF',
    description: 'Combine all uploaded images into a clean PDF document',
    iconName: 'FileText',
    settings: {
      format: 'pdf',
      compression: { quality: 0.85, stripMetadata: true },
    },
  },
  {
    id: 'passport-photo',
    name: 'Passport / ID',
    description: '600x600 px JPEG high resolution print preview',
    iconName: 'UserCheck',
    settings: {
      format: 'jpeg',
      cropPreset: '1:1',
      resize: {
        mode: 'dimensions',
        width: 600,
        height: 600,
        percentage: 100,
        lockAspectRatio: true,
        fitMode: 'contain',
        targetSizeKb: 300,
      },
      compression: { quality: 0.95, stripMetadata: false },
    },
  },
  {
    id: 'bw-dramatic',
    name: 'B&W Vintage',
    description: 'High contrast black & white artistic filter',
    iconName: 'Sparkles',
    settings: {
      presetFilter: 'b&w',
      filters: {
        ...DEFAULT_FILTERS,
        grayscale: 100,
        contrast: 135,
        brightness: 105,
      },
    },
  },
];
