import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4176;
const BASE_URL = `http://localhost:${PORT}`;

const beforeDir = path.resolve('docs', 'regression_before');
const afterDir = path.resolve('docs', 'regression_after');
const cmpDir = path.resolve('docs', 'regression_comparisons');
fs.mkdirSync(afterDir, { recursive: true });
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
      if (Date.now() - start > timeoutMs) return reject(new Error('Server timeout'));
      setTimeout(check, 200);
    };
    check();
  });
}

function comparePngs(beforePath, afterPath, cmpOutPath) {
  const b = PNG.sync.read(fs.readFileSync(beforePath));
  const a = PNG.sync.read(fs.readFileSync(afterPath));

  const w = b.width + a.width + 10;
  const h = Math.max(b.height, a.height);
  const side = new PNG({ width: w, height: h, fill: true });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (w * y + x) << 2;
      side.data[idx] = 45;
      side.data[idx + 1] = 52;
      side.data[idx + 2] = 64;
      side.data[idx + 3] = 255;
    }
  }
  PNG.bitblt(b, side, 0, 0, b.width, b.height, 0, 0);
  PNG.bitblt(a, side, 0, 0, a.width, a.height, b.width + 10, 0);
  fs.writeFileSync(cmpOutPath, PNG.sync.write(side));

  const cw = Math.min(b.width, a.width);
  const ch = Math.min(b.height, a.height);
  let diffPixels = 0;
  let totalPixels = cw * ch;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const i = (b.width * y + x) << 2;
      const j = (a.width * y + x) << 2;
      const delta =
        Math.abs(b.data[i] - a.data[j]) +
        Math.abs(b.data[i + 1] - a.data[j + 1]) +
        Math.abs(b.data[i + 2] - a.data[j + 2]);
      if (delta > 24) diffPixels++;
    }
  }
  const diffPct = +((diffPixels / Math.max(1, totalPixels)) * 100).toFixed(2);
  return {
    beforeSize: `${b.width}x${b.height}`,
    afterSize: `${a.width}x${a.height}`,
    pixelDiffPct: diffPct,
  };
}

async function run() {
  const serverProc = spawn(
    'npx',
    ['vite', 'preview', '--configLoader', 'native', '--port', String(PORT), '--strictPort'],
    { shell: true, stdio: 'pipe' }
  );
  let browser;
  const report = [];

  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    const viewports = [
      { name: '1440x900', width: 1440, height: 900 },
      { name: '1280x800', width: 1280, height: 800 },
      { name: '1024x768', width: 1024, height: 768 },
      { name: '390x844', width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      const vpAfterDir = path.join(afterDir, vp.name);
      const vpBeforeDir = path.join(beforeDir, vp.name);
      fs.mkdirSync(vpAfterDir, { recursive: true });

      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      const captureAndDiff = async (screenFile) => {
        const afterFile = path.join(vpAfterDir, screenFile);
        const beforeFile = path.join(vpBeforeDir, screenFile);
        await page.screenshot({ path: afterFile });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 4
        );
        const cmp = fs.existsSync(beforeFile)
          ? comparePngs(beforeFile, afterFile, path.join(cmpDir, `${vp.name}_${screenFile}`))
          : null;
        report.push({ viewport: vp.name, screen: screenFile, overflow, ...cmp });
        assert.equal(overflow, false, `Horizontal overflow detected on ${vp.name} ${screenFile}`);
      };

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.waitForSelector('button:has-text("LOGIN")');
      await captureAndDiff('login.png');

      await page.click('button:has-text("LOGIN")');
      if (vp.width <= 540) {
        await page.waitForSelector('text=Day Wise Balance Sheet');
        await captureAndDiff('mobile_home.png');
        await ctx.close();
        continue;
      }

      await page.waitForSelector('text=STOCK POSITION');
      await captureAndDiff('home.png');

      await page.click('button.lc-nav-btn:has-text("STOCK")');
      await page.click('button.lc-dropdown-item:has-text("Upload ICDC")');
      await page.waitForSelector('button:has-text("PROCESS")');
      await captureAndDiff('add_icdc.png');

      await page.click('button.lc-nav-btn:has-text("SALE")');
      await page.click('button.lc-dropdown-item:has-text("TAB Entry")');
      await page.click('button:has-text("OK")');
      await page.waitForSelector('.lc-loading-overlay', { state: 'detached' });
      await captureAndDiff('sale_entry.png');

      await page.click('button.lc-nav-btn:has-text("REPORTS")');
      await page.click('button.lc-dropdown-item:has-text("Sale Sheet")');
      await page.waitForSelector('text=SUMMARY :-');
      await captureAndDiff('sale_sheet.png');

      await page.click('button.lc-nav-btn:has-text("REPORTS")');
      await page.click('button.lc-dropdown-item:has-text("Indent Estimate")');
      await page.waitForSelector('text=Last 30 days Sold');
      await captureAndDiff('indent_estimate.png');

      // Also capture new Indent Import page at each desktop viewport & verify zero overflow
      await page.click('button.lc-nav-btn:has-text("REPORTS")');
      await page.click('button.lc-dropdown-item:has-text("Indent Import")');
      await page.waitForSelector('button:has-text("EXTRACT INDENT")');
      await captureAndDiff('indent_import.png');

      await ctx.close();
    }

    fs.writeFileSync(
      path.resolve('docs', 'visual-regression-results.json'),
      JSON.stringify({ passed: true, comparisons: report }, null, 2)
    );
    console.table(report);
    console.log('Visual regression suite completed with 0 horizontal overflows!');
  } finally {
    if (browser) await browser.close();
    if (serverProc.pid) {
      try {
        execSync(`taskkill /pid ${serverProc.pid} /T /F`, { stdio: 'ignore' });
      } catch {
        serverProc.kill();
      }
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('VISUAL REGRESSION FAILED:', err);
    process.exit(1);
  });
