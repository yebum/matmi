import { preprocessForOcr, type PreprocessMode } from '../../features/ocrPreprocess';

export type OCRResult = { rawText: string; confidence?: number };
export type OCRProgress = { stage: 'loading' | 'recognizing'; progress: number };
export interface OCRService { extractText(image: File, onProgress?: (progress: OCRProgress) => void): Promise<OCRResult> }

// Two clean-ups of the same photo, read separately and merged: contrast/invert keeps clean prints sharp,
// adaptive thresholding rescues unevenly lit phone photos (see tests/ocr-benchmark.json).
const passes: PreprocessMode[] = ['contrast', 'adaptive'];

async function cleanedCanvases(image: File): Promise<HTMLCanvasElement[] | null> {
  try {
    const bitmap = await createImageBitmap(image);
    const canvases = passes.map(mode => {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('Canvas unavailable');
      context.drawImage(bitmap, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      preprocessForOcr(pixels.data, canvas.width, canvas.height, mode);
      context.putImageData(pixels, 0, 0);
      return canvas;
    });
    bitmap.close();
    return canvases;
  } catch {
    return null; // Fall back to the original file when the browser cannot decode it into a canvas.
  }
}

export class BrowserTesseractOCR implements OCRService {
  async extractText(image: File, onProgress?: (progress: OCRProgress) => void): Promise<OCRResult> {
    if (typeof window === 'undefined') throw new Error('Browser OCR is unavailable here.');
    const { createWorker } = await import('tesseract.js');
    onProgress?.({ stage: 'loading', progress: 0 });
    const worker = await createWorker(['eng', 'vie', 'kor', 'tha'], 1, {
      logger: event => onProgress?.({ stage: event.status === 'recognizing text' ? 'recognizing' : 'loading', progress: event.progress }),
    });
    try {
      const inputs = (await cleanedCanvases(image)) ?? [image];
      const texts: string[] = [];
      let confidence = 0;
      for (const input of inputs) {
        const result = await worker.recognize(input);
        texts.push(result.data.text);
        confidence = Math.max(confidence, result.data.confidence);
      }
      return { rawText: texts.join('\n'), confidence };
    } finally {
      await worker.terminate();
    }
  }
}

export const ocrService: OCRService = new BrowserTesseractOCR();
