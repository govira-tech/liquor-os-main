import React, { useRef, useState } from 'react';
import { AlertDialog, ConfirmDialog } from '../components/Dialogs';
import { OUTLET_STORE, SAMPLE_ICDC_BATCH, SAMPLE_ICDC_FILENAME, SYNDICATE_STORES } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { IcdcLineItem } from '../data/types';
import { formatDateDDMMMYYYY, formatIN } from '../utils/format';

export const AddIcdcPage: React.FC<{ manualMode?: boolean }> = ({ manualMode = false }) => {
  const { state, submitIcdc, setLoadingText } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const stores = state.mode === 'syndicate' ? SYNDICATE_STORES : [OUTLET_STORE];

  const [storeId, setStoreId] = useState<string>(manualMode ? OUTLET_STORE.id : '');
  const [invoiceDate, setInvoiceDate] = useState<string>(manualMode ? state.closingDate : '');
  const [icdcNo, setIcdcNo] = useState<string>('');
  const [fileName, setFileName] = useState<string>('No file chosen');
  const [hasFile, setHasFile] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [sheetDate, setSheetDate] = useState<string>('');
  const [items, setItems] = useState<IcdcLineItem[]>([]);
  const [challanRef, setChallanRef] = useState<string>('');
  const [challanAmt, setChallanAmt] = useState<number>(0);
  const [taxes, setTaxes] = useState({
    issuePrice: 0,
    cess: 0,
    addPrevFee: 0,
    addRet: 0,
    tcs: 0,
    invoiceValue: 0,
  });

  // Manual row builder (used when opened via STOCK -> Add ICDC)
  const [manualProductId, setManualProductId] = useState(state.products[0]?.id ?? '');
  const [manualCases, setManualCases] = useState(1);
  const [manualBottles, setManualBottles] = useState(0);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const recomputeFooter = (nextItems: IcdcLineItem[], useExactSampleTaxes = false) => {
    const active = nextItems.filter((i) => i.checked);
    const issuePrice = active.reduce((s, i) => s + i.total, 0);
    if (useExactSampleTaxes && issuePrice === SAMPLE_ICDC_BATCH.issuePrice) {
      setTaxes({
        issuePrice: SAMPLE_ICDC_BATCH.issuePrice,
        cess: SAMPLE_ICDC_BATCH.cess,
        addPrevFee: SAMPLE_ICDC_BATCH.addPrevFee,
        addRet: SAMPLE_ICDC_BATCH.addRet,
        tcs: SAMPLE_ICDC_BATCH.tcs,
        invoiceValue: SAMPLE_ICDC_BATCH.invoiceValue,
      });
      return;
    }
    const cess = +(issuePrice * 0.006586).toFixed(2);
    const addPrevFee = +(issuePrice * 0.023033).toFixed(2);
    const addRet = +(issuePrice * 0.185136).toFixed(2);
    const tcs = Math.round(issuePrice * 0.012149);
    const invoiceValue = +(issuePrice + cess + addPrevFee + addRet + tcs).toFixed(2);
    setTaxes({ issuePrice, cess, addPrevFee, addRet, tcs, invoiceValue });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFileName(f.name);
      setHasFile(true);
      setFileError(null);
    } else {
      setFileName('No file chosen');
      setHasFile(false);
    }
  };

  const handleLoadSampleFile = () => {
    setFileName(SAMPLE_ICDC_FILENAME);
    setHasFile(true);
    setFileError(null);
  };

  const handleProcess = () => {
    if (!hasFile) {
      setFileError('File is required.');
      return;
    }
    setFileError(null);
    setLoadingText('Please Wait...');
    setTimeout(() => {
      setStoreId(SAMPLE_ICDC_BATCH.storeId);
      setInvoiceDate(SAMPLE_ICDC_BATCH.invoiceDate);
      setIcdcNo(SAMPLE_ICDC_BATCH.icdcNo);
      setSheetDate(formatDateDDMMMYYYY(SAMPLE_ICDC_BATCH.invoiceDate));
      setChallanRef(SAMPLE_ICDC_BATCH.challanRef);
      setChallanAmt(SAMPLE_ICDC_BATCH.challanAmount);
      const cloned = SAMPLE_ICDC_BATCH.items.map((x) => ({ ...x }));
      setItems(cloned);
      recomputeFooter(cloned, true);
      setLoadingText(null);
    }, 350);
  };

  const toggleItem = (id: string) => {
    const next = items.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x));
    setItems(next);
    recomputeFooter(next, true);
  };

  const addManualRow = () => {
    const prod = state.products.find((p) => p.id === manualProductId);
    if (!prod) return;
    const lineTotal = Math.round(manualCases * prod.unitRatePerCase + manualBottles * prod.unitRatePerBottle);
    const newItem: IcdcLineItem = {
      id: `m-${Date.now()}`,
      checked: true,
      brandNo: prod.brandNo,
      brandName: prod.brandName,
      packQty: prod.packQty,
      sizeMl: prod.sizeMl.replace('ml', ' ml'),
      pt: prod.pt,
      mrp: prod.mrp,
      cases: manualCases,
      bottles: manualBottles,
      caseRate: prod.unitRatePerCase,
      btlRate: prod.unitRatePerBottle,
      total: lineTotal,
    };
    const next = [...items, newItem];
    setItems(next);
    if (!challanRef) setChallanRef('80209055479999');
    recomputeFooter(next, false);
  };

  const totalCases = items.filter((i) => i.checked).reduce((s, i) => s + i.cases, 0);
  const totalBottles = items.filter((i) => i.checked).reduce((s, i) => s + i.bottles, 0);
  const totalAmount = items.filter((i) => i.checked).reduce((s, i) => s + i.total, 0);

  const handleSubmitClick = () => {
    if (items.filter((i) => i.checked).length === 0) {
      setFileError('Please add products before submitting.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    setConfirmOpen(false);
    const selectedStore = stores.find((s) => s.id === storeId) ?? OUTLET_STORE;
    const isExactBatch = totalAmount === SAMPLE_ICDC_BATCH.issuePrice;
    const stockDelta = isExactBatch
      ? SAMPLE_ICDC_BATCH.stockPositionDelta
      : items
          .filter((i) => i.checked)
          .reduce((s, i) => s + (i.cases * i.packQty + i.bottles) * i.mrp, 0);

    submitIcdc(
      {
        storeId: selectedStore.id,
        storeName: selectedStore.label,
        invoiceDate: invoiceDate || '2025-02-15',
        icdcNo: icdcNo || 'ICDC08425046134833',
        fileName,
        challanRef,
        challanAmount: challanAmt || Math.round(taxes.invoiceValue),
        issuePrice: taxes.issuePrice,
        cess: taxes.cess,
        addPrevFee: taxes.addPrevFee,
        addRet: taxes.addRet,
        tcs: taxes.tcs,
        invoiceValue: taxes.invoiceValue,
        items,
      },
      stockDelta
    );
    setSuccessOpen(true);
  };

  const handleSuccessOk = () => {
    setSuccessOpen(false);
    setStoreId('');
    setInvoiceDate('');
    setIcdcNo('');
    setFileName('No file chosen');
    setHasFile(false);
    setSheetDate('');
    setItems([]);
    setChallanRef('');
    setChallanAmt(0);
    setTaxes({ issuePrice: 0, cess: 0, addPrevFee: 0, addRet: 0, tcs: 0, invoiceValue: 0 });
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
                  accept=".pdf,.csv,.json,.txt"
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

              {!hasFile && (
                <button
                  type="button"
                  onClick={handleLoadSampleFile}
                  style={{
                    background: 'transparent',
                    border: '1px dashed #93c5fd',
                    color: '#0b5aa2',
                    padding: '6px 11px',
                    fontSize: 12,
                    borderRadius: 4,
                    cursor: 'pointer',
                  }}
                >
                  Load Sample ICDC PDF
                </button>
              )}
            </div>

            {sheetDate && (
              <div style={{ fontSize: 13.5, color: '#212529', paddingRight: 8 }}>
                Sheet Date : {sheetDate}
              </div>
            )}
          </div>

          {fileError && (
            <div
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
              {fileError}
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
                  <tr key={item.id} style={{ opacity: item.checked ? 1 : 0.45 }}>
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
                    <td className="left">{item.brandName}</td>
                    <td>{item.packQty} | {item.sizeMl}</td>
                    <td>{item.mrp}</td>
                    <td>{item.cases}</td>
                    <td>{item.bottles}</td>
                    <td>{item.caseRate} / {item.btlRate}</td>
                    <td>{item.total}</td>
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
          <div style={{ fontWeight: 600 }}>{formatIN(taxes.issuePrice, 2)}</div>
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>CESS</div>
          <div style={{ fontWeight: 600 }}>{formatIN(taxes.cess, 2)}</div>
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>ADD. PREV. FEE</div>
          <div style={{ fontWeight: 600 }}>{formatIN(taxes.addPrevFee, 2)}</div>
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>ADD. RET</div>
          <div style={{ fontWeight: 600 }}>{formatIN(taxes.addRet, 2)}</div>
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>TCS</div>
          <div style={{ fontWeight: 600 }}>{taxes.tcs}</div>
        </div>
        <div style={{ padding: '10px 12px', borderRight: '1px solid #d8dee4' }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 6 }}>Invoice Value</div>
          <div style={{ fontWeight: 600 }}>{formatIN(taxes.invoiceValue, 2)}</div>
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
        message={`Are you sure you want to submit ${formatDateDDMMMYYYY(invoiceDate || '2025-02-15')} invoice`}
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
