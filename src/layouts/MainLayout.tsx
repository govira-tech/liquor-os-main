import React, { useEffect, useRef, useState } from 'react';
import { GoviraLogoMark } from '../components/GoviraLogo';
import { RouteId } from '../data/types';
import { useStore } from '../data/storeContext';

interface DropdownOption {
  label: string;
  route: RouteId;
  icon: 'doc' | 'swap' | 'exit' | 'tablet' | 'chart' | 'truck' | 'tag' | 'calc' | 'user' | 'list';
}

const STOCK_ITEMS: DropdownOption[] = [
  { label: 'Upload ICDC', route: 'upload-icdc', icon: 'doc' },
  { label: 'Add ICDC', route: 'add-icdc', icon: 'doc' },
  { label: 'Stock Transfer', route: 'stock-transfer', icon: 'swap' },
  { label: 'Outside/Return Stock', route: 'outside-return', icon: 'exit' },
];

const SALE_ITEMS: DropdownOption[] = [
  { label: 'TAB Entry', route: 'sale-entry', icon: 'tablet' },
  { label: 'WEB Entry(B)', route: 'web-entry', icon: 'tablet' },
  { label: 'Edit Sale', route: 'edit-sale', icon: 'tablet' },
  { label: 'Add Category', route: 'add-category', icon: 'tablet' },
  { label: 'Admin Entries', route: 'admin-entries', icon: 'calc' },
];

const REPORT_ITEMS: DropdownOption[] = [
  { label: 'Sale Report', route: 'sale-report', icon: 'chart' },
  { label: 'Expense Report', route: 'expense-report', icon: 'calc' },
  { label: 'Profit/Loss Report', route: 'profit-loss', icon: 'tag' },
  { label: 'Sale Sheet', route: 'sale-sheet', icon: 'chart' },
  { label: 'Tags Report', route: 'tags-report', icon: 'chart' },
  { label: 'Stock Position', route: 'stock-position', icon: 'chart' },
  { label: 'Stock Lifting', route: 'stock-lifting', icon: 'truck' },
  { label: 'Purchase Report', route: 'purchase-report', icon: 'doc' },
  { label: 'Purchase Details', route: 'purchase-details', icon: 'doc' },
  { label: 'Transfer Details', route: 'transfer-details', icon: 'swap' },
  { label: 'Transfer Report', route: 'transfer-report', icon: 'swap' },
  { label: 'Shorts', route: 'shorts-report', icon: 'tag' },
  { label: 'Indent Estimate', route: 'indent-estimate', icon: 'tag' },
  { label: 'Indent Import', route: 'indent-import', icon: 'doc' },
];

function MenuIcon({ kind }: { kind: DropdownOption['icon'] }) {
  switch (kind) {
    case 'doc':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 2.5L18.5 9H14V4.5zM8 13h8v1.5H8V13zm0 3h5v1.5H8V16z" />
        </svg>
      );
    case 'swap':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z" />
        </svg>
      );
    case 'exit':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5a2 2 0 0 0-2 2v4h2V5h14v14H5v-4H3v4a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
        </svg>
      );
    case 'tablet':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z" />
        </svg>
      );
    case 'truck':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
        </svg>
      );
    case 'calc':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 7h10v3H7V7zm0 5h3v2H7v-2zm5 0h5v2h-5v-2zm-5 3h3v2H7v-2zm5 0h5v2h-5v-2z" />
        </svg>
      );
    case 'tag':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 5H3c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-2 12H5V7h14v10zM7 9h2v2H7V9zm4 0h6v2h-6V9zm-4 4h6v2H7v-2zm8 0h2v2h-2v-2z" />
        </svg>
      );
    case 'chart':
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z" />
        </svg>
      );
  }
}

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, activeOutletLabel, navigate, switchMode, logout, resetDemoData } = useStore();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSelect = (route: RouteId) => {
    setOpenMenu(null);
    navigate(route);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#fdfdfd' }}>
      <header className="lc-header no-print" ref={headerRef}>
        <div className="lc-brand" onClick={() => handleSelect('home')} title="Govira Liquor Counter Home">
          <GoviraLogoMark size={28} />
          <span className="lc-brand-name">Govira Counter</span>
          <span className="lc-brand-outlet">[{activeOutletLabel}]</span>
        </div>

        <nav className="lc-nav" aria-label="Main Navigation">
          {state.mode === 'outlet' && (
            <div className="lc-nav-item-wrap">
              <button
                type="button"
                className={`lc-nav-btn ${state.route === 'retail-info' ? 'active' : ''}`}
                onClick={() => handleSelect('retail-info')}
              >
                RETAIL
              </button>
            </div>
          )}

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${state.route === 'product-list' ? 'active' : ''}`}
              onClick={() => handleSelect('product-list')}
            >
              PRODUCT
            </button>
          </div>

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${openMenu === 'STOCK' ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'STOCK' ? null : 'STOCK')}
            >
              STOCK
            </button>
            {openMenu === 'STOCK' && (
              <div className="lc-dropdown lc-dropdown-left">
                {STOCK_ITEMS.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    className="lc-dropdown-item"
                    onClick={() => handleSelect(item.route)}
                  >
                    <span className="lc-dropdown-icon"><MenuIcon kind={item.icon} /></span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${openMenu === 'SALE' ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'SALE' ? null : 'SALE')}
            >
              SALE
            </button>
            {openMenu === 'SALE' && (
              <div className="lc-dropdown lc-dropdown-left">
                {SALE_ITEMS.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    className="lc-dropdown-item"
                    onClick={() => handleSelect(item.route)}
                  >
                    <span className="lc-dropdown-icon"><MenuIcon kind={item.icon} /></span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${openMenu === 'REPORTS' ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'REPORTS' ? null : 'REPORTS')}
            >
              REPORTS
            </button>
            {openMenu === 'REPORTS' && (
              <div className="lc-dropdown" style={{ right: -20, maxHeight: '80vh', overflowY: 'auto' }}>
                {REPORT_ITEMS.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    className="lc-dropdown-item"
                    onClick={() => handleSelect(item.route)}
                  >
                    <span className="lc-dropdown-icon"><MenuIcon kind={item.icon} /></span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${state.route === 'credits-ledger' ? 'active' : ''}`}
              onClick={() => handleSelect('credits-ledger')}
            >
              CREDITS
            </button>
          </div>

          <div className="lc-nav-item-wrap">
            <button
              type="button"
              className={`lc-nav-btn ${openMenu === 'USER' ? 'active' : ''}`}
              onClick={() => setOpenMenu(openMenu === 'USER' ? null : 'USER')}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="#003466">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
              </svg>
              <span style={{ textTransform: 'none' }}>{state.username}</span>
            </button>
            {openMenu === 'USER' && (
              <div className="lc-dropdown" style={{ minWidth: 235 }}>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    switchMode('outlet');
                  }}
                >
                  <span>Outlet Mode (Janapriya Wines)</span>
                </button>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    switchMode('syndicate');
                  }}
                >
                  <span>Syndicate Mode (KUNTHAKAL)</span>
                </button>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  onClick={() => handleSelect('legacy-dashboard')}
                >
                  <span>Dashboard (Classic View)</span>
                </button>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  onClick={() => handleSelect('mobile-home')}
                >
                  <span>Mobile Companion View</span>
                </button>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    resetDemoData();
                  }}
                >
                  <span>Reset Demo Data</span>
                </button>
                <button
                  type="button"
                  className="lc-dropdown-item"
                  style={{ color: '#b42318', borderTop: '1px solid #eee' }}
                  onClick={() => {
                    setOpenMenu(null);
                    logout();
                  }}
                >
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
};
