import React, { useState } from 'react';
import { MOBILE_DISCOUNT_ITEMS, MOBILE_SALE_ITEMS } from '../data/seedData';
import { useStore } from '../data/storeContext';
import { formatDateDDMMYYYY, formatIN } from '../utils/format';

export const MobileCompanionPage: React.FC<{ initialTab?: 'home' | 'sale-report' | 'discount' }> = ({
  initialTab = 'home',
}) => {
  const { state, navigate, logout } = useStore();
  const [screen, setScreen] = useState<'home' | 'sale-report' | 'discount'>(initialTab);
  const [startDate, setStartDate] = useState('2020-08-21');
  const [endDate, setEndDate] = useState('2020-08-21');
  const [toggleRed, setToggleRed] = useState(true);
  const [toggleNavy, setToggleNavy] = useState(false);

  const titleMap = {
    home: 'HOME',
    'sale-report': 'SALE REPORT',
    discount: 'DISCOUNT',
  };

  const stockHeaderAmount = formatIN(Math.round(state.stockPosition / 3.48) || 10178029);

  return (
    <div style={{ background: '#eef1f5', minHeight: '100vh', display: 'flex', justifyContent: 'center' }}>
      <div className="lc-mobile-shell" style={{ width: '100%', maxWidth: 430, boxShadow: '0 0 20px rgba(0,0,0,0.12)' }}>
        {/* Dark Navy Top Mobile Header matching 07:31 */}
        <div className="lc-mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{ fontWeight: 500, letterSpacing: 1, cursor: 'pointer' }}
              onClick={() => setScreen('home')}
            >
              LC
            </span>
            {screen !== 'home' && (
              <button
                type="button"
                onClick={() => setScreen('home')}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: 'none',
                  color: '#fff',
                  fontSize: 11,
                  padding: '3px 7px',
                  borderRadius: 3,
                  cursor: 'pointer',
                }}
              >
                ‹ Back
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 15, letterSpacing: 0.4 }}>{titleMap[screen]}</span>
            <button
              type="button"
              className="lc-desktop-only"
              onClick={() => navigate('home')}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#fff',
                fontSize: 10,
                padding: '2px 6px',
                borderRadius: 3,
                cursor: 'pointer',
              }}
              title="Return to Desktop View"
            >
              Desktop
            </button>
          </div>
        </div>

        {/* SCREEN 1: MOBILE HOME (8 Stacked Full-Width Buttons) */}
        {screen === 'home' && (
          <div className="lc-mobile-menu-list">
            <button type="button" className="lc-mobile-menu-btn" onClick={() => navigate('stock-position')}>
              In House Stock- {stockHeaderAmount}
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => navigate('sale-sheet')}>
              Day Wise Balance Sheet
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => setScreen('sale-report')}>
              Sale Report
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => navigate('sale-report')}>
              Sale Comparison
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => setScreen('discount')}>
              Stock Lifting With Discount
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => navigate('stock-lifting')}>
              Stock Lifting
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={() => setScreen('discount')}>
              Company Wise Discount
            </button>
            <button type="button" className="lc-mobile-menu-btn" onClick={logout}>
              Logout
            </button>
          </div>
        )}

        {/* SCREEN 2: MOBILE SALE REPORT */}
        {screen === 'sale-report' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '10px 8px 6px', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11.5 }}>
                <span>Start:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{ border: '1px solid #d1d5db', padding: '3px 4px', fontSize: 11, width: 108 }}
                />
                <span>End:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ border: '1px solid #d1d5db', padding: '3px 4px', fontSize: 11, width: 108 }}
                />
                <button
                  type="button"
                  style={{ background: '#1a66b8', color: '#fff', border: 'none', borderRadius: 3, padding: '4px 10px', fontSize: 11.5, cursor: 'pointer' }}
                >
                  Get
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setToggleRed(!toggleRed)}
                  aria-label="Toggle Brand Sorting"
                  style={{
                    width: 44, height: 22, borderRadius: 14, border: 'none', cursor: 'pointer',
                    background: toggleRed ? '#e11d1d' : '#cbd5e1', position: 'relative',
                  }}
                >
                  <span style={{ position: 'absolute', top: 3, left: toggleRed ? 24 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff' }} />
                </button>
                <button
                  type="button"
                  onClick={() => setToggleNavy(!toggleNavy)}
                  aria-label="Toggle Bottle Breakdown"
                  style={{
                    width: 44, height: 22, borderRadius: 14, border: 'none', cursor: 'pointer',
                    background: toggleNavy ? '#071936' : '#0f2744', position: 'relative',
                  }}
                >
                  <span style={{ position: 'absolute', top: 3, left: toggleNavy ? 24 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff' }} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
              {(toggleRed ? MOBILE_SALE_ITEMS : [...MOBILE_SALE_ITEMS].reverse()).map((item) => (
                <div
                  key={item.label}
                  style={{
                    background: item.bg,
                    color: item.color,
                    borderRadius: 4,
                    padding: '9px 8px',
                    marginBottom: 8,
                    display: 'grid',
                    gridTemplateColumns: '1.5fr 20px 36px 40px 72px',
                    alignItems: 'center',
                    fontSize: 11.5,
                  }}
                >
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                  <span style={{ color: '#14532d', fontWeight: 700, textAlign: 'center' }}>⬆</span>
                  <span style={{ textAlign: 'right' }}>{item.cases}</span>
                  <span style={{ textAlign: 'right', color: '#dc2626', fontWeight: 600 }}>{item.btls}</span>
                  <span style={{ textAlign: 'right', fontWeight: 500 }}>{formatIN(item.amount)}</span>
                </div>
              ))}
            </div>

            {/* Sticky Bottom Dark Navy Summary */}
            <div
              style={{
                background: 'var(--lc-mobile-header)',
                color: '#ffffff',
                padding: '10px 10px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1.2fr',
                fontSize: 11,
                lineHeight: 1.5,
              }}
            >
              <div>
                <div>Sale : &nbsp;&nbsp;&nbsp; 5,84,275</div>
                <div>Expenses : 5,940</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div>BEER Cases : 42</div>
                <div style={{ fontSize: 9.5, opacity: 0.7 }}>{formatDateDDMMYYYY(startDate)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div>Card &amp; Cash : 5,79,164</div>
                <div>Diff : &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 829</div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: MOBILE DISCOUNT */}
        {screen === 'discount' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 10px' }}>
            {MOBILE_DISCOUNT_ITEMS.map((item) => (
              <div
                key={item.company}
                style={{
                  background: item.bg,
                  color: item.color,
                  borderRadius: 4,
                  padding: '11px 12px',
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12.5,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                }}
              >
                <span>{item.company}</span>
                <span style={{ fontWeight: 500 }}>{formatIN(item.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
