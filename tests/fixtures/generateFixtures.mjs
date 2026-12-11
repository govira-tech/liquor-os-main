import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export const FIXTURE_DIR = path.resolve('tests', 'fixtures', 'generated');

function ensureDir() {
  fs.mkdirSync(FIXTURE_DIR, { recursive: true });
}

export function buildTextIcdcPdf({
  fileName,
  storeCode = '24084EG13',
  storeName = 'Janapriya Wines',
  invoiceDate = '15-Nov-2026',
  icdcNo = 'ICDC08425046134833',
  challanRef = '80209055479999',
  challanAmount = 334883,
  lines = [],
  issuePrice = 0,
  cess = 0,
  addPrevFee = 0,
  addRet = 0,
  tcs = 0,
  invoiceValue = 0,
  includeMetadata = true,
}) {
  ensureDir();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('courier', 'normal');
  doc.setFontSize(9.5);

  let y = 36;
  const writeln = (txt) => {
    doc.text(txt, 24, y);
    y += 14;
  };

  writeln('ANDHRA PRADESH STATE BEVERAGES CORPORATION LIMITED');
  writeln('ICDC CUM INVOICE RECEIPT (DEPOT COPY)');
  if (includeMetadata) {
    writeln(`Retailer: ${storeName}   Store Code: ${storeCode}`);
    if (icdcNo) writeln(`ICDC No: ${icdcNo}   Invoice Date: ${invoiceDate}`);
    if (challanRef) writeln(`Challan Reference No: ${challanRef}   Challan Amount: ${challanAmount}`);
  } else {
    writeln(`Retailer: ${storeName}   Store Code: ${storeCode}`);
  }
  writeln('--------------------------------------------------------------------------------------------');
  writeln('SNo  BrandNo  Brand Name                        Pack         MRP   Cs  Btl  Case/BtlRate   Total');
  writeln('--------------------------------------------------------------------------------------------');

  for (const row of lines) {
    const sno = String(row.sno).padEnd(4);
    const bno = String(row.brandNo).padEnd(8);
    const bname = String(row.brandName).slice(0, 32).padEnd(33);
    const pack = String(row.pack).padEnd(12);
    const mrp = String(row.mrp).padStart(5);
    const cs = String(row.cases).padStart(4);
    const bt = String(row.bottles).padStart(4);
    const rate = `${row.caseRate}/${row.btlRate}`.padStart(14);
    const tot = String(row.total).padStart(10);
    writeln(`${sno}${bno}${bname}${pack}${mrp}${cs}${bt}${rate}${tot}`);
  }

  writeln('--------------------------------------------------------------------------------------------');
  if (issuePrice !== null) writeln(`Issue Price: ${Number(issuePrice).toFixed(2)}`);
  if (cess !== null) writeln(`CESS: ${Number(cess).toFixed(2)}`);
  if (addPrevFee !== null) writeln(`ADD. PREV. FEE: ${Number(addPrevFee).toFixed(2)}`);
  if (addRet !== null) writeln(`ADD. RET: ${Number(addRet).toFixed(2)}`);
  if (tcs !== null) writeln(`TCS: ${Number(tcs).toFixed(2)}`);
  if (invoiceValue !== null) writeln(`Invoice Value: ${Number(invoiceValue).toFixed(2)}`);

  const outPath = path.join(FIXTURE_DIR, fileName);
  const bytes = Buffer.from(doc.output('arraybuffer'));
  fs.writeFileSync(outPath, bytes);
  return outPath;
}

/**
 * Generates a genuinely image-only PDF (ZERO embedded PDF text objects!)
 * by rasterizing text lines onto an HTML5 canvas inside Playwright and embedding
 * the resulting PNG image via jsPDF.addImage.
 */
export async function buildScannedImageOnlyPdf(page, fileName, textLines) {
  ensureDir();
  const dataUrl = await page.evaluate((lines) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1650;
    canvas.height = 2200;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fcfcfb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle scanner paper grain without hurting glyph clarity
    ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
    for (let i = 0; i < 400; i++) {
      const gx = (i * 173) % canvas.width;
      const gy = (i * 311) % canvas.height;
      ctx.fillRect(gx, gy, 2, 2);
    }

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 26px "Courier New", monospace';
    let y = 90;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 48, y);
      y += 42;
      if (i === 5) {
        ctx.font = '23px "Courier New", monospace';
      }
    }
    return canvas.toDataURL('image/png');
  }, textLines);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  // Pure raster image only — NO doc.text calls!
  doc.addImage(dataUrl, 'PNG', 0, 0, 595, 842);
  const outPath = path.join(FIXTURE_DIR, fileName);
  fs.writeFileSync(outPath, Buffer.from(doc.output('arraybuffer')));
  return outPath;
}

