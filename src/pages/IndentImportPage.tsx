import React, { useMemo, useRef, useState } from 'react';
import { AlertDialog, ConfirmDialog } from '../components/Dialogs';
import { OUTLET_STORE, SYNDICATE_STORES } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { IndentImportLineItem } from '../data/types';
import {
  IndentParseError,
  IndentParseReport,
  parseApsbclIndentDocument,
  ParsedIndentLine,
} from '../parsers/indentParser';
import { computeFileSha256, uint8ToBase64 } from '../utils/crypto';
import { formatDateDDMMMYYYY } from '../utils/format';

export const IndentImportPage: React.FC = () => {
  const { state, indentImports, importIndent, checkDuplicate, setLoadingText } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const stores = state.mode === 'syndicate' ? SYNDICATE_STORES : [OUTLET_STORE];

  const [storeId, setStoreId] = useState<string>('');
  const [indentNo, setIndentNo] = useState<string>('');
  const [indentDate, setIndentDate] = useState<string>('');
  const [outletCode, setOutletCode] = useState<string>('');

  const [fileName, setFileName] = useState<string>('No file chosen');
  const [fileMime, setFileMime] = useState<string>('application/octet-stream');
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [fileSha256, setFileSha256] = useState<string>('');
  const [hasFile, setHasFile] = useState<boolean>(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [report, setReport] = useState<IndentParseReport | null>(null);
  const [items, setItems] = useState<ParsedIndentLine[]>([]);

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [successOpen, setSuccessOpen] = useState<boolean>(false);
  const [successDetail, setSuccessDetail] = useState<string>('Indent imported and preserved in SQLite.');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setReport(null);
    setItems([]);
    setErrorMsg(null);
    setDuplicateError(null);
    if (!f) {
      setFileName('No file chosen');
      setFileBytes(null);
      setFileSha256('');
      setHasFile(false);
      return;
    }

    try {
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const sha = await computeFileSha256(bytes);
      setFileName(f.name);
      setFileMime(f.type || 'application/octet-stream');
      setFileBytes(bytes);
      setFileSha256(sha);
      setHasFile(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read uploaded indent file.');
      setHasFile(false);
      setFileBytes(null);
      setFileSha256('');
    }
  };

  const handleExtract = async () => {
    if (!hasFile || !fileBytes) {
      setErrorMsg('Please choose a PDF, XLS, XLSX, or CSV APSBCL indent file first.');
      return;
    }

    setErrorMsg(null);
    setDuplicateError(null);
    setLoadingText('Extracting APSBCL indent document...');

    try {
      const parsed = await parseApsbclIndentDocument(
        fileName,
        fileBytes,
        state.products,
        stores,
        (status) => setLoadingText(status)
      );

      setReport(parsed);
      setItems(parsed.items);
      const resolvedStoreId = parsed.metadata.storeId || (stores.length === 1 ? stores[0].id : '');
      setStoreId(resolvedStoreId);
      setIndentNo(parsed.metadata.indentNo || '');
      setIndentDate(parsed.metadata.indentDate || '');
      setOutletCode(parsed.metadata.outletCode || '');

      if (parsed.items.length === 0) {
        setErrorMsg('No indent product rows could be extracted from the uploaded file.');
      }

      const dup = await checkDuplicate({
        docType: 'INDENT',
        sha256: fileSha256,
        storeId: resolvedStoreId || OUTLET_STORE.id,
        docNo: parsed.metadata.indentNo || undefined,
        docDate: parsed.metadata.indentDate || undefined,
      });
      if (dup.isDuplicateFile) {
        setDuplicateError(
          `Duplicate file blocked: exact file (SHA-256 ${fileSha256.slice(0, 12)}…) already imported as "${dup.duplicateFile?.original_filename}".`
        );
      } else if (dup.isDuplicateRecord) {
        setDuplicateError(
          `Duplicate indent detected: Indent "${parsed.metadata.indentNo}" (${parsed.metadata.indentDate || 'undated'}) already imported for this outlet.`
        );
      }
    } catch (err) {
      setReport(null);
      setItems([]);
      if (err instanceof IndentParseError) {
        setErrorMsg(`${err.code}: ${err.message}`);
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to parse indent document.');
      }
    } finally {
      setLoadingText(null);
    }
  };

  const updateLineField = (
    id: string,
    field: 'orderedCases' | 'orderedBottles' | 'totalOrderedQty',
    rawVal: string
  ) => {
    const trimmed = rawVal.trim();
    const nextNum = trimmed === '' ? null : Math.max(0, Math.round(Number(trimmed) || 0));
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const updated: ParsedIndentLine = { ...row, [field]: nextNum, userCorrected: true };
        if (field !== 'totalOrderedQty' && updated.packQty !== null) {
          if (updated.orderedCases !== null || updated.orderedBottles !== null) {
            updated.totalOrderedQty =
              (updated.orderedCases ?? 0) * updated.packQty + (updated.orderedBottles ?? 0);
          }
        }
        updated.warnings = updated.warnings.filter(
          (w) => !w.includes('Missing ordered quantity') && !w.includes('Negative ordered quantity')
        );
        return updated;
      })
    );
  };

  const resolveProduct = (lineId: string, productId: string) => {
    const prod = state.products.find((p) => p.id === productId);
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== lineId) return row;
        if (!prod) {
          return {
            ...row,
            matchedProductId: null,
            matchType: 'UNKNOWN',
            matchConfidence: 0,
            userCorrected: true,
          };
        }
        const totalQty =
          row.orderedCases !== null || row.orderedBottles !== null
            ? (row.orderedCases ?? 0) * prod.packQty + (row.orderedBottles ?? 0)
            : row.totalOrderedQty;
        return {
          ...row,
          matchedProductId: prod.id,
          matchType: 'EXACT',
          matchConfidence: 1,
          packQty: prod.packQty,
          packSize: row.packSize || prod.sizeMl,
          mrp: row.mrp ?? prod.mrp,
          totalOrderedQty: totalQty,
          userCorrected: true,
          warnings: row.warnings.filter((w) => !w.includes('Unknown') && !w.includes('Ambiguous')),
        };
      })
    );
  };

  const summary = useMemo(() => {
    let totalCases = 0;
    let totalBottles = 0;
    let totalUnits = 0;
    let unresolved = 0;
    let missingQty = 0;
    let discrepancies = 0;

    for (const it of items) {
      totalCases += it.orderedCases ?? 0;
      totalBottles += it.orderedBottles ?? 0;
      totalUnits += it.totalOrderedQty ?? 0;
      if (!it.matchedProductId || it.matchType === 'UNKNOWN' || it.matchType === 'AMBIGUOUS') {
        unresolved++;
      }
      if (it.orderedCases === null && it.orderedBottles === null && it.totalOrderedQty === null) {
        missingQty++;
      }
      if (it.warnings.some((w) => w.includes('discrepancy'))) {
        discrepancies++;
      }
    }
    return { totalCases, totalBottles, totalUnits, unresolved, missingQty, discrepancies };
  }, [items]);

  const handleImportClick = () => {
    if (duplicateError) {
      setErrorMsg(duplicateError);
      return;
    }
    if (!fileBytes || items.length === 0) {
      setErrorMsg('Extract an indent file with product lines before importing.');
      return;
    }
    if (!storeId) {
      setErrorMsg('Outlet / Store selection is required.');
      return;
    }
    if (!indentNo.trim()) {
      setErrorMsg('Indent Number is required.');
      return;
    }
    if (!indentDate) {
      setErrorMsg('Indent Date is required.');
      return;
    }
    setErrorMsg(null);
    setConfirmOpen(true);
  };

  const handleConfirmImport = async () => {
    setConfirmOpen(false);
    if (!fileBytes) return;

    const selectedStore = stores.find((s) => s.id === storeId) || OUTLET_STORE;
    setLoadingText('Persisting indent & raw evidence to SQLite...');

    const cleanItems: IndentImportLineItem[] = items.map((it) => ({
      id: it.id,
      lineNo: it.lineNo,
      brandNo: it.brandNo,
      brandName: it.brandName,
      matchedProductId: it.matchedProductId,
      matchType: it.matchType,
      matchConfidence: it.matchConfidence,
      packSize: it.packSize,
      packQty: it.packQty,
      mrp: it.mrp,
      orderedCases: it.orderedCases,
      orderedBottles: it.orderedBottles,
      totalOrderedQty: it.totalOrderedQty,
      approvedCases: it.approvedCases,
      approvedBottles: it.approvedBottles,
      dispatchedCases: it.dispatchedCases,
      dispatchedBottles: it.dispatchedBottles,
      receivedCases: it.receivedCases,
      receivedBottles: it.receivedBottles,
      userCorrected: Boolean(it.userCorrected),
    }));

    const status = summary.unresolved > 0 ? 'IMPORTED_WITH_UNMATCHED' : 'IMPORTED';
    const warnings = report?.validation.warnings ?? [];

    const res = await importIndent(
      {
        indentNo: indentNo.trim(),
        indentDate,
        storeId: selectedStore.id,
        storeName: selectedStore.name,
        outletCode: outletCode.trim(),
        extractionMethod: report?.extractionMethod || 'unknown',
        confidence: report?.confidence ?? null,
        status,
        warnings,
        items: cleanItems,
      },
      {
        fileBase64: uint8ToBase64(fileBytes),
        fileName,
        mimeType: fileMime,
        sha256: fileSha256,
      }
    );

    setLoadingText(null);
    if (!res.ok) {
      setErrorMsg(res.error || 'Indent import failed.');
      return;
    }

    setSuccessDetail(`Indent ${indentNo} imported (${items.length} lines) with SHA-256 evidence preserved.`);
    setSuccessOpen(true);
  };

  const handleSuccessOk = () => {
    setSuccessOpen(false);
    setReport(null);
    setItems([]);
    setIndentNo('');
    setIndentDate('');
    setOutletCode('');
    setStoreId('');
    setFileName('No file chosen');
    setFileBytes(null);
    setFileSha256('');
    setHasFile(false);
    setErrorMsg(null);
    setDuplicateError(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div style={{ paddingBottom: 28 }}>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">APSBCL Indent Import</span>
      </div>

      {/* Metadata Review Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: '4px 16px 12px' }}>
        <div className="lc-outlined-field" style={{ width: 265 }}>
          <span className="lc-outlined-label">OUTLET / STORE</span>
          <select
            className="lc-outlined-select"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            aria-label="Indent Outlet"
          >
            <option value="">None</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lc-outlined-field" style={{ width: 215 }}>
          <span className="lc-outlined-label">INDENT NO</span>
          <input
            type="text"
            className="lc-outlined-input"
            value={indentNo}
            onChange={(e) => setIndentNo(e.target.value)}
            placeholder="Indent Number"
            aria-label="Indent Number"
          />
        </div>

        <div className="lc-outlined-field" style={{ width: 175 }}>
          <span className="lc-outlined-label">INDENT DATE</span>
          <input
            type="date"
            className="lc-outlined-input"
            value={indentDate}
            onChange={(e) => setIndentDate(e.target.value)}
            aria-label="Indent Date"
          />
        </div>

        <div className="lc-outlined-field" style={{ width: 175 }}>
          <span className="lc-outlined-label">OUTLET CODE</span>
          <input
            type="text"
            className="lc-outlined-input"
            value={outletCode}
            onChange={(e) => setOutletCode(e.target.value)}
            placeholder="Outlet Code"
            aria-label="Outlet Code"
          />
        </div>
      </div>

      {/* File Upload + Extract Action */}
      <div style={{ padding: '2px 16px 10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'stretch', width: 416, maxWidth: '92vw', border: '1px solid #c6cdd4', borderRadius: 2, background: '#dde1e6' }}>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.xls,.xlsx,.csv"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              data-testid="indent-file-input"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              style={{
                border: 'none',
                borderRight: '1px solid #adb5bd',
                background: '#e9ecef',
                padding: '9px 14px',
                fontSize: 13.5,
                color: '#212529',
                cursor: 'pointer',
              }}
            >
              Choose File
            </button>
            <div
              style={{
                flex: 1,
                padding: '9px 12px',
                fontSize: 13.5,
                color: '#343a40',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              title={fileName}
            >
              {fileName}
            </div>
          </div>

          <button
            type="button"
            className="lc-btn-navy"
            style={{ minWidth: 185, height: 39 }}
            onClick={handleExtract}
          >
            EXTRACT INDENT
          </button>

          {report && (
            <div
              data-testid="indent-stage-availability"
              style={{ fontSize: 12, color: '#334155', display: 'flex', gap: 8, flexWrap: 'wrap' }}
            >
              <span>Approved: <strong>{report.validation.stageAvailability.approved}</strong></span>
              <span>Dispatched: <strong>{report.validation.stageAvailability.dispatched}</strong></span>
              <span>Received: <strong>{report.validation.stageAvailability.received}</strong></span>
            </div>
          )}
        </div>

        {(errorMsg || duplicateError) && (
          <div
            data-testid="indent-error-banner"
            style={{
              width: 560,
              maxWidth: '95vw',
              background: 'var(--lc-error-bg)',
              color: 'var(--lc-error-text)',
              border: '1px solid var(--lc-error-border)',
              padding: '10px 14px',
              marginTop: 8,
              borderRadius: 3,
              fontSize: 13,
            }}
          >
            {errorMsg || duplicateError}
          </div>
        )}

        {report && items.length > 0 && (
          <div
            data-testid="indent-extraction-status"
            style={{
              marginTop: 8,
              padding: '7px 12px',
              borderRadius: 3,
              fontSize: 12.5,
              border: `1px solid ${summary.unresolved > 0 || summary.missingQty > 0 ? '#f59e0b' : '#86efac'}`,
              background: summary.unresolved > 0 || summary.missingQty > 0 ? '#fffbeb' : '#f0fdf4',
              color: summary.unresolved > 0 || summary.missingQty > 0 ? '#92400e' : '#166534',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <strong>Method: {report.extractionMethod}</strong>
            <span>Confidence: {Math.round(report.confidence * 100)}%</span>
            <span>SHA-256: {fileSha256.slice(0, 10)}…</span>
            <span>Unresolved SKUs: {summary.unresolved}</span>
            <span>Missing Qty: {summary.missingQty}</span>
          </div>
        )}
      </div>

      {/* Extracted Review Table */}
      <div style={{ padding: '0 10px' }}>
        <div className="lc-table-container" style={{ maxHeight: 330 }}>
          <table className="lc-navy-table">
            <thead>
              <tr>
                <th style={{ width: 44 }}>No</th>
                <th style={{ width: 96 }}>MATCH</th>
                <th style={{ width: 92 }}>BRAND NO.</th>
                <th className="left" style={{ minWidth: 210 }}>BRAND NAME</th>
                <th style={{ width: 92 }}>PACK SIZE</th>
                <th style={{ width: 72 }}>MRP</th>
                <th style={{ width: 88 }}>ORD. CASES</th>
                <th style={{ width: 88 }}>ORD. BTLS</th>
                <th style={{ width: 92 }}>TOTAL QTY</th>
                <th style={{ width: 150 }}>SUBSEQUENT STAGES</th>
                <th className="left" style={{ minWidth: 230 }}>CATALOGUE SKU MAPPING</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ background: '#ffffff', height: 150, fontSize: 15, fontWeight: 600, color: '#212529' }}>
                    Upload an APSBCL Indent file (PDF, XLS, XLSX, CSV) and click EXTRACT INDENT
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const needsReview = !item.matchedProductId || item.matchType === 'UNKNOWN' || item.matchType === 'AMBIGUOUS';
                  const hasStageValues =
                    item.approvedCases !== null ||
                    item.approvedBottles !== null ||
                    item.dispatchedCases !== null ||
                    item.dispatchedBottles !== null ||
                    item.receivedCases !== null ||
                    item.receivedBottles !== null;
                  return (
                    <tr
                      key={item.id}
                      data-testid={`indent-row-${idx}`}
                      style={{ background: needsReview ? '#fffbeb' : undefined }}
                    >
                      <td>{idx + 1}</td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 6px',
                            borderRadius: 3,
                            fontSize: 11,
                            fontWeight: 700,
                            background:
                              item.matchType === 'UNKNOWN'
                                ? '#fee2e2'
                                : item.matchType === 'AMBIGUOUS'
                                ? '#fef3c7'
                                : '#dcfce7',
                            color:
                              item.matchType === 'UNKNOWN'
                                ? '#991b1b'
                                : item.matchType === 'AMBIGUOUS'
                                ? '#92400e'
                                : '#166534',
                          }}
                        >
                          {item.matchType}
                        </span>
                      </td>
                      <td>{item.brandNo || '—'}</td>
                      <td className="left">
                        <div>{item.brandName}</div>
                        {item.warnings.length > 0 && (
                          <div style={{ fontSize: 11, color: '#b45309' }}>{item.warnings[0]}</div>
                        )}
                      </td>
                      <td>{item.packSize || 'Missing'}</td>
                      <td>{item.mrp ?? '—'}</td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Row ${idx + 1} Ordered Cases`}
                          value={item.orderedCases ?? ''}
                          placeholder="Missing"
                          onChange={(e) => updateLineField(item.id, 'orderedCases', e.target.value)}
                          style={{ width: 68, textAlign: 'center', border: '1px solid #cbd5e1', borderRadius: 2, padding: '2px 4px', fontSize: 12.5 }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Row ${idx + 1} Ordered Bottles`}
                          value={item.orderedBottles ?? ''}
                          placeholder="Missing"
                          onChange={(e) => updateLineField(item.id, 'orderedBottles', e.target.value)}
                          style={{ width: 68, textAlign: 'center', border: '1px solid #cbd5e1', borderRadius: 2, padding: '2px 4px', fontSize: 12.5 }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Row ${idx + 1} Total Qty`}
                          value={item.totalOrderedQty ?? ''}
                          placeholder="—"
                          onChange={(e) => updateLineField(item.id, 'totalOrderedQty', e.target.value)}
                          style={{ width: 72, textAlign: 'center', border: '1px solid #cbd5e1', borderRadius: 2, padding: '2px 4px', fontSize: 12.5, fontWeight: 600 }}
                        />
                      </td>
                      <td style={{ fontSize: 11.5, color: '#475569' }}>
                        {hasStageValues
                          ? `App:${item.approvedCases ?? '-'} / Disp:${item.dispatchedCases ?? '-'} / Rec:${item.receivedCases ?? '-'}`
                          : 'Unavailable in indent'}
                      </td>
                      <td className="left">
                        <select
                          aria-label={`Resolve SKU for row ${idx + 1}`}
                          value={item.matchedProductId || ''}
                          onChange={(e) => resolveProduct(item.id, e.target.value)}
                          style={{
                            width: '100%',
                            fontSize: 12,
                            padding: '3px 5px',
                            border: `1px solid ${needsReview ? '#d97706' : '#cbd5e1'}`,
                            borderRadius: 2,
                            background: '#fff',
                          }}
                        >
                          <option value="">-- Unmapped / Select Catalogue SKU --</option>
                          {item.candidates.length > 0 && (
                            <optgroup label="Suggested Candidates">
                              {item.candidates.map((c) => (
                                <option key={`cand-${c.product.id}`} value={c.product.id}>
                                  {c.product.brandNo} - {c.product.brandName} ({c.product.sizeMl}, ₹{c.product.mrp})
                                </option>
                              ))}
                            </optgroup>
                          )}
                          <optgroup label="Full Catalogue">
                            {state.products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.brandNo} - {p.brandName} ({p.sizeMl}, ₹{p.mrp})
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Summary & Confirm Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '10px 14px',
            background: '#f8f9fa',
            border: '1px solid #d0d7de',
            borderTop: 'none',
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <span>Lines: <strong>{items.length}</strong></span>
            <span>Ordered Cases: <strong>{summary.totalCases}</strong></span>
            <span>Ordered Bottles: <strong>{summary.totalBottles}</strong></span>
            <span>Total Units: <strong>{summary.totalUnits}</strong></span>
            <span>Unresolved: <strong>{summary.unresolved}</strong></span>
          </div>

          <button
            type="button"
            className="lc-btn-navy"
            style={{ minWidth: 190, height: 38 }}
            onClick={handleImportClick}
          >
            CONFIRM & IMPORT
          </button>
        </div>
      </div>

      {/* Independent Persisted Import History */}
      <div style={{ padding: '16px 10px 0' }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#003466', marginBottom: 6, paddingLeft: 6 }}>
          INDENT IMPORT HISTORY (SQLITE + SHA-256 EVIDENCE)
        </div>
        <div className="lc-table-container" style={{ maxHeight: 260 }}>
          <table className="lc-navy-table" data-testid="indent-history-table">
            <thead>
              <tr>
                <th>Indent No</th>
                <th>Outlet</th>
                <th>Document Date</th>
                <th>Import Date</th>
                <th>Lines</th>
                <th>Cases / Btls</th>
                <th>Status</th>
                <th>Source Filename</th>
                <th>Evidence</th>
              </tr>
            </thead>
            <tbody>
              {indentImports.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ background: '#fff', height: 64, color: '#64748b' }}>
                    No APSBCL indents imported yet.
                  </td>
                </tr>
              ) : (
                indentImports.map((rec) => (
                  <tr key={rec.id}>
                    <td style={{ fontWeight: 600 }}>{rec.indentNo}</td>
                    <td>{rec.storeName}</td>
                    <td>{rec.indentDate ? formatDateDDMMMYYYY(rec.indentDate) : '—'}</td>
                    <td>{rec.importedAt.slice(0, 10)}</td>
                    <td>{rec.lineCount}</td>
                    <td>{rec.totalOrderedCases} / {rec.totalOrderedBottles}</td>
                    <td>{rec.status}</td>
                    <td>{rec.sourceFilename}</td>
                    <td>
                      <a
                        href={`/api/evidence/${rec.sha256}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#003466', textDecoration: 'underline', fontWeight: 600 }}
                      >
                        {rec.sha256.slice(0, 10)}…
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        message={
          summary.unresolved > 0
            ? `${summary.unresolved} product row(s) are still unmapped/ambiguous. Import Indent ${indentNo} (${items.length} lines) anyway?`
            : `Confirm import of Indent ${indentNo} (${items.length} lines, ${summary.totalCases} cases) for ${formatDateDDMMMYYYY(indentDate)}?`
        }
        onYes={handleConfirmImport}
        onNo={() => setConfirmOpen(false)}
      />

      <AlertDialog
        open={successOpen}
        message={successDetail}
        onOk={handleSuccessOk}
      />
    </div>
  );
};
