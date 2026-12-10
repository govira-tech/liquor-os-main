import React, { useState } from 'react';
import { OUTLET_STORE } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { exportSaleSheetExcel, exportTablePDF } from '../utils/exports';
import { formatDateShort, formatIN } from '../utils/format';

export const SaleSheetPage: React.FC = () => {
  const { state, saleSheetRows, totalLiquorSale } = useStore();
  const [fromDate, setFromDate] = useState(state.closingDate);
  const [toDate, setToDate] = useState(state.closingDate);

  const cc = state.counterClosing;
  const beerSale = saleSheetRows
    .filter((r) => r.pt === 'LB' || r.pt === 'SB' || r.pt === 'TIN')
    .reduce((s, r) => s + r.amount, 0);
  const liquorSale = totalLiquorSale - beerSale;
  const totalSale = totalLiquorSale + cc.otherIncomeTotal;
  const totalCounter = cc.expensesTotal + cc.upi + cc.card + cc.cash + cc.cheque;
  const balance = totalSale - totalCounter;
  const closingBalance = cc.openingBalance + balance;
  const closingStock = state.stockPosition - totalLiquorSale;

  const half = Math.ceil(saleSheetRows.length / 2);
  const leftRows = saleSheetRows.slice(0, half);
  const rightRows = saleSheetRows.slice(half);

  const totalOB = saleSheetRows.reduce((s, r) => s + r.ob, 0);
  const totalREC = saleSheetRows.reduce((s, r) => s + r.rec, 0);
  const totalTTL = saleSheetRows.reduce((s, r) => s + r.ttl, 0);
  const totalCB = saleSheetRows.reduce((s, r) => s + r.cb, 0);
  const totalSaleUnits = saleSheetRows.reduce((s, r) => s + r.sale, 0);

  const handleDownloadPdf = () => {
    exportTablePDF(
      `${OUTLET_STORE.name}, ${OUTLET_STORE.city} — Sale Sheet`,
      `${formatDateShort(fromDate)} To ${formatDateShort(toDate)} | Total Sale: ${formatIN(totalSale)}`,
      ['SNO', 'NAME', 'PT', 'OB', 'REC', 'TTL', 'CB', 'SALE', 'MRP', 'TOTAL'],
      saleSheetRows.map((r) => [r.sno, `${r.brandName}(${r.brandNo})`, r.pt, r.ob, r.rec, r.ttl, r.cb, r.sale, r.curMRP, r.amount]),
      `sale_sheet_${fromDate}.pdf`,
      false
    );
  };

  return (
    <div>
      {/* Top Toolbar */}
      <div className="lc-report-toolbar no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: '#ffffff', borderBottom: '1px solid #dee2e6', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="lc-page-pill" style={{ borderRadius: 16 }}>Sale Sheet</span>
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
          <button type="button" className="lc-btn-blue" onClick={handleDownloadPdf}>
            Download PDF
          </button>
          <button type="button" className="lc-btn-navy" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>

      {/* Monochrome Dense PDF Viewer Frame matching 02:39 - 03:16 */}
      <div className="lc-print-viewer" style={{ background: '#525659', padding: '18px 16px 36px', minHeight: 'calc(100vh - 118px)' }}>
        <div
          className="lc-print-page"
          style={{
            background: '#ffffff',
            maxWidth: 1080,
            margin: '0 auto',
            padding: '14px 16px 24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
            color: '#111111',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: 10.5,
          }}
        >
          {/* Sheet Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1.5px solid #222', padding: '6px 10px', marginBottom: 6, fontWeight: 700, fontSize: 12 }}>
            <span>{OUTLET_STORE.name},{OUTLET_STORE.city}</span>
            <span>{formatDateShort(fromDate)} To {formatDateShort(toDate)}</span>
          </div>

          {/* Dual Side-by-Side Dense Product Grids */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, alignItems: 'start' }}>
            {[leftRows, rightRows].map((colRows, colIdx) => (
              <table key={colIdx} style={{ width: '100%', borderCollapse: 'collapse', fontSize: 9.5 }}>
                <thead>
                  <tr style={{ background: '#ffffff', border: '1px solid #222' }}>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>SNO</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px', width: '34%' }}>NAME</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>PT</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>OB</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>REC</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>TTL</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>CB</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>SALE</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>MRP</th>
                    <th style={{ border: '1px solid #222', padding: '4px 3px' }}>TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {colRows.map((r) => (
                    <tr key={r.productId}>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.sno}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 4px', textAlign: 'left', lineHeight: 1.2 }}>
                        {r.brandName}({r.brandNo})
                      </td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.pt}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.ob}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center', background: '#e0e0e0', fontWeight: 700 }}>{r.rec}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.ttl}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.cb}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center', fontWeight: r.sale > 0 ? 700 : 400 }}>{r.sale}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.curMRP}</td>
                      <td style={{ border: '1px solid #444', padding: '3px 3px', textAlign: 'center' }}>{r.amount}</td>
                    </tr>
                  ))}
                  {colIdx === 1 && (
                    <tr style={{ fontWeight: 700, background: '#f5f5f5' }}>
                      <td colSpan={3} style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>TOTALS</td>
                      <td style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>{formatIN(totalOB)}</td>
                      <td style={{ border: '1px solid #222', padding: '4px', textAlign: 'center', background: '#e0e0e0' }}>{formatIN(totalREC)}</td>
                      <td style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>{formatIN(totalTTL)}</td>
                      <td style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>{formatIN(totalCB)}</td>
                      <td style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>{formatIN(totalSaleUnits)}</td>
                      <td colSpan={2} style={{ border: '1px solid #222', padding: '4px', textAlign: 'center' }}>{formatIN(totalLiquorSale)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            ))}
          </div>

          {/* SUMMARY :- Section matching 03:05 */}
          <div style={{ marginTop: 14, fontWeight: 700, fontSize: 11, marginBottom: 4 }}>SUMMARY :-</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10.5 }}>
            <tbody>
              {[
                ['CLOSING STOCK', formatIN(closingStock)],
                ['Liquor Sale', formatIN(liquorSale)],
                ['Beer Sale', formatIN(beerSale)],
                ['Retail Sale', formatIN(cc.retailSale)],
                ['OTHER INCOME', formatIN(cc.otherIncomeTotal)],
                ['TOTAL SALE', formatIN(totalSale), true],
                ['OPENING BALANCE', formatIN(cc.openingBalance)],
                ['CASH', formatIN(cc.cash)],
                ['CARD', formatIN(cc.card)],
                ['UPI', formatIN(cc.upi)],
                ['CHEQUE', formatIN(cc.cheque)],
                ['EXPENSES', formatIN(cc.expensesTotal)],
                ['BALANCE', formatIN(balance)],
                ['CLOSING BALANCE', formatIN(closingBalance), true],
              ].map(([label, val, bold]) => (
                <tr key={String(label)}>
                  <td style={{ width: '50%', border: '1px solid #333', padding: '4px 8px', textAlign: 'center', fontWeight: bold ? 700 : 500 }}>{label}</td>
                  <td style={{ width: '50%', border: '1px solid #333', padding: '4px 8px', textAlign: 'center', fontWeight: bold ? 700 : 500 }}>{val}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* EXPENSES :- */}
          <div style={{ marginTop: 12, fontWeight: 700, fontSize: 10.5, marginBottom: 3 }}>EXPENSES :-</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid #333', padding: 4 }}>DATE</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>CATEGORY</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>AMOUNT</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>COMMENT</th>
              </tr>
            </thead>
            <tbody>
              {cc.expenses.length === 0 ? (
                <tr><td colSpan={4} style={{ border: '1px solid #333', padding: 6, textAlign: 'center', color: '#666' }}>—</td></tr>
              ) : (
                cc.expenses.map((e) => (
                  <tr key={e.id}>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{formatDateShort(e.date)}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.category}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.amount.toFixed(1)}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.comment}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* OTHER INCOME :- */}
          <div style={{ marginTop: 12, fontWeight: 700, fontSize: 10.5, marginBottom: 3 }}>OTHER INCOME :-</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid #333', padding: 4 }}>DATE</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>CATEGORY</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>AMOUNT</th>
                <th style={{ border: '1px solid #333', padding: 4 }}>COMMENT</th>
              </tr>
            </thead>
            <tbody>
              {cc.otherIncomes.length === 0 ? (
                <tr><td colSpan={4} style={{ border: '1px solid #333', padding: 6, textAlign: 'center', color: '#666' }}>—</td></tr>
              ) : (
                cc.otherIncomes.map((e) => (
                  <tr key={e.id}>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{formatDateShort(e.date)}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.category}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.amount.toFixed(1)}</td>
                    <td style={{ border: '1px solid #333', padding: 4, textAlign: 'center' }}>{e.comment}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
