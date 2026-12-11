import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { initDatabase, saveEvidenceFile } from './db.mjs';

const PORT = Number(process.env.LIQUOR_OS_API_PORT || 3001);
const { db, dbPath, evidenceDir } = initDatabase();

function json(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 40 * 1024 * 1024) {
        reject(new Error('Payload exceeds 40 MB limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (e) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function queryIcdcHistory() {
  const subs = db.prepare(`SELECT * FROM icdc_submissions ORDER BY submitted_at DESC`).all();
  const getItems = db.prepare(`SELECT * FROM icdc_line_items WHERE submission_id = ? ORDER BY line_no ASC`);
  const getDoc = db.prepare(`SELECT id, sha256, original_filename, mime_type, byte_size, extraction_method, confidence, uploaded_at FROM documents WHERE id = ?`);

  return subs.map((s) => ({
    id: s.id,
    documentId: s.document_id,
    sha256: s.sha256,
    storeId: s.store_id,
    storeName: s.store_name,
    invoiceDate: s.invoice_date,
    icdcNo: s.icdc_no,
    challanRef: s.challan_ref || '',
    challanAmount: s.challan_amount || 0,
    issuePrice: s.issue_price,
    cess: s.cess,
    addPrevFee: s.add_prev_fee,
    addRet: s.add_ret,
    tcs: s.tcs,
    invoiceValue: s.invoice_value,
    otherCharges: s.other_charges || 0,
    extractionMethod: s.extraction_method,
    extractionConfidence: s.extraction_confidence,
    warnings: JSON.parse(s.warnings_json || '[]'),
    corrections: JSON.parse(s.corrections_json || '{}'),
    status: s.status,
    submittedAt: s.submitted_at,
    document: s.document_id ? getDoc.get(s.document_id) : null,
    fileName: (s.document_id ? getDoc.get(s.document_id)?.original_filename : null) || '',
    items: getItems.all(s.id).map((it) => ({
      id: it.id,
      checked: Boolean(it.checked),
      brandNo: it.brand_no,
      brandName: it.brand_name,
      matchedProductId: it.matched_product_id,
      matchType: it.match_type,
      matchConfidence: it.match_confidence,
      packQty: it.pack_qty,
      sizeMl: it.size_ml,
      pt: it.pt,
      mrp: it.mrp,
      cases: it.cases,
      bottles: it.bottles,
      caseRate: it.case_rate,
      btlRate: it.btl_rate,
      total: it.total,
      uncertain: Boolean(it.uncertain),
      rawText: it.raw_text || '',
    })),
  }));
}

function queryIndentImports() {
  const imports = db.prepare(`SELECT * FROM indent_imports ORDER BY imported_at DESC`).all();
  const getItems = db.prepare(`SELECT * FROM indent_line_items WHERE import_id = ? ORDER BY line_no ASC`);
  const getDoc = db.prepare(`SELECT id, sha256, original_filename, mime_type, byte_size, extraction_method, confidence, uploaded_at FROM documents WHERE id = ?`);

  return imports.map((imp) => ({
    id: imp.id,
    documentId: imp.document_id,
    sha256: imp.sha256,
    indentNo: imp.indent_no,
    indentDate: imp.indent_date,
    storeId: imp.store_id,
    storeName: imp.store_name,
    outletCode: imp.outlet_code || '',
    sourceFilename: imp.source_filename,
    extractionMethod: imp.extraction_method,
    lineCount: imp.line_count,
    totalOrderedCases: imp.total_ordered_cases,
    totalOrderedBottles: imp.total_ordered_bottles,
    status: imp.status,
    warnings: JSON.parse(imp.warnings_json || '[]'),
    importedAt: imp.imported_at,
    document: getDoc.get(imp.document_id),
    items: getItems.all(imp.id).map((it) => ({
      id: it.id,
      lineNo: it.line_no,
      brandNo: it.brand_no,
      brandName: it.brand_name,
      matchedProductId: it.matched_product_id,
      matchType: it.match_type,
      matchConfidence: it.match_confidence,
      packSize: it.pack_size || '',
      packQty: it.pack_qty,
      mrp: it.mrp,
      orderedCases: it.ordered_cases,
      orderedBottles: it.ordered_bottles,
      totalOrderedQty: it.total_ordered_qty,
      approvedCases: it.approved_cases,
      approvedBottles: it.approved_bottles,
      dispatchedCases: it.dispatched_cases,
      dispatchedBottles: it.dispatched_bottles,
      receivedCases: it.received_cases,
      receivedBottles: it.received_bottles,
      userCorrected: Boolean(it.user_corrected),
    })),
  }));
}

function queryStockLedger() {
  return db.prepare(`SELECT * FROM outlet_stock_ledger`).all();
}

function getAppState() {
  const row = db.prepare(`SELECT value_json FROM app_state_kv WHERE key = 'main_state'`).get();
  return row ? JSON.parse(row.value_json) : null;
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      json(res, 204, {});
      return;
    }

    const urlObj = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    const pathname = urlObj.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      json(res, 200, { ok: true, sqlite: true, dbPath, evidenceDir });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      json(res, 200, {
        icdcHistory: queryIcdcHistory(),
        indentImports: queryIndentImports(),
        stockLedger: queryStockLedger(),
        appState: getAppState(),
      });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/icdc') {
      json(res, 200, { icdcHistory: queryIcdcHistory() });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/indent') {
      json(res, 200, { indentImports: queryIndentImports() });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/check-duplicate') {
      const body = await readJsonBody(req);
      const { docType, sha256, storeId, docNo, docDate } = body;
      const docMatch = sha256
        ? db.prepare(`SELECT id, original_filename, uploaded_at FROM documents WHERE sha256 = ? AND doc_type = ?`).get(sha256, docType)
        : null;

      let recordMatch = null;
      if (docType === 'ICDC' && storeId && docNo) {
        recordMatch = db.prepare(`SELECT id, icdc_no, invoice_date, submitted_at FROM icdc_submissions WHERE store_id = ? AND icdc_no = ?`).get(storeId, docNo);
      } else if (docType === 'INDENT' && storeId && docNo) {
        recordMatch = db.prepare(`SELECT id, indent_no, indent_date, imported_at FROM indent_imports WHERE store_id = ? AND indent_no = ? AND indent_date = ?`).get(storeId, docNo, docDate || '');
      }

      json(res, 200, {
        isDuplicateFile: Boolean(docMatch),
        duplicateFile: docMatch || null,
        isDuplicateRecord: Boolean(recordMatch),
        duplicateRecord: recordMatch || null,
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/icdc/submit') {
      const body = await readJsonBody(req);
      const { fileBase64, fileName, mimeType, sha256, submission } = body;
      if (!submission || !submission.icdcNo || !submission.storeId) {
        json(res, 400, { error: 'Missing required ICDC fields (storeId, icdcNo).' });
        return;
      }

      // Check duplicates first
      if (sha256) {
        const dupFile = db.prepare(`SELECT id, original_filename FROM documents WHERE sha256 = ? AND doc_type = 'ICDC'`).get(sha256);
        if (dupFile) {
          json(res, 409, { error: `Duplicate file detected: exact document already submitted as "${dupFile.original_filename}".` });
          return;
        }
      }
      const dupNo = db.prepare(`SELECT id, invoice_date FROM icdc_submissions WHERE store_id = ? AND icdc_no = ?`).get(submission.storeId, submission.icdcNo);
      if (dupNo) {
        json(res, 409, { error: `Duplicate ICDC number "${submission.icdcNo}" already exists for this store (Invoice Date: ${dupNo.invoice_date}).` });
        return;
      }

      const now = new Date().toISOString();
      let documentId = null;
      let storedSha = sha256 || null;

      db.exec('BEGIN IMMEDIATE');
      try {
        if (fileBase64) {
          const saved = saveEvidenceFile(evidenceDir, fileBase64, fileName || `${submission.icdcNo}.pdf`, sha256);
          storedSha = saved.sha256;
          documentId = `doc-icdc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          db.prepare(`
            INSERT INTO documents (id, doc_type, sha256, original_filename, mime_type, byte_size, evidence_path, extraction_method, confidence, uploaded_at)
            VALUES (?, 'ICDC', ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            documentId,
            saved.sha256,
            fileName || 'icdc.pdf',
            mimeType || 'application/pdf',
            saved.byteSize,
            saved.evidencePath,
            submission.extractionMethod || 'manual',
            submission.extractionConfidence ?? null,
            now
          );
        }

        const subId = `icdc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        db.prepare(`
          INSERT INTO icdc_submissions (
            id, document_id, sha256, store_id, store_name, invoice_date, icdc_no,
            challan_ref, challan_amount, issue_price, cess, add_prev_fee, add_ret, tcs,
            invoice_value, other_charges, extraction_method, extraction_confidence,
            warnings_json, corrections_json, status, submitted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          subId,
          documentId,
          storedSha,
          submission.storeId,
          submission.storeName,
          submission.invoiceDate,
          submission.icdcNo,
          submission.challanRef || '',
          Number(submission.challanAmount || 0),
          Number(submission.issuePrice || 0),
          Number(submission.cess || 0),
          Number(submission.addPrevFee || 0),
          Number(submission.addRet || 0),
          Number(submission.tcs || 0),
          Number(submission.invoiceValue || 0),
          Number(submission.otherCharges || 0),
          submission.extractionMethod || 'manual',
          submission.extractionConfidence ?? null,
          JSON.stringify(submission.warnings || []),
          JSON.stringify(submission.corrections || {}),
          'SUBMITTED',
          now
        );

        const insertLine = db.prepare(`
          INSERT INTO icdc_line_items (
            id, submission_id, line_no, checked, brand_no, brand_name, matched_product_id,
            match_type, match_confidence, pack_qty, size_ml, pt, mrp, cases, bottles,
            case_rate, btl_rate, total, uncertain, raw_text
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const upsertLedger = db.prepare(`
          INSERT INTO outlet_stock_ledger (store_id, product_id, receipt_bottles, stock_in_bottles, stock_out_bottles, updated_at)
          VALUES (?, ?, ?, 0, 0, ?)
          ON CONFLICT(store_id, product_id) DO UPDATE SET
            receipt_bottles = receipt_bottles + excluded.receipt_bottles,
            updated_at = excluded.updated_at
        `);

        (submission.items || []).forEach((it, idx) => {
          insertLine.run(
            it.id || `line-${subId}-${idx + 1}`,
            subId,
            idx + 1,
            it.checked ? 1 : 0,
            String(it.brandNo || ''),
            String(it.brandName || ''),
            it.matchedProductId || null,
            it.matchType || null,
            it.matchConfidence ?? null,
            Number(it.packQty || 12),
            String(it.sizeMl || '750 ml'),
            String(it.pt || 'Q'),
            Number(it.mrp || 0),
            Number(it.cases || 0),
            Number(it.bottles || 0),
            Number(it.caseRate || 0),
            Number(it.btlRate || 0),
            Number(it.total || 0),
            it.uncertain ? 1 : 0,
            it.rawText || ''
          );

          if (it.checked && it.matchedProductId) {
            const addedBottles = Number(it.cases || 0) * Number(it.packQty || 12) + Number(it.bottles || 0);
            if (addedBottles > 0) {
              upsertLedger.run(submission.storeId, it.matchedProductId, addedBottles, now);
            }
          }
        });

        db.exec('COMMIT');
        json(res, 201, {
          ok: true,
          id: subId,
          documentId,
          sha256: storedSha,
          icdcHistory: queryIcdcHistory(),
          stockLedger: queryStockLedger(),
        });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/indent/import') {
      const body = await readJsonBody(req);
      const { fileBase64, fileName, mimeType, sha256, indent } = body;
      if (!fileBase64 || !indent || !indent.indentNo || !indent.storeId) {
        json(res, 400, { error: 'Missing required indent import payload (evidence file, storeId, indentNo).' });
        return;
      }

      if (sha256) {
        const dupFile = db.prepare(`SELECT id, original_filename FROM documents WHERE sha256 = ? AND doc_type = 'INDENT'`).get(sha256);
        if (dupFile) {
          json(res, 409, { error: `Duplicate file detected: exact indent file already imported as "${dupFile.original_filename}".` });
          return;
        }
      }
      const dupImp = db.prepare(`SELECT id, indent_date, imported_at FROM indent_imports WHERE store_id = ? AND indent_no = ? AND indent_date = ?`).get(
        indent.storeId,
        indent.indentNo,
        indent.indentDate || ''
      );
      if (dupImp) {
        json(res, 409, { error: `Duplicate indent "${indent.indentNo}" (${indent.indentDate || 'undated'}) already imported for store ${indent.storeId}.` });
        return;
      }

      const now = new Date().toISOString();
      db.exec('BEGIN IMMEDIATE');
      try {
        const saved = saveEvidenceFile(evidenceDir, fileBase64, fileName || `${indent.indentNo}.bin`, sha256);
        const docId = `doc-ind-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        db.prepare(`
          INSERT INTO documents (id, doc_type, sha256, original_filename, mime_type, byte_size, evidence_path, extraction_method, confidence, uploaded_at)
          VALUES (?, 'INDENT', ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          docId,
          saved.sha256,
          fileName || 'indent',
          mimeType || 'application/octet-stream',
          saved.byteSize,
          saved.evidencePath,
          indent.extractionMethod || 'unknown',
          indent.confidence ?? null,
          now
        );

        const impId = `imp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const lines = indent.items || [];
        const totalCases = lines.reduce((s, r) => s + Number(r.orderedCases || 0), 0);
        const totalBottles = lines.reduce((s, r) => s + Number(r.orderedBottles || 0), 0);

        db.prepare(`
          INSERT INTO indent_imports (
            id, document_id, sha256, indent_no, indent_date, store_id, store_name, outlet_code,
            source_filename, extraction_method, line_count, total_ordered_cases, total_ordered_bottles,
            status, warnings_json, imported_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          impId,
          docId,
          saved.sha256,
          indent.indentNo,
          indent.indentDate || '',
          indent.storeId,
          indent.storeName || '',
          indent.outletCode || '',
          fileName || 'indent',
          indent.extractionMethod || 'unknown',
          lines.length,
          totalCases,
          totalBottles,
          indent.status || 'IMPORTED',
          JSON.stringify(indent.warnings || []),
          now
        );

        const insertLine = db.prepare(`
          INSERT INTO indent_line_items (
            id, import_id, line_no, brand_no, brand_name, matched_product_id, match_type, match_confidence,
            pack_size, pack_qty, mrp, ordered_cases, ordered_bottles, total_ordered_qty,
            approved_cases, approved_bottles, dispatched_cases, dispatched_bottles, received_cases, received_bottles, user_corrected
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        lines.forEach((it, idx) => {
          insertLine.run(
            it.id || `ind-line-${impId}-${idx + 1}`,
            impId,
            idx + 1,
            String(it.brandNo || ''),
            String(it.brandName || ''),
            it.matchedProductId || null,
            it.matchType || 'UNMATCHED',
            Number(it.matchConfidence ?? 0),
            it.packSize || null,
            it.packQty ?? null,
            it.mrp ?? null,
            it.orderedCases ?? null,
            it.orderedBottles ?? null,
            it.totalOrderedQty ?? null,
            it.approvedCases ?? null,
            it.approvedBottles ?? null,
            it.dispatchedCases ?? null,
            it.dispatchedBottles ?? null,
            it.receivedCases ?? null,
            it.receivedBottles ?? null,
            it.userCorrected ? 1 : 0
          );
        });

        db.exec('COMMIT');
        json(res, 201, {
          ok: true,
          id: impId,
          documentId: docId,
          sha256: saved.sha256,
          indentImports: queryIndentImports(),
        });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/evidence/')) {
      const sha = pathname.replace('/api/evidence/', '').trim();
      const doc = db.prepare(`SELECT original_filename, mime_type, evidence_path FROM documents WHERE sha256 = ? LIMIT 1`).get(sha);
      if (!doc || !fs.existsSync(doc.evidence_path)) {
        json(res, 404, { error: 'Evidence file not found' });
        return;
      }
      res.writeHead(200, {
        'Content-Type': doc.mime_type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${doc.original_filename.replace(/"/g, '')}"`,
      });
      fs.createReadStream(doc.evidence_path).pipe(res);
      return;
    }

    if (req.method === 'PUT' && pathname === '/api/state') {
      const body = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO app_state_kv (key, value_json, updated_at)
        VALUES ('main_state', ?, ?)
        ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
      `).run(JSON.stringify(body), now);
      json(res, 200, { ok: true, updatedAt: now });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/reset') {
      const body = await readJsonBody(req);
      db.exec(`DELETE FROM app_state_kv;`);
      if (body.clearDocuments) {
        db.exec(`DELETE FROM indent_line_items; DELETE FROM indent_imports; DELETE FROM icdc_line_items; DELETE FROM icdc_submissions; DELETE FROM outlet_stock_ledger; DELETE FROM documents;`);
      }
      json(res, 200, { ok: true });
      return;
    }

    json(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('[API Error]', err);
    json(res, 500, { error: err instanceof Error ? err.message : String(err) });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[SQLite API] listening on http://127.0.0.1:${PORT} (DB: ${dbPath})`);
});
