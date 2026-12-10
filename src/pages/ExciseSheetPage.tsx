import React, { useMemo, useState } from 'react';
import { OUTLET_STORE } from '../data/seedData';
import { computeProductSale, useStore } from '../data/storeContext';
import { PackType } from '../data/types';
import { exportSaleSheetExcel, exportTablePDF } from '../utils/exports';
import { formatDateShort } from '../utils/format';

const PACK_COLS: PackType[] = ['2L', '1L', 'Q', 'P', 'N', 'D', 'TIN', 'LB', 'SB'];

interface ExciseBrandRow {
  sno: number;
  brandName: string;
  ob: Partial<Record<PackType, number>>;
  rec: Partial<Record<PackType, number>>;
  iss: Partial<Record<PackType, number>>;
  cb: Partial<Record<PackType, number>>;
}

/**
 * Excise-Style Stock Movement Register ("Exes Sheet" / Stock Position) matching 03:18 - 03:51.
 */
export const ExciseSheetPage: React.FC = () => {
  const { state, saleSheetRows } = useStore();
  const [fromDate, setFromDate] = useState(state.closingDate);
  const [toDate, setToDate] = useState(state.closingDate);

  const groupedRows = useMemo<ExciseBrandRow[]>(() => {
    const byBrand = new Map<string, ExciseBrandRow>();
    const sorted = [...state.products].sort((a, b) => a.brandName.localeCompare(b.brandName));
    for (const p of sorted) {
      const calc = computeProductSale(p, state.saleClosings[p.id]);
      let entry = byBrand.get(p.brandName);
      if (!entry) {
        entry = {
          sno: byBrand.size + 1,
          brandName: p.brandName,
          ob: {},
          rec: {},
          iss: {},
          cb: {},
        };
        byBrand.set(p.brandName, entry);
      }
      entry.ob[p.pt] = (entry.ob[p.pt] ?? 0) + calc.ob;
      entry.rec[p.pt] = (entry.rec[p.pt] ?? 0) + calc.rec;
      if (calc.sale > 0) {
        entry.iss[p.pt] = (entry.iss[p.pt] ?? 0) + calc.sale;
      }
      entry.cb[p.pt] = (entry.cb[p.pt] ?? 0) + calc.cb;
    }
    return Array.from(byBrand.values());
  }, [state.products, state.saleClosings]);

  const sumSection = (section: 'ob' | 'rec' | 'iss' | 'cb', pt: PackType) =>
    groupedRows.reduce((s, r) => s + (r[section][pt] ?? 0), 0);

  const handleExportPdf = () => {
    const headers = ['SNO', 'NAME', ...PACK_COLS.map((c) => `OB ${c}`), ...PACK_COLS.map((c) => `REC ${c}`), ...PACK_COLS.map((c) => `ISS ${c}`), ...PACK_COLS.map((c) => `CB ${c}`)];
    const body = groupedRows.map((r) => [
      r.sno,
      r.brandName,
      ...PACK_COLS.map((c) => r.ob[c] ?? ''),
      ...PACK_COLS.map((c) => r.rec[c] ?? ''),
      ...PACK_COLS.map((c) => r.iss[c] ?? ''),
      ...PACK_COLS.map((c) => r.cb[c] ?? ''),
    ]);
    exportTablePDF(
      `${OUTLET_STORE.code} — ${OUTLET_STORE.name}, ${OUTLET_STORE.city} (Excise Register)`,
      `${formatDateShort(fromDate)} To ${formatDateShort(toDate)}`,
      headers,
      body,
      `excise_stock_position_${fromDate}.pdf`,
      true
    );
  };

  return (
    <div>
      <div className="lc-report-toolbar no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: '#ffffff', borderBottom: '1px solid #dee2e6', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="lc-page-pill" style={{ borderRadius: 16 }}>Stock Position (Excise Sheet)</span>
          <div className="lc-outlined-field" style={{ width: 170, height: 38 }}>
            <span className="lc-outlined-label">START *</span>
            <input type="date" className="lc-outlined-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="lc-outlined-field" style={{ width: 170, height: 38 }}>
            <span className="lc-outlined-label">END *</span>
            <input type="date" className="lc-outlined-input" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="lc-btn-navy" onClick={() => exportSaleSheetExcel(saleSheetRows)}>
            Export Excel
          </button>
          <button type="button" className="lc-btn-blue" onClick={handleExportPdf}>
            Download PDF
          </button>
          <button type="button" className="lc-btn-navy" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>

      {/* Landscape Register Viewer */}
      <div className="lc-print-viewer" style={{ background: '#525659', padding: '16px 14px 36px', minHeight: 'calc(100vh - 118px)', overflowX: 'auto' }}>
        <div
          className="lc-print-page"
          style={{
            background: '#ffffff',
            minWidth: 1180,
            maxWidth: 1320,
            margin: '0 auto',
            padding: '12px 16px 24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
            color: '#111111',
            fontFamily: 'Arial, Helvetica, sans-serif',
          }}
        >
          <div style={{ textAlign: 'right', fontSize: 10.5, color: '#333', marginBottom: 4 }}>
            Govira Liquor Counter
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr 1fr', border: '1.5px solid #222', fontSize: 10, fontWeight: 700, textAlign: 'center', marginBottom: 4 }}>
            <div style={{ padding: '4px', borderRight: '1px solid #222' }}>{OUTLET_STORE.code}</div>
            <div style={{ padding: '4px', borderRight: '1px solid #222' }}>{OUTLET_STORE.name},{OUTLET_STORE.city}</div>
            <div style={{ padding: '4px' }}>{formatDateShort(fromDate)} To {formatDateShort(toDate)}</div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 8.5, textAlign: 'center' }}>
            <thead>
              <tr>
                <th rowSpan={2} style={{ border: '1px solid #222', padding: 3, width: 28 }}>SNO</th>
                <th rowSpan={2} style={{ border: '1px solid #222', padding: 3, width: 145 }}>NAME</th>
                <th colSpan={9} style={{ border: '1px solid #222', padding: 3 }}>OPENING BALANCE</th>
                <th colSpan={9} style={{ border: '1px solid #222', padding: 3 }}>RECEIPTS</th>
                <th colSpan={9} style={{ border: '1px solid #222', padding: 3 }}>ISSUES</th>
                <th colSpan={9} style={{ border: '1px solid #222', padding: 3 }}>CLOSING BALANCE</th>
              </tr>
              <tr>
                {[0, 1, 2, 3].map((grp) =>
                  PACK_COLS.map((pt) => (
                    <th key={`${grp}-${pt}`} style={{ border: '1px solid #222', padding: '2px 2px', fontWeight: 700 }}>
                      {pt}
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {groupedRows.map((r) => (
                <tr key={r.sno}>
                  <td style={{ border: '1px solid #333', padding: '3px 2px' }}>{r.sno}</td>
                  <td style={{ border: '1px solid #333', padding: '3px 4px', textAlign: 'center', lineHeight: 1.15 }}>{r.brandName}</td>
                  {PACK_COLS.map((pt) => (
                    <td key={`ob-${pt}`} style={{ border: '1px solid #333', padding: '2px' }}>{r.ob[pt] ?? ''}</td>
                  ))}
                  {PACK_COLS.map((pt) => (
                    <td key={`rec-${pt}`} style={{ border: '1px solid #333', padding: '2px' }}>{r.rec[pt] ?? ''}</td>
                  ))}
                  {PACK_COLS.map((pt) => (
                    <td key={`iss-${pt}`} style={{ border: '1px solid #333', padding: '2px', fontWeight: r.iss[pt] ? 700 : 400 }}>{r.iss[pt] ?? ''}</td>
                  ))}
                  {PACK_COLS.map((pt) => (
                    <td key={`cb-${pt}`} style={{ border: '1px solid #333', padding: '2px' }}>{r.cb[pt] ?? ''}</td>
                  ))}
                </tr>
              ))}
              <tr style={{ fontWeight: 700, background: '#f5f5f5' }}>
                <td colSpan={2} style={{ border: '1px solid #222', padding: '4px' }}>TOTALS</td>
                {(['ob', 'rec', 'iss', 'cb'] as const).map((sec) =>
                  PACK_COLS.map((pt) => (
                    <td key={`tot-${sec}-${pt}`} style={{ border: '1px solid #222', padding: '3px 2px' }}>
                      {sumSection(sec, pt)}
                    </td>
                  ))
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
