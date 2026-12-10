export type AppMode = 'outlet' | 'syndicate';

export type RouteId =
  | 'login'
  | 'home'
  | 'legacy-dashboard'
  | 'upload-icdc'
  | 'add-icdc'
  | 'stock-transfer'
  | 'outside-return'
  | 'sale-entry'
  | 'web-entry'
  | 'edit-sale'
  | 'add-category'
  | 'admin-entries'
  | 'sale-sheet'
  | 'stock-position'
  | 'sale-report'
  | 'indent-estimate'
  | 'profit-loss'
  | 'expense-report'
  | 'tags-report'
  | 'stock-lifting'
  | 'purchase-report'
  | 'purchase-details'
  | 'transfer-details'
  | 'transfer-report'
  | 'shorts-report'
  | 'mobile-home'
  | 'mobile-sale-report'
  | 'mobile-discount'
  | 'retail-info'
  | 'product-list'
  | 'credits-ledger';

export type PackType = '2L' | '1L' | 'Q' | 'P' | 'N' | 'D' | 'TIN' | 'LB' | 'SB';

export interface MrpBatch {
  mrp: number;
  bottles: number;
}

export interface ProductSKU {
  id: string;
  pid: number;
  brandNo: string;
  brandName: string;
  company: string;
  category: 'WHISKY' | 'BRANDY' | 'RUM' | 'VODKA' | 'GIN' | 'BEER' | 'WINE';
  pt: PackType;
  packQty: number; // bottles per case (e.g. 12 for 750ml, 24 for 375ml, 48 for 180ml)
  sizeMl: string; // e.g. '750 ml'
  mrp: number;
  unitRatePerCase: number;
  unitRatePerBottle: number;
  openingBottles: number; // OB
  receiptBottles: number; // REC
  stockInBottles: number; // SI
  stockOutBottles: number; // SO
  batches?: MrpBatch[];
}

export interface IcdcLineItem {
  id: string;
  checked: boolean;
  brandNo: string;
  brandName: string;
  packQty: number;
  sizeMl: string;
  pt: PackType;
  mrp: number;
  cases: number;
  bottles: number;
  caseRate: number;
  btlRate: number;
  total: number;
}

export interface IcdcSubmission {
  id: string;
  storeId: string;
  storeName: string;
  invoiceDate: string; // YYYY-MM-DD
  icdcNo: string;
  fileName: string;
  challanRef: string;
  challanAmount: number;
  issuePrice: number;
  cess: number;
  addPrevFee: number;
  addRet: number;
  tcs: number;
  invoiceValue: number;
  items: IcdcLineItem[];
  submittedAt: string;
}

export interface SaleClosingEntry {
  productId: string;
  closingCases: number;
  closingBottles: number;
}

export interface IncomeExpenseLine {
  id: string;
  date: string;
  category: string;
  amount: number;
  comment: string;
}

export interface CounterClosingRecord {
  date: string;
  storeId: string;
  liquorSale: number;
  beerSale: number;
  retailSale: number;
  otherIncomeTotal: number;
  otherIncomes: IncomeExpenseLine[];
  expensesTotal: number;
  expenses: IncomeExpenseLine[];
  upi: number;
  card: number;
  cash: number;
  cheque: number;
  totalCounter: number;
  diff: number; // positive = SHORT, negative = Excess
  openingBalance: number;
  closingBalance: number;
  closingStockValue: number;
  submitted: boolean;
}

export interface SaleSheetProductRow {
  sno: number;
  pid: number;
  productId: string;
  brandNo: string;
  brandName: string;
  category: string;
  subCategory: string;
  origin: string;
  manufacturer: string;
  hsnCode: string;
  pt: PackType;
  sizeMl: string;
  ob: number;
  rec: number;
  si: number;
  ttl: number;
  cb: number;
  so: number;
  sale: number;
  curMRP: number;
  mrpBreakdown: string;
  amount: number;
}

export interface StoreInfo {
  id: string;
  code: string;
  name: string;
  city: string;
  label: string; // e.g. 'Janapriya Wines - 24084EG13'
}

export interface StockTransferRow {
  id: string;
  productId: string;
  brandNo: string;
  brandName: string;
  sizeLabel: string;
  mrp: number;
  curStkDisplay: string;
  traCases: number;
  traBtls: number;
  btlRate: number;
  total: number;
}

export interface StockTransferRecord {
  id: string;
  fromStoreId: string;
  fromStoreName: string;
  toStoreId: string;
  toStoreName: string;
  date: string;
  rows: StockTransferRow[];
  turnoverTax: number;
  tcs: number;
  mrpRoundOff: number;
  specialCess: number;
  totalAmount: number;
}

export interface IndentEstimateRow {
  id: string;
  selected: boolean;
  company: string;
  brandName: string;
  brandNo: string;
  caseRate: number;
  sold30Days: number;
  inHouseStock: number;
  commitment: number;
  liftedCase: number;
  pending: number;
  indentCase: number;
  packs: Record<PackType, number>;
}
