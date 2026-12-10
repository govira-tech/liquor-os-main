import React, { useState } from 'react';
import { useStore } from '../data/storeContext';
import { SYNDICATE_DAILY_SERIES, SYNDICATE_STORES } from '../data/seedData';
import { formatIN } from '../utils/format';

const OUTLET_DATES = [
  '09-Nov-25', '10-Nov-25', '11-Nov-25', '12-Nov-25', '13-Nov-25',
  '14-Nov-25', '15-Nov-25', '16-Nov-25', '17-Nov-25', '18-Nov-25',
];

const SYNDICATE_LEGEND = [
  { name: 'Ambica Wines', color: '#d8d7cf' },
  { name: 'S V Wines', color: '#a57ff5' },
  { name: 'Bhavani Wines', color: '#cababa' },
  { name: 'SV WINES', color: '#fed163' },
  { name: 'S V wines', color: '#ff6f80' },
  { name: 'Keerthi wines', color: '#fad17a' },
  { name: 'Bhavani Wines (II)', color: '#c8c7be' },
  { name: 'Abhishek Wines', color: '#d0d2d4' },
];

export const HomePage: React.FC = () => {
  const { state, totalLiquorSale, navigate } = useStore();
  const [chartTab, setChartTab] = useState<'DAILY' | 'MONTHLY'>('DAILY');
  const [liftTab, setLiftTab] = useState<'MONTH' | 'TILL DATE'>('MONTH');
  const [showSlowData, setShowSlowData] = useState(false);

  if (state.mode === 'syndicate') {
    const maxY = 400000;
    const ticks = [400000, 350000, 300000, 250000, 200000, 150000, 100000, 50000, 0];
    const liftingBars = [
      { label: 'S V Wines', val: 4850000 },
      { label: 'Bhavani Wines', val: 7150000 },
      { label: 'SV WINES', val: 4120000 },
      { label: 'Abhishek Wines', val: 7550000 },
    ];
    const liftFactor = liftTab === 'TILL DATE' ? 1.35 : 1;

    return (
      <div>
        <div className="lc-page-pill-row">
          <span className="lc-page-pill">Dashboard</span>
        </div>

        <div className="lc-home-wrap" style={{ paddingLeft: 28, paddingRight: 28 }}>
          {/* Top wide multi-outlet bar chart card matching 04:06 */}
          <div className="lc-panel-card" style={{ marginBottom: 24, minHeight: 375 }}>
            <div className="lc-seg-tabs">
              <button
                type="button"
                className={`lc-seg-tab ${chartTab === 'DAILY' ? 'active' : ''}`}
                onClick={() => setChartTab('DAILY')}
              >
                DAILY
              </button>
              <button
                type="button"
                className={`lc-seg-tab ${chartTab === 'MONTHLY' ? 'active' : ''}`}
                onClick={() => setChartTab('MONTHLY')}
              >
                MONTHLY
              </button>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, margin: '8px 0 14px', fontSize: 11.5, color: '#4b5563' }}>
              {SYNDICATE_LEGEND.map((item) => (
                <div key={item.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 22, height: 9, background: item.color, display: 'inline-block' }} />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>

            {/* Grouped Bar Chart SVG */}
            <div style={{ flex: 1, display: 'flex', gap: 8, minHeight: 240 }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 10.5, color: '#555', textAlign: 'right', paddingBottom: 22, width: 48 }}>
                {ticks.map((t) => (
                  <span key={t}>{formatIN(t)}</span>
                ))}
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, borderLeft: '1px solid #d1d5db', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 8px' }}>
                  {SYNDICATE_DAILY_SERIES.map((day) => {
                    const mult = chartTab === 'MONTHLY' ? 1.05 : 1;
                    return (
                      <div key={day.date} style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: '100%', paddingTop: 8 }}>
                        {SYNDICATE_LEGEND.map((s) => {
                          const rawVal = (day as Record<string, string | number>)[s.name] as number;
                          const pct = Math.min(100, ((rawVal * mult) / maxY) * 100);
                          if (!rawVal) return null;
                          return (
                            <div
                              key={s.name}
                              title={`${day.date} — ${s.name}: ₹${formatIN(rawVal)}`}
                              style={{
                                width: 8,
                                height: `${pct}%`,
                                background: s.color,
                                transition: 'height 0.2s',
                              }}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 6, fontSize: 10.5, color: '#555' }}>
                  {SYNDICATE_DAILY_SERIES.map((d) => (
                    <span key={d.date}>{d.date}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 11.5, color: '#495057', marginTop: 8 }}>
              {chartTab === 'DAILY' ? 'LAST 11 DAY SALE' : 'MONTHLY OUTLET COMPARISON'}
            </div>
          </div>

          {/* Bottom 2 Syndicate Cards */}
          <div className="lc-home-grid">
            <div className="lc-panel-card" style={{ minHeight: 260 }}>
              <div className="lc-seg-tabs">
                <button
                  type="button"
                  className={`lc-seg-tab ${liftTab === 'MONTH' ? 'active' : ''}`}
                  onClick={() => setLiftTab('MONTH')}
                >
                  MONTH
                </button>
                <button
                  type="button"
                  className={`lc-seg-tab ${liftTab === 'TILL DATE' ? 'active' : ''}`}
                  onClick={() => setLiftTab('TILL DATE')}
                >
                  TILL DATE
                </button>
              </div>
              <div style={{ flex: 1, display: 'flex', gap: 10, marginTop: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 10.5, color: '#555', textAlign: 'right', paddingBottom: 18 }}>
                  {[8000000, 7000000, 6000000, 5000000, 4000000].map((v) => (
                    <span key={v}>{formatIN(v)}</span>
                  ))}
                </div>
                <div style={{ flex: 1, borderLeft: '1px solid #d1d5db', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 16px' }}>
                  {liftingBars.map((b) => (
                    <div
                      key={b.label}
                      title={`${b.label}: ₹${formatIN(Math.round(b.val * liftFactor))}`}
                      style={{
                        width: 48,
                        height: `${Math.min(95, (b.val * liftFactor) / 110000)}%`,
                        background: '#d5d2ca',
                        border: '1px solid #d46a6a',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'center', fontSize: 11.5, color: '#495057', marginTop: 10 }}>
                STOCK LIFTING ({SYNDICATE_STORES.length} STORES)
              </div>
            </div>

            <div className="lc-panel-card" style={{ minHeight: 260, alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 12, color: '#495057', marginBottom: 10, fontWeight: 500 }}>STOCK POSITION SHARE</div>
              <svg width="160" height="160" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="72" fill="#4cb5c5" />
                <path d="M80,80 L80,8 A72,72 0 1,0 135,126 Z" fill="#fd798b" />
                <path d="M80,80 L65,10 A72,72 0 0,1 80,8 Z" fill="#cbd5e1" />
              </svg>
              <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 11.5, color: '#4b5563' }}>
                <span>● Bhavani Wines (57%)</span>
                <span>● SV WINES (40%)</span>
                <span>● Others (3%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // OUTLET MODE (Janapriya Wines) matching 00:02 and 00:14
  const liveStockPosition = state.stockPosition - (state.counterClosing.submitted ? totalLiquorSale : 0);
  const dailySales = OUTLET_DATES.map((d) => {
    if (d === '15-Nov-25' && totalLiquorSale > 0) return totalLiquorSale;
    return 0;
  });
  const maxBar = Math.max(1, ...dailySales);
  const yTicks = totalLiquorSale > 0
    ? [20000, 18000, 16000, 14000, 12000, 10000, 8000, 6000, 4000, 2000, 0]
    : ['1.0', '0.9', '0.8', '0.7', '0.6', '0.5', '0.4', '0.3', '0.2', '0.1', '0'];

  return (
    <div>
      <div className="lc-page-pill-row">
        <span className="lc-page-pill">Home</span>
      </div>

      <div className="lc-home-wrap">
        {/* 3 KPI Summary Cards */}
        <div className="lc-kpi-row">
          <div
            className="lc-kpi-card lc-kpi-green"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('stock-position')}
          >
            <div>
              <div className="lc-kpi-val">{formatIN(liveStockPosition)}</div>
              <div className="lc-kpi-label">
                STOCK POSITION <span className="lc-kpi-square" />
              </div>
            </div>
            <div className="lc-kpi-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z" />
              </svg>
            </div>
          </div>

          <div
            className="lc-kpi-card lc-kpi-orange"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('stock-lifting')}
          >
            <div>
              <div className="lc-kpi-val">{formatIN(state.stockLifting)}</div>
              <div className="lc-kpi-label">STOCK LIFTING</div>
            </div>
            <div className="lc-kpi-icon">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
              </svg>
            </div>
          </div>

          <div
            className="lc-kpi-card lc-kpi-blue"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('shorts-report')}
          >
            <div>
              <div className="lc-kpi-val">{formatIN(state.shorts)}</div>
              <div className="lc-kpi-label">
                SHORTS <span className="lc-kpi-square" />
              </div>
            </div>
            <div className="lc-kpi-icon">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14l-5-5 1.41-1.41L11 14.17l7.59-7.59L20 8l-9 9z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom 2-column cards */}
        <div className="lc-home-grid">
          <div className="lc-panel-card">
            <div className="lc-seg-tabs">
              <button
                type="button"
                className={`lc-seg-tab ${chartTab === 'DAILY' ? 'active' : ''}`}
                onClick={() => setChartTab('DAILY')}
              >
                DAILY
              </button>
              <button
                type="button"
                className={`lc-seg-tab ${chartTab === 'MONTHLY' ? 'active' : ''}`}
                onClick={() => setChartTab('MONTHLY')}
              >
                MONTHLY
              </button>
            </div>

            <div style={{ flex: 1, display: 'flex', gap: 6, marginTop: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 10.5, color: '#495057', textAlign: 'right', paddingBottom: 22, minWidth: 36 }}>
                {yTicks.map((t) => (
                  <span key={String(t)}>{typeof t === 'number' ? formatIN(t) : t}</span>
                ))}
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, borderLeft: '1px solid #d1d5db', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 6px' }}>
                  {OUTLET_DATES.map((dt, idx) => {
                    const val = chartTab === 'DAILY' ? dailySales[idx] : idx === 9 ? totalLiquorSale : 0;
                    const pct = totalLiquorSale > 0 ? Math.min(92, (val / Math.max(20000, maxBar)) * 100) : 0;
                    return (
                      <div key={dt} style={{ width: '8%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        {val > 0 && (
                          <div
                            title={`${dt}: ₹${formatIN(val)}`}
                            style={{ width: '100%', height: `${pct}%`, background: '#039ce0', borderRadius: '2px 2px 0 0' }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 6, fontSize: 10, color: '#495057' }}>
                  {OUTLET_DATES.map((dt) => (
                    <span key={dt}>{dt}</span>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 11.5, color: '#374151', marginTop: 12 }}>
              {chartTab === 'DAILY' ? 'LAST 10 DAY SALE' : 'MONTHLY SALE'}
            </div>
          </div>

          <div className="lc-panel-card">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr',
                padding: '6px 12px 10px',
                borderBottom: '1px solid #2b333b',
                fontSize: 12.5,
                fontWeight: 500,
                color: '#212529',
              }}
            >
              <span>Name</span>
              <span style={{ textAlign: 'center' }}>Size</span>
              <span style={{ textAlign: 'right' }}>Clearance</span>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: showSlowData ? 'flex-start' : 'flex-start' }}>
              {!showSlowData ? (
                <div
                  style={{ paddingTop: 42, textAlign: 'center', fontSize: 15, fontWeight: 600, color: '#212529', cursor: 'pointer' }}
                  onClick={() => setShowSlowData(true)}
                  title="Click to inspect sample slow-moving clearance check"
                >
                  No Data!!!
                </div>
              ) : (
                <div style={{ fontSize: 12.5 }}>
                  {state.products.slice(48, 54).map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '2fr 1fr 1fr',
                        padding: '8px 12px',
                        borderBottom: '1px solid #eef0f3',
                      }}
                    >
                      <span>{p.brandName}</span>
                      <span style={{ textAlign: 'center' }}>{p.sizeMl}</span>
                      <span style={{ textAlign: 'right' }}>0%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ textAlign: 'center', fontSize: 11.5, color: '#374151', marginTop: 'auto' }}>
              SLOW MOVING PRODUCTS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
