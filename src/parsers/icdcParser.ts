import { IcdcLineItem, PackType, ProductSKU, StoreInfo } from '../data/types';
import { PdfExtractionResult } from './pdfPipeline';
import { defaultPackQty, defaultSizeMl, matchCatalogProduct, parsePackInfo } from './productMatcher';

export interface ExtractedIcdcMetadata {
  storeId: string | null;
  storeName: string | null;
  invoiceDate: string | null; // YYYY-MM-DD
  icdcNo: string | null;
  challanRef: string | null;
  challanAmount: number | null;
}

export interface ExtractedIcdcFinancials {
  issuePrice: number | null;
  cess: number | null;
  addPrevFee: number | null;
  addRet: number | null;
  tcs: number | null;
  otherCharges: number | null;
  invoiceValue: number | null;
}

export interface ParsedIcdcLine extends IcdcLineItem {
  lineNo: number;
  matchedProductId: string | null;
  matchType: string;
  matchConfidence: number;
  uncertain: boolean;
  rawText: string;
  validationNotes: string[];
}

export interface IcdcValidationSummary {
  errors: string[];
  warnings: string[];
  computedIssuePrice: number;
  computedInvoiceTotal: number;
  issuePriceDiscrepancy: number | null;
  invoiceValueDiscrepancy: number | null;
  lineDiscrepancyCount: number;
  unmatchedCount: number;
}

export interface IcdcParseReport {
  strategy: 'apsbcl-standard-table' | 'apsbcl-delimited-columns' | 'ocr-line-parser';
  extractionMethod: 'pdf-text' | 'pdf-ocr';
  confidence: number;
  metadata: ExtractedIcdcMetadata;
  financials: ExtractedIcdcFinancials;
  items: ParsedIcdcLine[];
  validation: IcdcValidationSummary;
  rawText: string;
}

const MONTH_MAP: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', sept: '09', oct: '10', nov: '11', dec: '12',
};

export function normalizeDateToIso(raw: string): string | null {
  const s = (raw || '').trim();
  if (!s) return null;

  // YYYY-MM-DD
  let m = s.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  }

  // DD-MMM-YYYY or DD-MMM-YY (e.g. 15-Feb-2025 or 15-Feb-25)
  m = s.match(/\b(\d{1,2})[-/\s]([A-Za-z]{3,4})[-/\s](\d{2,4})\b/);
  if (m) {
    const mm = MONTH_MAP[m[2].toLowerCase()];
    if (mm) {
      const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
      return `${yyyy}-${mm}-${m[1].padStart(2, '0')}`;
    }
  }

  // DD-MM-YYYY or DD/MM/YYYY
  m = s.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})\b/);
  if (m) {
    const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${yyyy}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }

  return null;
}

function parseMoney(raw?: string): number | null {
  if (!raw) return null;
  const clean = raw.replace(/,/g, '').replace(/(?:₹|\bRs\.?|\s)/gi, '').trim();
  if (!clean) return null;
  const num = Number(clean);
  return Number.isFinite(num) ? num : null;
}

function extractLabeledAmount(text: string, patterns: RegExp[]): number | null {
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1]) {
      const val = parseMoney(m[1]);
      if (val !== null) return val;
    }
  }
  return null;
}

