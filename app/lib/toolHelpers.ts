// File: app/lib/toolHelpers.ts
import { PDFDocument } from 'pdf-lib';

/**
 * 1. Formats bytes into human-readable KB or MB strings.
 */
export function formatKb(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * 2. Reads an image File object and returns raw bytes, width, and height via HTML Canvas.
 */
export function getImageBytesViaCanvas(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context creation failed'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas to Blob conversion failed'));
            return;
          }
          blob.arrayBuffer().then((buffer) => {
            resolve({
              bytes: new Uint8Array(buffer),
              width: img.width,
              height: img.height
            });
          });
        }, 'image/jpeg', 0.95);
      };
      img.onerror = (err) => reject(err);
      img.src = event.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * 3. Reusable helper to generate standard A4 / Letter PDF from image bytes using pdf-lib.
 */
export async function createStandardPdfFromImage(
  imgBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number,
  pageSize: 'A4' | 'Letter' | 'FitImage' = 'A4',
  orientation: 'portrait' | 'landscape' = 'portrait',
  margin: number = 20
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const embeddedImage = await pdfDoc.embedJpg(imgBytes);

  let pageWidth = 595.28; // A4 pt
  let pageHeight = 841.89;

  if (pageSize === 'Letter') {
    pageWidth = 612;
    pageHeight = 792;
  } else if (pageSize === 'FitImage') {
    pageWidth = imgWidth;
    pageHeight = imgHeight;
  }

  if (pageSize !== 'FitImage' && orientation === 'landscape') {
    const temp = pageWidth;
    pageWidth = pageHeight;
    pageHeight = temp;
  }

  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  if (pageSize === 'FitImage') {
    page.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: imgWidth,
      height: imgHeight,
    });
  } else {
    const usableWidth = pageWidth - (margin * 2);
    const usableHeight = pageHeight - (margin * 2);
    const imgDims = embeddedImage.scaleToFit(usableWidth, usableHeight);
    const x = margin + (usableWidth - imgDims.width) / 2;
    const y = margin + (usableHeight - imgDims.height) / 2;

    page.drawImage(embeddedImage, {
      x,
      y,
      width: imgDims.width,
      height: imgDims.height,
    });
  }

  return await pdfDoc.save();
}