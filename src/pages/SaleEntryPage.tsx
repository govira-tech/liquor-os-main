import React, { useMemo, useRef, useState } from 'react';
import { CounterClosingModal } from '../components/CounterClosingModal';
import { ConfirmDialog } from '../components/Dialogs';
import { OUTLET_STORE, SYNDICATE_STORES } from '../data/seedData';
import { computeProductSale, formatBatchHeaderString, useStore } from '../data/storeContext';
import { formatDateDDMMMYYYY, formatIN } from '../utils/format';

export const SaleEntryPage: React.FC = () => {
  const {
    state,
    totalLiquorSale,
    setClosingDate,
    updateSaleClosing,
    saveSaleProgress,
    setLoadingText,
  } = useStore();

  const stores = state.mode === 'syndicate' ? SYNDICATE_STORES : [OUTLET_STORE];
  const [storeModalOpen, setStoreModalOpen] = useState(true);
  const [modalStoreId, setModalStoreId] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInfoTooltip, setShowInfoTooltip] = useState(false);

  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [closingWizardOpen, setClosingWizardOpen] = useState(false);

  const casesInputRef = useRef<HTMLInputElement>(null);
  const bottlesInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.products;
    return state.products.filter(
      (p) =>
        p.brandName.toLowerCase().includes(q) ||
        p.brandNo.toLowerCase().includes(q) ||
        p.sizeMl.toLowerCase().includes(q)
    );
  }, [state.products, searchQuery]);

  const activeProduct = state.products[selectedIndex] ?? state.products[0];
  const activeCalc = computeProductSale(activeProduct, state.saleClosings[activeProduct.id]);

  const handleStoreOk = () => {
    setStoreModalOpen(false);
    setLoadingText('Please wait...');
    setTimeout(() => setLoadingText(null), 300);
  };

  const handleCasesChange = (raw: string) => {
    const val = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
    updateSaleClosing(activeProduct.id, val, activeCalc.closingBottles);
  };

  const handleBottlesChange = (raw: string) => {
    const val = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
    updateSaleClosing(activeProduct.id, activeCalc.closingCases, val);
  };

  const handlePrev = () => {
    if (selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
      setTimeout(() => casesInputRef.current?.focus(), 0);
    }
  };

  const handleNext = () => {
    if (selectedIndex < state.products.length - 1) {
      setSelectedIndex(selectedIndex + 1);
      setTimeout(() => casesInputRef.current?.focus(), 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, field: 'cases' | 'bottles') => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (field === 'cases') {
        bottlesInputRef.current?.focus();
      } else {
        handleNext();
      }
    }
  };

  const handleConfirmSave = () => {
    setSaveConfirmOpen(false);
    setLoadingText('Please wait...');
    setTimeout(() => {
      setLoadingText(null);
      saveSaleProgress();
    }, 320);
  };

  const handleConfirmCloseCounter = () => {
    setCloseConfirmOpen(false);
    setLoadingText('Please wait...');
    setTimeout(() => {
      setLoadingText(null);
      setClosingWizardOpen(true);
    }, 320);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 54px)', display: 'flex', flexDirection: 'column' }}>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">Sale Entry</span>
      </div>

      {/* Main 2-column split matching 00:23 */}
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 396px',
          gap: 18,
          padding: '0 10px 10px 10px',
          alignItems: 'start',
        }}
        className="lc-sale-entry-grid"
      >
        {/* LEFT WORKSPACE */}
        <div style={{ padding: '4px 6px' }}>
          {/* Closing Date + Total Sale Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 6 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="lc-outlined-field" style={{ width: 190 }}>
                  <span className="lc-outlined-label">CLOSING DATE *</span>
                  <input
                    type="date"
                    className="lc-outlined-input"
                    value={state.closingDate}
                    onChange={(e) => setClosingDate(e.target.value)}
                    aria-label="Closing Date"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowInfoTooltip(!showInfoTooltip)}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: 'none',
                    background: '#495057',
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Closing Info"
                >
                  i
                </button>
              </div>
              <div style={{ fontSize: 10.5, color: '#6c757d', marginTop: 3 }}>
                *last opening date 16-Oct-2024
              </div>
              {showInfoTooltip && (
                <div style={{ fontSize: 11.5, background: '#eef5fc', border: '1px solid #93c5fd', padding: '6px 10px', borderRadius: 4, marginTop: 4 }}>
                  Enter closing cases and loose bottles. Sale & price calculate automatically against Opening + Receipts.
                </div>
              )}
            </div>

            <div style={{ flex: 1, textAlign: 'center', paddingTop: 10, fontSize: 17, fontWeight: 500, color: '#212529' }}>
              Total sale :{formatIN(totalLiquorSale)}
            </div>
          </div>

          {/* Product Context Title */}
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#212529', margin: '10px 0 18px' }}>
            {activeProduct.brandNo}-{activeProduct.brandName} - {activeProduct.pt} - {activeProduct.sizeMl} - {formatBatchHeaderString(activeProduct)}
          </div>

          {/* CLOSING CASES & CLOSING BOTTLES Inputs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 24 }}>
            <div className="lc-outlined-field" style={{ height: 48 }}>
              <span className="lc-outlined-label">CLOSING CASES</span>
              <input
                ref={casesInputRef}
                type="number"
                min={0}
                className="lc-outlined-input"
                aria-label="CLOSING CASES"
                value={activeCalc.closingCases}
                onChange={(e) => handleCasesChange(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, 'cases')}
              />
            </div>

            <div className="lc-outlined-field" style={{ height: 48 }}>
              <span className="lc-outlined-label">CLOSING BOTTLES</span>
              <input
                ref={bottlesInputRef}
                type="number"
                min={0}
                className="lc-outlined-input"
                aria-label="CLOSING BOTTLES"
                value={activeCalc.closingBottles}
                onChange={(e) => handleBottlesChange(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, 'bottles')}
              />
            </div>
          </div>

          {/* Elevated 4-Column Summary Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: 4,
              boxShadow: '0 2px 6px rgba(0,0,0,0.16)',
              padding: '16px 24px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              textAlign: 'center',
              marginBottom: 42,
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, color: '#495057', marginBottom: 14 }}>OPENING</div>
              <div style={{ fontSize: 13.5, color: '#212529' }}>{activeCalc.ttl}</div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#495057', marginBottom: 14 }}>CLOSING</div>
              <div style={{ fontSize: 13.5, color: '#212529' }}>{activeCalc.cb}</div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#495057', marginBottom: 14 }}>SALE</div>
              <div style={{ fontSize: 13.5, color: '#212529' }}>{activeCalc.sale}</div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#495057', marginBottom: 14 }}>PRICE</div>
              <div style={{ fontSize: 13.5, color: '#212529' }}>{activeCalc.price}</div>
            </div>
          </div>

          {/* PREVIOUS & NEXT Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 76, padding: '0 32px' }}>
            <button
              type="button"
              className="lc-btn-navy"
              style={{ height: 40 }}
              disabled={selectedIndex === 0}
              onClick={handlePrev}
            >
              PREVIOUS
            </button>
            <button
              type="button"
              className="lc-btn-navy"
              style={{ height: 40 }}
              disabled={selectedIndex >= state.products.length - 1}
              onClick={handleNext}
            >
              NEXT
            </button>
          </div>
        </div>

        {/* RIGHT PRODUCT LIST SIDEBAR */}
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 115px)' }}>
          <div className="lc-outlined-field" style={{ height: 42, marginBottom: 6, flexShrink: 0 }}>
            <input
              type="text"
              className="lc-outlined-input"
              placeholder="SEARCH PRODUCT"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="SEARCH PRODUCT"
            />
          </div>

          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 2 }}>
            {filteredProducts.map((p) => {
              const globalIdx = state.products.findIndex((x) => x.id === p.id);
              const calc = computeProductSale(p, state.saleClosings[p.id]);
              const isSelected = globalIdx === selectedIndex;
              const hasSale = calc.sale > 0;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedIndex(globalIdx)}
                  style={{
                    background: hasSale ? 'var(--lc-selected-bg)' : '#ffffff',
                    border: isSelected ? '1.5px solid #003466' : '1px solid #d5dbe2',
                    borderRadius: 4,
                    padding: '9px 12px',
                    marginBottom: 6,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  }}
                >
                  <div style={{ fontSize: 11, color: '#374151', marginBottom: 10 }}>
                    {p.brandNo}-{p.brandName} - {p.sizeMl}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center', fontSize: 13, color: '#212529' }}>
                    <span>{calc.ttl}</span>
                    <span>{calc.cb}</span>
                    <span>{calc.sale}</span>
                    <span>{calc.price}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 8, flexShrink: 0 }}>
            <button
              type="button"
              className="lc-btn-navy"
              style={{ width: '100%', height: 39 }}
              onClick={() => setSaveConfirmOpen(true)}
            >
              SAVE SALE
            </button>
            <button
              type="button"
              className="lc-btn-navy"
              style={{ width: '100%', height: 39 }}
              onClick={() => setCloseConfirmOpen(true)}
            >
              CLOSE COUNTER
            </button>
          </div>
        </div>
      </div>

      {/* Store Selection Modal (shown on TAB Entry) */}
      {storeModalOpen && (
        <div className="lc-backdrop" role="dialog" aria-modal="true" aria-label="Select Store">
          <div className="lc-confirm-modal" style={{ minWidth: 430, padding: '32px 46px 26px' }}>
            <div className="lc-outlined-field" style={{ width: '100%', marginBottom: 26 }}>
              <select
                className="lc-outlined-select"
                value={modalStoreId}
                onChange={(e) => setModalStoreId(e.target.value)}
                aria-label="SELECT STORE"
              >
                <option value="">SELECT STORE</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className="lc-btn-dialog" onClick={handleStoreOk}>
              OK
            </button>
          </div>
        </div>
      )}

      {/* Save Sale Confirmation Modal */}
      <ConfirmDialog
        open={saveConfirmOpen}
        message={`Are you sure you want to Save Sale on ${formatDateDDMMMYYYY(state.closingDate)}?`}
        onYes={handleConfirmSave}
        onNo={() => setSaveConfirmOpen(false)}
      />

      {/* Close Counter Confirmation Modal */}
      <ConfirmDialog
        open={closeConfirmOpen}
        message={`Are you sure you want to Close Counter ${formatDateDDMMMYYYY(state.closingDate)}?`}
        onYes={handleConfirmCloseCounter}
        onNo={() => setCloseConfirmOpen(false)}
      />

      {/* 4-Stage Counter Closing Modal Wizard */}
      <CounterClosingModal
        open={closingWizardOpen}
        onClose={() => setClosingWizardOpen(false)}
      />
    </div>
  );
};