export function extractIcdcMetadata(rawText: string, stores: StoreInfo[]): ExtractedIcdcMetadata {
  // ICDC number (prioritize explicit labels; require digits so headings like "ICDC INVOICE" are ignored)
  const icdcMatch =
    rawText.match(/ICDC\s*(?:No\.?|Number|#)\s*[:\-]?\s*([A-Z0-9\-\/]{5,24})/i) ||
    rawText.match(/Invoice\s*(?:No\.?|Number)\s*[:\-]?\s*([A-Z0-9\-\/]{5,24})/i) ||
    rawText.match(/\b(ICDC(?=[A-Z0-9\-\/]*\d)[A-Z0-9\-\/]{5,24})\b/i);
  const icdcNo = icdcMatch ? icdcMatch[1].replace(/\s+/g, '') : null;

  // Invoice date
  const dateMatch =
    rawText.match(/(?:Invoice\s*Date|ICDC\s*Date|Date\s*of\s*Invoice|Sheet\s*Date)\s*[:\-]?\s*([0-9]{1,2}[-/\s][A-Za-z0-9]{2,4}[-/\s][0-9]{2,4}|[0-9]{4}[-/][0-9]{1,2}[-/][0-9]{1,2})/i) ||
    rawText.match(/\b([0-9]{1,2}-[A-Za-z]{3}-[0-9]{2,4})\b/);
  const invoiceDate = dateMatch ? normalizeDateToIso(dateMatch[1]) : null;

  // Store ID / Outlet
  let storeId: string | null = null;
  let storeName: string | null = null;
  for (const st of stores) {
    if (rawText.includes(st.code) || rawText.toUpperCase().includes(st.name.toUpperCase())) {
      storeId = st.id;
      storeName = st.label;
      break;
    }
  }
  if (!storeId) {
    const codeMatch = rawText.match(/(?:Store|Retailer|Licensee|Shop)\s*(?:Code|ID)?\s*[:\-]?\s*([A-Z0-9]{6,14})/i);
    if (codeMatch) {
      storeId = codeMatch[1];
      storeName = codeMatch[1];
    }
  }

  // Challan Reference & Amount
  const challanRefMatch =
    rawText.match(/Challan\s*(?:Ref(?:erence)?\s*)?(?:No\.?|Number)?\s*[:\-]?\s*([A-Z0-9]{6,22})/i) ||
    rawText.match(/Reference\s*No\.?\s*[:\-]?\s*([A-Z0-9]{6,22})/i);
  const challanRef = challanRefMatch ? challanRefMatch[1].trim() : null;

  const challanAmount = extractLabeledAmount(rawText, [
    /Challan\s*Amount\s*[:\-]?\s*([0-9,]+\.?\d*)/i,
    /Challan[\s\S]{0,60}?Amount\s*[:\-]?\s*([0-9,]+\.?\d*)/i,
  ]);

  return { storeId, storeName, invoiceDate, icdcNo, challanRef, challanAmount };
}

export function extractIcdcFinancials(rawText: string): ExtractedIcdcFinancials {
  return {
    issuePrice: extractLabeledAmount(rawText, [
      /Issue\s*Price\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /Gross\s*(?:Issue\s*)?Value\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    cess: extractLabeledAmount(rawText, [
      /(?:Special\s*)?CESS\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    addPrevFee: extractLabeledAmount(rawText, [
      /ADD\.?\s*PREV\.?\s*FEE\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /Additional\s*Prev(?:ious)?\s*Fee\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /Addl\.?\s*Priv(?:ilege)?\.?\s*Fee\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    addRet: extractLabeledAmount(rawText, [
      /ADD\.?\s*RET(?:AIL)?\.?\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /Additional\s*Retail(?:\s*Excise)?\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    tcs: extractLabeledAmount(rawText, [
      /\bTCS\b\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    otherCharges: extractLabeledAmount(rawText, [
      /Other\s*Charges\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /MRP\s*Round\s*Off\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
    invoiceValue: extractLabeledAmount(rawText, [
      /(?:Net\s*)?Invoice\s*Value\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
      /Grand\s*Total\s*[:\-]?\s*([0-9,]+(?:\.\d{1,2})?)/i,
    ]),
  };
}

function parseOcrInt(raw: string): number {
  const fixed = raw.replace(/[Oo]/g, '0').replace(/[lI]/g, '1');
  return parseInt(fixed, 10);
}

function parseOcrFloat(raw: string): number {
  const fixed = raw.replace(/,/g, '').replace(/[Oo]/g, '0');
  return parseFloat(fixed);
}

function parseLineRegexStrategy(lineText: string): {
  sno: number;
  brandNo: string;
  brandName: string;
  packRaw: string;
  mrp: number;
  cases: number;
  bottles: number;
  caseRate: number;
  btlRate: number;
  total: number;
} | null {
  const normalizedLine = lineText.replace(/(\d)\s*m[1lI]\b/gi, '$1ml');

  // Format A (Liquor Counter / APSBCL):
  // "1  1138  SEAGRAM'S ROYAL STAG CLASSIC WHISKY  12 | 750 ml  930  2  0  7818 / 651.5  15636"
  // Also tolerates OCR 'O' for '0' in numeric columns and 'l'/'I' for '|' in pack specifier
  const patA = normalizedLine.match(
    /^\s*(\d{1,3})\s+([A-Z0-9]{3,6})\s+(.+?)\s+(\d{1,3}\s*[|lI\/]\s*\d{2,4}\s*ml|\d{2,4}\s*ml|2L|1L|Q|P|N|D|LB|SB|TIN)\s+([0-9Oo]+(?:\.[0-9Oo]+)?)\s+(-?[0-9Oo]+)\s+(-?[0-9Oo]+)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s*\/\s*([0-9Oo,]+(?:\.[0-9Oo]+)?)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s*$/i
  );
  if (patA) {
    return {
      sno: parseInt(patA[1], 10),
      brandNo: patA[2],
      brandName: patA[3].trim(),
      packRaw: patA[4].trim(),
      mrp: parseOcrFloat(patA[5]),
      cases: parseOcrInt(patA[6]),
      bottles: parseOcrInt(patA[7]),
      caseRate: parseOcrFloat(patA[8]),
      btlRate: parseOcrFloat(patA[9]),
      total: parseOcrFloat(patA[10]),
    };
  }

  // Format B (APSBCL Portal / Tabular without slash):
  // "1  1138  SEAGRAM'S ROYAL STAG  Q  750ml  930  2  0  7818.00  651.50  15636.00"
  // or "1  1138  ROYAL STAG  750 ml  930  2  0  651.50  15636"
  const patB = normalizedLine.match(
    /^\s*(\d{1,3})\s+([A-Z0-9]{3,6})\s+(.+?)\s+(?:(2L|1L|Q|P|N|D|LB|SB|TIN)\s+)?(\d{2,4}\s*ml|\d{1,3}x\d{2,4}\s*ml)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s+(-?[0-9Oo]+)\s+(-?[0-9Oo]+)\s+(?:([0-9Oo,]+(?:\.[0-9Oo]+)?)\s+)?([0-9Oo,]+(?:\.[0-9Oo]+)?)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s*$/i
  );
  if (patB) {
    const packRaw = [patB[4], patB[5]].filter(Boolean).join(' ');
    const mrp = parseOcrFloat(patB[6]);
    const cases = parseOcrInt(patB[7]);
    const bottles = parseOcrInt(patB[8]);
    const maybeCaseRate = patB[9] ? parseOcrFloat(patB[9]) : 0;
    const btlRate = parseOcrFloat(patB[10]);
    const total = parseOcrFloat(patB[11]);
    return {
      sno: parseInt(patB[1], 10),
      brandNo: patB[2],
      brandName: patB[3].trim(),
      packRaw,
      mrp,
      cases,
      bottles,
      caseRate: maybeCaseRate,
      btlRate,
      total,
    };
  }

  // Format C (Compact OCR line where pack separator '|' was misread as 'l' or 'I' or space):
  // "1 1138 ROYAL STAG 12 750 ml 930 2 0 7818 651.5 15636"
  const patC = normalizedLine.match(
    /^\s*(\d{1,3})\s+([A-Z0-9]{3,6})\s+(.+?)\s+(?:\d{1,3}\s*[|lI\/]?\s*)?(\d{2,4}\s*ml)\s+([0-9Oo]+(?:\.[0-9Oo]+)?)\s+(-?[0-9Oo]+)\s+(-?[0-9Oo]+)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s*[\/|\s]\s*([0-9Oo,]+(?:\.[0-9Oo]+)?)\s+([0-9Oo,]+(?:\.[0-9Oo]+)?)\s*$/i
  );
  if (patC) {
    return {
      sno: parseInt(patC[1], 10),
      brandNo: patC[2],
      brandName: patC[3].trim(),
      packRaw: patC[4].trim(),
      mrp: parseOcrFloat(patC[5]),
      cases: parseOcrInt(patC[6]),
      bottles: parseOcrInt(patC[7]),
      caseRate: parseOcrFloat(patC[8]),
      btlRate: parseOcrFloat(patC[9]),
      total: parseOcrFloat(patC[10]),
    };
  }

  return null;
}

export function parseApsbclIcdcDocument(
  pdfResult: PdfExtractionResult,
  catalogue: ProductSKU[],
  stores: StoreInfo[]
): IcdcParseReport {
  const rawText = pdfResult.rawText;
  const metadata = extractIcdcMetadata(rawText, stores);
  const financials = extractIcdcFinancials(rawText);

  const items: ParsedIcdcLine[] = [];
  const errors: string[] = [];
  const warnings: string[] = [...pdfResult.warnings];
  let usedSlashStrategy = false;

  // Merge wrapped lines before parsing line items
  const rawLines = pdfResult.lines.map((l) => l.text);
  for (let i = 0; i < rawLines.length; i++) {
    let line = rawLines[i];
    let parsed = parseLineRegexStrategy(line);

    // Try merging with next line if brand name wrapped across two lines
    if (!parsed && i + 1 < rawLines.length && /^\s*\d{1,3}\s+\d{3,5}\s+/.test(line)) {
      const combined = `${line} ${rawLines[i + 1]}`;
      const combParsed = parseLineRegexStrategy(combined);
      if (combParsed) {
        parsed = combParsed;
        line = combined;
        i++;
      }
    }

    if (!parsed) continue;
    if (line.includes('/')) usedSlashStrategy = true;

    const packInfo = parsePackInfo(parsed.packRaw);
    const pt: PackType = packInfo.pt || 'Q';
    const packQty = packInfo.packQty || defaultPackQty(pt);
    const sizeMl = (packInfo.sizeMl || defaultSizeMl(pt)).replace(/(\d)(ml)/i, '$1 $2');

    const match = matchCatalogProduct(
      {
        brandNo: parsed.brandNo,
        brandName: parsed.brandName,
        packRaw: parsed.packRaw,
        mrp: parsed.mrp,
      },
      catalogue
    );

    const lineNotes: string[] = [];
    let uncertain = false;

    if (parsed.cases < 0 || parsed.bottles < 0) {
      lineNotes.push(`Negative quantity (Cases=${parsed.cases}, Bottles=${parsed.bottles}).`);
      errors.push(`Line ${parsed.sno} (${parsed.brandNo}): Negative cases or bottles detected.`);
      uncertain = true;
    }

    const expectedTotal =
      parsed.caseRate > 0
        ? parsed.cases * parsed.caseRate + parsed.bottles * parsed.btlRate
        : (parsed.cases * packQty + parsed.bottles) * parsed.btlRate;

    if (expectedTotal > 0 && Math.abs(expectedTotal - parsed.total) > 2.0) {
      lineNotes.push(
        `Line math mismatch: expected ₹${expectedTotal.toFixed(2)}, document shows ₹${parsed.total.toFixed(2)}.`
      );
      warnings.push(
        `Line ${parsed.sno} (${parsed.brandName}): Computed amount ₹${expectedTotal.toFixed(2)} differs from printed ₹${parsed.total.toFixed(2)}.`
      );
      uncertain = true;
    }

    if (match.matchType === 'UNKNOWN' || match.matchType === 'AMBIGUOUS') {
      lineNotes.push(match.reason);
      warnings.push(`Line ${parsed.sno}: ${match.reason}`);
      uncertain = true;
    } else if (match.matchType === 'FUZZY') {
      lineNotes.push(match.reason);
      uncertain = true;
    }

    const caseRate =
      parsed.caseRate > 0
        ? parsed.caseRate
        : +(parsed.btlRate * packQty).toFixed(2);

    items.push({
      id: `ext-icdc-${items.length + 1}-${Date.now()}`,
      lineNo: parsed.sno,
      checked: true,
      brandNo: parsed.brandNo,
      brandName: parsed.brandName,
      matchedProductId: match.matchedProductId,
      matchType: match.matchType,
      matchConfidence: match.confidence,
      packQty,
      sizeMl,
      pt,
      mrp: parsed.mrp,
      cases: parsed.cases,
      bottles: parsed.bottles,
      caseRate,
      btlRate: parsed.btlRate,
      total: parsed.total,
      uncertain,
      rawText: line,
      validationNotes: lineNotes,
    });
  }

  // Duplicate product lines check
  const seenKeys = new Map<string, number>();
  for (const it of items) {
    const k = `${it.brandNo}|${it.sizeMl}|${it.mrp}`;
    const prev = seenKeys.get(k);
    if (prev !== undefined) {
      warnings.push(`Duplicate product line detected: Brand ${it.brandNo} (${it.sizeMl}, MRP ${it.mrp}) on lines ${prev} and ${it.lineNo}.`);
    } else {
      seenKeys.set(k, it.lineNo);
    }
  }

  // Mandatory document field checks
  if (!metadata.icdcNo) errors.push('Missing mandatory field: ICDC Number could not be extracted.');
  if (!metadata.invoiceDate) errors.push('Missing mandatory field: Invoice Date could not be extracted.');
  if (!metadata.storeId) warnings.push('Store/Outlet could not be uniquely matched from PDF; please select store manually.');
  if (items.length === 0) {
    errors.push('No APSBCL ICDC product line items could be extracted from this PDF.');
  }

  const computedIssuePrice = +items.reduce((s, i) => s + i.total, 0).toFixed(2);
  let issuePriceDiscrepancy: number | null = null;
  if (financials.issuePrice !== null) {
    const diff = +(computedIssuePrice - financials.issuePrice).toFixed(2);
    if (Math.abs(diff) > 2.0) {
      issuePriceDiscrepancy = diff;
      warnings.push(
        `Issue Price discrepancy: sum of extracted lines is ₹${computedIssuePrice.toFixed(2)}, whereas document prints ₹${financials.issuePrice.toFixed(2)} (diff ₹${diff.toFixed(2)}).`
      );
    }
  } else if (items.length > 0) {
    warnings.push('Printed Issue Price missing in PDF; displaying sum of line totals for review.');
  }

  const baseIssue = financials.issuePrice ?? computedIssuePrice;
  const computedInvoiceTotal = +(
    baseIssue +
    (financials.cess ?? 0) +
    (financials.addPrevFee ?? 0) +
    (financials.addRet ?? 0) +
    (financials.tcs ?? 0) +
    (financials.otherCharges ?? 0)
  ).toFixed(2);

  let invoiceValueDiscrepancy: number | null = null;
  if (financials.invoiceValue !== null) {
    const diff = +(computedInvoiceTotal - financials.invoiceValue).toFixed(2);
    if (Math.abs(diff) > 2.0) {
      invoiceValueDiscrepancy = diff;
      warnings.push(
        `Invoice Value discrepancy: charges total ₹${computedInvoiceTotal.toFixed(2)}, whereas document prints ₹${financials.invoiceValue.toFixed(2)} (diff ₹${diff.toFixed(2)}).`
      );
    }
  }

  const lineDiscrepancyCount = items.filter((i) => i.uncertain).length;
  const unmatchedCount = items.filter((i) => !i.matchedProductId).length;

  let confidence = pdfResult.confidence;
  if (items.length === 0) confidence = 0;
  else {
    if (!metadata.icdcNo) confidence -= 0.15;
    if (!metadata.invoiceDate) confidence -= 0.12;
    if (issuePriceDiscrepancy !== null) confidence -= 0.1;
    if (invoiceValueDiscrepancy !== null) confidence -= 0.1;
    if (unmatchedCount > 0) confidence -= Math.min(0.2, unmatchedCount * 0.04);
    confidence = Math.max(0.05, Math.min(1, +confidence.toFixed(2)));
  }

  return {
    strategy:
      pdfResult.method === 'pdf-ocr'
        ? 'ocr-line-parser'
        : usedSlashStrategy
        ? 'apsbcl-standard-table'
        : 'apsbcl-delimited-columns',
    extractionMethod: pdfResult.method,
    confidence,
    metadata,
    financials,
    items,
    validation: {
      errors,
      warnings,
      computedIssuePrice,
      computedInvoiceTotal,
      issuePriceDiscrepancy,
      invoiceValueDiscrepancy,
      lineDiscrepancyCount,
      unmatchedCount,
    },
    rawText,
  };
}

