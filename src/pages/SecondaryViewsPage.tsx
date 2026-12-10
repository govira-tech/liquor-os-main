import React, { useState } from 'react';
import { OUTLET_STORE, SYNDICATE_STORES } from '../data/seedData';
import { computeProductSale, useStore } from '../data/storeContext';
import { RouteId } from '../data/types';
import { formatDateDDMMMYYYY, formatIN } from '../utils/format';

/**
 * Implements all secondary menu screens visible in STOCK, SALE, REPORTS, RETAIL, PRODUCT, and CREDITS dropdowns
 * using the exact Liquor Counter table & card design system, clearly marked where inner layouts were not demonstrated in video.
 */
export const SecondaryViewsPage: React.FC<{ route: RouteId }> = ({ route }) => {
  const { state, navigate, showSnackbar, updateSaleClosing } = useStore();
  const [search, setSearch] = useState('');
  const [selectedProdId, setSelectedProdId] = useState(state.products[0]?.id ?? '');
  const [qtyBtls, setQtyBtls] = useState(0);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categories, setCategories] = useState(['STOCK_OUT', 'BREAKAGE', 'SHOP RENT', 'EMPLOYEE SALARY', 'FOOD', 'CURRENT BILL']);

  const titleMap: Partial<Record<RouteId, string>> = {
    'outside-return': 'Outside/Return Stock',
    'web-entry': 'WEB Entry(B)',
    'edit-sale': 'Edit Sale',
    'add-category': 'Add Category',
    'admin-entries': 'Admin Entries',
    'expense-report': 'Expense Report',
    'tags-report': 'Tags Report',
    'stock-lifting': 'Stock Lifting',
    'purchase-report': 'Purchase Report',
    'purchase-details': 'Purchase Details',
    'transfer-details': 'Transfer Details',
    'transfer-report': 'Transfer Report',
    'shorts-report': 'Shorts Report',
    'retail-info': 'Retail Counter Info',
    'product-list': 'Product Master',
    'credits-ledger': 'Credits & Schemes',
  };

  const title = titleMap[route] ?? 'Module View';

  return (
    <div style={{ minHeight: 'calc(100vh - 54px)', paddingBottom: 32 }}>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">{title}</span>
        <span style={{ fontSize: 11.5, color: '#6b7280', paddingRight: 12 }}>
          Synthetic local demo view (menu entry present in LiquorCounter.mp4; exact inner screen not filmed)
        </span>
      </div>

      <div style={{ padding: '4px 16px' }}>
        {/* PRODUCT MASTER */}
        {route === 'product-list' && (
          <>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <div className="lc-outlined-field" style={{ width: 320 }}>
                <span className="lc-outlined-label">SEARCH BRAND</span>
                <input className="lc-outlined-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brand no or name..." />
              </div>
            </div>
            <div className="lc-table-container" style={{ maxHeight: 540 }}>
              <table className="lc-navy-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>BRAND NO.</th>
                    <th className="left">BRAND NAME</th>
                    <th>COMPANY</th>
                    <th>SIZE</th>
                    <th>MRP</th>
                    <th>CASE RATE</th>
                    <th>STOCK (BTLS)</th>
                  </tr>
                </thead>
                <tbody>
                  {state.products
                    .filter((p) => !search || p.brandName.toLowerCase().includes(search.toLowerCase()) || p.brandNo.includes(search))
                    .map((p, i) => {
                      const calc = computeProductSale(p, state.saleClosings[p.id]);
                      return (
                        <tr key={p.id}>
                          <td>{i + 1}</td>
                          <td>{p.brandNo}</td>
                          <td className="left">{p.brandName}</td>
                          <td>{p.company}</td>
                          <td>{p.packQty} | {p.sizeMl}</td>
                          <td>{p.mrp}</td>
                          <td>{p.unitRatePerCase}</td>
                          <td>{calc.cb}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* WEB ENTRY (B) / EDIT SALE */}
        {(route === 'web-entry' || route === 'edit-sale') && (
          <div className="lc-panel-card" style={{ minHeight: 260 }}>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
              <div className="lc-outlined-field" style={{ width: 380 }}>
                <span className="lc-outlined-label">PRODUCT</span>
                <select className="lc-outlined-select" value={selectedProdId} onChange={(e) => setSelectedProdId(e.target.value)}>
                  {state.products.map((p) => (
                    <option key={p.id} value={p.id}>{p.brandNo} - {p.brandName} ({p.sizeMl})</option>
                  ))}
                </select>
              </div>
              <div className="lc-outlined-field" style={{ width: 160 }}>
                <span className="lc-outlined-label">CLOSING BOTTLES</span>
                <input type="number" min={0} className="lc-outlined-input" value={qtyBtls} onChange={(e) => setQtyBtls(parseInt(e.target.value || '0', 10))} />
              </div>
              <button
                type="button"
                className="lc-btn-navy"
                onClick={() => {
                  const p = state.products.find((x) => x.id === selectedProdId);
                  if (!p) return;
                  updateSaleClosing(p.id, Math.floor(qtyBtls / p.packQty), qtyBtls % p.packQty);
                  showSnackbar(`Updated closing stock for ${p.brandName}`);
                }}
              >
                UPDATE SALE
              </button>
              <button type="button" className="lc-btn-blue" onClick={() => navigate('sale-entry')}>
                Open TAB Entry
              </button>
            </div>
            <p style={{ color: '#4b5563', fontSize: 13 }}>
              Bottle-based web sale entry updates the shared closing ledger used by TAB Entry, Counter Closing, and Sale Sheet.
            </p>
          </div>
        )}

        {/* ADD CATEGORY */}
        {route === 'add-category' && (
          <div className="lc-panel-card" style={{ minHeight: 260 }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div className="lc-outlined-field" style={{ width: 280 }}>
                <span className="lc-outlined-label">CATEGORY NAME</span>
                <input className="lc-outlined-input" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
              </div>
              <button
                type="button"
                className="lc-btn-navy"
                onClick={() => {
                  if (!newCategoryName.trim()) return;
                  setCategories((prev) => [...prev, newCategoryName.trim().toUpperCase()]);
                  setNewCategoryName('');
                  showSnackbar('Category Added');
                }}
              >
                ADD CATEGORY
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <span key={c} style={{ background: '#e8f1fa', border: '1px solid #93c5fd', padding: '6px 12px', borderRadius: 4, fontSize: 12.5 }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* EXPENSE / SHORTS / TRANSFER / PURCHASE / LIFTING / CREDITS TABLES */}
        {route !== 'product-list' && route !== 'web-entry' && route !== 'edit-sale' && route !== 'add-category' && (
          <div className="lc-table-container">
            <table className="lc-navy-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>OUTLET</th>
                  <th className="left">PARTICULARS / REFERENCE</th>
                  <th>STATUS</th>
                  <th>AMOUNT (₹)</th>
                </tr>
              </thead>
              <tbody>
                {route === 'expense-report' && state.counterClosing.expenses.map((e) => (
                  <tr key={e.id}>
                    <td>{formatDateDDMMMYYYY(e.date)}</td>
                    <td>{OUTLET_STORE.name}</td>
                    <td className="left">{e.category} {e.comment ? `— ${e.comment}` : ''}</td>
                    <td>Recorded</td>
                    <td>{formatIN(e.amount)}</td>
                  </tr>
                ))}
                {(route === 'transfer-details' || route === 'transfer-report') && state.transfers.map((t) => (
                  <tr key={t.id}>
                    <td>{formatDateDDMMMYYYY(t.date)}</td>
                    <td>{t.fromStoreName} → {t.toStoreName}</td>
                    <td className="left">{t.rows.length} SKU line(s) transferred</td>
                    <td>Submitted</td>
                    <td>{formatIN(t.totalAmount)}</td>
                  </tr>
                ))}
                {(route === 'purchase-report' || route === 'purchase-details' || route === 'stock-lifting') && (
                  <>
                    {state.icdcHistory.map((ic) => (
                      <tr key={ic.id}>
                        <td>{formatDateDDMMMYYYY(ic.invoiceDate)}</td>
                        <td>{ic.storeName}</td>
                        <td className="left">{ic.icdcNo} ({ic.items.length} SKUs)</td>
                        <td>Submitted</td>
                        <td>{formatIN(ic.invoiceValue, 2)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td>15-Feb-2025</td>
                      <td>{OUTLET_STORE.label}</td>
                      <td className="left">Opening Stock Lifting Balance</td>
                      <td>Verified</td>
                      <td>{formatIN(state.stockLifting)}</td>
                    </tr>
                  </>
                )}
                {route === 'shorts-report' && (
                  <tr>
                    <td>{formatDateDDMMMYYYY(state.closingDate)}</td>
                    <td>{OUTLET_STORE.label}</td>
                    <td className="left">Counter Closing Variance</td>
                    <td>{state.counterClosing.diff > 0 ? 'SHORT' : 'BALANCED / EXCESS'}</td>
                    <td>{formatIN(Math.abs(state.counterClosing.diff))}</td>
                  </tr>
                )}
                {(route === 'retail-info' || route === 'credits-ledger' || route === 'outside-return' || route === 'admin-entries' || route === 'tags-report') &&
                  SYNDICATE_STORES.slice(0, 4).map((s) => (
                    <tr key={s.id}>
                      <td>{formatDateDDMMMYYYY(state.closingDate)}</td>
                      <td>{s.label}</td>
                      <td className="left">{title} Ledger Entry</td>
                      <td>Active</td>
                      <td>{formatIN(45000)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
