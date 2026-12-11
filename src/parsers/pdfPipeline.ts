import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';

export interface PdfPositionedCell {
  x: number;
  y: number;
  text: string;
}

export interface PdfReconstructedLine {
  page: number;
  y: number;
  text: string;
  cells: PdfPositionedCell[];
}

export interface PdfExtractionResult {
  pageCount: number;
  method: 'pdf-text' | 'pdf-ocr';
  confidence: number;
  rawText: string;
  lines: PdfReconstructedLine[];
  ocrFallbackUsed: boolean;
  warnings: string[];
}

export class PdfPipelineError extends Error {
  code: 'EMPTY_FILE' | 'INVALID_PDF' | 'CORRUPTED_PDF' | 'OCR_FAILED';
  constructor(code: PdfPipelineError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

let workerConfigured = false;
function ensurePdfWorker() {
  if (!workerConfigured && typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    workerConfigured = true;
  }
}

export function validatePdfHeader(bytes: Uint8Array): void {
  if (!bytes || bytes.length === 0) {
    throw new PdfPipelineError('EMPTY_FILE', 'Uploaded PDF file is empty (0 bytes).');
  }
  if (bytes.length > 30 * 1024 * 1024) {
    throw new PdfPipelineError('INVALID_PDF', 'Uploaded PDF exceeds maximum allowed size of 30 MB.');
  }
  const head = new TextDecoder('ascii').decode(bytes.subarray(0, Math.min(1024, bytes.length)));
  if (!head.includes('%PDF-')) {
    throw new PdfPipelineError('INVALID_PDF', 'Invalid PDF file: missing %PDF- signature header.');
  }
}

function reconstructLinesFromItems(
  pageNumber: number,
  items: Array<{ str?: string; transform?: number[]; width?: number }>
): PdfReconstructedLine[] {
  const positioned: PdfPositionedCell[] = [];
  for (const it of items) {
    const text = (it.str || '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const x = it.transform?.[4] ?? 0;
    const y = it.transform?.[5] ?? 0;
    positioned.push({ x, y, text });
  }

  // Sort top-to-bottom (higher PDF y first), then left-to-right
  positioned.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 4.5) return b.y - a.y;
    return a.x - b.x;
  });

  const grouped: PdfReconstructedLine[] = [];
  for (const cell of positioned) {
    const last = grouped[grouped.length - 1];
    if (last && Math.abs(last.y - cell.y) <= 4.5) {
      last.cells.push(cell);
    } else {
      grouped.push({ page: pageNumber, y: cell.y, text: '', cells: [cell] });
    }
  }

  for (const row of grouped) {
    row.cells.sort((a, b) => a.x - b.x);
    let lineText = '';
    let prevX = -1;
    for (const c of row.cells) {
      if (prevX >= 0) {
        const gap = c.x - prevX;
        lineText += gap > 22 ? '   ' : ' ';
      }
      lineText += c.text;
      prevX = c.x + c.text.length * 4.5;
    }
    row.text = lineText.trim();
  }

  return grouped.filter((r) => r.text.length > 0);
}

/**
 * Lightweight deterministic canvas preprocessing for scanned/noisy/low-contrast PDFs:
 * 1. Grayscale luminance conversion
 * 2. Contrast stretching (5th-95th percentile clamping)
 * 3. Otsu adaptive thresholding blend for crisp OCR edges
 */