export function buildTextIndentPdf({
  fileName,
  indentNo = 'IND-2026-PDF01',
  indentDate = '16-Feb-2026',
  outletCode = '24084EG13',
  storeName = 'Janapriya Wines',
  rows = [],
}) {
  ensureDir();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('courier', 'normal');
  doc.setFontSize(9.5);
  let y = 36;
  const writeln = (t) => {
    doc.text(t, 24, y);
    y += 15;
  };
  writeln('APSBCL RETAIL INDENT ORDER COPY');
  writeln(`Indent No: ${indentNo}   Indent Date: ${indentDate}`);
  writeln(`Outlet Code: ${outletCode}   Outlet Name: ${storeName}`);
  writeln('---------------------------------------------------------------------------');
  writeln('SNo BrandNo Brand Name                      PackSize  MRP  Cases Btls Total');
  rows.forEach((r, idx) => {
    const sno = String(idx + 1).padEnd(4);
    const bno = String(r.brandNo).padEnd(8);
    const name = String(r.brandName).slice(0, 30).padEnd(32);
    const pack = String(r.packSize).padEnd(9);
    const mrp = String(r.mrp).padStart(5);
    const cs = String(r.cases ?? '--').padStart(5);
    const bt = String(r.bottles ?? '--').padStart(5);
    const tot = String(r.totalQty ?? '--').padStart(6);
    writeln(`${sno}${bno}${name}${pack}${mrp}${cs}${bt}${tot}`);
  });
  const outPath = path.join(FIXTURE_DIR, fileName);
  fs.writeFileSync(outPath, Buffer.from(doc.output('arraybuffer')));
  return outPath;
}

export function buildWorkbookIndentFile({
  fileName,
  bookType = 'xlsx',
  indentNo = 'IND-2026-0041',
  indentDate = '2026-02-16',
  outletCode = '24084EG13',
  storeName = 'Janapriya Wines',
  includeStageColumns = false,
  rows = [],
}) {
  ensureDir();
  const header = [
    'S.No',
    'Brand No',
    'Brand Name',
    'Pack Size',
    'MRP',
    'Ordered Cases',
    'Ordered Bottles',
    'Total Ordered Qty',
  ];
  if (includeStageColumns) {
    header.push('Approved Cases', 'Dispatched Cases');
  }

  const sheetRows = [
    ['APSBCL ONLINE INDENT PORTAL EXPORT'],
    ['Indent No', indentNo, 'Indent Date', indentDate],
    ['Outlet Code', outletCode, 'Outlet Name', storeName],
    [],
    header,
  ];

  rows.forEach((r, idx) => {
    const rowArr = [
      idx + 1,
      r.brandNo,
      r.brandName,
      r.packSize,
      r.mrp,
      r.orderedCases ?? '',
      r.orderedBottles ?? '',
      r.totalOrderedQty ?? '',
    ];
    if (includeStageColumns) {
      rowArr.push(r.approvedCases ?? '', r.dispatchedCases ?? '');
    }
    sheetRows.push(rowArr);
  });

  const ws = XLSX.utils.aoa_to_sheet(sheetRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'APSBCL_Indent');
  const outPath = path.join(FIXTURE_DIR, fileName);
  const buf = XLSX.write(wb, { type: 'buffer', bookType });
  fs.writeFileSync(outPath, buf);
  return outPath;
}

export function buildCsvIndentFile({
  fileName,
  indentNo = 'IND-2026-CSV01',
  indentDate = '2026-02-16',
  outletCode = '24084EG13',
  storeName = 'Janapriya Wines',
  rows = [],
}) {
  ensureDir();
  const lines = [
    `Indent No,${indentNo},Indent Date,${indentDate}`,
    `Outlet Code,${outletCode},Outlet Name,${storeName}`,
    'S.No,Brand No,Brand Name,Pack Size,MRP,Ordered Cases,Ordered Bottles,Total Ordered Qty',
  ];
  rows.forEach((r, idx) => {
    const safeName = `"${String(r.brandName).replace(/"/g, '""')}"`;
    lines.push(
      [
        idx + 1,
        r.brandNo,
        safeName,
        r.packSize,
        r.mrp ?? '',
        r.orderedCases ?? '',
        r.orderedBottles ?? '',
        r.totalOrderedQty ?? '',
      ].join(',')
    );
  });
  const outPath = path.join(FIXTURE_DIR, fileName);
  fs.writeFileSync(outPath, lines.join('\r\n'), 'utf8');
  return outPath;
}

export function buildInvalidAndCorruptedFixtures() {
  ensureDir();
  const invalidPath = path.join(FIXTURE_DIR, 'icdc_invalid_text.pdf');
  fs.writeFileSync(invalidPath, 'THIS IS A PLAIN TEXT FILE, NOT A VALID PDF DOCUMENT.\n', 'utf8');

  const corruptPath = path.join(FIXTURE_DIR, 'icdc_corrupted.pdf');
  fs.writeFileSync(
    corruptPath,
    Buffer.from('%PDF-1.4\n1 0 obj\n<< /Corrupt true >>\nendobj\n\x00\xff\xfeTRUNCATED_STREAM_GARBAGE'),
  );

  return { invalidPath, corruptPath };
}
