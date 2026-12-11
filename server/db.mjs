import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function resolveStoragePaths() {
  const dbPath = path.resolve(process.env.LIQUOR_OS_DB_PATH || path.join('data', 'liquor_os.sqlite'));
  const evidenceDir = path.resolve(process.env.LIQUOR_OS_EVIDENCE_DIR || path.join('data', 'evidence'));
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.mkdirSync(evidenceDir, { recursive: true });
  return { dbPath, evidenceDir };
}

export function initDatabase() {
  const { dbPath, evidenceDir } = resolveStoragePaths();
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      doc_type TEXT NOT NULL CHECK(doc_type IN ('ICDC', 'INDENT')),
      sha256 TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      byte_size INTEGER NOT NULL,
      evidence_path TEXT NOT NULL,
      extraction_method TEXT NOT NULL,
      confidence REAL,
      uploaded_at TEXT NOT NULL,
      UNIQUE(sha256, doc_type)
    );

    CREATE TABLE IF NOT EXISTS icdc_submissions (
      id TEXT PRIMARY KEY,
      document_id TEXT REFERENCES documents(id),
      sha256 TEXT,
      store_id TEXT NOT NULL,
      store_name TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      icdc_no TEXT NOT NULL,
      challan_ref TEXT,
      challan_amount REAL,
      issue_price REAL NOT NULL,
      cess REAL NOT NULL,
      add_prev_fee REAL NOT NULL,
      add_ret REAL NOT NULL,
      tcs REAL NOT NULL,
      invoice_value REAL NOT NULL,
      other_charges REAL NOT NULL DEFAULT 0,
      extraction_method TEXT NOT NULL,
      extraction_confidence REAL,
      warnings_json TEXT NOT NULL DEFAULT '[]',
      corrections_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'SUBMITTED',
      submitted_at TEXT NOT NULL,
      UNIQUE(store_id, icdc_no)
    );

    CREATE TABLE IF NOT EXISTS icdc_line_items (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL REFERENCES icdc_submissions(id) ON DELETE CASCADE,
      line_no INTEGER NOT NULL,
      checked INTEGER NOT NULL DEFAULT 1,
      brand_no TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      matched_product_id TEXT,
      match_type TEXT,
      match_confidence REAL,
      pack_qty INTEGER NOT NULL,
      size_ml TEXT NOT NULL,
      pt TEXT NOT NULL,
      mrp REAL NOT NULL,
      cases INTEGER NOT NULL,
      bottles INTEGER NOT NULL,
      case_rate REAL NOT NULL,
      btl_rate REAL NOT NULL,
      total REAL NOT NULL,
      uncertain INTEGER NOT NULL DEFAULT 0,
      raw_text TEXT
    );

    CREATE TABLE IF NOT EXISTS indent_imports (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL REFERENCES documents(id),
      sha256 TEXT NOT NULL,
      indent_no TEXT NOT NULL,
      indent_date TEXT NOT NULL DEFAULT '',
      store_id TEXT NOT NULL,
      store_name TEXT NOT NULL,
      outlet_code TEXT,
      source_filename TEXT NOT NULL,
      extraction_method TEXT NOT NULL,
      line_count INTEGER NOT NULL,
      total_ordered_cases INTEGER NOT NULL,
      total_ordered_bottles INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'IMPORTED',
      warnings_json TEXT NOT NULL DEFAULT '[]',
      imported_at TEXT NOT NULL,
      UNIQUE(store_id, indent_no, indent_date)
    );

    CREATE TABLE IF NOT EXISTS indent_line_items (
      id TEXT PRIMARY KEY,
      import_id TEXT NOT NULL REFERENCES indent_imports(id) ON DELETE CASCADE,
      line_no INTEGER NOT NULL,
      brand_no TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      matched_product_id TEXT,
      match_type TEXT NOT NULL,
      match_confidence REAL NOT NULL,
      pack_size TEXT,
      pack_qty INTEGER,
      mrp REAL,
      ordered_cases INTEGER,
      ordered_bottles INTEGER,
      total_ordered_qty INTEGER,
      approved_cases INTEGER,
      approved_bottles INTEGER,
      dispatched_cases INTEGER,
      dispatched_bottles INTEGER,
      received_cases INTEGER,
      received_bottles INTEGER,
      user_corrected INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS outlet_stock_ledger (
      store_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      receipt_bottles INTEGER NOT NULL DEFAULT 0,
      stock_in_bottles INTEGER NOT NULL DEFAULT 0,
      stock_out_bottles INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY(store_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS app_state_kv (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return { db, dbPath, evidenceDir };
}

export function saveEvidenceFile(evidenceDir, fileBase64, originalFilename, expectedSha256) {
  const buf = Buffer.from(fileBase64, 'base64');
  const computedSha256 = crypto.createHash('sha256').update(buf).digest('hex');
  if (expectedSha256 && expectedSha256 !== computedSha256) {
    throw new Error(`SHA-256 mismatch: client=${expectedSha256}, server=${computedSha256}`);
  }
  const ext = path.extname(originalFilename || '').replace(/[^a-zA-Z0-9.]/g, '') || '.bin';
  const safeBase = path.basename(originalFilename || 'document', ext).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 48);
  const storedName = `${computedSha256}_${safeBase}${ext}`;
  const fullPath = path.join(evidenceDir, storedName);
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, buf);
  }
  return {
    sha256: computedSha256,
    byteSize: buf.length,
    evidencePath: fullPath,
  };
}
