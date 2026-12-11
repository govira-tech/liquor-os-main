import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import { buildTextIcdcPdf } from './fixtures/generateFixtures.mjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const API_PORT = 3012;
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
const TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'liquor-os-e2e-'));
const DB_PATH = path.join(TMP_ROOT, 'e2e.sqlite');
const EVIDENCE_DIR = path.join(TMP_ROOT, 'evidence');

const implDir = path.resolve('docs', 'screenshots');
const cmpDir = path.resolve('docs', 'comparisons');
const refDir = path.resolve('reference', 'screens');
fs.mkdirSync(implDir, { recursive: true });
fs.mkdirSync(cmpDir, { recursive: true });

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {
        // retry
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`Server did not respond within ${timeoutMs}ms`));
      }
      setTimeout(check, 250);
    };
    check();
  });
}

function makeSideBySide(refFile, implFile, outFile) {
  if (!fs.existsSync(refFile) || !fs.existsSync(implFile)) return null;
  const ref = PNG.sync.read(fs.readFileSync(refFile));
  const impl = PNG.sync.read(fs.readFileSync(implFile));
  const w = ref.width + impl.width + 12;
  const h = Math.max(ref.height, impl.height);
  const out = new PNG({ width: w, height: h, fill: true });

  // Fill divider grey
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (w * y + x) << 2;
      out.data[i] = 40;
      out.data[i + 1] = 44;
      out.data[i + 2] = 52;
      out.data[i + 3] = 255;
    }
  }
  PNG.bitblt(ref, out, 0, 0, ref.width, ref.height, 0, 0);
  PNG.bitblt(impl, out, 0, 0, impl.width, impl.height, ref.width + 12, 0);
  fs.writeFileSync(outFile, PNG.sync.write(out));

  // Coarse layout similarity score on overlapping region (downsampled 32px grid luminance delta)
  const cw = Math.min(ref.width, impl.width);
  const ch = Math.min(ref.height, impl.height);
  let totalDiff = 0;
  let samples = 0;
  for (let y = 0; y < ch; y += 8) {
    for (let x = 0; x < cw; x += 8) {
      const ri = (ref.width * y + x) << 2;
      const ii = (impl.width * y + x) << 2;
      const dr = Math.abs(ref.data[ri] - impl.data[ii]);
      const dg = Math.abs(ref.data[ri + 1] - impl.data[ii + 1]);
      const db = Math.abs(ref.data[ri + 2] - impl.data[ii + 2]);
      totalDiff += (dr + dg + db) / 3;
      samples++;
    }
  }
  const meanLumDiff = +(totalDiff / Math.max(1, samples)).toFixed(2);
  return { refSize: `${ref.width}x${ref.height}`, implSize: `${impl.width}x${impl.height}`, meanChannelDelta: meanLumDiff };
}

