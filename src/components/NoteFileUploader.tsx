import {
  AlertTriangle,
  FileImage,
  FileText,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { runImageOcr, runScannedPdfOcr } from '../lib/ocr';
import { cn, formatBytes } from '../lib/utils';
import type { SupportedLanguage } from '../types/notes';

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.txt'];

export interface ExtractedFilePayload {
  file: File;
  text: string;
  ocrConfidence?: number;
  sourceType: string;
}

interface NoteFileUploaderProps {
  language?: SupportedLanguage;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  selectedFile: File | null;
  onFileSelected: (file: File | null) => void;
  onExtractionError?: (message: string | null) => void;
}

export async function extractTextFromUploadedFile(
  file: File,
  language: SupportedLanguage,
  onProgress: (percent: number, label: string) => void
): Promise<ExtractedFilePayload> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.txt')) {
    onProgress(50, 'Reading text file...');
    const text = (await file.text()).trim();
    onProgress(100, 'Text loaded');
    return { file, text, sourceType: 'txt' };
  }

  if (
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png')
  ) {
    onProgress(10, `Initializing ${language} Tesseract OCR...`);
    const ocr = await runImageOcr(
      file,
      (pct, stage) => {
        onProgress(Math.min(95, Math.max(15, pct)), `${stage} (${pct}%)`);
      },
      language
    );
    return {
      file,
      text: ocr.text,
      ocrConfidence: ocr.confidence,
      sourceType: 'image-ocr',
    };
  }

  if (lowerName.endsWith('.pdf')) {
    onProgress(25, 'Extracting text from PDF...');
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read PDF file.'));
      reader.readAsDataURL(file);
    });

    const pdfRes = await fetch('/api/extract-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, base64Data }),
    });
    const pdfData = await pdfRes.json().catch(() => ({}));
    if (!pdfRes.ok) {
      throw new Error(pdfData.error || 'Failed to read PDF file.');
    }

    if (
      pdfData.isScannedWarning ||
      !pdfData.text ||
      pdfData.text.trim().length < 40
    ) {
      onProgress(40, 'PDF appears scanned — running browser OCR...');
      const scanned = await runScannedPdfOcr(
        file,
        (pct, stage) => {
          onProgress(Math.min(95, 40 + Math.round(pct * 0.55)), stage);
        },
        language
      );
      return {
        file,
        text: scanned.text,
        ocrConfidence: scanned.confidence,
        sourceType: 'scanned-pdf-ocr',
      };
    }

    onProgress(100, 'PDF text extracted');
    return {
      file,
      text: pdfData.text,
      sourceType: 'pdf',
    };
  }

  throw new Error('Unsupported file type.');
}

export function NoteFileUploader({
  disabled = false,
  label = 'Drag and drop your file here, or click to browse',
  helperText = 'Supported formats: PDF, JPG, JPEG, PNG, TXT · Max size 10 MB',
  selectedFile,
  onFileSelected,
  onExtractionError,
}: NoteFileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    if (!selectedFile) {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
      setTextPreview(null);
    }
  }, [selectedFile]);

  const validateAndLoad = async (file: File) => {
    setLocalError(null);
    onExtractionError?.(null);

    const lower = file.name.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
      const msg =
        'Unsupported file format. Please upload a PDF, JPG, JPEG, PNG, or TXT file.';
      setLocalError(msg);
      onExtractionError?.(msg);
      return;
    }

    if (file.size === 0) {
      const msg = 'The selected file is empty.';
      setLocalError(msg);
      onExtractionError?.(msg);
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      const msg = `File is too large (${formatBytes(file.size)}). Maximum allowed size is 10 MB.`;
      setLocalError(msg);
      onExtractionError?.(msg);
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    setTextPreview(null);
    onFileSelected(file);

    if (
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png')
    ) {
      setImagePreviewUrl(URL.createObjectURL(file));
    } else if (lower.endsWith('.txt')) {
      try {
        const content = await file.text();
        setTextPreview(content);
      } catch {
        setLocalError('Could not read the text file.');
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void validateAndLoad(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void validateAndLoad(file);
  };

  const clearFile = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl(null);
    setTextPreview(null);
    setLocalError(null);
    onExtractionError?.(null);
    onFileSelected(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors cursor-pointer',
          isDragging
            ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
            : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B1120] dark:hover:border-indigo-500/70',
          disabled && 'pointer-events-none opacity-60'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.txt"
          onChange={handleFileChange}
          className="hidden"
        />
        <Upload className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
        <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {label}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {helperText}
        </p>
      </div>

      {localError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}

      {selectedFile && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B1120]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {imagePreviewUrl ? (
                <FileImage className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <FileText className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              )}
              <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedFile.name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {formatBytes(selectedFile.size)}
              </span>
              {!disabled && (
                <button
                  type="button"
                  onClick={clearFile}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {imagePreviewUrl && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
              <img
                src={imagePreviewUrl}
                alt="Uploaded file preview"
                className="max-h-72 w-full object-contain"
              />
            </div>
          )}

          {textPreview !== null && (
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-sans text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
              {textPreview.slice(0, 2500)}
              {textPreview.length > 2500 ? '\n…(preview truncated)' : ''}
            </pre>
          )}

          {selectedFile.name.toLowerCase().endsWith('.pdf') && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              PDF ready for text extraction (supports digital PDFs and scanned
              handwritten PDFs up to the first 3 pages).
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function ExtractionProgressBar({
  label,
  percent,
}: {
  label: string;
  percent: number;
}) {
  return (
    <div className="space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
      <div className="flex items-center justify-between gap-3 text-sm font-medium text-indigo-900 dark:text-indigo-200">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          {label}
        </span>
        <span className="font-mono text-xs tabular-nums">{percent}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-200/70 dark:bg-indigo-950">
        <div
          className="h-full bg-indigo-600 transition-all duration-200 dark:bg-indigo-400"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
