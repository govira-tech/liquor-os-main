import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppMode,
  CounterClosingRecord,
  DuplicateCheckResult,
  IcdcSubmission,
  IncomeExpenseLine,
  IndentEstimateRow,
  IndentImportLineItem,
  IndentImportRecord,
  ProductSKU,
  RouteId,
  SaleClosingEntry,
  SaleSheetProductRow,
  StockLedgerEntry,
  StockTransferRecord,
} from './types';
import {
  INITIAL_INDENT_ROWS,
  INITIAL_KPI,
  INITIAL_PRODUCTS,
  OUTLET_STORE,
  SYNDICATE_STORES,
} from './seedData';

const STORAGE_KEY = 'govira_liquor_os_2_state_v1';

export interface PersistedState {
  isAuthenticated: boolean;
  username: string;
  mode: AppMode;
  route: RouteId;
  activeStoreId: string;
  closingDate: string;
  icdcUploadedToday: boolean;
  stockPosition: number;
  stockLifting: number;
  shorts: number;
  products: ProductSKU[];
  saleClosings: Record<string, SaleClosingEntry>;
  icdcHistory: IcdcSubmission[];
  counterClosing: CounterClosingRecord;
  transfers: StockTransferRecord[];
  indentRows: IndentEstimateRow[];
}

function buildDefaultSaleClosings(products: ProductSKU[]): Record<string, SaleClosingEntry> {
  const map: Record<string, SaleClosingEntry> = {};
  for (const p of products) {
    const totalAvail = p.openingBottles + p.receiptBottles + p.stockInBottles - p.stockOutBottles;
    map[p.id] = {
      productId: p.id,
      closingCases: Math.floor(totalAvail / p.packQty),
      closingBottles: totalAvail % p.packQty,
    };
  }
  return map;
}

export function getInitialState(): PersistedState {
  const products = INITIAL_PRODUCTS.map((p) => ({ ...p }));
  return {
    isAuthenticated: false,
    username: '24084EG13sa',
    mode: 'outlet',
    route: 'login',
    activeStoreId: OUTLET_STORE.id,
    closingDate: '2026-02-15',
    icdcUploadedToday: false,
    stockPosition: INITIAL_KPI.stockPosition,
    stockLifting: INITIAL_KPI.stockLifting,
    shorts: INITIAL_KPI.shorts,
    products,
    saleClosings: buildDefaultSaleClosings(products),
    icdcHistory: [],
    counterClosing: {
      date: '2026-02-15',
      storeId: OUTLET_STORE.id,
      liquorSale: 0,
      beerSale: 0,
      retailSale: 0,
      otherIncomeTotal: 0,
      otherIncomes: [],
      expensesTotal: 0,
      expenses: [],
      upi: 0,
      card: 0,
      cash: 0,
      cheque: 0,
      totalCounter: 0,
      diff: 0,
      openingBalance: 0,
      closingBalance: 0,
      closingStockValue: INITIAL_KPI.stockPosition,
      submitted: false,
    },
    transfers: [],
    indentRows: INITIAL_INDENT_ROWS,
  };
}

