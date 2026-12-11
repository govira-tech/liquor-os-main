import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import {
  buildCsvIndentFile,
  buildInvalidAndCorruptedFixtures,
  buildScannedImageOnlyPdf,
  buildTextIcdcPdf,
  buildTextIndentPdf,
  buildWorkbookIndentFile,
} from './fixtures/generateFixtures.mjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const API_PORT = 3011;
const UI_PORT = 4175;
const BASE_URL = `http://localhost:${UI_PORT}`;

const TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'liquor-os-doc-test-'));
const DB_PATH = path.join(TMP_ROOT, 'test.sqlite');
const EVIDENCE_DIR = path.join(TMP_ROOT, 'evidence');

function waitForUrl(url, timeoutMs = 25000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const ping = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {
        // retry
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`Timeout waiting for ${url}`));
      }
      setTimeout(ping, 250);
    };
    ping();
  });
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function run() {
  console.log('Starting isolated SQLite API server + Vite preview server...');
  const apiProc = spawn('node', ['server/index.mjs'], {
    env: {
      ...process.env,
      LIQUOR_OS_API_PORT: String(API_PORT),
      LIQUOR_OS_DB_PATH: DB_PATH,
      LIQUOR_OS_EVIDENCE_DIR: EVIDENCE_DIR,
    },
    stdio: 'pipe',
  });

  const uiProc = spawn(
    'npx',
    ['vite', 'preview', '--configLoader', 'native', '--port', String(UI_PORT), '--strictPort'],
    {
      shell: true,
      env: {
        ...process.env,
        LIQUOR_OS_API_PORT: String(API_PORT),
      },
      stdio: 'pipe',
    }
  );

  let browser;
  const pageErrors = [];
  const unexpectedConsoleErrors = [];
  const results = [];

  const record = (group, name, details) => {
    results.push({ group, name, passed: true, details });
    console.log(`[PASS] [${group}] ${name}: ${details}`);
  };

  try {
    await waitForUrl(`http://127.0.0.1:${API_PORT}/api/health`);
    await waitForUrl(BASE_URL);

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        // Allow intentional HTTP 409 Conflict browser resource logs during duplicate rejection tests
        if (!txt.includes('409 (Conflict)')) {
          unexpectedConsoleErrors.push(txt);
        }
      }
    });

    // Login & inspect live product catalogue from app state
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.click('button:has-text("LOGIN")');
    await page.waitForSelector('text=STOCK POSITION');

    const products = await page.evaluate(() => {
      const raw = localStorage.getItem('govira_liquor_os_2_state_v1');
      return raw ? JSON.parse(raw).products : [];
    });
    assert.ok(products.length >= 4, 'Catalogue should have at least 4 products');

    const sku1 = products[0];
    const sku2 = products.find((p) => p.brandNo !== sku1.brandNo) || products[1];

    // Find a brandNo with >= 2 pack variants for ambiguous pack size tests
    const byBrandNo = new Map();
    for (const p of products) {
      const list = byBrandNo.get(p.brandNo) || [];
      list.push(p);
      byBrandNo.set(p.brandNo, list);
    }
    const multiPackEntry = [...byBrandNo.values()].find((arr) => arr.length >= 2) || [sku1, sku2];
    const multiSku = multiPackEntry[0];

    // Navigate to STOCK -> Upload ICDC
    await page.click('button.lc-nav-btn:has-text("STOCK")');
    await page.click('button.lc-dropdown-item:has-text("Upload ICDC")');
    await page.waitForSelector('button:has-text("PROCESS")');

    // Prepare invalid/corrupted fixtures
    const { invalidPath, corruptPath } = buildInvalidAndCorruptedFixtures();

    // =========================================================================
    // ICDC TEST 3: Invalid PDF (plain text renamed .pdf)
    // =========================================================================
    await page.setInputFiles('input[data-testid="icdc-file-input"]', invalidPath);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-error-banner"]');
    const invalidErr = await page.textContent('[data-testid="icdc-error-banner"]');
    assert.ok(invalidErr.includes('INVALID_PDF'), `Expected INVALID_PDF, got: ${invalidErr}`);
    record('ICDC', '3. Invalid non-PDF file', invalidErr);

    // =========================================================================
    // ICDC TEST 4: Corrupted PDF (%PDF header + corrupt structure)
    // =========================================================================
    await page.setInputFiles('input[data-testid="icdc-file-input"]', corruptPath);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-error-banner"]');
    const corruptErr = await page.textContent('[data-testid="icdc-error-banner"]');
    assert.ok(corruptErr.includes('CORRUPTED_PDF'), `Expected CORRUPTED_PDF, got: ${corruptErr}`);
    record('ICDC', '4. Corrupted PDF file', corruptErr);

    // =========================================================================
    // ICDC TEST 5: PDF with missing mandatory fields (missing ICDC No, Date, CESS)
    // =========================================================================
    const line1Total = +(2 * sku1.unitRatePerCase).toFixed(2);
    const missingPdf = buildTextIcdcPdf({
      fileName: 'icdc_missing_fields.pdf',
      icdcNo: '',
      invoiceDate: '',
      challanRef: '',
      includeMetadata: false,
      lines: [
        {
          sno: 1,
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          pack: `${sku1.packQty} | ${sku1.sizeMl.replace('ml', ' ml')}`,
          mrp: sku1.mrp,
          cases: 2,
          bottles: 0,
          caseRate: sku1.unitRatePerCase,
          btlRate: sku1.unitRatePerBottle,
          total: line1Total,
        },
      ],
      issuePrice: line1Total,
      cess: null,
      addPrevFee: null,
      addRet: null,
      tcs: null,
      invoiceValue: null,
    });
    await page.setInputFiles('input[data-testid="icdc-file-input"]', missingPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-row-0"]');
    assert.equal(await page.inputValue('input[aria-label="ICDC No"]'), '', 'Missing ICDC No must stay blank, not invented');
    assert.equal(await page.inputValue('input[aria-label="Invoice Date"]'), '', 'Missing Date must stay blank');
    await page.click('button:has-text("SUBMIT")');
    await page.waitForSelector('[data-testid="icdc-error-banner"]');
    const missingErr = await page.textContent('[data-testid="icdc-error-banner"]');
    assert.ok(
      missingErr.includes('required'),
      `Expected missing field block on submit, got: ${missingErr}`
    );
    record('ICDC', '5. PDF with missing fields', `Blocked cleanly: ${missingErr}`);

    // =========================================================================
    // ICDC TEST 6: PDF with ambiguous product name / unknown SKU
    // =========================================================================
    const conflictingPack = '250 ml';
    const ambigPdf = buildTextIcdcPdf({
      fileName: 'icdc_ambiguous_product.pdf',
      icdcNo: 'ICDC2026AMB001',
      invoiceDate: '16-Feb-2026',
      lines: [
        {
          sno: 1,
          brandNo: multiSku.brandNo,
          brandName: `${multiSku.brandName} SPECIAL EDITION`,
          pack: conflictingPack, // Deliberately mismatched pack size for brandNo -> forces AMBIGUOUS
          mrp: multiSku.mrp,
          cases: 1,
          bottles: 0,
          caseRate: multiSku.unitRatePerCase,
          btlRate: multiSku.unitRatePerBottle,
          total: +multiSku.unitRatePerCase.toFixed(2),
        },
        {
          sno: 2,
          brandNo: '9981',
          brandName: 'MYSTERY GOLD RESERVE WHISKY',
          pack: '12 | 750 ml',
          mrp: 1200,
          cases: 1,
          bottles: 0,
          caseRate: 10000,
          btlRate: 833.33,
          total: 10000,
        },
      ],
      issuePrice: +(multiSku.unitRatePerCase + 10000).toFixed(2),
      cess: 100,
      addPrevFee: 200,
      addRet: 1500,
      tcs: 150,
      invoiceValue: +(multiSku.unitRatePerCase + 11950).toFixed(2),
    });
    await page.setInputFiles('input[data-testid="icdc-file-input"]', ambigPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-row-0"]');
    await page.waitForSelector('select[aria-label="Map product for row 1"]');
    await page.waitForSelector('select[aria-label="Map product for row 2"]');
    const row1Val = await page.inputValue('select[aria-label="Map product for row 1"]');
    const row2Val = await page.inputValue('select[aria-label="Map product for row 2"]');
    assert.equal(row1Val, '', 'Ambiguous pack SKU must NOT auto-assign');
    assert.equal(row2Val, '', 'Unknown brand SKU must NOT auto-assign');
    record('ICDC', '6. PDF with ambiguous/unknown product names', 'Flagged both rows for manual SKU resolution');

    // =========================================================================
    // ICDC TEST 7: PDF with arithmetic discrepancies
    // =========================================================================
    const arithPdf = buildTextIcdcPdf({
      fileName: 'icdc_arithmetic_mismatch.pdf',
      icdcNo: 'ICDC2026MATH002',
      invoiceDate: '16-Feb-2026',
      lines: [
        {
          sno: 1,
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          pack: `${sku1.packQty} | ${sku1.sizeMl.replace('ml', ' ml')}`,
          mrp: sku1.mrp,
          cases: 2,
          bottles: 0,
          caseRate: sku1.unitRatePerCase,
          btlRate: sku1.unitRatePerBottle,
          total: line1Total,
        },
      ],
      // Deliberately wrong printed Issue Price and Invoice Value
      issuePrice: line1Total + 500,
      cess: 50,
      addPrevFee: 100,
      addRet: 900,
      tcs: 120,
      invoiceValue: line1Total + 3500,
    });
    await page.setInputFiles('input[data-testid="icdc-file-input"]', arithPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-extraction-status"]');
    const arithStatus = await page.textContent('[data-testid="icdc-extraction-status"]');
    assert.ok(arithStatus.includes('differs from printed Issue Price'), `Missing Issue Price discrepancy: ${arithStatus}`);
    assert.ok(arithStatus.includes('differs from printed Invoice Value'), `Missing Invoice Value discrepancy: ${arithStatus}`);
    assert.equal(Number(await page.inputValue('input[aria-label="Issue Price"]')), line1Total + 500, 'Printed Issue Price must not be silently overwritten');
    record('ICDC', '7. PDF with arithmetic discrepancies', arithStatus.slice(0, 140));

    // =========================================================================
    // ICDC TEST 2: Scanned / Image-Only APSBCL ICDC PDF (OCR fallback!)
    // =========================================================================
    const scannedIcdcLines = [
      'ANDHRA PRADESH STATE BEVERAGES CORPORATION LTD',
      'ICDC INVOICE SCANNED COPY',
      `Store Code: 24084EG13   Retailer: Janapriya Wines`,
      `ICDC No: ICDC2026OCR777   Invoice Date: 16-Feb-2026`,
      `Challan Ref: CHL88990011   Challan Amount: 18500`,
      `SNo BrandNo Brand Name Pack MRP Cs Btl CaseRate/BtlRate Total`,
      `1  ${sku1.brandNo}  ${sku1.brandName.slice(0, 22)}  ${sku1.packQty} | ${sku1.sizeMl}  ${sku1.mrp}  2  0  ${sku1.unitRatePerCase} / ${sku1.unitRatePerBottle}  ${line1Total}`,
      `Issue Price: ${line1Total.toFixed(2)}`,
      `CESS: 95.00`,
      `ADD. PREV. FEE: 310.00`,
      `ADD. RET: 2450.00`,
      `TCS: 180.00`,
      `Invoice Value: ${(line1Total + 95 + 310 + 2450 + 180).toFixed(2)}`,
    ];
    const scannedIcdcPdf = await buildScannedImageOnlyPdf(page, 'icdc_scanned_ocr.pdf', scannedIcdcLines);
    await page.setInputFiles('input[data-testid="icdc-file-input"]', scannedIcdcPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-extraction-status"]', { timeout: 45000 });
    const ocrStatus = await page.textContent('[data-testid="icdc-extraction-status"]');
    assert.ok(ocrStatus.includes('OCR Extraction'), `Expected OCR Extraction badge, got: ${ocrStatus}`);
    const ocrIcdcVal = await page.inputValue('input[aria-label="ICDC No"]');
    assert.ok(ocrIcdcVal.includes('777') || ocrIcdcVal.startsWith('ICDC'), `Expected OCR extracted ICDC No, got: ${ocrIcdcVal}`);
    record('ICDC', '2. Scanned image-only ICDC PDF (Tesseract OCR)', `${ocrStatus} | ICDC=${ocrIcdcVal}`);

    // =========================================================================
    // ICDC TEST 1 & 9: Valid text PDF + Manual correction + Submit + Reload persistence
    // =========================================================================
    const line2Total = +(1 * sku2.unitRatePerCase).toFixed(2);
    const validIssuePrice = +(line1Total + line2Total).toFixed(2);
    const validCess = 140;
    const validPrevFee = 480;
    const validRet = 3850;
    const validTcs = 260;
    const validInvTotal = +(validIssuePrice + validCess + validPrevFee + validRet + validTcs).toFixed(2);

    const validIcdcPdf = buildTextIcdcPdf({
      fileName: 'icdc_valid_text.pdf',
      icdcNo: 'ICDC2026TEXT101',
      invoiceDate: '16-Feb-2026',
      lines: [
        {
          sno: 1,
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          pack: `${sku1.packQty} | ${sku1.sizeMl.replace('ml', ' ml')}`,
          mrp: sku1.mrp,
          cases: 2,
          bottles: 0,
          caseRate: sku1.unitRatePerCase,
          btlRate: sku1.unitRatePerBottle,
          total: line1Total,
        },
        {
          sno: 2,
          brandNo: sku2.brandNo,
          brandName: sku2.brandName,
          pack: `${sku2.packQty} | ${sku2.sizeMl.replace('ml', ' ml')}`,
          mrp: sku2.mrp,
          cases: 1,
          bottles: 0,
          caseRate: sku2.unitRatePerCase,
          btlRate: sku2.unitRatePerBottle,
          total: line2Total,
        },
      ],
      issuePrice: validIssuePrice,
      cess: validCess,
      addPrevFee: validPrevFee,
      addRet: validRet,
      tcs: validTcs,
      invoiceValue: validInvTotal,
    });
    const validIcdcSha = sha256File(validIcdcPdf);

    await page.setInputFiles('input[data-testid="icdc-file-input"]', validIcdcPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-row-1"]');
    const validStatus = await page.textContent('[data-testid="icdc-extraction-status"]');
    assert.ok(validStatus.includes('PDF Text Extraction'), `Expected PDF Text Extraction: ${validStatus}`);
    assert.equal(await page.inputValue('input[aria-label="ICDC No"]'), 'ICDC2026TEXT101');

    // Manual correction (Test 9): change Row 1 Cases from 2 -> 3 & update Issue Price + Invoice Value
    await page.fill('input[aria-label="Row 1 Cases"]', '3');
    const correctedIssue = +(3 * sku1.unitRatePerCase + line2Total).toFixed(2);
    const correctedInvTotal = +(correctedIssue + validCess + validPrevFee + validRet + validTcs).toFixed(2);
    await page.fill('input[aria-label="Issue Price"]', String(correctedIssue));
    await page.fill('input[aria-label="Invoice Value"]', String(correctedInvTotal));

    await page.click('button:has-text("SUBMIT")');
    await page.waitForSelector('button:has-text("YES")');
    await page.click('button:has-text("YES")');
    await page.waitForSelector('text=Invoice submitted Successfully');
    await page.click('button:has-text("OK")');
    record('ICDC', '1 & 9. Valid text PDF + manual correction + submit', `ICDC2026TEXT101 persisted (SHA=${validIcdcSha.slice(0, 12)})`);

    // =========================================================================
    // ICDC TEST 8: Duplicate ICDC upload & 409 server enforcement
    // =========================================================================
    await page.setInputFiles('input[data-testid="icdc-file-input"]', validIcdcPdf);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('[data-testid="icdc-error-banner"]');
    const dupErr = await page.textContent('[data-testid="icdc-error-banner"]');
    assert.ok(dupErr.includes('Duplicate'), `Expected duplicate warning banner, got: ${dupErr}`);
    await page.click('button:has-text("SUBMIT")');
    assert.equal(await page.isVisible('button:has-text("YES")'), false, 'Confirm dialog must not open for duplicate file');

    // Verify API itself also rejects direct duplicate ICDC No submission with HTTP 409
    const directDupRes = await fetch(`http://127.0.0.1:${API_PORT}/api/icdc/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileBase64: Buffer.from(fs.readFileSync(validIcdcPdf)).toString('base64'),
        fileName: 'icdc_valid_text_copy.pdf',
        mimeType: 'application/pdf',
        sha256: validIcdcSha,
        submission: {
          storeId: 'outlet-1',
          storeName: 'Janapriya Wines',
          invoiceDate: '2026-02-16',
          icdcNo: 'ICDC2026TEXT101',
          issuePrice: correctedIssue,
          invoiceValue: correctedInvTotal,
          items: [],
        },
      }),
    });
    assert.equal(directDupRes.status, 409, 'Direct duplicate ICDC submit must return HTTP 409');
    record('ICDC', '8. Duplicate ICDC blocked in UI & SQLite 409', dupErr);

    // =========================================================================
    // INDENT TESTS (REPORTS -> Indent Import)
    // =========================================================================
    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.click('button.lc-dropdown-item:has-text("Indent Import")');
    await page.waitForSelector('button:has-text("EXTRACT INDENT")');

    // INDENT TEST 2: Valid APSBCL XLS (BIFF8 binary .xls)
    const indentXlsPath = buildWorkbookIndentFile({
      fileName: 'indent_valid.xls',
      bookType: 'biff8',
      indentNo: 'IND-2026-XLS02',
      indentDate: '2026-02-16',
      includeStageColumns: true,
      rows: [
        {
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          packSize: sku1.sizeMl,
          mrp: sku1.mrp,
          orderedCases: 4,
          orderedBottles: 0,
          totalOrderedQty: 4 * sku1.packQty,
          approvedCases: 4,
          dispatchedCases: 3,
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', indentXlsPath);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-extraction-status"]');
    const xlsStatus = await page.textContent('[data-testid="indent-extraction-status"]');
    assert.ok(xlsStatus.includes('xls-sheet'), `Expected xls-sheet, got: ${xlsStatus}`);
    const stageAvailXls = await page.textContent('[data-testid="indent-stage-availability"]');
    assert.ok(stageAvailXls.includes('Approved: AVAILABLE'), `Expected Approved AVAILABLE: ${stageAvailXls}`);
    assert.ok(stageAvailXls.includes('Received: UNAVAILABLE'), `Expected Received UNAVAILABLE: ${stageAvailXls}`);
    record('INDENT', '2. Valid BIFF8 XLS import extraction', `${xlsStatus} | ${stageAvailXls}`);

    // INDENT TEST 3: CSV export with unavailable stages
    const indentCsvPath = buildCsvIndentFile({
      fileName: 'indent_valid.csv',
      indentNo: 'IND-2026-CSV03',
      rows: [
        {
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          packSize: sku1.sizeMl,
          mrp: sku1.mrp,
          orderedCases: 3,
          orderedBottles: 2,
          totalOrderedQty: 3 * sku1.packQty + 2,
        },
        {
          brandNo: sku2.brandNo,
          brandName: sku2.brandName,
          packSize: sku2.sizeMl,
          mrp: sku2.mrp,
          orderedCases: 1,
          orderedBottles: 0,
          totalOrderedQty: sku2.packQty,
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', indentCsvPath);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-row-1"]');
    const csvStatus = await page.textContent('[data-testid="indent-extraction-status"]');
    assert.ok(csvStatus.includes('csv-table'), `Expected csv-table: ${csvStatus}`);
    const csvStage = await page.textContent('[data-testid="indent-stage-availability"]');
    assert.ok(csvStage.includes('Approved: UNAVAILABLE'), `Stages must be explicitly UNAVAILABLE: ${csvStage}`);
    record('INDENT', '3. CSV indent extraction + unavailable stage preservation', csvStatus);

    // INDENT TEST 4: Text-based Indent PDF
    const indentTextPdfPath = buildTextIndentPdf({
      fileName: 'indent_valid_text.pdf',
      indentNo: 'IND-2026-PDF04',
      rows: [
        {
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          packSize: sku1.sizeMl,
          mrp: sku1.mrp,
          cases: 5,
          bottles: 0,
          totalQty: 5 * sku1.packQty,
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', indentTextPdfPath);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-row-0"]');
    const pdfIndStatus = await page.textContent('[data-testid="indent-extraction-status"]');
    assert.ok(pdfIndStatus.includes('pdf-text'), `Expected pdf-text: ${pdfIndStatus}`);
    record('INDENT', '4. Text-based Indent PDF extraction', pdfIndStatus);

    // INDENT TEST 5: Scanned Image-Only Indent PDF (OCR fallback)
    const scannedIndentPdf = await buildScannedImageOnlyPdf(page, 'indent_scanned_ocr.pdf', [
      'APSBCL RETAIL INDENT ORDER COPY',
      'Indent No: IND-2026-OCR05   Indent Date: 16-Feb-2026',
      'Outlet Code: 24084EG13   Outlet Name: Janapriya Wines',
      'SNo BrandNo Brand Name PackSize MRP Cases Btls Total',
      `1 ${sku1.brandNo} ${sku1.brandName.slice(0, 24)} ${sku1.sizeMl} ${sku1.mrp} 2 0 ${2 * sku1.packQty}`,
    ]);
    await page.setInputFiles('input[data-testid="indent-file-input"]', scannedIndentPdf);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-extraction-status"]', { timeout: 45000 });
    const ocrIndStatus = await page.textContent('[data-testid="indent-extraction-status"]');
    assert.ok(ocrIndStatus.includes('pdf-ocr'), `Expected pdf-ocr: ${ocrIndStatus}`);
    record('INDENT', '5. Scanned image-only Indent PDF (OCR)', ocrIndStatus);

    // INDENT TEST 6: Unknown brand number
    const unknownBrandXlsx = buildWorkbookIndentFile({
      fileName: 'indent_unknown_brand.xlsx',
      indentNo: 'IND-2026-UNK06',
      rows: [
        {
          brandNo: '9998',
          brandName: 'UNKNOWN SILVER RESERVE SCOTCH',
          packSize: '750ml',
          mrp: 1850,
          orderedCases: 2,
          orderedBottles: 0,
          totalOrderedQty: 24,
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', unknownBrandXlsx);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-row-0"]');
    const row0Text = await page.textContent('[data-testid="indent-row-0"]');
    assert.ok(row0Text.includes('UNKNOWN'), `Expected UNKNOWN badge: ${row0Text}`);
    assert.equal(await page.inputValue('select[aria-label="Resolve SKU for row 1"]'), '');
    record('INDENT', '6. Unknown brand number flagged without guessing', row0Text.slice(0, 90));

    // INDENT TEST 7: Ambiguous pack size
    const ambigPackXlsx = buildWorkbookIndentFile({
      fileName: 'indent_ambiguous_pack.xlsx',
      indentNo: 'IND-2026-AMB07',
      rows: [
        {
          brandNo: multiSku.brandNo,
          brandName: multiSku.brandName,
          packSize: '', // Missing pack on multi-pack brand forces AMBIGUOUS
          mrp: multiSku.mrp,
          orderedCases: 2,
          orderedBottles: 0,
          totalOrderedQty: '',
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', ambigPackXlsx);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-row-0"]');
    const ambText = await page.textContent('[data-testid="indent-row-0"]');
    assert.ok(ambText.includes('AMBIGUOUS'), `Expected AMBIGUOUS badge: ${ambText}`);
    assert.equal(await page.inputValue('select[aria-label="Resolve SKU for row 1"]'), '');
    record('INDENT', '7. Ambiguous pack size flagged for manual review', ambText.slice(0, 90));

    // INDENT TEST 8: Missing quantities
    const missingQtyCsv = buildCsvIndentFile({
      fileName: 'indent_missing_quantities.csv',
      indentNo: 'IND-2026-MIS08',
      rows: [
        {
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          packSize: sku1.sizeMl,
          mrp: sku1.mrp,
          orderedCases: '',
          orderedBottles: '',
          totalOrderedQty: '',
        },
      ],
    });
    await page.setInputFiles('input[data-testid="indent-file-input"]', missingQtyCsv);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-extraction-status"]');
    const missQtyStatus = await page.textContent('[data-testid="indent-extraction-status"]');
    assert.ok(missQtyStatus.includes('Missing Qty: 1'), `Expected Missing Qty: 1, got: ${missQtyStatus}`);
    assert.equal(await page.inputValue('input[aria-label="Row 1 Ordered Cases"]'), '', 'Missing cases must stay empty, not 0');
    record('INDENT', '8. Missing quantities preserved as null/missing', missQtyStatus);

    // INDENT TEST 1 & 9: Valid XLSX + Manual mapping + Correction + Import + Duplicate + Restart + Evidence check
    const indentValidXlsx = buildWorkbookIndentFile({
      fileName: 'indent_valid.xlsx',
      bookType: 'xlsx',
      indentNo: 'IND-2026-XLSX01',
      indentDate: '2026-02-16',
      rows: [
        {
          brandNo: sku1.brandNo,
          brandName: sku1.brandName,
          packSize: sku1.sizeMl,
          mrp: sku1.mrp,
          orderedCases: 6,
          orderedBottles: 0,
          totalOrderedQty: 6 * sku1.packQty,
        },
        {
          brandNo: '9999',
          brandName: 'UNLISTED SPECIAL BRAND',
          packSize: '750ml',
          mrp: 900,
          orderedCases: 2,
          orderedBottles: 0,
          totalOrderedQty: 24,
        },
      ],
    });
    const indentXlsxSha = sha256File(indentValidXlsx);

    await page.setInputFiles('input[data-testid="indent-file-input"]', indentValidXlsx);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-row-1"]');

    // Manually map unknown row 2 to sku2 and edit ordered cases 2 -> 3
    await page.selectOption('select[aria-label="Resolve SKU for row 2"]', sku2.id);
    await page.fill('input[aria-label="Row 2 Ordered Cases"]', '3');
    const row2BadgeAfter = await page.textContent('[data-testid="indent-row-1"]');
    assert.ok(row2BadgeAfter.includes('EXACT'), `Expected resolved EXACT badge, got: ${row2BadgeAfter}`);

    await page.click('button:has-text("CONFIRM & IMPORT")');
    await page.waitForSelector('button:has-text("YES")');
    await page.click('button:has-text("YES")');
    await page.waitForSelector('text=IND-2026-XLSX01 imported');
    await page.click('button:has-text("OK")');

    // Verify in Import History table
    await page.waitForSelector('table[data-testid="indent-history-table"] td:has-text("IND-2026-XLSX01")');
    record('INDENT', '1 & 9a. Valid XLSX + Manual mapping/edit + Import persisted', `SHA=${indentXlsxSha.slice(0, 12)}`);

    // INDENT TEST 9b: Duplicate Indent upload blocked in UI & 409
    await page.setInputFiles('input[data-testid="indent-file-input"]', indentValidXlsx);
    await page.click('button:has-text("EXTRACT INDENT")');
    await page.waitForSelector('[data-testid="indent-error-banner"]');
    const indDupText = await page.textContent('[data-testid="indent-error-banner"]');
    assert.ok(indDupText.includes('Duplicate'), `Expected duplicate indent alert: ${indDupText}`);
    record('INDENT', '9b. Duplicate indent blocked', indDupText);

    // Verify stored evidence file byte-for-byte SHA-256 via /api/evidence/:sha256
    const evIcdcRes = await fetch(`http://127.0.0.1:${API_PORT}/api/evidence/${validIcdcSha}`);
    assert.equal(evIcdcRes.status, 200, 'ICDC evidence download must return 200');
    const evIcdcHash = crypto.createHash('sha256').update(Buffer.from(await evIcdcRes.arrayBuffer())).digest('hex');
    assert.equal(evIcdcHash, validIcdcSha, 'Downloaded ICDC PDF bytes must match original SHA-256');

    const evIndRes = await fetch(`http://127.0.0.1:${API_PORT}/api/evidence/${indentXlsxSha}`);
    assert.equal(evIndRes.status, 200, 'Indent evidence download must return 200');
    const evIndHash = crypto.createHash('sha256').update(Buffer.from(await evIndRes.arrayBuffer())).digest('hex');
    assert.equal(evIndHash, indentXlsxSha, 'Downloaded Indent XLSX bytes must match original SHA-256');
    record('PERSISTENCE', 'SHA-256 binary evidence retrieval', 'Both ICDC PDF & Indent XLSX verified byte-for-byte');

    // Simulate application restart: close old BrowserContext (clears storage? Wait: test fresh browser context!)
    await ctx.close();
    const freshCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const freshPage = await freshCtx.newPage();
    await freshPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    // Note: if app_state_kv stored isAuthenticated:true, app restores straight to Home/current page!
    if (await freshPage.isVisible('button:has-text("LOGIN")')) {
      await freshPage.click('button:has-text("LOGIN")');
    }
    await freshPage.click('button.lc-nav-btn:has-text("REPORTS")');
    await freshPage.click('button.lc-dropdown-item:has-text("Indent Import")');
    await freshPage.waitForSelector('table[data-testid="indent-history-table"] td:has-text("IND-2026-XLSX01")');

    // Check ICDC persistence in SQLite bootstrap API
    const bootData = await (await fetch(`http://127.0.0.1:${API_PORT}/api/bootstrap`)).json();
    assert.equal(bootData.icdcHistory.length, 1, 'SQLite should persist 1 ICDC submission');
    assert.equal(bootData.icdcHistory[0].icdcNo, 'ICDC2026TEXT101');
    assert.equal(bootData.indentImports.length, 1, 'SQLite should persist 1 Indent import');
    assert.equal(bootData.indentImports[0].indentNo, 'IND-2026-XLSX01');
    assert.ok(bootData.stockLedger.length >= 2, 'Stock ledger should record receipt bottles for submitted SKUs');
    record('PERSISTENCE', 'Fresh context restart reload from SQLite', 'All ICDC, Indent & Stock Ledger records restored');

    // Verify Indent Estimate planning worksheet remains completely intact
    await freshPage.click('button.lc-nav-btn:has-text("REPORTS")');
    await freshPage.click('button.lc-dropdown-item:has-text("Indent Estimate")');
    await freshPage.waitForSelector('text=Last 30 days Sold');
    record('ISOLATION', 'Indent Estimate worksheet untouched', 'Original Indent Estimate table renders normally');

    await freshCtx.close();

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(
      unexpectedConsoleErrors.length,
      0,
      `Unexpected console errors: ${unexpectedConsoleErrors.join('; ')}`
    );

    fs.mkdirSync(path.resolve('docs'), { recursive: true });
    fs.writeFileSync(
      path.resolve('docs', 'doc-processing-test-results.json'),
      JSON.stringify({ passed: true, totalCases: results.length, results }, null, 2)
    );
    console.log(`\nALL ${results.length} DOCUMENT PROCESSING & PERSISTENCE CASES PASSED!`);
  } finally {
    if (browser) await browser.close();
    for (const proc of [uiProc, apiProc]) {
      if (proc?.pid) {
        try {
          execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: 'ignore' });
        } catch {
          proc.kill();
        }
      }
    }
    try {
      fs.rmSync(TMP_ROOT, { recursive: true, force: true });
    } catch {
      // ignore Windows file lock cleanup delay
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('DOCUMENT TEST SUITE FAILED:', err);
    process.exit(1);
  });
