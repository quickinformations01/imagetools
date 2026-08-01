import { ImageProcessSettings, FilterAdjustments, WatermarkOptions } from '../types';

/**
 * Loads an image from a Blob or URL into an HTMLImageElement
 */
export function loadImage(src: string | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const url = typeof src === 'string' ? src : URL.createObjectURL(src);

    img.onload = () => {
      if (typeof src !== 'string') {
        URL.revokeObjectURL(url);
      }
      resolve(img);
    };

    img.onerror = (err) => {
      if (typeof src !== 'string') {
        URL.revokeObjectURL(url);
      }
      reject(new Error('Failed to load image: ' + err));
    };

    img.src = url;
  });
}

/**
 * Applies sharpening convolution matrix to Canvas 2D Context
 */
function applySharpen(ctx: CanvasRenderingContext2D, width: number, height: number, amount: number) {
  if (amount <= 0) return;
  const factor = (amount / 100) * 0.5; // normalized strength
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const copy = new Uint8ClampedArray(data);

  // Kernel: [0 -1 0; -1 5 -1; 0 -1 0]
  const w = width;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = copy[((y - 1) * w + x) * 4 + c];
        const bottom = copy[((y + 1) * w + x) * 4 + c];
        const left = copy[(y * w + (x - 1)) * 4 + c];
        const right = copy[(y * w + (x + 1)) * 4 + c];
        const center = copy[idx + c];

        const val = center + factor * (5 * center - top - bottom - left - right);
        data[idx + c] = Math.min(255, Math.max(0, val));
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Applies warmth (color temperature adjust) & vignette
 */
function applyWarmthAndVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  warmth: number,
  vignette: number
) {
  if (warmth !== 0) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const rBoost = warmth > 0 ? warmth * 0.4 : 0;
    const bBoost = warmth < 0 ? Math.abs(warmth) * 0.4 : 0;

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, data[i] + rBoost));     // Red channel
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + bBoost)); // Blue channel
    }
    ctx.putImageData(imageData, 0, 0);
  }

  if (vignette > 0) {
    const radius = Math.max(width, height) * 0.75;
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      radius * (1 - vignette / 100),
      width / 2,
      height / 2,
      radius
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, `rgba(0,0,0,${(vignette / 100) * 0.8})`);

    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

/**
 * Renders watermark onto canvas
 */
async function drawWatermark(ctx: CanvasRenderingContext2D, width: number, height: number, wm: WatermarkOptions) {
  if (!wm.enabled) return;

  ctx.save();
  ctx.globalAlpha = wm.opacity;

  if (wm.type === 'text' && wm.text.trim()) {
    ctx.font = `bold ${wm.fontSize}px ${wm.fontFamily || 'sans-serif'}`;
    ctx.fillStyle = wm.color;
    ctx.textBaseline = 'middle';

    const metrics = ctx.measureText(wm.text);
    const textWidth = metrics.width;
    const textHeight = wm.fontSize;

    const margin = 20;

    if (wm.position === 'tile') {
      const stepX = textWidth + 80;
      const stepY = textHeight + 80;
      for (let x = 0; x < width + stepX; x += stepX) {
        for (let y = 0; y < height + stepY; y += stepY) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((wm.rotation * Math.PI) / 180);
          ctx.fillText(wm.text, 0, 0);
          ctx.restore();
        }
      }
    } else {
      let x = width / 2;
      let y = height / 2;

      if (wm.position === 'top-left') {
        x = margin + textWidth / 2;
        y = margin + textHeight / 2;
      } else if (wm.position === 'top-right') {
        x = width - margin - textWidth / 2;
        y = margin + textHeight / 2;
      } else if (wm.position === 'bottom-left') {
        x = margin + textWidth / 2;
        y = height - margin - textHeight / 2;
      } else if (wm.position === 'bottom-right') {
        x = width - margin - textWidth / 2;
        y = height - margin - textHeight / 2;
      }

      ctx.translate(x, y);
      ctx.rotate((wm.rotation * Math.PI) / 180);
      ctx.fillText(wm.text, -textWidth / 2, 0);
    }
  } else if (wm.type === 'image' && wm.imageSrc) {
    try {
      const logo = await loadImage(wm.imageSrc);
      const logoW = logo.width * wm.imageScale;
      const logoH = logo.height * wm.imageScale;
      const margin = 20;

      let x = (width - logoW) / 2;
      let y = (height - logoH) / 2;

      if (wm.position === 'top-left') {
        x = margin;
        y = margin;
      } else if (wm.position === 'top-right') {
        x = width - margin - logoW;
        y = margin;
      } else if (wm.position === 'bottom-left') {
        x = margin;
        y = height - margin - logoH;
      } else if (wm.position === 'bottom-right') {
        x = width - margin - logoW;
        y = height - margin - logoH;
      }

      ctx.translate(x + logoW / 2, y + logoH / 2);
      ctx.rotate((wm.rotation * Math.PI) / 180);
      ctx.drawImage(logo, -logoW / 2, -logoH / 2, logoW, logoH);
    } catch (e) {
      console.warn('Watermark logo failed to render:', e);
    }
  }

  ctx.restore();
}

