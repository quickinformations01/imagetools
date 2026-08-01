import { jsPDF } from 'jspdf';
import { ImageItem, ImageProcessSettings } from '../types';
import { processImage } from './imageProcessor';

export interface PdfExportOptions {
  pageSize?: 'a4' | 'letter' | 'auto';
  orientation?: 'portrait' | 'landscape' | 'auto';
  margin?: number; // mm
  title?: string;
}

/**
 * Generates a PDF file containing one or more processed images
 */
export async function generatePdfFromImages(
  items: ImageItem[],
  globalSettings: ImageProcessSettings,
  options: PdfExportOptions = {}
): Promise<Blob> {
  const margin = options.margin ?? 10; // 10mm margin
  let doc: jsPDF | null = null;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const settings = { ...globalSettings, ...item.customSettings };

    // Process image to high quality canvas JPEG
    const result = await processImage(item.file, {
      ...settings,
      format: 'jpeg',
    });

    // Create Image to get dimensions
    const img = new Image();
    img.src = result.url;
    await new Promise((res) => (img.onload = res));

    const imgWidthPx = result.width;
    const imgHeightPx = result.height;
    const aspectRatio = imgWidthPx / imgHeightPx;

    let pdfWidthMm = 210; // A4 width mm
    let pdfHeightMm = 297; // A4 height mm
    let orientation: 'portrait' | 'landscape' = 'portrait';

    if (options.pageSize === 'auto') {
      // Auto match page size to image dimensions (conversion at 72dpi to mm: 1 px = 0.264583 mm)
      pdfWidthMm = imgWidthPx * 0.264583 + margin * 2;
      pdfHeightMm = imgHeightPx * 0.264583 + margin * 2;
      orientation = pdfWidthMm > pdfHeightMm ? 'landscape' : 'portrait';
    } else if (options.orientation === 'landscape' || (options.orientation === 'auto' && aspectRatio > 1)) {
      orientation = 'landscape';
      pdfWidthMm = 297;
      pdfHeightMm = 210;
    }

    if (i === 0) {
      doc = new jsPDF({
        orientation,
        unit: 'mm',
        format: options.pageSize === 'auto' ? [pdfWidthMm, pdfHeightMm] : (options.pageSize || 'a4'),
      });
    } else if (doc) {
      doc.addPage(
        options.pageSize === 'auto' ? [pdfWidthMm, pdfHeightMm] : (options.pageSize || 'a4'),
        orientation
      );
    }

    if (!doc) continue;

    const availableW = pdfWidthMm - margin * 2;
    const availableH = pdfHeightMm - margin * 2;

    let renderW = availableW;
    let renderH = availableW / aspectRatio;

    if (renderH > availableH) {
      renderH = availableH;
      renderW = availableH * aspectRatio;
    }

    const xPos = margin + (availableW - renderW) / 2;
    const yPos = margin + (availableH - renderH) / 2;

    doc.addImage(result.url, 'JPEG', xPos, yPos, renderW, renderH);
    URL.revokeObjectURL(result.url);
  }

  if (!doc) {
    throw new Error('No images selected for PDF export');
  }

  return doc.output('blob');
}