async function run() {
  console.log('Starting isolated SQLite API + Vite preview server...');
  const apiProc = spawn('node', ['server/index.mjs'], {
    env: {
      ...process.env,
      LIQUOR_OS_API_PORT: String(API_PORT),
      LIQUOR_OS_DB_PATH: DB_PATH,
      LIQUOR_OS_EVIDENCE_DIR: EVIDENCE_DIR,
    },
    stdio: 'pipe',
  });
  const serverProc = spawn('npx', ['vite', 'preview', '--configLoader', 'native', '--port', String(PORT), '--strictPort'], {
    shell: true,
    env: {
      ...process.env,
      LIQUOR_OS_API_PORT: String(API_PORT),
    },
    stdio: 'pipe',
  });

  let browser;
  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  try {
    await waitForServer(`http://127.0.0.1:${API_PORT}/api/health`);
    await waitForServer(BASE_URL);
    console.log('Server ready at', BASE_URL);

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const snap = async (name, refMatch) => {
      const dest = path.join(implDir, name);
      await page.screenshot({ path: dest });
      let stats = null;
      if (refMatch) {
        stats = makeSideBySide(
          path.join(refDir, refMatch),
          dest,
          path.join(cmpDir, `cmp_${name}`)
        );
      }
      results.push({ screen: name, reference: refMatch ?? '-', stats });
    };

    // 1. Login Screen
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('button:has-text("LOGIN")');
    await snap('01_login.png', '01_login.png');

    // Login -> Outlet Home
    await page.click('button:has-text("LOGIN")');
    await page.waitForSelector('text=STOCK POSITION');
    assert.ok(await page.isVisible('text=3,50,55,080'), 'Initial Stock Position should be 3,50,55,080');
    assert.ok(await page.isVisible('text=3,16,06,432'), 'Initial Stock Lifting should be 3,16,06,432');
    await snap('02_home_outlet.png', '02_home_outlet.png');

    // 2. STOCK Dropdown -> Upload ICDC
    await page.click('button.lc-nav-btn:has-text("STOCK")');
    await page.waitForSelector('text=Upload ICDC');
    await snap('02b_home_stock_menu.png', '02b_home_stock_menu.png');
    await page.click('button.lc-dropdown-item:has-text("Upload ICDC")');
    await page.waitForSelector('button:has-text("PROCESS")');

    // Trigger File is required error
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('text=File is required.');
    await snap('03_icdc_empty_error.png', '03_icdc_empty_error.png');

    // Upload real APSBCL ICDC PDF (using SKUs >= index 2 so Sale Entry SKU 1 & 2 stock remains baseline-exact)
    const catalogueProducts = await page.evaluate(() => {
      const raw = localStorage.getItem('govira_liquor_os_2_state_v1');
      return raw ? JSON.parse(raw).products : [];
    });
    const pA = catalogueProducts[2] || catalogueProducts[0];
    const pB = catalogueProducts[3] || catalogueProducts[1];
    const aTot = +(2 * pA.unitRatePerCase).toFixed(2);
    const bTot = +(1 * pB.unitRatePerCase).toFixed(2);
    const issueSum = +(aTot + bTot).toFixed(2);
    const cessVal = +(issueSum * 0.006586).toFixed(2);
    const prevFeeVal = +(issueSum * 0.023033).toFixed(2);
    const retVal = +(issueSum * 0.185136).toFixed(2);
    const tcsVal = Math.round(issueSum * 0.012149);
    const invTotal = +(issueSum + cessVal + prevFeeVal + retVal + tcsVal).toFixed(2);

    const e2ePdfPath = buildTextIcdcPdf({
      fileName: 'e2e_icdc_real.pdf',
      icdcNo: 'ICDC08425046134833',
      invoiceDate: '15-Nov-2026',
      lines: [
        {
          sno: 1,
          brandNo: pA.brandNo,
          brandName: pA.brandName,
          pack: `${pA.packQty} | ${pA.sizeMl.replace('ml', ' ml')}`,
          mrp: pA.mrp,
          cases: 2,
          bottles: 0,
          caseRate: pA.unitRatePerCase,
          btlRate: pA.unitRatePerBottle,
          total: aTot,
        },
        {
          sno: 2,
          brandNo: pB.brandNo,
          brandName: pB.brandName,
          pack: `${pB.packQty} | ${pB.sizeMl.replace('ml', ' ml')}`,
          mrp: pB.mrp,
          cases: 1,
          bottles: 0,
          caseRate: pB.unitRatePerCase,
          btlRate: pB.unitRatePerBottle,
          total: bTot,
        },
      ],
      issuePrice: issueSum,
      cess: cessVal,
      addPrevFee: prevFeeVal,
      addRet: retVal,
      tcs: tcsVal,
      invoiceValue: invTotal,
    });

    await page.setInputFiles('input[data-testid="icdc-file-input"]', e2ePdfPath);
    await page.click('button:has-text("PROCESS")');
    await page.waitForSelector('text=Sheet Date : 15-Nov-2026');
    assert.equal(await page.inputValue('input[aria-label="ICDC No"]'), 'ICDC08425046134833');
    await snap('03b_icdc_populated.png', '03b_icdc_populated.png');

    // Submit ICDC -> Confirm -> Success
    await page.click('button:has-text("SUBMIT")');
    await page.waitForSelector('text=Are you sure you want to submit 15-Nov-2026 invoice');
    await snap('03c_icdc_confirm_modal.png', '03c_icdc_confirm_modal.png');
    await page.click('button:has-text("YES")');
    await page.waitForSelector('text=Invoice submitted Successfully');
    await snap('03d_icdc_success_modal.png', '03d_icdc_success_modal.png');
    await page.click('button:has-text("OK")');

    // Verify Home KPI incremented dynamically from real PDF stock delta
    const expectedPosDelta = 2 * pA.packQty * pA.mrp + 1 * pB.packQty * pB.mrp;
    const expectedNewPos = (35055080 + expectedPosDelta).toLocaleString('en-IN');
    const expectedNewLift = (31606432 + Math.round(invTotal)).toLocaleString('en-IN');
    await page.click('.lc-brand');
    await page.waitForSelector(`text=${expectedNewPos}`);
    assert.ok(await page.isVisible(`text=${expectedNewLift}`), `Stock Lifting should update to ${expectedNewLift}`);

    // 3. SALE -> TAB Entry
    await page.click('button.lc-nav-btn:has-text("SALE")');
    await page.waitForSelector('text=TAB Entry');
    await snap('04_sale_menu.png', '04_sale_menu.png');
    await page.click('button.lc-dropdown-item:has-text("TAB Entry")');
    await page.waitForSelector('button:has-text("OK")');
    await snap('04b_sale_store_modal.png', '04b_sale_store_modal.png');
    await page.selectOption('select[aria-label="SELECT STORE"]', '24084EG13');
    await page.click('button:has-text("OK")');
    await page.waitForSelector('.lc-loading-overlay', { state: 'detached' });
    await page.waitForSelector('input[aria-label="CLOSING CASES"]');
    await snap('04c_sale_entry.png', '04c_sale_entry.png');

    // Edit SKU 1 (86 cases, 12 bottles -> +8,640 on top of initial seed 27,360 = 36,000)
    await page.fill('input[aria-label="CLOSING CASES"]', '86');
    await page.fill('input[aria-label="CLOSING BOTTLES"]', '12');
    assert.ok(await page.isVisible('text=Total sale :36,000'), 'Total sale should equal 36,000');

    // Next -> Edit SKU 2 (80 cases, 46 bottles -> +9,360 = 45,360)
    await page.click('button:has-text("NEXT")');
    await page.waitForSelector('text=Rs360-1944b');
    await page.fill('input[aria-label="CLOSING CASES"]', '80');
    await page.fill('input[aria-label="CLOSING BOTTLES"]', '46');
    assert.ok(await page.isVisible('text=Total sale :45,360'), 'Total sale should equal 45,360');
    await snap('04d_sale_entry_edited.png', '04d_sale_entry_edited.png');

    // Save Sale
    await page.click('button:has-text("SAVE SALE")');
    await page.waitForSelector('text=Are you sure you want to Save Sale on 15-Nov-2026?');
    await snap('04e_sale_save_confirm.png', '04e_sale_save_confirm.png');
    await page.click('button:has-text("YES")');
    await page.waitForSelector('text=Sale Added Successfully');

    // Close Counter -> 4-Stage Wizard
    await page.click('button:has-text("CLOSE COUNTER")');
    await page.waitForSelector('text=Are you sure you want to Close Counter 15-Nov-2026?');
    await snap('04f_sale_close_confirm.png', '04f_sale_close_confirm.png');
    await page.click('button:has-text("YES")');
    await page.waitForSelector('text=Total Liquor Sale : 45360');
    await snap('05b_closing_step1_preview.png', '05b_closing_step1_preview.png');

    // Stage 2: Other Income
    await page.click('.lc-wizard-modal button:has-text("Next")');
    await page.waitForSelector('text=ADD Income');
    await snap('05c_closing_step2_other_income.png', '05c_closing_step2_other_income.png');

    // Stage 3: Expenses -> add STOCK_OUT 100
    await page.click('.lc-wizard-modal button:has-text("Next")');
    await page.waitForSelector('text=ADD EXPENSES');
    await snap('05d_closing_step3_expenses.png', '05d_closing_step3_expenses.png');
    await page.selectOption('.lc-wizard-modal select', 'STOCK_OUT');
    await page.fill('.lc-wizard-modal input[type="number"]', '100');
    await page.click('.lc-wizard-modal button:has-text("ADD")');
    await page.waitForSelector('text=Total : 100');
    await snap('05e_closing_step3_added.png', '05e_closing_step3_added.png');

    // Stage 4: Closing -> SHORT 900 then EXCESS -1100
    await page.click('.lc-wizard-modal button:has-text("Next")');
    await page.waitForSelector('input[aria-label="UPI"]');
    await page.fill('input[aria-label="UPI"]', '4000');
    await page.fill('input[aria-label="CARD"]', '8000');
    await page.fill('input[aria-label="CASH"]', '32360');
    assert.ok(await page.isVisible('text=SHORT : 900'), 'Should display SHORT : 900');
    await snap('05f_closing_step4_short.png', '05f_closing_step4_short.png');

    await page.fill('input[aria-label="CASH"]', '34360');
    assert.ok(await page.isVisible('text=Excess : -1100'), 'Should display Excess : -1100');
    await snap('05g_closing_step4_excess.png', '05g_closing_step4_excess.png');

    await page.click('.lc-wizard-modal button:has-text("SUBMIT")');

    // 4. Sale Sheet & Excise Report
    await page.waitForSelector('text=Janapriya Wines,RAJAHMUNDRY');
    await page.evaluate(() => document.querySelector('.lc-snackbar-btn')?.click());
    await snap('06a_sale_sheet_top.png', '06a_sale_sheet_top.png');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(150);
    await snap('06b_sale_sheet_summary.png', '06b_sale_sheet_summary.png');
    await page.evaluate(() => window.scrollTo(0, 0));

    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.waitForSelector('text=Stock Position');
    await snap('11a_reports_dropdown.png', '11a_reports_dropdown.png');
    await page.click('button.lc-dropdown-item:has-text("Stock Position")');
    await page.waitForSelector('text=OPENING BALANCE');
    await snap('07a_excise_sheet_top.png', '07a_excise_sheet_top.png');

    // 5. Switch to Syndicate Mode -> Stock Transfer -> Multi-Outlet Sale Report
    await page.click('button.lc-nav-btn:has-text("24084EG13sa")');
    await page.click('button.lc-dropdown-item:has-text("Syndicate Mode")');
    await page.waitForSelector('text=LAST 11 DAY SALE');
    await snap('09a_syndicate_home.png', '09a_syndicate_home.png');

    await page.click('button.lc-nav-btn:has-text("STOCK")');
    await page.click('button.lc-dropdown-item:has-text("Stock Transfer")');
    await page.waitForSelector('text=*Please select FromStore and ToStore');
    await page.click('.lc-outlined-field:has-text("FROM STORE")');
    await page.click('button.lc-dropdown-item:has-text("S V Wines - 24074082")');
    await page.waitForTimeout(300);
    await page.click('.lc-outlined-field:has-text("TO STORE")');
    await page.click('button.lc-dropdown-item:has-text("SV WINES - 24074085")');
    await page.click('text=SELECT PRODUCT');
    await page.click('button.lc-dropdown-item:has-text("TROPICANA VSOP BRANDY")');
    await page.fill('.lc-outlined-field:has-text("CASES *") input', '1');
    await page.click('button:has-text("ADD")');
    await page.waitForSelector('text=3378.24');
    await page.evaluate(() => document.querySelector('.lc-snackbar-btn')?.click());
    await snap('10c_stock_transfer_added.png', '10c_stock_transfer_added.png');
    await page.click('button:has-text("SUBMIT")');

    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.click('button.lc-dropdown-item:has-text("Sale Report")');
    await page.waitForSelector('text=TOTAL SALE AMOUNT');
    await page.evaluate(() => document.querySelector('.lc-snackbar-btn')?.click());
    await snap('11b_multi_sale_report.png', '11b_multi_sale_report.png');

    // 6. Indent Estimate, Profit/Loss, Classic Dashboard, Mobile Views
    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.click('button.lc-dropdown-item:has-text("Indent Estimate")');
    await page.waitForSelector('text=Last 30 days Sold');
    await snap('12_indent_estimate.png', '12_indent_estimate.png');

    // Verify editable Indent Case recalculates Investment live
    const indentInput = page.locator('tbody tr').first().locator('input[type="number"]');
    await indentInput.fill('31');
    await page.waitForSelector('text=429003');

    // Verify Multi-Outlet Sale Report Excel & PDF downloads + Sale Sheet Excel download work cleanly
    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.click('button.lc-dropdown-item:has-text("Sale Sheet")');
    const [dlExcel] = await Promise.all([
      page.waitForEvent('download'),
      page.click('button:has-text("Export Excel")'),
    ]);
    assert.ok(dlExcel.suggestedFilename().endsWith('.xlsx'), 'Sale Sheet Excel download should be .xlsx');

    const [dlPdf] = await Promise.all([
      page.waitForEvent('download'),
      page.click('button:has-text("Download PDF")'),
    ]);
    assert.ok(dlPdf.suggestedFilename().endsWith('.pdf'), 'Sale Sheet PDF download should be .pdf');

    await page.click('button.lc-nav-btn:has-text("REPORTS")');
    await page.click('button.lc-dropdown-item:has-text("Profit/Loss Report")');
    await page.waitForSelector('text=26,617,268');
    await snap('13_profit_loss.png', '13_profit_loss.png');

    await page.click('button.lc-nav-btn:has-text("KUNTHAKAL")');
    await page.click('button.lc-dropdown-item:has-text("Dashboard (Classic View)")');
    await page.waitForSelector('text=Highest Discount Dues');
    await snap('14_legacy_dashboard.png', '14_legacy_dashboard.png');

    await page.click('button.lc-nav-btn:has-text("KUNTHAKAL")');
    await page.click('button.lc-dropdown-item:has-text("Mobile Companion View")');
    await page.waitForSelector('text=Day Wise Balance Sheet');
    await snap('16a_mobile_home.png', '16_mobile_screens.png');
    await page.click('button:has-text("Sale Report")');
    await page.waitForSelector('text=BEER Cases : 42');
    await snap('16b_mobile_sale_report.png', null);
    await page.click('button:has-text("Back")');
    await page.click('button:has-text("Company Wise Discount")');
    await page.waitForSelector('text=Khajuraho');
    await snap('16c_mobile_discount.png', null);

    // 7. Multi-Viewport Responsive Check
    await page.click('button:has-text("Desktop")');
    await page.waitForSelector('text=LAST 11 DAY SALE');
    const viewports = [
      { w: 1440, h: 900 },
      { w: 1280, h: 800 },
      { w: 1024, h: 768 },
      { w: 820, h: 1180 },
      { w: 390, h: 844 },
    ];
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(implDir, `vp_${vp.w}x${vp.h}.png`) });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 4);
      results.push({ viewport: `${vp.w}x${vp.h}`, horizontalOverflow: overflow });
    }

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);

    fs.writeFileSync(
      path.resolve('docs', 'verification-results.json'),
      JSON.stringify({ passed: true, consoleErrors, pageErrors, results }, null, 2)
    );
    console.log('ALL E2E VERIFICATIONS PASSED! Screenshots & comparisons saved.');
  } finally {
    if (browser) await browser.close();
    for (const proc of [serverProc, apiProc]) {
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
      // ignore
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('E2E FAILED:', err);
    process.exit(1);
  });