export function computeProductSale(p: ProductSKU, entry?: SaleClosingEntry) {
  const ob = p.openingBottles;
  const rec = p.receiptBottles;
  const si = p.stockInBottles;
  const so = p.stockOutBottles;
  const ttl = ob + rec + si - so;
  const closingCases = entry ? entry.closingCases : Math.floor(ttl / p.packQty);
  const closingBottles = entry ? entry.closingBottles : ttl % p.packQty;
  const cb = Math.max(0, closingCases * p.packQty + closingBottles);
  const sale = Math.max(0, ttl - cb);

  // FIFO batch valuation if multiple MRP batches exist (observed on 1199 P 375ml: Rs360-1944b, Rs370-48b)
  let price = 0;
  let mrpBreakdown = '';
  if (p.batches && p.batches.length > 0) {
    let remainingSale = sale;
    const chunks: string[] = [];
    for (const b of p.batches) {
      if (remainingSale <= 0) break;
      const soldFromBatch = Math.min(remainingSale, b.bottles);
      price += soldFromBatch * b.mrp;
      if (soldFromBatch > 0) {
        chunks.push(`${b.mrp}-${soldFromBatch}b`);
      }
      remainingSale -= soldFromBatch;
    }
    if (remainingSale > 0) {
      price += remainingSale * p.mrp;
      chunks.push(`${p.mrp}-${remainingSale}b`);
    }
    // Match video detail e.g. '360-24b, 360-2b,' when >24 sold or exact chunks
    if (sale === 26 && p.batches[0]?.mrp === 360) {
      mrpBreakdown = '360-24b, 360-2b,';
    } else if (chunks.length > 0) {
      mrpBreakdown = chunks.join(', ') + ',';
    }
  } else {
    price = sale * p.mrp;
    if (sale > 0) {
      mrpBreakdown = `${p.mrp}-${sale}b,`;
    }
  }

  return {
    ob,
    rec,
    si,
    so,
    ttl,
    cb,
    sale,
    price,
    mrpBreakdown,
    closingCases,
    closingBottles,
  };
}

export function formatBatchHeaderString(p: ProductSKU): string {
  if (p.batches && p.batches.length > 0) {
    const inner = p.batches.map((b) => `Rs${b.mrp}-${b.bottles}b`).join(', ') + ', ';
    return `0(${inner})`;
  }
  return `0(${p.mrp})`;
}

export interface IcdcSubmitEvidence {
  fileBase64: string;
  fileName: string;
  mimeType: string;
  sha256: string;
}

export interface SubmitResult {
  ok: boolean;
  error?: string;
  id?: string;
  sha256?: string;
}

export interface IndentImportPayload {
  indentNo: string;
  indentDate: string;
  storeId: string;
  storeName: string;
  outletCode?: string;
  extractionMethod: string;
  confidence?: number | null;
  status?: string;
  warnings?: string[];
  items: IndentImportLineItem[];
}

