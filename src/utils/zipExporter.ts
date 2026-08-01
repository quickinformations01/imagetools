import JSZip from 'jszip';
import { ImageItem, ImageProcessSettings } from '../types';
import { processImage } from './imageProcessor';

/**
 * Packs multiple processed images into a downloadable ZIP archive
 */
export async function generateZipFromImages(
  items: ImageItem[],
  globalSettings: ImageProcessSettings,
  onProgress?: (completed: number, total: number) => void
): Promise<Blob> {
  const zip = new JSZip();
  const total = items.length;

  for (let i = 0; i < total; i++) {
    const item = items[i];
    const settings = { ...globalSettings, ...item.customSettings };
    
    // Process image
    const processed = await processImage(item.file, settings);

    // Get clean file extension from format
    let ext: string = settings.format;
    if (ext === 'jpeg') ext = 'jpg';

    // Form base file name without original extension
    const nameWithoutExt = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const fileName = `${nameWithoutExt}_edited.${ext}`;

    // Add arrayBuffer to ZIP
    const arrayBuffer = await processed.blob.arrayBuffer();
    zip.file(fileName, arrayBuffer);

    URL.revokeObjectURL(processed.url);
    if (onProgress) onProgress(i + 1, total);
  }

  return await zip.generateAsync({ type: 'blob' });
}
