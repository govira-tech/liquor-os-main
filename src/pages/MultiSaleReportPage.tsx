import React, { useState } from 'react';
import { MULTI_OUTLET_REPORT_DATA, SYNDICATE_STORES } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { exportMultiOutletExcel, exportTablePDF } from '../utils/exports';
import { formatIN } from '../utils/format';

export const MultiSaleReportPage: React.FC = () => {
  const { setLoadingText } = useStore();
  const [startDate, setStartDate] = useState('2026-02-01');
  const [endDate, setEndDate] = useState('2026-02-18');
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>(SYNDICATE_STORES.map((s) => s.id));
  const [category, setCategory] = useState('COMPANY WISE');
  const [storeDropdownOpen, setStoreDropdownOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [loaded, setLoaded] = useState(true);

  const selectedStores = SYNDICATE_STORES.filter((s) => selectedStoreIds.includes(s.id));

  const toggleStore = (id: string) => {
    setSelectedStoreIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGet = () => {
    setLoadingText('Please Wait...');
    setTimeout(() => {
      setLoaded(true);
      setLoadingText(null);
    }, 300);
  };

  const rows = MULTI_OUTLET_REPORT_DATA.rows;

  const handleExportExcel = () => {
    setExportOpen(false);
    const headers = ['PRODUCT', 'TOTAL CASES', ...selectedStores.flatMap((s) => [`${s.name} Cases`, `${s.name} Amount`, `${s.name} Cont.`])];
    const body = rows.map((r) => {
      const totCases = selectedStores.reduce((sum, s) => sum + (r.byStore[s.id]?.cases ?? 0), 0);
      return [
        r.product,
        totCases,
        ...selectedStores.flatMap((s) => {
          const cell = r.byStore[s.id] ?? { cases: 0, amount: 0, cont: 0 };
          return [cell.cases, cell.amount, `${cell.cont}%`];
        }),
      ];
    });
    exportMultiOutletExcel(headers, body, `multi_outlet_sale_report_${startDate}_${endDate}.xlsx`);
  };

  const handleExportPdf = () => {
    setExportOpen(false);
    const headers = ['PRODUCT', 'TOTAL CASES', ...selectedStores.slice(0, 4).flatMap((s) => [`${s.name} Cases`, `${s.name} Amt`])];
    const body = rows.map((r) => {
      const totCases = selectedStores.reduce((sum, s) => sum + (r.byStore[s.id]?.cases ?? 0), 0);
      return [
        r.product,
        totCases,
        ...selectedStores.slice(0, 4).flatMap((s) => {
          const cell = r.byStore[s.id] ?? { cases: 0, amount: 0, cont: 0 };
          return [cell.cases, formatIN(cell.amount)];
        }),
      ];
    });
    exportTablePDF(
      'Govira Liquor Counter — Multi-Outlet Sale Report',
      `${startDate} to ${endDate} | Category: ${category}`,
      headers,
      body,
      `sale_report_${startDate}.pdf`,
      true
    );
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 54px)', display: 'flex', flexDirection: 'column' }}>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">Sale Report</span>
      </div>

      {/* Filter Toolbar matching 05:08 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, padding: '6px 12px 14px' }}>
        <div className="lc-outlined-field" style={{ width: 176 }}>
          <span className="lc-outlined-label">START *</span>
          <input type="date" className="lc-outlined-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>

        <div className="lc-outlined-field" style={{ width: 176 }}>
          <span className="lc-outlined-label">END *</span>
          <input type="date" className="lc-outlined-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>

        {/* Multi-select STORES Chip Box */}
        <div style={{ position: 'relative', minWidth: 270, flex: '0 1 320px' }}>
          <div
            className="lc-outlined-field"
            style={{ cursor: 'pointer', justifyContent: 'space-between', paddingRight: 8 }}
            onClick={() => setStoreDropdownOpen(!storeDropdownOpen)}
          >
            <span className="lc-outlined-label">STORES</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, overflow: 'hidden' }}>
              {selectedStores.length === 0 ? (
                <span style={{ color: '#6c757d', fontSize: 13 }}>Please select Store(s)</span>
              ) : (
                <>
                  {selectedStores.slice(0, 3).map((s) => (
                    <span
                      key={s.id}
                      style={{
                        background: 'var(--lc-chip-blue)',
                        color: '#ffffff',
                        fontSize: 11,
                        padding: '3px 6px',
                        borderRadius: 3,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>{s.name.length > 9 ? s.name.slice(0, 8) + '..' : s.name}</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleStore(s.id); }}
                        style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, fontSize: 11 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {selectedStores.length > 3 && (
                    <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>
                      +{selectedStores.length - 3}
                    </span>
                  )}
                </>
              )}
            </div>
            <span style={{ fontSize: 10, color: '#555' }}>▼</span>
          </div>

          {storeDropdownOpen && (
            <div className="lc-dropdown lc-dropdown-left" style={{ width: '100%', padding: 6 }}>
              {SYNDICATE_STORES.map((s) => {
                const checked = selectedStoreIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className="lc-dropdown-item"
                    style={{ gap: 10 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleStore(s.id)} />
                    <span>{s.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="lc-outlined-field" style={{ width: 215 }}>
          <span className="lc-outlined-label">SELECT CATEGORY</span>
          <select className="lc-outlined-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="COMPANY WISE">COMPANY WISE</option>
            <option value="BRAND WISE">BRAND WISE</option>
            <option value="CATEGORY WISE">CATEGORY WISE</option>
          </select>
        </div>

        <button type="button" className="lc-btn-navy" style={{ height: 42, padding: '0 18px' }} onClick={handleGet}>
          GET
        </button>

        {/* Cloud Export Icon + Menu matching 05:35 */}
        <div style={{ position: 'relative', marginLeft: 18 }}>
          <button
            type="button"
            onClick={() => setExportOpen(!exportOpen)}
            title="Export Report"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#4b5563', padding: 4 }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM17 13l-5 5-5-5h3V9h4v4h3z" />
            </svg>
          </button>
          {exportOpen && (
            <div className="lc-dropdown" style={{ right: 0, minWidth: 180 }}>
              <button type="button" className="lc-dropdown-item" onClick={handleExportPdf}>
                <span>📄 Download Pdf</span>
              </button>
              <button type="button" className="lc-dropdown-item" onClick={handleExportExcel}>
                <span>📊 Download Excel</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Wide Multi-Outlet Table */}
      <div style={{ flex: 1, padding: '0 8px 16px', overflowX: 'auto' }}>
        {!loaded || selectedStores.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 90, fontSize: 15, fontWeight: 600 }}>
            No Data for Selected Dates and Stores!!!
          </div>
        ) : (
          <div className="lc-table-container" style={{ maxHeight: 'calc(100vh - 205px)' }}>
            <table className="lc-navy-table" style={{ minWidth: 260 + selectedStores.length * 225 }}>
              <thead>
                <tr>
                  <th rowSpan={2} className="left" style={{ minWidth: 165 }}>PRODUCT</th>
                  <th rowSpan={2} style={{ width: 72 }}>TOTAL<br />CASES</th>
                  {selectedStores.map((s) => (
                    <th key={s.id} colSpan={3} style={{ minWidth: 215, textTransform: 'none' }}>{s.name}</th>
                  ))}
                </tr>
                <tr>
                  {selectedStores.map((s) => (
                    <React.Fragment key={`${s.id}-sub`}>
                      <th style={{ width: 62, textTransform: 'none' }}>Cases</th>
                      <th style={{ width: 85, textTransform: 'none' }}>Amount</th>
                      <th style={{ width: 68, textTransform: 'none' }}>Cont.</th>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const totalCases = selectedStores.reduce((sum, s) => sum + (r.byStore[s.id]?.cases ?? 0), 0);
                  return (
                    <tr key={r.product}>
                      <td className="left" style={{ fontWeight: 400 }}>{r.product}</td>
                      <td>{totalCases}</td>
                      {selectedStores.map((s) => {
                        const cell = r.byStore[s.id];
                        if (!cell || (cell.cases === 0 && cell.amount === 0)) {
                          return (
                            <React.Fragment key={s.id}>
                              <td>0</td><td>0</td><td>0</td>
                            </React.Fragment>
                          );
                        }
                        return (
                          <React.Fragment key={s.id}>
                            <td>{cell.cases}</td>
                            <td>{formatIN(cell.amount)}</td>
                            <td>{cell.cont.toFixed(2)}%</td>
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  );
                })}

                {/* Pinned Totals Rows matching 05:17 - 05:27 */}
                <tr style={{ background: '#003267', color: '#ffffff', fontWeight: 500 }}>
                  <td style={{ background: '#003267', color: '#fff', textAlign: 'center' }}>TOTAL SALE AMOUNT</td>
                  <td style={{ background: '#003267', color: '#fff' }}>-</td>
                  {selectedStores.map((s) => {
                    const st = MULTI_OUTLET_REPORT_DATA.storeTotals[s.id];
                    return (
                      <td key={s.id} colSpan={3} style={{ background: '#003267', color: '#fff' }}>
                        {st ? formatIN(st.saleAmount) : '0'}
                      </td>
                    );
                  })}
                </tr>
                <tr style={{ background: '#0368a8', color: '#ffffff', fontWeight: 500 }}>
                  <td style={{ background: '#0368a8', color: '#fff', textAlign: 'center' }}>TOTAL COUNTER</td>
                  <td style={{ background: '#0368a8', color: '#fff' }}>-</td>
                  {selectedStores.map((s) => {
                    const st = MULTI_OUTLET_REPORT_DATA.storeTotals[s.id];
                    return (
                      <td key={s.id} colSpan={3} style={{ background: '#0368a8', color: '#fff' }}>
                        {st ? formatIN(st.totalCounter) : '0'}
                      </td>
                    );
                  })}
                </tr>
                <tr style={{ background: '#ffffff', fontWeight: 500 }}>
                  <td style={{ textAlign: 'center' }}>SHORT/EXCESS</td>
                  <td>-</td>
                  {selectedStores.map((s) => {
                    const st = MULTI_OUTLET_REPORT_DATA.storeTotals[s.id];
                    return (
                      <td key={s.id} colSpan={3}>
                        {st ? formatIN(st.shortExcess) : '0'}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
