import React from 'react';
import { useStore } from '../data/storeContext';
import { formatIN } from '../utils/format';

/**
 * Legacy / Classic Dashboard matching 07:16 (Dashboard - All at one place).
 */
export const LegacyDashboardPage: React.FC = () => {
  const { navigate } = useStore();

  const barData = [
    { day: 'Mon', val: 586095, color: '#d5cad1' },
    { day: 'Tue', val: 718475, color: '#78cd7a' },
    { day: 'Wed', val: 685405, color: '#7fb5f5' },
    { day: 'Thu', val: 658815, color: '#ffb578' },
    { day: 'Fri', val: 890575, color: '#ffb1a8' },
    { day: 'Sat', val: 942395, color: '#dde57a' },
    { day: 'Sun', val: 1122035, color: '#78eb9f' },
    { day: 'Mon', val: 621450, color: '#d5cad1' },
    { day: 'Tue', val: 704315, color: '#78cd7a' },
    { day: 'Wed', val: 613095, color: '#7fb5f5' },
  ];

  const topSelling = [
    ['DECCAN WHISKY', '74,195'],
    ['IB', '43,820'],
    ['RS', '40,300'],
    ['MH BRANDY', '40,150'],
    ['MANJEERA WHISKY', '29,340'],
    ['MC', '26,970'],
    ['KF STRONG', '22,880'],
    ['BP', '19,350'],
  ];

  const discountDues = [
    ['USL Diaegio', '1,72,000'],
    ['Kingfisher', '1,12,000'],
    ['Bacardi', '98,000'],
    ['Sula', '91,000'],
    ['Officers Choice', '90,000'],
    ['SAB Miller', '89,000'],
    ['Carlsberg', '71,000'],
    ['Teachers', '69,000'],
  ];

  const lowStock = [
    ['MH GOLD (Q)', '0/0'],
    ['HERCULES RUM (N)', '0/0'],
    ['MC RIBAND GIN (Q)', '0/0'],
    ['MAGNUM GOLD WHISKY (X)', '0/0'],
    ['BAC ORANGE (N)', '0/0'],
    ['Mysore whisky (N)', '0/0'],
    ['JW BLACK LABEL LOWLANDS BLENDED (Q)', '0/5'],
    ['BLACK DOG 12Y (P)', '0/0'],
  ];

  return (
    <div style={{ minHeight: 'calc(100vh - 54px)', background: '#f5f6f8' }}>
      {/* Classic dark bar from 07:16 */}
      <div style={{ background: '#1d2d43', color: '#ffffff', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', fontSize: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" onClick={() => navigate('home')} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: 16, cursor: 'pointer' }}>≡</button>
          <span style={{ fontWeight: 500, letterSpacing: 1 }}>LC</span>
        </div>
        <div style={{ display: 'flex', gap: 18, fontSize: 12 }}>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('sale-report')}>Sale Report</span>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('stock-lifting')}>Stock Lift</span>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('stock-position')}>InHouse Stock</span>
        </div>
      </div>

      <div style={{ padding: '18px 24px', maxWidth: 1360, margin: '0 auto' }}>
        {/* 4 centered KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(150px, 195px))', justifyContent: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{ background: '#00956a', color: '#fff', padding: '14px 16px', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
            <div style={{ fontSize: 20 }}>6,13,095</div>
            <div style={{ fontSize: 10.5, marginTop: 4 }}>SALE</div>
          </div>
          <div style={{ background: '#fc7200', color: '#fff', padding: '14px 16px', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
            <div style={{ fontSize: 20 }}>81,34,698</div>
            <div style={{ fontSize: 10.5, marginTop: 4 }}>IN HOUSE STOCK</div>
          </div>
          <div style={{ background: '#039ce0', color: '#fff', padding: '14px 16px', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
            <div style={{ fontSize: 20 }}>8,37,46,845</div>
            <div style={{ fontSize: 10.5, marginTop: 4 }}>THRESHOLD</div>
          </div>
          <div style={{ background: '#fe4d4d', color: '#fff', padding: '14px 16px', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
            <div style={{ fontSize: 20 }}>10,00,000</div>
            <div style={{ fontSize: 10.5, marginTop: 4 }}>DISCOUNT DUES</div>
          </div>
        </div>

        {/* Middle 3 panels */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
          <div className="lc-panel-card" style={{ minHeight: 245, padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Last 10 Days Sale</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderLeft: '1px solid #ddd', borderBottom: '1px solid #ddd', padding: '10px 6px 0' }}>
              {barData.map((b, i) => (
                <div key={i} title={`${b.day}: ${formatIN(b.val)}`} style={{ width: '7.5%', height: `${(b.val / 1200000) * 100}%`, background: b.color, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 4 }}>
                  <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: 8.5, color: '#333' }}>{formatIN(b.val)}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 10, color: '#666', marginTop: 4 }}>
              {barData.map((b, i) => <span key={i}>{b.day}</span>)}
            </div>
          </div>

          <div className="lc-panel-card" style={{ minHeight: 245, padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Top Selling Products</div>
            {topSelling.map(([n, v]) => (
              <div key={n} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '4px 4px', borderBottom: '1px solid #eef0f2' }}>
                <span style={{ color: '#4b5563' }}>{n}</span>
                <span style={{ color: '#0369a1' }}>{v}</span>
              </div>
            ))}
          </div>

          <div className="lc-panel-card" style={{ minHeight: 245, padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Highest Discount Dues</div>
            {discountDues.map(([n, v]) => (
              <div key={n} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '4px 4px', borderBottom: '1px solid #eef0f2' }}>
                <span style={{ color: '#4b5563' }}>{n}</span>
                <span style={{ color: '#0369a1' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom 2 panels */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
          <div className="lc-panel-card" style={{ minHeight: 230, alignItems: 'center', justifyContent: 'center', padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Category Wise Sale (14-Apr-2021)</div>
            <svg width="170" height="170" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="80" fill="#77b5e8" />
              <path d="M90,90 L90,10 A80,80 0 0,1 165,65 Z" fill="#d9e1e8" />
              <path d="M90,90 L165,65 A80,80 0 0,1 155,140 Z" fill="#dc7d68" />
              <path d="M90,90 L155,140 A80,80 0 0,1 105,168 Z" fill="#9c7eb8" />
              <path d="M90,90 L105,168 A80,80 0 0,1 65,166 Z" fill="#5ac3b2" />
              <path d="M90,90 L65,166 A80,80 0 0,1 25,135 Z" fill="#f7cb6a" />
              <path d="M90,90 L25,135 A80,80 0 0,1 15,75 Z" fill="#e58958" />
              <path d="M90,90 L15,75 A80,80 0 0,1 90,10 Z" fill="#63b5cd" />
            </svg>
          </div>

          <div className="lc-panel-card" style={{ minHeight: 230, padding: 14 }}>
            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Low Stock Products</div>
            {lowStock.map(([n, v]) => (
              <div key={n} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, padding: '4px 4px', borderBottom: '1px solid #eef0f2' }}>
                <span style={{ color: '#4b5563' }}>{n}</span>
                <span style={{ color: '#0369a1' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
