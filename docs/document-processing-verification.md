# Liquor OS 2 — Phase 6 Document Processing & Persistence Verification Report

## 1. Status Classification (Real-World Honesty Assessment)

> [!IMPORTANT]
> **Genuine APSBCL Sample Statement**: No genuine field APSBCL ICDC PDF or APSBCL Indent XLS/XLSX/CSV/PDF exports were present in this workspace. All automated tests below used synthetic-but-authentic binary fixtures (`PDF`, raster image-only scanned `PDF`, OpenXML `XLSX`, BIFF8 binary `XLS`, RFC-4180 `CSV`, malformed/corrupt payloads) built against documented formats and visible UI layouts. Per verification rules, real document parsing capabilities are marked **IMPLEMENTED BUT NOT TESTED WITH REAL DOCUMENTS** until verified against genuine depot files.

| Capability | Status | Notes |
|---|---|---|
| Local SQLite + SHA-256 Binary Evidence Storage | IMPLEMENTED AND TESTED | `server/db.mjs` + `server/index.mjs` verified across browser restarts & byte-for-byte evidence download |
| ICDC PDF Upload & Byte/Signature Validation | IMPLEMENTED AND TESTED | `%PDF-` signature, empty file, 30 MB limit, corrupted PDF rejection verified (`INVALID_PDF`, `CORRUPTED_PDF`) |
| ICDC PDF Text Extraction & Modular Parser | IMPLEMENTED BUT NOT TESTED WITH REAL DOCUMENTS | Tested with generated text-layer APSBCL-structured PDFs; needs calibration against live APSBCL depot PDFs |
| ICDC Scanned PDF Detection & Local OCR Fallback | IMPLEMENTED BUT NOT TESTED WITH REAL DOCUMENTS | Verified with image-only PDFs (0 text chars) running local offline `tesseract.js` v7 (`pdf-ocr`) |
| ICDC Arithmetic, Missing Field & Duplicate Validation | IMPLEMENTED AND TESTED | Verified printed vs computed discrepancy alerts, missing field blocks, `409` duplicate SHA-256 & ICDC No blocking |
| ICDC Inline Review, Cell Editing & Manual SKU Mapping | IMPLEMENTED AND TESTED | Editable MRP/Cases/Bottles/Total/Footer Taxes & manual SKU dropdown verified before submission |
| APSBCL Indent Import (XLSX, BIFF8 XLS, CSV) | IMPLEMENTED BUT NOT TESTED WITH REAL DOCUMENTS | Tested with generated `.xlsx`, `.xls`, `.csv`; needs calibration with live portal exports |
| APSBCL Indent Import (Text PDF & Scanned PDF OCR) | IMPLEMENTED BUT NOT TESTED WITH REAL DOCUMENTS | Tested with text & raster image-only PDFs |
| Product Catalogue Matching (`EXACT`/`NORMALIZED`/`FUZZY`/`AMBIGUOUS`/`UNKNOWN`) | IMPLEMENTED AND TESTED | Unknown brands and ambiguous multi-pack SKUs are flagged for manual resolution instead of guessed |
| Subsequent Indent Stages (`Approved`/`Dispatched`/`Received`) | IMPLEMENTED AND TESTED | Explicitly marked `UNAVAILABLE` unless present as columns in the uploaded indent |
| Indent Import History & Duplicate Blocking | IMPLEMENTED AND TESTED | Independent SQLite-backed history table with SHA-256 evidence links and `409` duplicate checks |
| Existing UI Preservation & `Indent Estimate` Isolation | IMPLEMENTED AND TESTED | Multi-viewport regression diff shows `0%–0.45%` diff and `0` horizontal overflows |

---

## 2. Files Created and Changed

### Backend & Local Persistence
- [server/db.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/server/db.mjs) — SQLite WAL schema (`documents`, `icdc_submissions`, `icdc_line_items`, `indent_imports`, `indent_line_items`, `outlet_stock_ledger`, `app_state_kv`) and SHA-256 verified binary evidence storage (`saveEvidenceFile`).
- [server/index.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/server/index.mjs) — Local HTTP API (`/api/health`, `/api/bootstrap`, `/api/check-duplicate`, `/api/icdc`, `/api/icdc/submit`, `/api/indent`, `/api/indent/import`, `/api/evidence/:sha256`, `/api/state`, `/api/reset`).
- [scripts/dev.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/scripts/dev.mjs) — Starts the isolated SQLite API server alongside Vite for local development on Windows.

