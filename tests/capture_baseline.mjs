import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4174;
const BASE_URL = `http://localhost:${PORT}`;
const outDir = path.resolve('docs', 'regression_before');
fs.mkdirSync(outDir, { recursive: true });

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

async function run() {
  const serverProc = spawn('npx', ['vite', 'preview', '--configLoader', 'native', '--port', String(PORT), '--strictPort'], {
    shell: true,
    stdio: 'pipe',
  });
  let browser;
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
      const vpDir = path.join(outDir, vp.name);
      fs.mkdirSync(vpDir, { recursive: true });
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.waitForSelector('button:has-text("LOGIN")');
      await page.screenshot({ path: path.join(vpDir, 'login.png') });

      await page.click('button:has-text("LOGIN")');
      if (vp.width <= 540) {
        await page.waitForSelector('text=Day Wise Balance Sheet');
        await page.screenshot({ path: path.join(vpDir, 'mobile_home.png') });
        await ctx.close();
        continue;
      }

      await page.waitForSelector('text=STOCK POSITION');
      await page.screenshot({ path: path.join(vpDir, 'home.png') });

      await page.click('button.lc-nav-btn:has-text("STOCK")');
      await page.click('button.lc-dropdown-item:has-text("Upload ICDC")');
      await page.waitForSelector('button:has-text("PROCESS")');
      await page.screenshot({ path: path.join(vpDir, 'add_icdc.png') });

      await page.click('button.lc-nav-btn:has-text("SALE")');
      await page.click('button.lc-dropdown-item:has-text("TAB Entry")');
      await page.click('button:has-text("OK")');
      await page.waitForSelector('.lc-loading-overlay', { state: 'detached' });
      await page.screenshot({ path: path.join(vpDir, 'sale_entry.png') });

      await page.click('button.lc-nav-btn:has-text("REPORTS")');
      await page.click('button.lc-dropdown-item:has-text("Sale Sheet")');
      await page.waitForSelector('text=SUMMARY :-');
      await page.screenshot({ path: path.join(vpDir, 'sale_sheet.png') });

      await page.click('button.lc-nav-btn:has-text("REPORTS")');
      await page.click('button.lc-dropdown-item:has-text("Indent Estimate")');
      await page.waitForSelector('text=Last 30 days Sold');
      await page.screenshot({ path: path.join(vpDir, 'indent_estimate.png') });

      await ctx.close();
    }
    console.log('Baseline screenshots captured at 1440x900, 1280x800, 1024x768, 390x844.');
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

run().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