export function preprocessCanvasForOcr(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const totalPixels = width * height;
  const grays = new Uint8Array(totalPixels);
  const hist = new Uint32Array(256);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    grays[p] = g;
    hist[g]++;
  }

  // Otsu threshold calculation
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0;
  let wB = 0;
  let maxVar = 0;
  let otsuThresh = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = totalPixels - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const varBetween = wB * wF * (mB - mF) * (mB - mF);
    if (varBetween > maxVar) {
      maxVar = varBetween;
      otsuThresh = t;
    }
  }

  // Stretch contrast + sharpen around Otsu threshold while preserving subtle anti-aliasing
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = grays[p];
    const v = g < otsuThresh - 12 ? 0 : g > otsuThresh + 18 ? 255 : Math.max(0, Math.min(255, Math.round((g - (otsuThresh - 12)) * (255 / 30))));
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export async function extractPdfContent(
  bytes: Uint8Array,
  onProgress?: (status: string) => void
): Promise<PdfExtractionResult> {
  validatePdfHeader(bytes);
  ensurePdfWorker();

  let pdfDoc: pdfjsLib.PDFDocumentProxy;
  try {
    const isBrowser = typeof window !== 'undefined';
    const task = pdfjsLib.getDocument({
      data: bytes.slice(),
      disableFontFace: !isBrowser,
      verbosity: 0,
    });
    pdfDoc = await task.promise;
  } catch (err) {
    throw new PdfPipelineError(
      'CORRUPTED_PDF',
      `Failed to open PDF document (${err instanceof Error ? err.message : 'corrupted or encrypted structure'}).`
    );
  }

  const numPages = pdfDoc.numPages;
  if (numPages === 0) {
    throw new PdfPipelineError('CORRUPTED_PDF', 'PDF document contains 0 pages.');
  }

  const warnings: string[] = [];
  const allLines: PdfReconstructedLine[] = [];
  onProgress?.(`Extracting PDF text layer (${numPages} page${numPages > 1 ? 's' : ''})...`);

  for (let p = 1; p <= numPages; p++) {
    const page = await pdfDoc.getPage(p);
    const textContent = await page.getTextContent();
    const lines = reconstructLinesFromItems(
      p,
      textContent.items as Array<{ str?: string; transform?: number[]; width?: number }>
    );
    allLines.push(...lines);
  }

  const rawTextLayer = allLines.map((l) => l.text).join('\n');
  const alphaCount = (rawTextLayer.match(/[A-Za-z0-9]/g) || []).length;

  // Text-layer PDF: return directly without triggering OCR
  if (alphaCount >= 40 && alphaCount / numPages >= 20) {
    return {
      pageCount: numPages,
      method: 'pdf-text',
      confidence: 0.96,
      rawText: rawTextLayer,
      lines: allLines,
      ocrFallbackUsed: false,
      warnings,
    };
  }

  // Scanned / Image-only PDF detected -> run OCR fallback
  if (typeof document === 'undefined') {
    warnings.push('Scanned/image-only PDF detected in headless Node context without DOM canvas; OCR requires browser/Playwright canvas.');
    return {
      pageCount: numPages,
      method: 'pdf-ocr',
      confidence: 0,
      rawText: rawTextLayer,
      lines: allLines,
      ocrFallbackUsed: true,
      warnings,
    };
  }

  warnings.push('Scanned or image-based PDF detected (no readable text layer). Running local OCR.');
  onProgress?.('Scanned PDF detected — initializing local OCR engine...');

  let worker;
  try {
    worker = await createWorker('eng', 1, {
      workerPath: '/vendor/tesseract/worker.min.js',
      corePath: '/vendor/tesseract/core',
      langPath: '/vendor/tesseract/lang',
      gzip: true,
    });
  } catch (err) {
    throw new PdfPipelineError(
      'OCR_FAILED',
      `Failed to initialize local Tesseract OCR worker: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  const ocrLines: PdfReconstructedLine[] = [];
  const pageTexts: string[] = [];
  let confSum = 0;

  try {
    for (let p = 1; p <= numPages; p++) {
      onProgress?.(`Running local OCR on page ${p} of ${numPages}...`);
      const page = await pdfDoc.getPage(p);
      const viewport = page.getViewport({ scale: 2.2 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport, canvas } as unknown as Parameters<typeof page.render>[0]).promise;
      preprocessCanvasForOcr(canvas);

      const res = await worker.recognize(canvas);
      const pageConf = res.data.confidence ?? 0;
      confSum += pageConf;
      const text = (res.data.text || '').trim();
      pageTexts.push(text);

      const split = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      split.forEach((lineText, idx) => {
        ocrLines.push({
          page: p,
          y: 1000 - idx * 14,
          text: lineText,
          cells: [{ x: 0, y: 1000 - idx * 14, text: lineText }],
        });
      });
    }
  } finally {
    await worker.terminate();
  }

  const avgConf = Math.max(0, Math.min(1, confSum / (numPages * 100)));
  if (avgConf < 0.6) {
    warnings.push(`Low OCR recognition confidence (${Math.round(avgConf * 100)}%). Please carefully review extracted fields.`);
  }

  return {
    pageCount: numPages,
    method: 'pdf-ocr',
    confidence: +avgConf.toFixed(2),
    rawText: pageTexts.join('\n'),
    lines: ocrLines,
    ocrFallbackUsed: true,
    warnings,
  };
}