/**
 * Main Image Processing Pipeline
 */
export async function processImage(
  source: HTMLImageElement | File | Blob | string,
  settings: ImageProcessSettings
): Promise<{ blob: Blob; width: number; height: number; url: string }> {
  const img = source instanceof HTMLImageElement ? source : await loadImage(source);

  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  // 1. Calculate Crop Box
  let cropX = 0;
  let cropY = 0;
  let cropW = origWidth;
  let cropH = origHeight;

  if (settings.crop) {
    cropX = Math.max(0, Math.min(origWidth, settings.crop.x));
    cropY = Math.max(0, Math.min(origHeight, settings.crop.y));
    cropW = Math.max(1, Math.min(origWidth - cropX, settings.crop.width));
    cropH = Math.max(1, Math.min(origHeight - cropY, settings.crop.height));
  } else if (settings.cropPreset && settings.cropPreset !== 'custom') {
    // Preset ratio center crop calculation
    let targetRatio = 1;
    if (settings.cropPreset === '1:1' || settings.cropPreset === 'circle') targetRatio = 1;
    else if (settings.cropPreset === '4:3') targetRatio = 4 / 3;
    else if (settings.cropPreset === '16:9') targetRatio = 16 / 9;
    else if (settings.cropPreset === '9:16') targetRatio = 9 / 16;
    else if (settings.cropPreset === '3:2') targetRatio = 3 / 2;
    else if (settings.cropPreset === '2:3') targetRatio = 2 / 3;
    else if (settings.cropPreset === '4:5') targetRatio = 4 / 5;

    const currentRatio = origWidth / origHeight;
    if (currentRatio > targetRatio) {
      cropH = origHeight;
      cropW = origHeight * targetRatio;
      cropX = (origWidth - cropW) / 2;
      cropY = 0;
    } else {
      cropW = origWidth;
      cropH = origWidth / targetRatio;
      cropX = 0;
      cropY = (origHeight - cropH) / 2;
    }
  }

  // 2. Prepare Intermediate Canvas for Rotation & Flip
  const rad = (settings.rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));

  const rotatedW = Math.round(cropW * cos + cropH * sin);
  const rotatedH = Math.round(cropW * sin + cropH * cos);

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotatedW;
  rotCanvas.height = rotatedH;
  const rotCtx = rotCanvas.getContext('2d')!;

  rotCtx.save();
  rotCtx.translate(rotatedW / 2, rotatedH / 2);
  rotCtx.rotate(rad);
  rotCtx.scale(settings.flipH ? -1 : 1, settings.flipV ? -1 : 1);

  // If circular crop, clip as circle
  if (settings.cropPreset === 'circle') {
    rotCtx.beginPath();
    rotCtx.arc(0, 0, Math.min(cropW, cropH) / 2, 0, Math.PI * 2);
    rotCtx.clip();
  }

  rotCtx.drawImage(
    img,
    cropX, cropY, cropW, cropH,
    -cropW / 2, -cropH / 2, cropW, cropH
  );
  rotCtx.restore();

  // 3. Calculate Final Output Dimensions after Resize settings
  let finalWidth = rotatedW;
  let finalHeight = rotatedH;

  const { resize } = settings;
  if (resize.mode === 'percentage') {
    const scale = Math.max(0.01, resize.percentage / 100);
    finalWidth = Math.round(rotatedW * scale);
    finalHeight = Math.round(rotatedH * scale);
  } else if (resize.mode === 'dimensions' && resize.width > 0 && resize.height > 0) {
    if (resize.lockAspectRatio) {
      const ratio = rotatedW / rotatedH;
      if (resize.fitMode === 'cover') {
        const targetRatio = resize.width / resize.height;
        if (ratio > targetRatio) {
          finalHeight = resize.height;
          finalWidth = Math.round(resize.height * ratio);
        } else {
          finalWidth = resize.width;
          finalHeight = Math.round(resize.width / ratio);
        }
      } else { // contain
        if (rotatedW / resize.width > rotatedH / resize.height) {
          finalWidth = resize.width;
          finalHeight = Math.round(resize.width / ratio);
        } else {
          finalHeight = resize.height;
          finalWidth = Math.round(resize.height * ratio);
        }
      }
    } else {
      finalWidth = resize.width;
      finalHeight = resize.height;
    }
  }

  finalWidth = Math.max(1, finalWidth);
  finalHeight = Math.max(1, finalHeight);

  // 4. Create Main Processing Canvas
  const outCanvas = document.createElement('canvas');
  outCanvas.width = finalWidth;
  outCanvas.height = finalHeight;
  const ctx = outCanvas.getContext('2d', { willReadFrequently: true })!;

  // Smooth image scaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Apply CSS Filters (Brightness, Contrast, Saturation, Hue-Rotate, Blur, Grayscale, Sepia, Invert)
  const { filters } = settings;
  const filterList: string[] = [];

  if (filters.brightness !== 100) filterList.push(`brightness(${filters.brightness}%)`);
  if (filters.contrast !== 100) filterList.push(`contrast(${filters.contrast}%)`);
  if (filters.saturation !== 100) filterList.push(`saturate(${filters.saturation}%)`);
  if (filters.hueRotate !== 0) filterList.push(`hue-rotate(${filters.hueRotate}deg)`);
  if (filters.blur > 0) filterList.push(`blur(${filters.blur}px)`);
  if (filters.grayscale > 0) filterList.push(`grayscale(${filters.grayscale}%)`);
  if (filters.sepia > 0) filterList.push(`sepia(${filters.sepia}%)`);
  if (filters.invert > 0) filterList.push(`invert(${filters.invert}%)`);

  if (filterList.length > 0) {
    ctx.filter = filterList.join(' ');
  }

  // Draw scaled image from rotated canvas
  ctx.drawImage(rotCanvas, 0, 0, finalWidth, finalHeight);

  // Reset filter for subsequent direct pixel manipulations
  ctx.filter = 'none';

  // 5. Apply Pixel-based Filter Enhancements (Sharpen, Warmth, Vignette)
  if (filters.sharpen > 0) {
    applySharpen(ctx, finalWidth, finalHeight, filters.sharpen);
  }

  applyWarmthAndVignette(ctx, finalWidth, finalHeight, filters.warmth, filters.vignette);

  // 6. Draw Watermark
  await drawWatermark(ctx, finalWidth, finalHeight, settings.watermark);

  // 7. Export to Blob according to requested Format & Quality
  let mimeType = 'image/jpeg';
  if (settings.format === 'png') mimeType = 'image/png';
  else if (settings.format === 'webp') mimeType = 'image/webp';
  else if (settings.format === 'bmp') mimeType = 'image/bmp';
  else if (settings.format === 'gif') mimeType = 'image/gif';
  else if (settings.format === 'jpeg') mimeType = 'image/jpeg';
  else if (settings.format === 'pdf') mimeType = 'image/jpeg'; // PDF uses JPEG canvas data

  const quality = settings.compression.quality;

  const blob = await new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else {
          // Fallback if browser doesn't support requested format toBlob
          outCanvas.toBlob(
            (fallbackBlob) => {
              if (fallbackBlob) resolve(fallbackBlob);
              else reject(new Error('Canvas export to Blob failed'));
            },
            'image/jpeg',
            quality
          );
        }
      },
      mimeType,
      quality
    );
  });

  const url = URL.createObjectURL(blob);
  return {
    blob,
    width: finalWidth,
    height: finalHeight,
    url,
  };
}

/**
 * Format bytes to readable string (e.g. 1.2 MB)
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (!bytes || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