### Extraction Pipelines, Matching & Crypto
- [src/utils/crypto.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/utils/crypto.ts) — Client-side WebCrypto SHA-256 hashing (`computeFileSha256`) and base64 conversion (`uint8ToBase64`).
- [src/parsers/pdfPipeline.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/parsers/pdfPipeline.ts) — PDF header/corruption checks (`validatePdfHeader`), text-layer extraction & coordinate-grouped line reconstruction (`extractPdfContent`), plus automatic scanned-PDF detection, Otsu contrast preprocessing (`preprocessCanvasForOcr`), and offline Tesseract OCR fallback.
- [src/parsers/productMatcher.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/parsers/productMatcher.ts) — Catalogue matcher (`matchCatalogProduct`), pack parser (`parsePackInfo`), brand code normalizer (`normalizeBrandCode`), and fuzzy similarity scoring without blind guessing on unknown/ambiguous packs.
- [src/parsers/icdcParser.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/parsers/icdcParser.ts) — APSBCL ICDC parser (`parseApsbclIcdcDocument`, `extractIcdcMetadata`, `extractIcdcFinancials`) with multi-strategy line matching, OCR `O`/`0` numeric normalization, duplicate line alerts, and printed-vs-computed Issue Price / Invoice Value discrepancy tracking.
- [src/parsers/indentParser.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira Technologies/Clients/Liquor OS 2/src/parsers/indentParser.ts) — Multi-format APSBCL Indent parser (`parseApsbclIndentDocument`) for `.xlsx`, `.xls`, `.csv`, and `.pdf` (text + OCR), preserving missing quantities and unavailable approval/dispatch/receipt stages as `null`.
- `public/vendor/` — Local offline PDF.js worker (`pdfjs/pdf.worker.min.mjs`), Tesseract v7 worker (`tesseract/worker.min.js`), WASM cores (`tesseract/core/`), and English traineddata (`tesseract/lang/eng.traineddata.gz`).

### UI, Navigation, Store & Configuration
- [src/data/types.ts](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/data/types.ts) — Extended types (`'indent-import'`, `UploadedFileEvidence`, `StockLedgerEntry`, `IndentImportRecord`, `IndentImportLineItem`, `DuplicateCheckResult`).
- [src/data/storeContext.tsx](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/data/storeContext.tsx) — Hydrates from SQLite `/api/bootstrap`, syncs state via `PUT /api/state`, integrates `checkDuplicate`, `submitIcdc` (`409` duplicate handling + ledger updates), and `importIndent`.
- [src/pages/AddIcdcPage.tsx](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/pages/AddIcdcPage.tsx) — Removed fake `Load Sample ICDC PDF` / `SAMPLE_ICDC_BATCH` injection; wired genuine file reading, SHA-256 hashing, PDF text/OCR extraction, duplicate detection, inline row & tax editing, manual SKU resolution, validation status banner, and confirmation before persistence.
- [src/pages/IndentImportPage.tsx](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/pages/IndentImportPage.tsx) — Dedicated APSBCL Indent Import workflow (keeping `Indent Estimate` untouched) with multi-format extraction, explicit stage availability badges, unresolved SKU resolver, editable quantities, confirmation dialog, and SQLite import history with evidence downloads.
- [src/layouts/MainLayout.tsx](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/layouts/MainLayout.tsx) & [src/App.tsx](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/src/App.tsx) — Added `Indent Import` entry under `REPORTS` dropdown without altering the closed top navigation bar.
- [vite.config.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/vite.config.mjs), [package.json](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/package.json), `.gitignore` — Added `/api` proxy, scripts (`dev`, `dev:api`, `dev:ui`, `test:docs`), and excluded generated `data/` / baseline snapshots.

