import React, { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './data/storeContext';
import { MainLayout } from './layouts/MainLayout';
import { AddIcdcPage } from './pages/AddIcdcPage';
import { ExciseSheetPage } from './pages/ExciseSheetPage';
import { HomePage } from './pages/HomePage';
import { IndentEstimatePage } from './pages/IndentEstimatePage';
import { IndentImportPage } from './pages/IndentImportPage';
import { LegacyDashboardPage } from './pages/LegacyDashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MobileCompanionPage } from './pages/MobileCompanionPage';
import { MultiSaleReportPage } from './pages/MultiSaleReportPage';
import { ProfitLossPage } from './pages/ProfitLossPage';
import { SaleEntryPage } from './pages/SaleEntryPage';
import { SaleSheetPage } from './pages/SaleSheetPage';
import { SecondaryViewsPage } from './pages/SecondaryViewsPage';
import { StockTransferPage } from './pages/StockTransferPage';

const AppContent: React.FC = () => {
  const { state, snackbar, dismissSnackbar, loadingText } = useStore();
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 540 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth <= 540);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!state.isAuthenticated || state.route === 'login') {
    return <LoginPage />;
  }

  // Mobile Companion screens (demonstrated at 07:31 - 07:39)
  if (
    state.route === 'mobile-home' ||
    state.route === 'mobile-sale-report' ||
    state.route === 'mobile-discount' ||
    (isMobileViewport && state.route === 'home')
  ) {
    const initialTab =
      state.route === 'mobile-sale-report'
        ? 'sale-report'
        : state.route === 'mobile-discount'
        ? 'discount'
        : 'home';
    return (
      <>
        <MobileCompanionPage initialTab={initialTab} />
        {loadingText && <div className="lc-loading-overlay">{loadingText}</div>}
      </>
    );
  }

  const renderPage = () => {
    switch (state.route) {
      case 'home':
        return <HomePage />;
      case 'legacy-dashboard':
        return <LegacyDashboardPage />;
      case 'upload-icdc':
        return <AddIcdcPage manualMode={false} />;
      case 'add-icdc':
        return <AddIcdcPage manualMode={true} />;
      case 'stock-transfer':
        return <StockTransferPage />;
      case 'sale-entry':
        return <SaleEntryPage />;
      case 'sale-sheet':
        return <SaleSheetPage />;
      case 'stock-position':
        return <ExciseSheetPage />;
      case 'sale-report':
        return <MultiSaleReportPage />;
      case 'indent-estimate':
        return <IndentEstimatePage />;
      case 'indent-import':
        return <IndentImportPage />;
      case 'profit-loss':
        return <ProfitLossPage />;
      default:
        return <SecondaryViewsPage route={state.route} />;
    }
  };

  return (
    <MainLayout>
      {renderPage()}

      {loadingText && (
        <div className="lc-loading-overlay" role="status" aria-live="polite">
          {loadingText}
        </div>
      )}

      {snackbar && (
        <div className="lc-snackbar" role="status">
          <span>{snackbar}</span>
          <button type="button" className="lc-snackbar-btn" onClick={dismissSnackbar}>
            Ok
          </button>
        </div>
      )}
    </MainLayout>
  );
};

export const App: React.FC = () => (
  <StoreProvider>
    <AppContent />
  </StoreProvider>
);

export default App;