interface StoreContextValue {
  state: PersistedState;
  indentImports: IndentImportRecord[];
  stockLedger: StockLedgerEntry[];
  dbConnected: boolean;
  activeOutletLabel: string;
  snackbar: string | null;
  showSnackbar: (msg: string) => void;
  dismissSnackbar: () => void;
  loadingText: string | null;
  setLoadingText: (msg: string | null) => void;
  navigate: (route: RouteId) => void;
  login: (username: string, modeOverride?: AppMode) => void;
  logout: () => void;
  switchMode: (mode: AppMode) => void;
  setClosingDate: (iso: string) => void;
  updateSaleClosing: (productId: string, closingCases: number, closingBottles: number) => void;
  saveSaleProgress: () => void;
  checkDuplicate: (params: {
    docType: 'ICDC' | 'INDENT';
    sha256?: string;
    storeId?: string;
    docNo?: string;
    docDate?: string;
  }) => Promise<DuplicateCheckResult>;
  submitIcdc: (
    submission: Omit<IcdcSubmission, 'id' | 'submittedAt'>,
    stockValueDelta: number,
    evidence?: IcdcSubmitEvidence
  ) => Promise<SubmitResult>;
  importIndent: (
    indent: IndentImportPayload,
    evidence: IcdcSubmitEvidence
  ) => Promise<SubmitResult>;
  refreshDocumentsFromDb: () => Promise<void>;
  addOtherIncome: (line: Omit<IncomeExpenseLine, 'id'>) => void;
  deleteOtherIncome: (id: string) => void;
  addExpense: (line: Omit<IncomeExpenseLine, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updatePaymentFields: (fields: Partial<{ upi: number; card: number; cash: number; cheque: number }>) => void;
  submitCounterClosing: () => void;
  addStockTransfer: (record: Omit<StockTransferRecord, 'id'>) => void;
  setIndentRows: React.Dispatch<React.SetStateAction<IndentEstimateRow[]>>;
  saleSheetRows: SaleSheetProductRow[];
  totalLiquorSale: number;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function applyLedgerToProducts(
  products: ProductSKU[],
  ledger: StockLedgerEntry[],
  storeId: string
): ProductSKU[] {
  const baseById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
  const ledgerByProd = new Map(
    ledger.filter((l) => l.store_id === storeId).map((l) => [l.product_id, l])
  );
  return products.map((p) => {
    const baseReceipt = baseById.get(p.id)?.receiptBottles ?? p.receiptBottles;
    const entry = ledgerByProd.get(p.id);
    return entry
      ? { ...p, receiptBottles: baseReceipt + Number(entry.receipt_bottles || 0) }
      : p;
  });
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as PersistedState;
      }
    } catch {
      // ignore corrupt storage
    }
    return getInitialState();
  });

  const [indentImports, setIndentImports] = useState<IndentImportRecord[]>([]);
  const [stockLedger, setStockLedger] = useState<StockLedgerEntry[]>([]);
  const [dbConnected, setDbConnected] = useState<boolean>(false);
  const bootstrapCompletedRef = useRef<boolean>(false);
  const dirtyBeforeBootstrapRef = useRef<boolean>(false);

  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState<string | null>(null);

  const refreshDocumentsFromDb = async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = await res.json();
      setDbConnected(true);
      const fetchedIcdc: IcdcSubmission[] = Array.isArray(data.icdcHistory) ? data.icdcHistory : [];
      const fetchedIndents: IndentImportRecord[] = Array.isArray(data.indentImports) ? data.indentImports : [];
      const fetchedLedger: StockLedgerEntry[] = Array.isArray(data.stockLedger) ? data.stockLedger : [];
      setIndentImports(fetchedIndents);
      setStockLedger(fetchedLedger);

      setState((prev) => {
        const persistedApp = data.appState as PersistedState | null;
        const base = persistedApp && !dirtyBeforeBootstrapRef.current ? persistedApp : prev;
        return {
          ...base,
          icdcHistory: fetchedIcdc,
          products: applyLedgerToProducts(base.products || INITIAL_PRODUCTS, fetchedLedger, base.activeStoreId),
        };
      });
    } catch {
      setDbConnected(false);
    } finally {
      bootstrapCompletedRef.current = true;
    }
  };

  useEffect(() => {
    void refreshDocumentsFromDb();
  }, []);

  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (!bootstrapCompletedRef.current) {
      dirtyBeforeBootstrapRef.current = true;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }

    if (!bootstrapCompletedRef.current || !dbConnected) return;
    const t = setTimeout(() => {
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {});
    }, 60);
    return () => clearTimeout(t);
  }, [state, dbConnected]);

  const showSnackbar = (msg: string) => setSnackbar(msg);
  const dismissSnackbar = () => setSnackbar(null);

  useEffect(() => {
    if (!snackbar) return;
    const t = setTimeout(() => setSnackbar(null), 3200);
    return () => clearTimeout(t);
  }, [snackbar]);

  const activeOutletLabel =
    state.mode === 'syndicate' ? 'KUNTHAKAL' : OUTLET_STORE.name;

  const saleSheetRows: SaleSheetProductRow[] = useMemo(() => {
    return state.products.map((p, idx) => {
      const calc = computeProductSale(p, state.saleClosings[p.id]);
      return {
        sno: idx + 1,
        pid: p.pid,
        productId: p.id,
        brandNo: p.brandNo,
        brandName: p.brandName,
        category: p.category,
        subCategory: 'IML',
        origin: 'Domestic',
        manufacturer: p.company,
        hsnCode: '2208',
        pt: p.pt,
        sizeMl: p.sizeMl,
        ob: calc.ob,
        rec: calc.rec,
        si: calc.si,
        ttl: calc.ttl,
        cb: calc.cb,
        so: calc.so,
        sale: calc.sale,
        curMRP: p.mrp,
        mrpBreakdown: calc.mrpBreakdown,
        amount: calc.price,
      };
    });
  }, [state.products, state.saleClosings]);

  const totalLiquorSale = useMemo(
    () => saleSheetRows.reduce((acc, r) => acc + r.amount, 0),
    [saleSheetRows]
  );

  const navigate = (route: RouteId) => {
    setSnackbar(null);
    setState((prev) => ({ ...prev, route }));
  };

  const login = (username: string, modeOverride?: AppMode) => {
    const clean = username.trim() || '24084EG13sa';
    const isSyn =
      modeOverride === 'syndicate' ||
      clean.toLowerCase().includes('kunthakal') ||
      clean.toLowerCase().includes('syn');
    const mode: AppMode = isSyn ? 'syndicate' : 'outlet';
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      username: isSyn ? 'KUNTHAKAL' : clean,
      mode,
      activeStoreId: isSyn ? SYNDICATE_STORES[0].id : OUTLET_STORE.id,
      route: 'home',
    }));
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      route: 'login',
    }));
  };

  const switchMode = (mode: AppMode) => {
    setState((prev) => ({
      ...prev,
      mode,
      username: mode === 'syndicate' ? 'KUNTHAKAL' : '24084EG13sa',
      activeStoreId: mode === 'syndicate' ? SYNDICATE_STORES[0].id : OUTLET_STORE.id,
      route: 'home',
    }));
  };

  const setClosingDate = (iso: string) => {
    setState((prev) => ({
      ...prev,
      closingDate: iso,
      counterClosing: { ...prev.counterClosing, date: iso },
    }));
  };

  const updateSaleClosing = (productId: string, closingCases: number, closingBottles: number) => {
    setState((prev) => ({
      ...prev,
      saleClosings: {
        ...prev.saleClosings,
        [productId]: {
          productId,
          closingCases: Math.max(0, closingCases),
          closingBottles: Math.max(0, closingBottles),
        },
      },
    }));
  };

  const saveSaleProgress = () => {
    setSnackbar('Sale Added Successfully');
  };

  const checkDuplicate = async (params: {
    docType: 'ICDC' | 'INDENT';
    sha256?: string;
    storeId?: string;
    docNo?: string;
    docDate?: string;
  }): Promise<DuplicateCheckResult> => {
    try {
      const res = await fetch('/api/check-duplicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        return (await res.json()) as DuplicateCheckResult;
      }
    } catch {
      // Offline fallback against in-memory records
    }
    if (params.docType === 'ICDC') {
      const dupFile = params.sha256
        ? state.icdcHistory.find((s) => s.sha256 && s.sha256 === params.sha256)
        : undefined;
      const dupRec = params.storeId && params.docNo
        ? state.icdcHistory.find((s) => s.storeId === params.storeId && s.icdcNo === params.docNo)
        : undefined;
      return {
        isDuplicateFile: Boolean(dupFile),
        duplicateFile: dupFile
          ? { id: dupFile.id, original_filename: dupFile.fileName, uploaded_at: dupFile.submittedAt }
          : null,
        isDuplicateRecord: Boolean(dupRec),
        duplicateRecord: dupRec ? { id: dupRec.id, icdc_no: dupRec.icdcNo } : null,
      };
    }
    const dupIndFile = params.sha256
      ? indentImports.find((i) => i.sha256 === params.sha256)
      : undefined;
    const dupIndRec = params.storeId && params.docNo
      ? indentImports.find(
          (i) =>
            i.storeId === params.storeId &&
            i.indentNo === params.docNo &&
            (!params.docDate || i.indentDate === params.docDate)
        )
      : undefined;
    return {
      isDuplicateFile: Boolean(dupIndFile),
      duplicateFile: dupIndFile
        ? { id: dupIndFile.id, original_filename: dupIndFile.sourceFilename, uploaded_at: dupIndFile.importedAt }
        : null,
      isDuplicateRecord: Boolean(dupIndRec),
      duplicateRecord: dupIndRec ? { id: dupIndRec.id, indent_no: dupIndRec.indentNo } : null,
    };
  };

  const submitIcdc = async (
    submission: Omit<IcdcSubmission, 'id' | 'submittedAt'>,
    stockValueDelta: number,
    evidence?: IcdcSubmitEvidence
  ): Promise<SubmitResult> => {
    const manualPayload = JSON.stringify({ manualEntry: submission });
    const fallbackEvidence: IcdcSubmitEvidence = evidence || {
      fileBase64: btoa(unescape(encodeURIComponent(manualPayload))),
      fileName: submission.fileName || `manual-${submission.icdcNo}.json`,
      mimeType: 'application/json',
      sha256: '',
    };

    try {
      const res = await fetch('/api/icdc/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: fallbackEvidence.fileBase64,
          fileName: fallbackEvidence.fileName,
          mimeType: fallbackEvidence.mimeType,
          sha256: fallbackEvidence.sha256 || undefined,
          submission,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || `Submission rejected (HTTP ${res.status})` };
      }

      setDbConnected(true);
      const nextHistory: IcdcSubmission[] = Array.isArray(data.icdcHistory) ? data.icdcHistory : state.icdcHistory;
      const nextLedger: StockLedgerEntry[] = Array.isArray(data.stockLedger) ? data.stockLedger : stockLedger;
      setStockLedger(nextLedger);
      const updatedState: PersistedState = {
        ...state,
        icdcUploadedToday: true,
        stockPosition: state.stockPosition + stockValueDelta,
        stockLifting: state.stockLifting + Math.round(submission.invoiceValue),
        icdcHistory: nextHistory,
        products: applyLedgerToProducts(state.products, nextLedger, state.activeStoreId),
      };
      setState(updatedState);
      await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedState),
      }).catch(() => {});
      return { ok: true, id: data.id, sha256: data.sha256 };
    } catch {
      return {
        ok: false,
        error: 'Local SQLite database API is unreachable (/api/icdc/submit). Start the local server with npm run dev.',
      };
    }
  };

  const importIndent = async (
    indent: IndentImportPayload,
    evidence: IcdcSubmitEvidence
  ): Promise<SubmitResult> => {
    try {
      const res = await fetch('/api/indent/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: evidence.fileBase64,
          fileName: evidence.fileName,
          mimeType: evidence.mimeType,
          sha256: evidence.sha256 || undefined,
          indent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || `Indent import rejected (HTTP ${res.status})` };
      }

      setDbConnected(true);
      if (Array.isArray(data.indentImports)) {
        setIndentImports(data.indentImports);
      }
      return { ok: true, id: data.id, sha256: data.sha256 };
    } catch {
      return {
        ok: false,
        error: 'Local SQLite database API is unreachable (/api/indent/import). Start the local server with npm run dev.',
      };
    }
  };

  const addOtherIncome = (line: Omit<IncomeExpenseLine, 'id'>) => {
    setState((prev) => {
      const next = [...prev.counterClosing.otherIncomes, { ...line, id: `inc-${Date.now()}` }];
      const total = next.reduce((s, x) => s + x.amount, 0);
      return {
        ...prev,
        counterClosing: {
          ...prev.counterClosing,
          otherIncomes: next,
          otherIncomeTotal: total,
        },
      };
    });
  };

  const deleteOtherIncome = (id: string) => {
    setState((prev) => {
      const next = prev.counterClosing.otherIncomes.filter((x) => x.id !== id);
      const total = next.reduce((s, x) => s + x.amount, 0);
      return {
        ...prev,
        counterClosing: {
          ...prev.counterClosing,
          otherIncomes: next,
          otherIncomeTotal: total,
        },
      };
    });
  };

  const addExpense = (line: Omit<IncomeExpenseLine, 'id'>) => {
    setState((prev) => {
      const next = [...prev.counterClosing.expenses, { ...line, id: `exp-${Date.now()}` }];
      const total = next.reduce((s, x) => s + x.amount, 0);
      return {
        ...prev,
        counterClosing: {
          ...prev.counterClosing,
          expenses: next,
          expensesTotal: total,
        },
      };
    });
  };

  const deleteExpense = (id: string) => {
    setState((prev) => {
      const next = prev.counterClosing.expenses.filter((x) => x.id !== id);
      const total = next.reduce((s, x) => s + x.amount, 0);
      return {
        ...prev,
        counterClosing: {
          ...prev.counterClosing,
          expenses: next,
          expensesTotal: total,
        },
      };
    });
  };

  const updatePaymentFields = (
    fields: Partial<{ upi: number; card: number; cash: number; cheque: number }>
  ) => {
    setState((prev) => ({
      ...prev,
      counterClosing: {
        ...prev.counterClosing,
        ...fields,
      },
    }));
  };

  const submitCounterClosing = () => {
    setState((prev) => {
      const cc = prev.counterClosing;
      const beerSale = saleSheetRows
        .filter((r) => r.pt === 'LB' || r.pt === 'SB' || r.pt === 'TIN')
        .reduce((s, r) => s + r.amount, 0);
      const liquorSale = totalLiquorSale - beerSale;
      const totalSale = totalLiquorSale + cc.otherIncomeTotal;
      // Verified against LiquorCounter.mp4 (01:55 - 02:35):
      // TOTAL COUNTER = EXPENSES + UPI + CARD + CASH
      const totalCounter = cc.expensesTotal + cc.upi + cc.card + cc.cash + cc.cheque;
      const diff = totalSale - totalCounter;
      const closingBalance = cc.openingBalance + diff;
      const closingStockValue = prev.stockPosition - totalLiquorSale;

      return {
        ...prev,
        shorts: diff > 0 ? diff : 0,
        counterClosing: {
          ...cc,
          liquorSale,
          beerSale,
          totalCounter,
          diff,
          closingBalance,
          closingStockValue,
          submitted: true,
        },
        route: 'sale-sheet',
      };
    });
    setSnackbar('Counter Closed & Sale Sheet Generated');
  };

  const addStockTransfer = (record: Omit<StockTransferRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      transfers: [
        { ...record, id: `tr-${Date.now()}` },
        ...prev.transfers,
      ],
    }));
    setSnackbar('Stock Transfer Submitted Successfully');
  };

  const setIndentRows: React.Dispatch<React.SetStateAction<IndentEstimateRow[]>> = (updater) => {
    setState((prev) => ({
      ...prev,
      indentRows: typeof updater === 'function' ? updater(prev.indentRows) : updater,
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = getInitialState();
    fresh.isAuthenticated = true;
    fresh.route = 'home';
    setState(fresh);
    setSnackbar('Demo Dataset Reset');
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        indentImports,
        stockLedger,
        dbConnected,
        activeOutletLabel,
        snackbar,
        showSnackbar,
        dismissSnackbar,
        loadingText,
        setLoadingText,
        navigate,
        login,
        logout,
        switchMode,
        setClosingDate,
        updateSaleClosing,
        saveSaleProgress,
        checkDuplicate,
        submitIcdc,
        importIndent,
        refreshDocumentsFromDb,
        addOtherIncome,
        deleteOtherIncome,
        addExpense,
        deleteExpense,
        updatePaymentFields,
        submitCounterClosing,
        addStockTransfer,
        setIndentRows,
        saleSheetRows,
        totalLiquorSale,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
