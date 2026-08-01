export type OutputFormat = 'png' | 'jpeg' | 'webp' | 'pdf' | 'bmp' | 'gif';

export type CropPreset = 'custom' | '1:1' | '4:3' | '16:9' | '9:16' | '3:2' | '2:3' | '4:5' | 'circle';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FilterAdjustments {
  brightness: number; // 0 to 200, default 100
  contrast: number;   // 0 to 200, default 100
  saturation: number; // 0 to 200, default 100
  hueRotate: number;  // 0 to 360, default 0
  blur: number;       // 0 to 20, default 0
  sharpen: number;    // 0 to 100, default 0
  grayscale: number;  // 0 to 100, default 0
  sepia: number;      // 0 to 100, default 0
  invert: number;     // 0 to 100, default 0
  warmth: number;     // -100 to 100, default 0
  vignette: number;   // 0 to 100, default 0
}

export type PresetFilter = 'none' | 'vintage' | 'dramatic' | 'warm' | 'cool' | 'b&w' | 'cyberpunk' | 'hdr' | 'sunset' | 'noir';

export type WatermarkPosition = 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'tile';

export interface WatermarkOptions {
  enabled: boolean;
  type: 'text' | 'image';
  text: string;
  color: string;
  fontSize: number;
  fontFamily: string;
  opacity: number;
  position: WatermarkPosition;
  rotation: number;
  imageSrc: string | null;
  imageScale: number;
}

export type ResizeMode = 'dimensions' | 'percentage' | 'target_size';
export type FitMode = 'contain' | 'cover' | 'stretch' | 'exact';

export interface ResizeOptions {
  mode: ResizeMode;
  width: number;
  height: number;
  percentage: number;
  lockAspectRatio: boolean;
  fitMode: FitMode;
  targetSizeKb: number;
}

export interface CompressionOptions {
  quality: number; // 0.05 to 1.0
  stripMetadata: boolean;
}

export interface ImageProcessSettings {
  format: OutputFormat;
  resize: ResizeOptions;
  compression: CompressionOptions;
  crop: CropRect | null;
  cropPreset: CropPreset;
  rotation: number; // angle in degrees
  flipH: boolean;
  flipV: boolean;
  filters: FilterAdjustments;
  presetFilter: PresetFilter;
  watermark: WatermarkOptions;
}

export interface ImageItem {
  id: string;
  file: File;
  name: string;
  type: string;
  size: number; // original size in bytes
  originalWidth: number;
  originalHeight: number;
  previewUrl: string;
  customSettings?: Partial<ImageProcessSettings>;
  status: 'idle' | 'processing' | 'done' | 'error';
  processedBlob?: Blob;
  processedUrl?: string;
  processedSize?: number;
  processedWidth?: number;
  processedHeight?: number;
  errorMessage?: string;
}

export interface BatchPreset {
  id: string;
  name: string;
  description: string;
  iconName: string;
  settings: Partial<ImageProcessSettings>;
}
