import * as XLSX from 'xlsx';
import {
  IndentImportLineItem,
  IndentStageAvailability,
  ProductSKU,
  StoreInfo,
} from '../data/types';
import { normalizeDateToIso } from './icdcParser';
import { extractPdfContent } from './pdfPipeline';
import { matchCatalogProduct, parsePackInfo, ProductMatchResult } from './productMatcher';

export type IndentFileFormat = 'xlsx' | 'xls' | 'csv' | 'pdf';

export class IndentParseError extends Error {
  code: 'EMPTY_FILE' | 'UNSUPPORTED_FORMAT' | 'CORRUPTED_FILE' | 'NO_ROWS_FOUND';
  constructor(code: IndentParseError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

export interface ParsedIndentMetadata {
  indentNo: string | null;
  indentDate: string | null;
  outletCode: string | null;
  storeName: string | null;
  storeId: string | null;
}

export interface ParsedIndentLine extends IndentImportLineItem {
  matchReason: string;
  candidates: ProductMatchResult['candidates'];
  warnings: string[];
  rawText: string;
}

export interface IndentValidationSummary {
  errors: string[];
  warnings: string[];
  unknownCount: number;
  ambiguousCount: number;
  missingQuantityCount: number;
  discrepancyCount: number;
  totalOrderedCases: number;
  totalOrderedBottles: number;
  totalOrderedUnits: number;
  stageAvailability: IndentStageAvailability;
}

export interface IndentParseReport {
  format: IndentFileFormat;
  extractionMethod: 'xlsx-sheet' | 'xls-sheet' | 'csv-table' | 'pdf-text' | 'pdf-ocr';
  confidence: number;
  metadata: ParsedIndentMetadata;
  items: ParsedIndentLine[];
  validation: IndentValidationSummary;
  rawText: string;
  sheetName?: string;
}

const HEADER_SYNONYMS: Record<string, RegExp[]> = {
  slNo: [/^(?:s\.?\s*no|sl\.?\s*no|sr\.?\s*no|#)$/i],
  brandNo: [/\b(?:brand\s*(?:no|code|id)|item\s*code|sku\s*code|product\s*code)\b/i],
  brandName: [/\b(?:brand\s*name|item\s*name|product\s*name|description|particulars|brand)\b/i],
  packSize: [/\b(?:pack\s*size|pack\s*type|size|ml|capacity|uom|pack)\b/i],
  mrp: [/\b(?:mrp|unit\s*mrp|retail\s*price|rate)\b/i],
  orderedCases: [/\b(?:ordered\s*cases|indent\s*cases|req(?:uested)?\s*cases|ind\.?\s*cs|cases|cs)\b/i],
  orderedBottles: [/\b(?:ordered\s*b(?:o)?tl(?:e)?s?|indent\s*b(?:o)?tl(?:e)?s?|loose\s*b(?:o)?tl(?:e)?s?|bottles|btls)\b/i],
  totalOrderedQty: [/\b(?:total\s*(?:ordered\s*)?(?:qty|quantity|bottles|btls|units)|ordered\s*qty|indent\s*qty)\b/i],
  approvedCases: [/\b(?:approved\s*cases|sanctioned\s*cases|app\.?\s*cs)\b/i],
  approvedBottles: [/\b(?:approved\s*b(?:o)?tl(?:e)?s?|sanctioned\s*b(?:o)?tl(?:e)?s?|app\.?\s*btls)\b/i],
  dispatchedCases: [/\b(?:dispatched\s*cases|issued\s*cases|disp\.?\s*cs)\b/i],
  dispatchedBottles: [/\b(?:dispatched\s*b(?:o)?tl(?:e)?s?|issued\s*b(?:o)?tl(?:e)?s?|disp\.?\s*btls)\b/i],
  receivedCases: [/\b(?:received\s*cases|rec\.?\s*cs)\b/i],
  receivedBottles: [/\b(?:received\s*b(?:o)?tl(?:e)?s?|rec\.?\s*btls)\b/i],
};

export function detectIndentFormat(fileName: string, bytes: Uint8Array): IndentFileFormat {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.xlsx')) return 'xlsx';
  if (lower.endsWith('.xls')) return 'xls';
  if (lower.endsWith('.csv')) return 'csv';
  if (lower.endsWith('.pdf')) return 'pdf';

  // Magic-byte fallback if extension is omitted
  if (bytes.length >= 4) {
    const ascii = new TextDecoder('ascii').decode(bytes.subarray(0, 5));
    if (ascii.startsWith('%PDF-')) return 'pdf';
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) return 'xlsx'; // PK zip
    if (bytes[0] === 0xd0 && bytes[1] === 0xcf) return 'xls'; // OLE2
  }
  throw new IndentParseError(
    'UNSUPPORTED_FORMAT',
    `Unsupported file format "${fileName}". Expected PDF, XLS, XLSX, or CSV.`
  );
}

function parseOptionalInt(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return Number.isFinite(val) ? Math.round(val) : null;
  const s = String(val).replace(/,/g, '').trim();
  if (!s || /^(-|--|na|n\/a|nil|null)$/i.test(s)) return null;
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
  const num = Number(s);
  return Number.isFinite(num) ? Math.round(num) : null;
}

function parseOptionalNumber(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return Number.isFinite(val) ? +val.toFixed(2) : null;
  const s = String(val).replace(/,/g, '').replace(/(?:₹|\bRs\.?|\s)/gi, '').trim();
  if (!s || /^(-|--|na|n\/a|nil|null)$/i.test(s)) return null;
  const num = Number(s);
  return Number.isFinite(num) ? +num.toFixed(2) : null;
}

function parseCellDate(val: unknown): string | null {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof val === 'number' && val > 25000 && val < 70000) {
    // Excel date serial
    const utc = new Date(Math.round((val - 25569) * 86400 * 1000));
    if (!Number.isNaN(utc.getTime())) {
      return utc.toISOString().slice(0, 10);
    }
  }
  return normalizeDateToIso(String(val ?? ''));
}

function parseCsvMatrix(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function matchStoreFromMeta(
  outletCode: string | null,
  storeName: string | null,
  stores: StoreInfo[]
): StoreInfo | null {
  const code = (outletCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const name = (storeName || '').toUpperCase().trim();
  for (const s of stores) {
    if (code && (s.code.toUpperCase() === code || s.id.toUpperCase() === code)) return s;
    if (name && (s.name.toUpperCase() === name || s.name.toUpperCase().includes(name) || name.includes(s.name.toUpperCase()))) {
      return s;
    }
  }
  return null;
}

function extractIndentMetadataFromText(text: string, stores: StoreInfo[]): ParsedIndentMetadata {
  const indentNoMatch = text.match(
    /\b(?:Indent\s*(?:No|Number|ID|Ref)\s*[:#-]?\s*([A-Z0-9\/_-]{4,28})|(IND[-/][A-Z0-9\/_-]{3,24}))\b/i
  );
  const indentNo = indentNoMatch ? (indentNoMatch[1] || indentNoMatch[2] || '').trim() : null;

  const dateMatch = text.match(
    /\b(?:Indent\s*Date|Order\s*Date|Date)\s*[:-]?\s*(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/\s][A-Za-z]{3,4}[-/\s]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/i
  );
  const indentDate = dateMatch ? normalizeDateToIso(dateMatch[1]) : normalizeDateToIso(text);

  const outletCodeMatch = text.match(
    /\b(?:Outlet\s*Code|Shop\s*Code|Retailer\s*Code|Licensee\s*Code|Depot\s*Code)\s*[:-]?\s*([A-Z0-9]{4,16})\b/i
  );
  let outletCode = outletCodeMatch ? outletCodeMatch[1].trim() : null;
  if (!outletCode) {
    for (const s of stores) {
      if (new RegExp(`\\b${s.code}\\b`, 'i').test(text)) {
        outletCode = s.code;
        break;
      }
    }
  }

  const storeNameMatch = text.match(
    /\b(?:Outlet\s*Name|Shop\s*Name|Retailer\s*Name|Store\s*Name|Store)\s*[:-]?\s*([A-Za-z0-9 &.'()-]{3,50})/i
  );
  let storeName = storeNameMatch ? storeNameMatch[1].split(/\r?\n|\s{2,}/)[0].trim() : null;
  const matchedStore = matchStoreFromMeta(outletCode, storeName, stores);
  if (matchedStore && !storeName) storeName = matchedStore.name;
  if (matchedStore && !outletCode) outletCode = matchedStore.code;

  return {
    indentNo: indentNo || null,
    indentDate: indentDate || null,
    outletCode: outletCode || null,
    storeName: storeName || matchedStore?.name || null,
    storeId: matchedStore?.id || null,
  };
}

function mapColumns(headerRow: string[]): Record<string, number> {
  const colMap: Record<string, number> = {};
  headerRow.forEach((cell, idx) => {
    const label = String(cell || '').replace(/\s+/g, ' ').trim();
    if (!label) return;
    for (const [key, patterns] of Object.entries(HEADER_SYNONYMS)) {
      if (colMap[key] !== undefined) continue;
      if (patterns.some((re) => re.test(label))) {
        colMap[key] = idx;
      }
    }
  });
  return colMap;
}

function findHeaderRow(rows: unknown[][]): { headerIdx: number; colMap: Record<string, number> } | null {
  let bestIdx = -1;
  let bestScore = 0;
  let bestMap: Record<string, number> = {};

  const scanLimit = Math.min(rows.length, 30);
  for (let i = 0; i < scanLimit; i++) {
    const row = (rows[i] || []).map((c) => String(c ?? '').trim());
    const colMap = mapColumns(row);
    const keys = Object.keys(colMap);
    const hasIdentity = colMap.brandNo !== undefined || colMap.brandName !== undefined;
    const hasQtyOrPack =
      colMap.orderedCases !== undefined ||
      colMap.orderedBottles !== undefined ||
      colMap.totalOrderedQty !== undefined ||
      colMap.packSize !== undefined;
    const score = keys.length + (hasIdentity ? 2 : 0) + (hasQtyOrPack ? 2 : 0);
    if (hasIdentity && keys.length >= 3 && score > bestScore) {
      bestScore = score;
      bestIdx = i;
      bestMap = colMap;
    }
  }

  return bestIdx >= 0 ? { headerIdx: bestIdx, colMap: bestMap } : null;
}

function buildIndentItem(
  idx: number,
  raw: {
    brandNo: string;
    brandName: string;
    packRaw: string;
    mrp: number | null;
    orderedCases: number | null;
    orderedBottles: number | null;
    totalOrderedQty: number | null;
    approvedCases: number | null;
    approvedBottles: number | null;
    dispatchedCases: number | null;
    dispatchedBottles: number | null;
    receivedCases: number | null;
    receivedBottles: number | null;
    rawText: string;
  },
  catalogue: ProductSKU[]
): ParsedIndentLine {
  const packInfo = parsePackInfo(raw.packRaw);
  const match = matchCatalogProduct(
    {
      brandNo: raw.brandNo,
      brandName: raw.brandName,
      packRaw: raw.packRaw,
      mrp: raw.mrp,
    },
    catalogue
  );

  const matched = match.matchedProduct;
  const packQty = packInfo.packQty ?? matched?.packQty ?? null;
  const packSize = raw.packRaw || (matched ? matched.sizeMl : packInfo.sizeMl || '');

  const warnings: string[] = [];
  if (match.matchType === 'UNKNOWN') {
    warnings.push(`Unknown product (${raw.brandNo || 'no code'} / ${raw.brandName || 'unnamed'})`);
  } else if (match.matchType === 'AMBIGUOUS') {
    warnings.push(match.reason);
  }

  const orderedCases = raw.orderedCases;
  const orderedBottles = raw.orderedBottles;
  let totalOrderedQty = raw.totalOrderedQty;

  if (orderedCases === null && orderedBottles === null && totalOrderedQty === null) {
    warnings.push('Missing ordered quantity (cases and bottles unavailable).');
  } else if (totalOrderedQty === null && packQty !== null) {
    totalOrderedQty = (orderedCases ?? 0) * packQty + (orderedBottles ?? 0);
  } else if (
    totalOrderedQty !== null &&
    packQty !== null &&
    (orderedCases !== null || orderedBottles !== null)
  ) {
    const computed = (orderedCases ?? 0) * packQty + (orderedBottles ?? 0);
    if (computed !== totalOrderedQty) {
      warnings.push(
        `Ordered qty discrepancy: cases/btls compute to ${computed}, document shows ${totalOrderedQty}.`
      );
    }
  }

  if ((orderedCases !== null && orderedCases < 0) || (orderedBottles !== null && orderedBottles < 0)) {
    warnings.push('Negative ordered quantity detected.');
  }

  return {
    id: `ind-line-${idx + 1}-${Math.random().toString(36).slice(2, 6)}`,
    lineNo: idx + 1,
    brandNo: raw.brandNo,
    brandName: raw.brandName,
    matchedProductId: match.matchedProductId,
    matchType: match.matchType,
    matchConfidence: match.confidence,
    packSize: packSize || null,
    packQty,
    mrp: raw.mrp ?? matched?.mrp ?? null,
    orderedCases,
    orderedBottles,
    totalOrderedQty,
    approvedCases: raw.approvedCases,
    approvedBottles: raw.approvedBottles,
    dispatchedCases: raw.dispatchedCases,
    dispatchedBottles: raw.dispatchedBottles,
    receivedCases: raw.receivedCases,
    receivedBottles: raw.receivedBottles,
    userCorrected: false,
    matchReason: match.reason,
    candidates: match.candidates,
    warnings,
    rawText: raw.rawText,
  };
}

function finalizeIndentReport(
  format: IndentFileFormat,
  extractionMethod: IndentParseReport['extractionMethod'],
  confidence: number,
  metadata: ParsedIndentMetadata,
  items: ParsedIndentLine[],
  rawText: string,
  extraWarnings: string[],
  sheetName?: string
): IndentParseReport {
  const errors: string[] = [];
  const warnings: string[] = [...extraWarnings];

  if (!metadata.indentNo) {
    warnings.push('Indent number was not detected automatically — please enter or confirm before import.');
  }
  if (!metadata.indentDate) {
    warnings.push('Indent date was not detected automatically — please select before import.');
  }
  if (!metadata.storeId) {
    warnings.push('Outlet / store could not be matched automatically — please select the target outlet.');
  }

  if (items.length === 0) {
    errors.push('No product rows could be extracted from the uploaded indent document.');
  }

  let unknownCount = 0;
  let ambiguousCount = 0;
  let missingQuantityCount = 0;
  let discrepancyCount = 0;
  let totalOrderedCases = 0;
  let totalOrderedBottles = 0;
  let totalOrderedUnits = 0;

  let approvedPresent = false;
  let dispatchedPresent = false;
  let receivedPresent = false;

  for (const it of items) {
    if (it.matchType === 'UNKNOWN') unknownCount++;
    if (it.matchType === 'AMBIGUOUS') ambiguousCount++;
    if (it.orderedCases === null && it.orderedBottles === null && it.totalOrderedQty === null) {
      missingQuantityCount++;
    }
    if (it.warnings.some((w) => w.includes('discrepancy') || w.includes('Negative'))) {
      discrepancyCount++;
    }
    totalOrderedCases += it.orderedCases ?? 0;
    totalOrderedBottles += it.orderedBottles ?? 0;
    totalOrderedUnits += it.totalOrderedQty ?? 0;

    if (it.approvedCases !== null || it.approvedBottles !== null) approvedPresent = true;
    if (it.dispatchedCases !== null || it.dispatchedBottles !== null) dispatchedPresent = true;
    if (it.receivedCases !== null || it.receivedBottles !== null) receivedPresent = true;
  }

  if (unknownCount > 0) warnings.push(`${unknownCount} unknown product row(s) require manual catalogue mapping.`);
  if (ambiguousCount > 0) warnings.push(`${ambiguousCount} ambiguous pack/brand row(s) require manual selection.`);
  if (missingQuantityCount > 0) warnings.push(`${missingQuantityCount} row(s) have missing ordered quantities.`);
  if (discrepancyCount > 0) warnings.push(`${discrepancyCount} row(s) have quantity calculation discrepancies.`);

  return {
    format,
    extractionMethod,
    confidence,
    metadata,
    items,
    validation: {
      errors,
      warnings,
      unknownCount,
      ambiguousCount,
      missingQuantityCount,
      discrepancyCount,
      totalOrderedCases,
      totalOrderedBottles,
      totalOrderedUnits,
      stageAvailability: {
        approved: approvedPresent ? 'AVAILABLE' : 'UNAVAILABLE',
        dispatched: dispatchedPresent ? 'AVAILABLE' : 'UNAVAILABLE',
        received: receivedPresent ? 'AVAILABLE' : 'UNAVAILABLE',
      },
    },
    rawText,
    sheetName,
  };
}

function parseTabularRows(
  rows: unknown[][],
  catalogue: ProductSKU[],
  stores: StoreInfo[],
  format: IndentFileFormat,
  extractionMethod: IndentParseReport['extractionMethod'],
  sheetName?: string
): IndentParseReport {
  const headerFound = findHeaderRow(rows);
  if (!headerFound) {
    throw new IndentParseError(
      'NO_ROWS_FOUND',
      'Could not locate a valid APSBCL indent table header row (expected Brand No/Name and Pack/Ordered quantity columns).'
    );
  }

  const { headerIdx, colMap } = headerFound;

  // Scan rows above header (and any key-value pairs) for metadata
  const preHeaderText = rows
    .slice(0, headerIdx)
    .map((r) => r.map((c) => String(c ?? '').trim()).filter(Boolean).join(': '))
    .join('\n');

  const rawTextAll = rows
    .map((r) => r.map((c) => String(c ?? '').trim()).filter(Boolean).join(' | '))
    .join('\n');

  const metadata = extractIndentMetadataFromText(preHeaderText || rawTextAll, stores);

  // Check if any pre-header cell had a real Date object next to "Date"
  if (!metadata.indentDate) {
    for (let r = 0; r < headerIdx; r++) {
      const row = rows[r] || [];
      for (let c = 0; c < row.length - 1; c++) {
        if (/date/i.test(String(row[c] ?? ''))) {
          const d = parseCellDate(row[c + 1]);
          if (d) {
            metadata.indentDate = d;
            break;
          }
        }
      }
      if (metadata.indentDate) break;
    }
  }

  const items: ParsedIndentLine[] = [];
  const extraWarnings: string[] = [];
  let footerTotalCases: number | null = null;
  let footerTotalBottles: number | null = null;

  for (let r = headerIdx + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const nonEmpty = row.map((c) => String(c ?? '').trim()).filter(Boolean);
    if (nonEmpty.length === 0) continue;

    const joined = nonEmpty.join(' ');
    if (/^(?:grand\s+)?total\b/i.test(joined) || /\bgrand\s+total\b/i.test(joined)) {
      if (colMap.orderedCases !== undefined) footerTotalCases = parseOptionalInt(row[colMap.orderedCases]);
      if (colMap.orderedBottles !== undefined) footerTotalBottles = parseOptionalInt(row[colMap.orderedBottles]);
      continue;
    }
    if (/^(?:prepared|checked|approved|signature|generated)\b/i.test(joined)) continue;

    const brandNo = colMap.brandNo !== undefined ? String(row[colMap.brandNo] ?? '').trim() : '';
    const brandName = colMap.brandName !== undefined ? String(row[colMap.brandName] ?? '').trim() : '';
    const packRaw = colMap.packSize !== undefined ? String(row[colMap.packSize] ?? '').trim() : '';

    if (!brandNo && !brandName) continue;

    const item = buildIndentItem(
      items.length,
      {
        brandNo,
        brandName,
        packRaw,
        mrp: colMap.mrp !== undefined ? parseOptionalNumber(row[colMap.mrp]) : null,
        orderedCases: colMap.orderedCases !== undefined ? parseOptionalInt(row[colMap.orderedCases]) : null,
        orderedBottles: colMap.orderedBottles !== undefined ? parseOptionalInt(row[colMap.orderedBottles]) : null,
        totalOrderedQty: colMap.totalOrderedQty !== undefined ? parseOptionalInt(row[colMap.totalOrderedQty]) : null,
        approvedCases: colMap.approvedCases !== undefined ? parseOptionalInt(row[colMap.approvedCases]) : null,
        approvedBottles: colMap.approvedBottles !== undefined ? parseOptionalInt(row[colMap.approvedBottles]) : null,
        dispatchedCases: colMap.dispatchedCases !== undefined ? parseOptionalInt(row[colMap.dispatchedCases]) : null,
        dispatchedBottles: colMap.dispatchedBottles !== undefined ? parseOptionalInt(row[colMap.dispatchedBottles]) : null,
        receivedCases: colMap.receivedCases !== undefined ? parseOptionalInt(row[colMap.receivedCases]) : null,
        receivedBottles: colMap.receivedBottles !== undefined ? parseOptionalInt(row[colMap.receivedBottles]) : null,
        rawText: joined,
      },
      catalogue
    );
    items.push(item);
  }

  const summedCases = items.reduce((s, it) => s + (it.orderedCases ?? 0), 0);
  const summedBottles = items.reduce((s, it) => s + (it.orderedBottles ?? 0), 0);
  if (footerTotalCases !== null && footerTotalCases !== summedCases) {
    extraWarnings.push(
      `Printed total cases (${footerTotalCases}) differs from sum of extracted rows (${summedCases}).`
    );
  }
  if (footerTotalBottles !== null && footerTotalBottles !== summedBottles) {
    extraWarnings.push(
      `Printed total bottles (${footerTotalBottles}) differs from sum of extracted rows (${summedBottles}).`
    );
  }

  return finalizeIndentReport(
    format,
    extractionMethod,
    0.96,
    metadata,
    items,
    rawTextAll,
    extraWarnings,
    sheetName
  );
}

function parseIndentPdfLines(
  pdfLines: Array<{ text: string; cells: Array<{ x: number; text: string }> }>,
  rawText: string,
  extractionMethod: 'pdf-text' | 'pdf-ocr',
  confidence: number,
  catalogue: ProductSKU[],
  stores: StoreInfo[]
): IndentParseReport {
  const metadata = extractIndentMetadataFromText(rawText, stores);
  const items: ParsedIndentLine[] = [];

  for (const line of pdfLines) {
    const t = line.text.replace(/\s+/g, ' ').replace(/(\d)\s*m[1lI]\b/gi, '$1ml').trim();
    if (!t) continue;
    if (/^(?:sl\.?\s*no|s\.?\s*no|brand|indent|outlet|date|total|grand|page|approved|dispatched)/i.test(t)) {
      continue;
    }

    // Match rows like: "1   0121   ROYAL STAG DELUXE WHISKY   750ml   760   10   4   124"
    // or without trailing total / MRP or with missing quantities "--"
    const rowMatch = t.match(
      /^(?:(\d{1,3})\s+)?([A-Z0-9]{2,8})\s+([A-Za-z0-9 &.'()-]{3,55}?)\s+((?:\d{1,3}\s*[x|\/]\s*)?\d{2,4}\s*ml|2L|1L|LB|SB|TIN|Q|P|N|D)\s+(.*)$/i
    );
    if (!rowMatch) continue;

    const brandNo = rowMatch[2].trim();
    const brandName = rowMatch[3].trim();
    const packRaw = rowMatch[4].trim();
    const tailTokens = rowMatch[5].trim().split(/\s+/);

    // Heuristic over trailing numeric tokens / dashes, normalizing OCR O->0
    const nums = tailTokens.map((tok) => {
      if (/^[Oo]{1,2}$/.test(tok)) return 0;
      const fixedTok = tok.replace(/(?<=\d)[Oo]/g, '0').replace(/[Oo](?=\d)/g, '0');
      return parseOptionalNumber(fixedTok);
    });

    let mrp: number | null = null;
    let orderedCases: number | null = null;
    let orderedBottles: number | null = null;
    let totalOrderedQty: number | null = null;
    let approvedCases: number | null = null;
    let dispatchedCases: number | null = null;

    if (nums.length >= 4 && nums[0] !== null && nums[0] >= 50) {
      mrp = nums[0];
      orderedCases = nums[1] !== null ? Math.round(nums[1]) : null;
      orderedBottles = nums[2] !== null ? Math.round(nums[2]) : null;
      totalOrderedQty = nums[3] !== null ? Math.round(nums[3]) : null;
      if (nums[4] !== undefined && nums[4] !== null) approvedCases = Math.round(nums[4]);
      if (nums[5] !== undefined && nums[5] !== null) dispatchedCases = Math.round(nums[5]);
    } else if (nums.length === 3) {
      if (nums[0] !== null && nums[0] >= 50 && !/[-]{1,2}/.test(tailTokens[0])) {
        mrp = nums[0];
        orderedCases = nums[1] !== null ? Math.round(nums[1]) : null;
        orderedBottles = nums[2] !== null ? Math.round(nums[2]) : null;
      } else {
        orderedCases = nums[0] !== null ? Math.round(nums[0]) : null;
        orderedBottles = nums[1] !== null ? Math.round(nums[1]) : null;
        totalOrderedQty = nums[2] !== null ? Math.round(nums[2]) : null;
      }
    } else if (nums.length === 2) {
      orderedCases = nums[0] !== null ? Math.round(nums[0]) : null;
      orderedBottles = nums[1] !== null ? Math.round(nums[1]) : null;
    } else if (nums.length === 1) {
      if (nums[0] !== null && nums[0] >= 100) {
        mrp = nums[0];
      } else {
        orderedCases = nums[0] !== null ? Math.round(nums[0]) : null;
      }
    }

    items.push(
      buildIndentItem(
        items.length,
        {
          brandNo,
          brandName,
          packRaw,
          mrp,
          orderedCases,
          orderedBottles,
          totalOrderedQty,
          approvedCases,
          approvedBottles: null,
          dispatchedCases,
          dispatchedBottles: null,
          receivedCases: null,
          receivedBottles: null,
          rawText: t,
        },
        catalogue
      )
    );
  }

  return finalizeIndentReport('pdf', extractionMethod, confidence, metadata, items, rawText, []);
}

export async function parseApsbclIndentDocument(
  fileName: string,
  bytes: Uint8Array,
  catalogue: ProductSKU[],
  stores: StoreInfo[],
  onProgress?: (status: string) => void
): Promise<IndentParseReport> {
  if (!bytes || bytes.length === 0) {
    throw new IndentParseError('EMPTY_FILE', 'Uploaded indent file is empty (0 bytes).');
  }

  const format = detectIndentFormat(fileName, bytes);

  if (format === 'csv') {
    onProgress?.('Reading CSV indent rows...');
    const text = new TextDecoder('utf-8').decode(bytes);
    if (/[\x00-\x08\x0E-\x1F]/.test(text.slice(0, 512))) {
      throw new IndentParseError('CORRUPTED_FILE', 'CSV file appears to contain binary/corrupted content.');
    }
    const matrix = parseCsvMatrix(text);
    return parseTabularRows(matrix, catalogue, stores, 'csv', 'csv-table');
  }

  if (format === 'xlsx' || format === 'xls') {
    onProgress?.(`Reading ${format.toUpperCase()} workbook...`);
    let wb: XLSX.WorkBook;
    try {
      wb = XLSX.read(bytes, { type: 'array', cellDates: true });
    } catch (err) {
      throw new IndentParseError(
        'CORRUPTED_FILE',
        `Unable to read ${format.toUpperCase()} workbook: ${err instanceof Error ? err.message : 'corrupted file'}`
      );
    }

    if (!wb.SheetNames || wb.SheetNames.length === 0) {
      throw new IndentParseError('CORRUPTED_FILE', 'Workbook contains no worksheets.');
    }

    let lastErr: Error | null = null;
    for (const sheetName of wb.SheetNames) {
      const sheet = wb.Sheets[sheetName];
      if (!sheet) continue;
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '' });
      if (!rows || rows.length === 0) continue;
      try {
        return parseTabularRows(
          rows,
          catalogue,
          stores,
          format,
          format === 'xlsx' ? 'xlsx-sheet' : 'xls-sheet',
          sheetName
        );
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
      }
    }

    throw lastErr || new IndentParseError('NO_ROWS_FOUND', 'No indent line-item table found in workbook.');
  }

  // PDF format (text extraction + OCR fallback)
  onProgress?.('Extracting APSBCL indent PDF...');
  const pdfResult = await extractPdfContent(bytes, onProgress);
  return parseIndentPdfLines(
    pdfResult.lines,
    pdfResult.rawText,
    pdfResult.method,
    pdfResult.confidence,
    catalogue,
    stores
  );
}
