import React, { useMemo, useRef, useState } from 'react';
import { AlertDialog, ConfirmDialog } from '../components/Dialogs';
import { OUTLET_STORE, SYNDICATE_STORES } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { IcdcLineItem } from '../data/types';
import { IcdcParseReport, ParsedIcdcLine, parseApsbclIcdcDocument } from '../parsers/icdcParser';
import { extractPdfContent, PdfPipelineError } from '../parsers/pdfPipeline';
import { computeFileSha256, uint8ToBase64 } from '../utils/crypto';
import { formatDateDDMMMYYYY, formatIN } from '../utils/format';

type EditableIcdcRow = IcdcLineItem & Partial<Pick<ParsedIcdcLine, 'lineNo' | 'validationNotes'>>;

export const AddIcdcPage: React.FC<{ manualMode?: boolean }> = ({ manualMode = false }) => {
  const { state, submitIcdc, checkDuplicate, setLoadingText } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const stores = state.mode === 'syndicate' ? SYNDICATE_STORES : [OUTLET_STORE];

  const [storeId, setStoreId] = useState<string>(manualMode ? OUTLET_STORE.id : '');
  const [invoiceDate, setInvoiceDate] = useState<string>(manualMode ? state.closingDate : '');
  const [icdcNo, setIcdcNo] = useState<string>('');
  const [fileName, setFileName] = useState<string>('No file chosen');
  const [fileMime, setFileMime] = useState<string>('application/pdf');
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [fileSha256, setFileSha256] = useState<string>('');
  const [hasFile, setHasFile] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [parseReport, setParseReport] = useState<IcdcParseReport | null>(null);
  const [correctionCount, setCorrectionCount] = useState<number>(0);
  const [sheetDate, setSheetDate] = useState<string>('');
  const [items, setItems] = useState<EditableIcdcRow[]>([]);
  const [challanRef, setChallanRef] = useState<string>('');
  const [challanAmt, setChallanAmt] = useState<number>(0);
  const [taxes, setTaxes] = useState({
    issuePrice: 0,
    cess: 0,
    addPrevFee: 0,
    addRet: 0,
    tcs: 0,
    otherCharges: 0,
    invoiceValue: 0,
  });

  // Manual row builder (used when opened via STOCK -> Add ICDC)
  const [manualProductId, setManualProductId] = useState(state.products[0]?.id ?? '');
  const [manualCases, setManualCases] = useState(1);
  const [manualBottles, setManualBottles] = useState(0);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const recomputeManualFooter = (nextItems: EditableIcdcRow[]) => {
    const active = nextItems.filter((i) => i.checked);
    const issuePrice = +active.reduce((s, i) => s + i.total, 0).toFixed(2);
    const cess = +(issuePrice * 0.006586).toFixed(2);
    const addPrevFee = +(issuePrice * 0.023033).toFixed(2);
    const addRet = +(issuePrice * 0.185136).toFixed(2);
    const tcs = Math.round(issuePrice * 0.012149);
    const invoiceValue = +(issuePrice + cess + addPrevFee + addRet + tcs).toFixed(2);
    setTaxes({ issuePrice, cess, addPrevFee, addRet, tcs, otherCharges: 0, invoiceValue });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setParseReport(null);
    setDuplicateError(null);
    setFileError(null);
    setItems([]);
    setCorrectionCount(0);
    if (f) {
      try {
        const buf = await f.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const sha = await computeFileSha256(bytes);
        setFileName(f.name);
        setFileMime(f.type || 'application/pdf');
        setFileBytes(bytes);
        setFileSha256(sha);
        setHasFile(true);
      } catch (err) {
        setFileError(err instanceof Error ? err.message : 'Unable to read selected file.');
        setHasFile(false);
        setFileBytes(null);
        setFileSha256('');
      }
    } else {
      setFileName('No file chosen');
      setHasFile(false);
      setFileBytes(null);
      setFileSha256('');
    }
  };

  const handleProcess = async () => {
    if (!hasFile || !fileBytes) {
      setFileError('File is required.');
      return;
    }
    setFileError(null);
    setDuplicateError(null);
    setLoadingText('Extracting ICDC PDF...');

    try {
      const pdfResult = await extractPdfContent(fileBytes, (msg) => setLoadingText(msg));
      setLoadingText('Parsing APSBCL ICDC rows & financials...');
      const report = parseApsbclIcdcDocument(pdfResult, state.products, stores);

      setParseReport(report);
      const resolvedStoreId = report.metadata.storeId || (stores.length === 1 ? stores[0].id : '');
      setStoreId(resolvedStoreId);
      setInvoiceDate(report.metadata.invoiceDate || '');
      setIcdcNo(report.metadata.icdcNo || '');
      setSheetDate(report.metadata.invoiceDate ? formatDateDDMMMYYYY(report.metadata.invoiceDate) : '');
      setChallanRef(report.metadata.challanRef || '');
      setChallanAmt(report.metadata.challanAmount ?? 0);

      // Preserve printed source values cleanly without inventing missing charges
      const computedSum = report.validation.computedIssuePrice;
      setTaxes({
        issuePrice: report.financials.issuePrice ?? computedSum,
        cess: report.financials.cess ?? 0,
        addPrevFee: report.financials.addPrevFee ?? 0,
        addRet: report.financials.addRet ?? 0,
        tcs: report.financials.tcs ?? 0,
        otherCharges: report.financials.otherCharges ?? 0,
        invoiceValue: report.financials.invoiceValue ?? report.validation.computedInvoiceTotal,
      });

      setItems(report.items);

      if (report.items.length === 0) {
        setFileError(
          report.validation.errors.join(' ') ||
            'No APSBCL ICDC product lines could be extracted from this PDF. Verify this is a valid APSBCL ICDC document.'
        );
      }

      const dup = await checkDuplicate({
        docType: 'ICDC',
        sha256: fileSha256,
        storeId: resolvedStoreId || OUTLET_STORE.id,
        docNo: report.metadata.icdcNo || undefined,
      });
      if (dup.isDuplicateFile) {
        setDuplicateError(
          `Duplicate file blocked: exact PDF (SHA-256 ${fileSha256.slice(0, 12)}…) was already submitted as "${dup.duplicateFile?.original_filename}".`
        );
      } else if (dup.isDuplicateRecord) {
        setDuplicateError(
          `Duplicate ICDC record: ICDC No "${report.metadata.icdcNo}" has already been submitted for this store.`
        );
      }
    } catch (err) {
      setItems([]);
      setParseReport(null);
      if (err instanceof PdfPipelineError) {
        setFileError(`${err.code}: ${err.message}`);
      } else {
        setFileError(err instanceof Error ? err.message : 'PDF extraction failed.');
      }
    } finally {
      setLoadingText(null);
    }
  };

  const toggleItem = (id: string) => {
    const next = items.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x));
    setItems(next);
    if (manualMode) recomputeManualFooter(next);
  };

  const updateRowField = (
    id: string,
    field: 'mrp' | 'cases' | 'bottles' | 'btlRate' | 'total',
    rawVal: string
  ) => {
    const num = Math.max(0, Number(rawVal || '0'));
    const safeVal = Number.isFinite(num) ? num : 0;
    setCorrectionCount((c) => c + 1);
    const next = items.map((row) => {
      if (row.id !== id) return row;
      const updated = { ...row, [field]: safeVal };
      if (field === 'cases' || field === 'bottles' || field === 'btlRate') {
        const totalUnits = updated.cases * updated.packQty + updated.bottles;
        if (updated.btlRate > 0) {
          updated.total = +(totalUnits * updated.btlRate).toFixed(2);
          updated.caseRate = +(updated.btlRate * updated.packQty).toFixed(2);
        }
      }
      updated.uncertain = !updated.matchedProductId;
      return updated;
    });
    setItems(next);
    if (manualMode) recomputeManualFooter(next);
  };

  const resolveRowProduct = (rowId: string, productId: string) => {
    const prod = state.products.find((p) => p.id === productId);
    setCorrectionCount((c) => c + 1);
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (!prod) {
          return {
            ...row,
            matchedProductId: null,
            matchType: 'UNKNOWN',
            uncertain: true,
          };
        }
        return {
          ...row,
          matchedProductId: prod.id,
          brandNo: prod.brandNo,
          brandName: prod.brandName,
          packQty: prod.packQty,
          sizeMl: prod.sizeMl.replace('ml', ' ml'),
          pt: prod.pt,
          matchType: 'MANUAL_MAPPED',
          matchConfidence: 1,
          uncertain: false,
        };
      })
    );
  };

  const addManualRow = () => {
    const prod = state.products.find((p) => p.id === manualProductId);
    if (!prod) return;
    const lineTotal = Math.round(manualCases * prod.unitRatePerCase + manualBottles * prod.unitRatePerBottle);
    const newItem: EditableIcdcRow = {
      id: `m-${Date.now()}`,
      checked: true,
      brandNo: prod.brandNo,
      brandName: prod.brandName,
      matchedProductId: prod.id,
      matchType: 'EXACT',
      matchConfidence: 1,
      packQty: prod.packQty,
      sizeMl: prod.sizeMl.replace('ml', ' ml'),
      pt: prod.pt,
      mrp: prod.mrp,
      cases: manualCases,
      bottles: manualBottles,
      caseRate: prod.unitRatePerCase,
      btlRate: prod.unitRatePerBottle,
      total: lineTotal,
      uncertain: false,
    };
    const next = [...items, newItem];
    setItems(next);
    if (!challanRef) setChallanRef('80209055479999');
    recomputeManualFooter(next);
  };

  const totalCases = items.filter((i) => i.checked).reduce((s, i) => s + i.cases, 0);
  const totalBottles = items.filter((i) => i.checked).reduce((s, i) => s + i.bottles, 0);
  const totalAmount = +items.filter((i) => i.checked).reduce((s, i) => s + i.total, 0).toFixed(2);

  const liveValidation = useMemo(() => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const active = items.filter((i) => i.checked);
    if (items.length === 0) return { errors, warnings };

    if (!storeId) errors.push('Store selection is required.');
    if (!invoiceDate) errors.push('Invoice date is required.');
    if (!icdcNo.trim()) errors.push('ICDC number is required.');
    if (active.some((i) => i.cases < 0 || i.bottles < 0)) {
      errors.push('Negative cases/bottles are not permitted.');
    }

    const unmatched = active.filter((i) => !i.matchedProductId).length;
    if (unmatched > 0) {
      warnings.push(`${unmatched} row(s) are not yet mapped to the product catalogue.`);
    }

    const issueDiff = +(totalAmount - taxes.issuePrice).toFixed(2);
    if (Math.abs(issueDiff) > 2.0) {
      warnings.push(
        `Sum of row totals (₹${formatIN(totalAmount, 2)}) differs from printed Issue Price (₹${formatIN(taxes.issuePrice, 2)}) by ₹${formatIN(issueDiff, 2)}.`
      );
    }

    const sumCharges = +(
      taxes.issuePrice +
      taxes.cess +
      taxes.addPrevFee +
      taxes.addRet +
      taxes.tcs +
      taxes.otherCharges
    ).toFixed(2);
    const invDiff = +(sumCharges - taxes.invoiceValue).toFixed(2);
    if (taxes.invoiceValue > 0 && Math.abs(invDiff) > 2.0) {
      warnings.push(
        `Computed charges total (₹${formatIN(sumCharges, 2)}) differs from printed Invoice Value (₹${formatIN(taxes.invoiceValue, 2)}) by ₹${formatIN(invDiff, 2)}.`
      );
    }

    if (parseReport) {
      for (const w of parseReport.validation.warnings) {
        if (!w.includes('Issue Price discrepancy') && !w.includes('Invoice Value discrepancy') && !warnings.includes(w)) {
          warnings.push(w);
        }
      }
    }
    return { errors, warnings };
  }, [items, storeId, invoiceDate, icdcNo, totalAmount, taxes, parseReport]);

  const handleSubmitClick = () => {
    if (duplicateError) {
      setFileError(duplicateError);
      return;
    }
    const active = items.filter((i) => i.checked);
    if (active.length === 0) {
      setFileError('Please add products before submitting.');
      return;
    }
    if (liveValidation.errors.length > 0) {
      setFileError(liveValidation.errors.join(' '));
      return;
    }
    setFileError(null);
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setConfirmOpen(false);
    const selectedStore = stores.find((s) => s.id === storeId);
    if (!selectedStore || !invoiceDate || !icdcNo.trim()) {
      setFileError('Store, Invoice Date, and ICDC Number are required.');
      return;
    }

    const stockDelta = items
      .filter((i) => i.checked)
      .reduce((s, i) => s + (i.cases * i.packQty + i.bottles) * i.mrp, 0);

    setLoadingText('Saving invoice & PDF evidence to SQLite...');
    const evidence = fileBytes
      ? {
          fileBase64: uint8ToBase64(fileBytes),
          fileName,
          mimeType: fileMime,
          sha256: fileSha256,
        }
      : undefined;

    const result = await submitIcdc(
      {
        storeId: selectedStore.id,
        storeName: selectedStore.label,
        invoiceDate,
        icdcNo: icdcNo.trim(),
        fileName: manualMode ? `manual-${icdcNo.trim()}.json` : fileName,
        challanRef,
        challanAmount: challanAmt || Math.round(taxes.invoiceValue),
        issuePrice: taxes.issuePrice,
        cess: taxes.cess,
        addPrevFee: taxes.addPrevFee,
        addRet: taxes.addRet,
        tcs: taxes.tcs,
        otherCharges: taxes.otherCharges,
        invoiceValue: taxes.invoiceValue,
        extractionMethod: manualMode ? 'manual' : parseReport?.extractionMethod || 'pdf-text',
        extractionConfidence: parseReport?.confidence ?? 1,
        warnings: liveValidation.warnings,
        corrections: { manualEdits: correctionCount },
        items,
      },
      stockDelta,
      evidence
    );

    setLoadingText(null);
    if (!result.ok) {
      setFileError(result.error || 'Failed to save ICDC invoice.');
      return;
    }
    setSuccessOpen(true);
  };

  const handleSuccessOk = () => {
    setSuccessOpen(false);
    setStoreId(manualMode ? OUTLET_STORE.id : '');
    setInvoiceDate(manualMode ? state.closingDate : '');
    setIcdcNo('');
    setFileName('No file chosen');
    setFileBytes(null);
    setFileSha256('');
    setHasFile(false);
    setFileError(null);
    setDuplicateError(null);
    setParseReport(null);
    setCorrectionCount(0);
    setSheetDate('');
    setItems([]);
    setChallanRef('');
    setChallanAmt(0);
    setTaxes({ issuePrice: 0, cess: 0, addPrevFee: 0, addRet: 0, tcs: 0, otherCharges: 0, invoiceValue: 0 });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 54px)' }}>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">{manualMode ? 'Add ICDC (Manual)' : 'Add ICDC'}</span>
      </div>

      {/* Top Row: SELECT STORE, INVOICE DATE, ICDC No */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, padding: '4px 16px 12px' }}>
        <div className={`lc-outlined-field ${!manualMode && items.length === 0 ? 'disabled' : ''}`} style={{ width: 295 }}>
          <span className="lc-outlined-label">SELECT STORE</span>
          <select
            className="lc-outlined-select"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            aria-label="Select Store"
          >
            <option value="">None</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className={`lc-outlined-field ${!manualMode && items.length === 0 ? 'disabled' : ''}`} style={{ width: 195 }}>
          <span className="lc-outlined-label">INVOICE DATE</span>
          <input
            type={invoiceDate ? 'date' : 'text'}
            onFocus={(e) => { e.currentTarget.type = 'date'; }}
            onBlur={(e) => { if (!e.currentTarget.value) e.currentTarget.type = 'text'; }}
            placeholder="INVOICE DATE"
            className="lc-outlined-input"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            aria-label="Invoice Date"
          />
        </div>

        <div className={`lc-outlined-field ${!manualMode && items.length === 0 ? 'disabled' : ''}`} style={{ width: 295 }}>
          <span className="lc-outlined-label">ICDC No</span>
          <input
            type="text"
            className="lc-outlined-input"
            value={icdcNo}
            onChange={(e) => setIcdcNo(e.target.value)}
            placeholder="ICDC No"
            aria-label="ICDC No"
          />
        </div>
      </div>

      {/* Second Row: File Upload + PROCESS + Sheet Date */}
      {!manualMode ? (
        <div style={{ padding: '4px 16px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'stretch', width: 416, maxWidth: '92vw', border: '1px solid #c6cdd4', borderRadius: 2, background: '#dde1e6' }}>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  data-testid="icdc-file-input"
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
                onClick={handleProcess}
              >
                PROCESS
              </button>
            </div>

            {sheetDate && (
              <div style={{ fontSize: 13.5, color: '#212529', paddingRight: 8 }}>
                Sheet Date : {sheetDate}
              </div>
            )}
          </div>

          {(fileError || duplicateError) && (
            <div
              data-testid="icdc-error-banner"
              style={{
                width: 416,
                maxWidth: '92vw',
                background: 'var(--lc-error-bg)',
                color: 'var(--lc-error-text)',
                border: '1px solid var(--lc-error-border)',
                padding: '12px 14px',
                marginTop: 6,
                borderRadius: 3,
                fontSize: 13,
              }}
            >
              {fileError || duplicateError}
            </div>
          )}

          {parseReport && items.length > 0 && (
            <div
              data-testid="icdc-extraction-status"
              style={{
                marginTop: 6,
                padding: '7px 12px',
                borderRadius: 3,
                fontSize: 12.5,
                border: `1px solid ${liveValidation.warnings.length > 0 ? '#f59e0b' : '#86efac'}`,
                background: liveValidation.warnings.length > 0 ? '#fffbeb' : '#f0fdf4',
                color: liveValidation.warnings.length > 0 ? '#92400e' : '#166534',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <strong>
                {parseReport.extractionMethod === 'pdf-ocr' ? 'OCR Extraction' : 'PDF Text Extraction'}
              </strong>
              <span>Confidence: {Math.round(parseReport.confidence * 100)}%</span>
              <span>Rows: {items.length}</span>
              <span>SHA-256: {fileSha256.slice(0, 10)}…</span>
              {liveValidation.warnings.length > 0 && (
                <span>| Warnings: {liveValidation.warnings.join(' • ')}</span>
              )}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, padding: '4px 16px 12px', alignItems: 'center' }}>
          <div className="lc-outlined-field" style={{ width: 360 }}>
            <span className="lc-outlined-label">SELECT PRODUCT</span>
            <select
              className="lc-outlined-select"
              value={manualProductId}
              onChange={(e) => setManualProductId(e.target.value)}
            >
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.brandNo} - {p.brandName} ({p.sizeMl})
                </option>
              ))}
            </select>
          </div>
          <div className="lc-outlined-field" style={{ width: 110 }}>
            <span className="lc-outlined-label">CASES</span>
            <input
              type="number"
              min={0}
              className="lc-outlined-input"
              value={manualCases}
              onChange={(e) => setManualCases(parseInt(e.target.value || '0', 10))}
            />
          </div>
          <div className="lc-outlined-field" style={{ width: 110 }}>
            <span className="lc-outlined-label">BOTTLES</span>
            <input
              type="number"
              min={0}
              className="lc-outlined-input"
              value={manualBottles}
              onChange={(e) => setManualBottles(parseInt(e.target.value || '0', 10))}
            />
          </div>
          <button type="button" className="lc-btn-navy" onClick={addManualRow}>
            ADD ROW
          </button>
        </div>
      )}

      {/* Main Dense Table */}
      <div style={{ flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', minHeight: 330 }}>
        <div className="lc-table-container" style={{ flex: 1, maxHeight: 360 }}>
          <table className="lc-navy-table">
            <thead>
              <tr>
                <th style={{ width: 48, textTransform: 'none' }}>No</th>
                <th style={{ width: 78, color: '#2dc653' }}>✓</th>
                <th style={{ width: 110 }}>BRAND NO.</th>
                <th className="left" style={{ minWidth: 280 }}>BRAND NAME</th>
                <th style={{ width: 120 }}>SIZE</th>
                <th style={{ width: 76 }}>MRP</th>
                <th style={{ width: 76 }}>CASES</th>
                <th style={{ width: 84 }}>BOTTLES</th>
                <th style={{ width: 155 }}>UNIT / BTL</th>
                <th style={{ width: 145 }}>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ background: '#ffffff', height: 240, fontSize: 16, fontWeight: 600, color: '#212529', border: 'none' }}>
                    Please add products!!!
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item.id}
                    data-testid={`icdc-row-${idx}`}
                    style={{
                      opacity: item.checked ? 1 : 0.45,
                      background: item.uncertain ? '#fffbeb' : undefined,
                    }}
                  >
                    <td>{idx + 1}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: item.checked ? '#198754' : '#9ca3af',
                          fontSize: 16,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                        title="Toggle invoice line"
                      >
                        ✓
                      </button>
                    </td>
                    <td>{item.brandNo}</td>
                    <td className="left">
                      <div>{item.brandName}</div>
                      {(item.uncertain || !item.matchedProductId) && (
                        <div style={{ marginTop: 2, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#b45309' }}>
                            {!item.matchedProductId ? 'UNMATCHED' : `REVIEW (${item.matchType || 'CHECK'})`}
                          </span>
                          <select
                            aria-label={`Map product for row ${idx + 1}`}
                            value={item.matchedProductId || ''}
                            onChange={(e) => resolveRowProduct(item.id, e.target.value)}
                            style={{ fontSize: 11, border: '1px solid #d97706', borderRadius: 2, padding: '1px 4px', background: '#fff' }}
                          >
                            <option value="">-- Map SKU Manually --</option>
                            {state.products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.brandNo} - {p.brandName} ({p.sizeMl})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </td>
                    <td>{item.packQty} | {item.sizeMl}</td>
                    <td>
                      <input
                        type="number"
                        aria-label={`Row ${idx + 1} MRP`}
                        value={item.mrp}
                        onChange={(e) => updateRowField(item.id, 'mrp', e.target.value)}
                        style={{ width: 60, textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: 2, fontSize: 12.5, padding: '2px 3px', background: 'transparent' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Row ${idx + 1} Cases`}
                        value={item.cases}
                        onChange={(e) => updateRowField(item.id, 'cases', e.target.value)}
                        style={{ width: 58, textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: 2, fontSize: 12.5, padding: '2px 3px', background: 'transparent' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Row ${idx + 1} Bottles`}
                        value={item.bottles}
                        onChange={(e) => updateRowField(item.id, 'bottles', e.target.value)}
                        style={{ width: 64, textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: 2, fontSize: 12.5, padding: '2px 3px', background: 'transparent' }}
                      />
                    </td>
                    <td>{item.caseRate} / {item.btlRate}</td>
                    <td>
                      <input
                        type="number"
                        aria-label={`Row ${idx + 1} Total`}
                        value={item.total}
                        onChange={(e) => updateRowField(item.id, 'total', e.target.value)}
                        style={{ width: 108, textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: 2, fontSize: 12.5, padding: '2px 3px', background: 'transparent', fontWeight: 600 }}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Totals Row directly below table */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 64px 64px 120px 145px',
            alignItems: 'center',
            gap: 4,
            padding: '8px 8px',
            background: '#ffffff',
            borderLeft: '1px solid #d7dce2',
            borderRight: '1px solid #d7dce2',
          }}
        >
          <div />
          <div style={{ border: '1px solid #d7dce2', padding: '8px 6px', textAlign: 'center', fontWeight: 600, fontSize: 13 }}>
            {totalCases}
          </div>
          <div style={{ border: '1px solid #d7dce2', padding: '8px 6px', textAlign: 'center', fontWeight: 600, fontSize: 13 }}>
            {totalBottles}
          </div>
          <div />
          <div style={{ border: '1px solid #d7dce2', padding: '8px 6px', textAlign: 'center', fontWeight: 600, fontSize: 13 }}>
            {totalAmount}
          </div>
        </div>
      </div>

      {/* Fixed Bottom Tax & Challan Footer matching 00:08 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '190px repeat(6, 1fr) 230px',
          background: '#f8f9fa',
          borderTop: '1px solid #d0d7de',
          borderBottom: '1px solid #d0d7de',
          alignItems: 'center',
          fontSize: 13,
        }}
      >
        <div style={{ padding: '10px 14px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#495057', marginBottom: 4 }}>CHALLAN :</div>
          {challanRef ? (
            <div style={{ fontSize: 12.5, lineHeight: 1.35 }}>
              <div>Reference No:</div>
              <div style={{ fontWeight: 600 }}>{challanRef}</div>
              <div>Amount: {challanAmt}</div>
            </div>
          ) : null}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>Issue Price</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="Issue Price"
              value={taxes.issuePrice}
              onChange={(e) => setTaxes((t) => ({ ...t, issuePrice: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{formatIN(taxes.issuePrice, 2)}</div>
          )}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>CESS</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="CESS"
              value={taxes.cess}
              onChange={(e) => setTaxes((t) => ({ ...t, cess: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{formatIN(taxes.cess, 2)}</div>
          )}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>ADD. PREV. FEE</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="ADD. PREV. FEE"
              value={taxes.addPrevFee}
              onChange={(e) => setTaxes((t) => ({ ...t, addPrevFee: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{formatIN(taxes.addPrevFee, 2)}</div>
          )}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>ADD. RET</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="ADD. RET"
              value={taxes.addRet}
              onChange={(e) => setTaxes((t) => ({ ...t, addRet: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{formatIN(taxes.addRet, 2)}</div>
          )}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>TCS</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="TCS"
              value={taxes.tcs}
              onChange={(e) => setTaxes((t) => ({ ...t, tcs: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{taxes.tcs}</div>
          )}
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>Invoice Value</div>
          {items.length > 0 ? (
            <input
              type="number"
              aria-label="Invoice Value"
              value={taxes.invoiceValue}
              onChange={(e) => setTaxes((t) => ({ ...t, invoiceValue: Number(e.target.value || 0) }))}
              style={{ width: '100%', fontWeight: 600, border: '1px solid #d0d7de', borderRadius: 2, padding: '2px 4px', background: '#fff', fontSize: 13 }}
            />
          ) : (
            <div style={{ fontWeight: 600 }}>{formatIN(taxes.invoiceValue, 2)}</div>
          )}
        </div>
        <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="lc-btn-navy"
            style={{ width: '100%', height: 40 }}
            onClick={handleSubmitClick}
          >
            SUBMIT
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        message={
          liveValidation.warnings.length > 0
            ? `Review warnings: ${liveValidation.warnings[0]} — Are you sure you want to submit ${formatDateDDMMMYYYY(invoiceDate || '2026-02-15')} invoice (${icdcNo})?`
            : `Are you sure you want to submit ${formatDateDDMMMYYYY(invoiceDate || '2026-02-15')} invoice (${icdcNo})?`
        }
        onYes={handleConfirmSubmit}
        onNo={() => setConfirmOpen(false)}
      />

      <AlertDialog
        open={successOpen}
        message="Invoice submitted Successfully"
        onOk={handleSuccessOk}
      />
    </div>
  );
};