### Verification Tests & Fixtures
- [tests/fixtures/generateFixtures.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/tests/fixtures/generateFixtures.mjs)
- [tests/doc_processing_test.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/tests/doc_processing_test.mjs)
- [tests/e2e_verify.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/tests/e2e_verify.mjs)
- [tests/visual_regression.mjs](file:///C:/Users/ASUS/OneDrive/Gitam/Govira%20Technologies/Clients/Liquor%20OS%202/tests/visual_regression.mjs)

---

## 3. Running Locally on Windows

1. **Standard full-stack start (SQLite API + Vite UI)**:
   ```powershell
   npm run dev
   ```
   - Starts the Node SQLite API server on `http://127.0.0.1:3001` (storing DB at `data/liquor_os.sqlite` and uploaded evidence files in `data/evidence/`).
   - Starts Vite dev server on `http://localhost:5173` with `--configLoader native` and proxies `/api` requests cleanly.
2. **Production build + preview**:
   ```powershell
   npm run build
   npm run dev:api
   npm run preview
   ```
3. **Automated test suites**:
   ```powershell
   npm run test:docs
   npm test
   node tests/visual_regression.mjs
   ```

---

## 4. Architecture & Workflows

- **Libraries**:
  - `pdfjs-dist` (`^6.5.438`) — client-side PDF parsing and raster page rendering.
  - `tesseract.js` (`^7.0.0`) + `@tesseract.js-data/eng` (`^1.0.0`) — local offline WASM OCR fallback without external CDN calls.
  - `xlsx` (`^0.18.5`) — reads `.xlsx` and binary BIFF8 `.xls` indent workbooks cleanly.
  - Built-in Node `node:sqlite` (`DatabaseSync`) — zero native addon compilation required on Node `v22.13.1`.
- **ICDC PDF Workflow**:
  1. `AddIcdcPage` reads raw bytes and computes SHA-256 via WebCrypto.
  2. `extractPdfContent` validates `%PDF-` signature and parses PDF text items sorted by `(y, x)` coordinates (`pdf-text`).
  3. Only when extracted alphanumeric count falls below readable threshold (`< 40` chars) does it rasterize pages onto `<canvas>`, apply grayscale + Otsu adaptive thresholding (`preprocessCanvasForOcr`), and run offline Tesseract (`pdf-ocr`).
  4. `parseApsbclIcdcDocument` extracts Outlet/Date/ICDC No/Challan metadata, line items across 3 structural regex strategies, printed financials (`Issue Price`, `CESS`, `ADD. PREV. FEE`, `ADD. RET`, `TCS`, `Other Charges`, `Invoice Value`), and flags arithmetic discrepancies without mutating printed numbers.
  5. Pre-submission `POST /api/check-duplicate` warns on matching SHA-256 or `(store_id, icdc_no)`; `POST /api/icdc/submit` persists raw evidence, header, line items, and updates `outlet_stock_ledger` inside a single SQLite `BEGIN IMMEDIATE` transaction (rejecting duplicates with HTTP `409`).
- **Indent Import Workflow**:
  1. Separate screen under `REPORTS -> Indent Import` accepting `.pdf`, `.xls`, `.xlsx`, and `.csv`.
  2. Workbook parser locates dynamic header rows via column synonym matching (`Brand No`, `Brand Name`, `Pack Size`, `MRP`, `Ordered Cases`, `Ordered Bottles`, `Total Ordered Qty`, optional `Approved`/`Dispatched`/`Received`).
  3. Matches rows via exact/normalized/fuzzy SKU matcher while preserving `UNKNOWN` and `AMBIGUOUS` items unmapped for manual resolution, and keeping unavailable downstream stages explicitly marked `UNAVAILABLE`.
  4. Persists validated imports to SQLite (`indent_imports`, `indent_line_items`, `documents`) with downloadable evidence links (`/api/evidence/:sha256`).

---

## 5. OCR Capabilities & Known Limitations

### OCR Capabilities
- Completely offline local WASM execution served from `public/vendor/tesseract/` (zero internet dependency).
- Otsu contrast preprocessing improves monochrome edge sharpness on low-contrast scans before recognition.
- Tolerates real-world OCR digit/letter confusions (`O` for `0` in numeric columns, `|` misread as `l`/`I` in `12 | 750 ml`, `m1` for `ml`), while explicitly ignoring heading words like `ICDC INVOICE` when locating `ICDC No`.

### Known Limitations
1. **No genuine APSBCL field PDFs/Excels tested yet**: APSBCL depot PDFs may wrap long brand names across more than two lines, use custom column ordering, or print landscape multi-page tables requiring template tuning once real sample documents are supplied.
2. **Severe skew / multi-angle rotation**: `preprocessCanvasForOcr` performs Otsu contrast normalization but does not yet perform Hough-line deskewing for heavily crooked (>5°) mobile camera scans.
3. **Node headless testing without DOM Canvas**: Scanned image-only OCR requires a browser `<canvas>` + WebAssembly environment (verified in Chromium via Playwright).

---

## 6. Test Execution Results (Run After Final Code Edit)

| Suite | Command | Result | Summary |
|---|---|---|---|
| TypeScript & Production Build | `npm run build` | PASS (exit `0`) | `tsc && vite build --configLoader native` (`1.64s`, 0 TypeScript errors) |
| Document Processing & Persistence Suite | `npm run test:docs` | PASS (exit `0`, `20/20`) | 9 ICDC cases + 9 Indent cases + SHA-256 evidence retrieval + fresh browser context SQLite reload + `Indent Estimate` isolation |
| Full Application E2E Workflow | `npm test` | PASS (exit `0`) | Login -> Real ICDC PDF Upload & SQLite Submit -> Sale Entry -> 4-Stage Counter Closing -> Sale Sheet Excel/PDF Export -> Excise Report -> Syndicate Transfers & Multi-Outlet Report -> P&L -> Mobile views (`0` console/page errors) |
| Visual Regression Suite | `node tests/visual_regression.mjs` | PASS (exit `0`, `23/23`) | `0` horizontal overflows across `1440×900`, `1280×800`, `1024×768`, `390×844`; pixel diff `0%–0.45%` |

---

## 7. Visual Regression & Before/After Comparisons

- Comparison sheets saved under `docs/regression_comparisons/`, post-change screenshots under `docs/regression_after/`, and live E2E screenshots under `docs/screenshots/`.
- `login.png` across all 4 viewports and `390x844/mobile_home.png`: `0%` pixel difference.
- `add_icdc.png` (`1440×900`: `0.15%`, `1280×800`: `0.19%`, `1024×768`: `0.25%`): table dimensions, headers, spacing, inputs, totals strip, and challan/tax footer remain visually preserved (small diff is solely removal of the fake `Load Sample ICDC PDF` dashed button and updated `seedData.ts` store label `[Janapriya Wines]`).
- `indent_estimate.png` (`0.09%–0.15%`): planning worksheet untouched.
- `indent_import.png` at `1440×900`, `1280×800`, `1024×768`: `0` horizontal overflow, consistent `#003466` headers and pill badge design language.
