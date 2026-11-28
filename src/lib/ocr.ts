import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import type { SupportedLanguage } from '../types/notes';

// Point PDF.js worker to the bundled module worker for scanned-PDF OCR fallback
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface OcrResult {
  text: string;
  confidence: number;
}

function getTesseractLangs(language: SupportedLanguage = 'English'): string[] {
  if (language === 'Hindi') return ['eng', 'hin'];
  if (language === 'Marathi') return ['eng', 'mar'];
  return ['eng'];
}

export async function runImageOcr(
  imageSource: File | string,
  onProgress?: (percent: number, stage: string) => void,
  language: SupportedLanguage = 'English'
): Promise<OcrResult> {
  const langs = getTesseractLangs(language);
  const worker = await createWorker(langs, 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        onProgress?.(
          Math.round(m.progress * 100),
          `Reading ${language} handwritten or printed text`
        );
      } else if (m.status) {
        onProgress?.(10, `Preparing ${language} OCR (${m.status})`);
      }
    },
  });

  try {
    const { data } = await worker.recognize(imageSource);
    const text = (data.text ?? '').trim();
    const confidence = typeof data.confidence === 'number' ? data.confidence : 0;
    return { text, confidence };
  } finally {
    await worker.terminate();
  }
}

export async function runScannedPdfOcr(
  file: File,
  onProgress?: (percent: number, stage: string) => void,
  language: SupportedLanguage = 'English'
): Promise<OcrResult> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
  const maxPages = Math.min(pdf.numPages, 3);
  const worker = await createWorker(getTesseractLangs(language));

  const pageTexts: string[] = [];
  let confidenceSum = 0;

  try {
    for (let i = 1; i <= maxPages; i++) {
      onProgress?.(
        Math.round(((i - 1) / maxPages) * 100),
        `Running ${language} OCR on scanned PDF page ${i} of ${maxPages}`
      );
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.8 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) continue;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport, canvas }).promise;
      const dataUrl = canvas.toDataURL('image/png');
      const { data } = await worker.recognize(dataUrl);
      if (data.text?.trim()) {
        pageTexts.push(`[Page ${i}]\n${data.text.trim()}`);
        confidenceSum += data.confidence ?? 0;
      }
    }

    onProgress?.(100, 'Finished OCR on scanned PDF');
    return {
      text: pageTexts.join('\n\n').trim(),
      confidence: pageTexts.length > 0 ? confidenceSum / pageTexts.length : 0,
    };
  } finally {
    await worker.terminate();
    await pdf.cleanup();
  }
}
