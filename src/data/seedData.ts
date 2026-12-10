import {
  IcdcLineItem,
  IndentEstimateRow,
  ProductSKU,
  StoreInfo,
} from './types';

export const OUTLET_STORE: StoreInfo = {
  id: '24084EG13',
  code: '24084EG13',
  name: 'Janapriya Wines',
  city: 'RAJAHMUNDRY',
  label: 'Janapriya Wines - 24084EG13',
};

export const SYNDICATE_STORES: StoreInfo[] = [
  { id: '24074082', code: '24074082', name: 'S V Wines', city: 'KUNTHAKAL', label: 'S V Wines - 24074082' },
  { id: '24074084', code: '24074084', name: 'Bhavani Wines', city: 'KUNTHAKAL', label: 'Bhavani Wines - 24074084' },
  { id: '24074085', code: '24074085', name: 'SV WINES', city: 'KUNTHAKAL', label: 'SV WINES - 24074085' },
  { id: '24074086', code: '24074086', name: 'S V wines', city: 'KUNTHAKAL', label: 'S V wines - 24074086' },
  { id: '24074079', code: '24074079', name: 'Keerthi wines', city: 'KUNTHAKAL', label: 'Keerthi wines - 24074079' },
  { id: '24074080', code: '24074080', name: 'Ambica Wines', city: 'KUNTHAKAL', label: 'Ambica Wines - 24074080' },
  { id: '24074081', code: '24074081', name: 'Bhavani Wines (II)', city: 'KUNTHAKAL', label: 'Bhavani Wines - 24074081' },
  { id: '24074083', code: '24074083', name: 'Abhishek Wines', city: 'KUNTHAKAL', label: 'Abhishek Wines - 24074083' },
];

export const INITIAL_KPI = {
  stockPosition: 35055080,
  stockLifting: 31606432,
  shorts: 0,
};

export const SAMPLE_ICDC_FILENAME = 'ICDC - 24084EG13_15-02-25_Janapriya Wines.pdf';

export const SAMPLE_ICDC_BATCH = {
  storeId: '24084EG13',
  storeName: 'Janapriya Wines - 24084EG13',
  invoiceDate: '2026-02-15',
  icdcNo: 'ICDC08425046134833',
  challanRef: '80209055472024',
  challanAmount: 334720,
  issuePrice: 272950.0,
  cess: 1797.69,
  addPrevFee: 6286.8,
  addRet: 50533.0,
  tcs: 3316,
  invoiceValue: 334883.49,
  stockPositionDelta: 353280, // brings 3,50,55,080 -> 3,54,08,360 exactly as shown at 00:14
  items: [
    { id: 'icdc-1', checked: true, brandNo: '1138', brandName: "SEAGRAM'S ROYAL STAG CLASSIC WHISKY", packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 930, cases: 2, bottles: 0, caseRate: 7818, btlRate: 651.5, total: 15636 },
    { id: 'icdc-2', checked: true, brandNo: '1138', brandName: "SEAGRAM'S ROYAL STAG CLASSIC WHISKY", packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 240, cases: 3, bottles: 0, caseRate: 8130, btlRate: 169.38, total: 24390 },
    { id: 'icdc-3', checked: true, brandNo: '1201', brandName: 'ROYAL CHALLENGE SELECT GOLD WHIKSY', packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 930, cases: 2, bottles: 0, caseRate: 7814, btlRate: 651.17, total: 15628 },
    { id: 'icdc-4', checked: true, brandNo: '1221', brandName: 'KERALA MALTED FINE WHISKY', packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 99, cases: 10, bottles: 0, caseRate: 3378, btlRate: 70.38, total: 33780 },
    { id: 'icdc-5', checked: true, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 720, cases: 1, bottles: 0, caseRate: 5951, btlRate: 495.92, total: 5951 },
    { id: 'icdc-6', checked: true, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", packQty: 24, sizeMl: '375 ml', pt: 'P', mrp: 370, cases: 2, bottles: 0, caseRate: 6286, btlRate: 261.92, total: 12572 },
    { id: 'icdc-7', checked: true, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 190, cases: 5, bottles: 0, caseRate: 6455, btlRate: 134.48, total: 32275 },
    { id: 'icdc-8', checked: true, brandNo: '0976', brandName: 'AC BLACK CLASSIC WHISKY', packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 590, cases: 1, bottles: 0, caseRate: 4893, btlRate: 407.75, total: 4893 },
    { id: 'icdc-9', checked: true, brandNo: '0976', brandName: 'AC BLACK CLASSIC WHISKY', packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 160, cases: 3, bottles: 0, caseRate: 5469, btlRate: 113.94, total: 16407 },
    { id: 'icdc-10', checked: true, brandNo: '1177', brandName: "SEAGRAM'S IMPERIAL BLUE SELECT GRAIN WHISKY", packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 190, cases: 4, bottles: 0, caseRate: 6455, btlRate: 134.48, total: 25820 },
    { id: 'icdc-11', checked: true, brandNo: '1109', brandName: 'TI MANSION HOUSE RAREST SPIRIT FRENCH BRANDY', packQty: 48, sizeMl: '180 ml', pt: 'N', mrp: 200, cases: 5, bottles: 0, caseRate: 6839, btlRate: 142.48, total: 34195 },
    { id: 'icdc-12', checked: true, brandNo: '1140', brandName: "SEAGRAM'S 100 PIPERS EXQUISITE BLENDED SCOTCH WHISKY", packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 2410, cases: 2, bottles: 0, caseRate: 22006, btlRate: 1833.83, total: 44012 },
    { id: 'icdc-13', checked: true, brandNo: '5121', brandName: 'CARLSBERG PREMIUM SMOOTH MILD DANISH BEER', packQty: 12, sizeMl: '650 ml', pt: 'LB', mrp: 260, cases: 1, bottles: 0, caseRate: 2475, btlRate: 206.25, total: 2475 },
    { id: 'icdc-14', checked: true, brandNo: '0781', brandName: 'ROYAL PALACE VSOP BRANDY', packQty: 12, sizeMl: '750 ml', pt: 'Q', mrp: 590, cases: 1, bottles: 0, caseRate: 4916, btlRate: 409.67, total: 4916 },
  ] as IcdcLineItem[],
};

export const INITIAL_PRODUCTS: ProductSKU[] = [
  { id: 'p-1', pid: 1280, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", company: 'USL Diageo', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 720, unitRatePerCase: 5951, unitRatePerBottle: 495.92, openingBottles: 0, receiptBottles: 1056, stockInBottles: 0, stockOutBottles: 0 },
  {
    id: 'p-2', pid: 1279, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", company: 'USL Diageo', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 360, unitRatePerCase: 6286, unitRatePerBottle: 261.92, openingBottles: 0, receiptBottles: 1992, stockInBottles: 0, stockOutBottles: 0,
    batches: [{ mrp: 360, bottles: 1944 }, { mrp: 370, bottles: 48 }],
  },
  { id: 'p-3', pid: 1278, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", company: 'USL Diageo', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 190, unitRatePerCase: 6455, unitRatePerBottle: 134.48, openingBottles: 0, receiptBottles: 14256, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-4', pid: 189, brandNo: '1039', brandName: 'Aristocrat Premium Superior Whisky', company: 'Jagatjit', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 190, unitRatePerCase: 6455, unitRatePerBottle: 134.48, openingBottles: 0, receiptBottles: 240, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-5', pid: 171, brandNo: '1039', brandName: 'Aristocrat Premium Superior Whisky', company: 'Jagatjit', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 370, unitRatePerCase: 6286, unitRatePerBottle: 261.92, openingBottles: 0, receiptBottles: 24, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-6', pid: 177, brandNo: '1039', brandName: 'Aristocrat Premium Superior Whisky', company: 'Jagatjit', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 720, unitRatePerCase: 5951, unitRatePerBottle: 495.92, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-7', pid: 1237, brandNo: '1177', brandName: "SEAGRAM'S IMPERIAL BLUE SELECT GRAIN WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 190, unitRatePerCase: 6455, unitRatePerBottle: 134.48, openingBottles: 0, receiptBottles: 7199, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-8', pid: 1239, brandNo: '1177', brandName: "SEAGRAM'S IMPERIAL BLUE SELECT GRAIN WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 720, unitRatePerCase: 5951, unitRatePerBottle: 495.92, openingBottles: 0, receiptBottles: 312, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-9', pid: 1238, brandNo: '1177', brandName: "SEAGRAM'S IMPERIAL BLUE SELECT GRAIN WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 370, unitRatePerCase: 6286, unitRatePerBottle: 261.92, openingBottles: 0, receiptBottles: 1103, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-10', pid: 248, brandNo: '1109', brandName: 'TI MANSION HOUSE RAREST SPIRIT FRENCH BRANDY', company: 'Tilaknagar', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 200, unitRatePerCase: 6839, unitRatePerBottle: 142.48, openingBottles: 0, receiptBottles: 8348, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-11', pid: 265, brandNo: '1109', brandName: 'TI MANSION HOUSE RAREST SPIRIT FRENCH BRANDY', company: 'Tilaknagar', category: 'BRANDY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 770, unitRatePerCase: 6341, unitRatePerBottle: 528.42, openingBottles: 0, receiptBottles: 588, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-12', pid: 249, brandNo: '1109', brandName: 'TI MANSION HOUSE RAREST SPIRIT FRENCH BRANDY', company: 'Tilaknagar', category: 'BRANDY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 400, unitRatePerCase: 6600, unitRatePerBottle: 275.00, openingBottles: 0, receiptBottles: 1320, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-13', pid: 968, brandNo: '1138', brandName: "SEAGRAM'S ROYAL STAG CLASSIC WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 930, unitRatePerCase: 7818, unitRatePerBottle: 651.50, openingBottles: 0, receiptBottles: 324, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-14', pid: 965, brandNo: '1138', brandName: "SEAGRAM'S ROYAL STAG CLASSIC WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 240, unitRatePerCase: 8130, unitRatePerBottle: 169.38, openingBottles: 0, receiptBottles: 3024, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-15', pid: 972, brandNo: '1139', brandName: "SEAGRAM'S ROYAL STAG BARREL SELECT WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 1410, unitRatePerCase: 12499, unitRatePerBottle: 1041.58, openingBottles: 0, receiptBottles: 216, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-16', pid: 971, brandNo: '1139', brandName: "SEAGRAM'S ROYAL STAG BARREL SELECT WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 710, unitRatePerCase: 12626, unitRatePerBottle: 526.08, openingBottles: 0, receiptBottles: 264, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-17', pid: 969, brandNo: '1139', brandName: "SEAGRAM'S ROYAL STAG BARREL SELECT WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 370, unitRatePerCase: 12966, unitRatePerBottle: 270.13, openingBottles: 0, receiptBottles: 672, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-18', pid: 95, brandNo: '1061', brandName: 'OLD TAVERN DELUXE WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5469, unitRatePerBottle: 113.94, openingBottles: 0, receiptBottles: 1056, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-19', pid: 106, brandNo: '0386', brandName: 'HAYWARD FINE WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4773, unitRatePerBottle: 99.44, openingBottles: 0, receiptBottles: 816, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-20', pid: 98, brandNo: '1062', brandName: 'HONEY BEE BRANDY', company: 'USL Diageo', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5469, unitRatePerBottle: 113.94, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-21', pid: 1053, brandNo: '1037', brandName: 'ANDHRA GOLD FINE WHISKY', company: 'CHEEP', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4689, unitRatePerBottle: 97.69, openingBottles: 0, receiptBottles: 432, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-22', pid: 1097, brandNo: '1036', brandName: '9 SEA HORSES SELECT WHISKY', company: 'CHEEP', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4686, unitRatePerBottle: 97.63, openingBottles: 0, receiptBottles: 96, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-23', pid: 1020, brandNo: '1114', brandName: 'MANJEERA BLUE PREMIUM DELUXE WHISKY', company: 'CHEEP', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4686, unitRatePerBottle: 97.63, openingBottles: 0, receiptBottles: 18768, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-24', pid: 1155, brandNo: '1044', brandName: 'OFFICERS CHOICE ELEGANT WHISKY', company: 'Allied Blenders', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5362, unitRatePerBottle: 111.71, openingBottles: 0, receiptBottles: 8352, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-25', pid: 1156, brandNo: '1044', brandName: 'OFFICERS CHOICE ELEGANT WHISKY', company: 'Allied Blenders', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 580, unitRatePerCase: 4810, unitRatePerBottle: 400.83, openingBottles: 0, receiptBottles: 204, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-26', pid: 1157, brandNo: '1044', brandName: 'OFFICERS CHOICE ELEGANT WHISKY', company: 'Allied Blenders', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 300, unitRatePerCase: 4980, unitRatePerBottle: 207.50, openingBottles: 0, receiptBottles: 408, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-27', pid: 1158, brandNo: '1041', brandName: 'HYDERABAD BLUE RESERVE WHISKY', company: 'CHEEP', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5362, unitRatePerBottle: 111.71, openingBottles: 0, receiptBottles: 1440, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-28', pid: 1159, brandNo: '0976', brandName: 'AC BLACK CLASSIC WHISKY', company: 'Allied Blenders', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5469, unitRatePerBottle: 113.94, openingBottles: 0, receiptBottles: 9600, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-29', pid: 1160, brandNo: '0536', brandName: 'WHYTEHALL RARE PREMIUM BRANDY', company: 'Tilaknagar', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5469, unitRatePerBottle: 113.94, openingBottles: 0, receiptBottles: 2688, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-30', pid: 1161, brandNo: '1007', brandName: "GRAYSON'S KINGSWELL SELECT INDIAN BRANDY", company: 'CHEEP', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 160, unitRatePerCase: 5469, unitRatePerBottle: 113.94, openingBottles: 0, receiptBottles: 2112, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-31', pid: 1162, brandNo: '0781', brandName: 'ROYAL PALACE VSOP BRANDY', company: 'CHEEP', category: 'BRANDY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 590, unitRatePerCase: 4893, unitRatePerBottle: 407.75, openingBottles: 0, receiptBottles: 108, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-32', pid: 1163, brandNo: '1201', brandName: 'ROYAL CHALLENGE SELECT GOLD WHIKSY', company: 'USL Diageo', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 240, unitRatePerCase: 8130, unitRatePerBottle: 169.38, openingBottles: 0, receiptBottles: 1728, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-33', pid: 1164, brandNo: '1201', brandName: 'ROYAL CHALLENGE SELECT GOLD WHIKSY', company: 'USL Diageo', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 930, unitRatePerCase: 7814, unitRatePerBottle: 651.17, openingBottles: 0, receiptBottles: 240, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-34', pid: 1165, brandNo: '1140', brandName: "SEAGRAM'S 100 PIPERS EXQUISITE BLENDED SCOTCH WHISKY", company: 'Pernod Seagrams', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 2410, unitRatePerCase: 22006, unitRatePerBottle: 1833.83, openingBottles: 0, receiptBottles: 60, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-35', pid: 1166, brandNo: '0239', brandName: "Teacher's Highland Cream Blended Scotch Whisky", company: 'Beam Suntory', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 2410, unitRatePerCase: 22006, unitRatePerBottle: 1833.83, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-36', pid: 1167, brandNo: '0239', brandName: "Teacher's Highland Cream Blended Scotch Whisky", company: 'Beam Suntory', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 1290, unitRatePerCase: 21500, unitRatePerBottle: 895.83, openingBottles: 0, receiptBottles: 72, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-37', pid: 1168, brandNo: '0235', brandName: "Teacher's 50 Blended Scotch Whisky", company: 'Beam Suntory', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 2810, unitRatePerCase: 25400, unitRatePerBottle: 2116.67, openingBottles: 0, receiptBottles: 24, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-38', pid: 1169, brandNo: '1214', brandName: 'SHOT WHISKY', company: 'SPY', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 99, unitRatePerCase: 3378, unitRatePerBottle: 70.38, openingBottles: 0, receiptBottles: 17376, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-39', pid: 1170, brandNo: '1216', brandName: 'TROPICANA VSOP BRANDY', company: 'SPY', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 99, unitRatePerCase: 3378, unitRatePerBottle: 70.38, openingBottles: 0, receiptBottles: 3120, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-40', pid: 1171, brandNo: '3011', brandName: 'KYRA PREMIUM RED WINE', company: 'Fratelli', category: 'WINE', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 820, unitRatePerCase: 6850, unitRatePerBottle: 570.83, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-41', pid: 1172, brandNo: '1031', brandName: 'BDH EPIC RESERVE CLASSIC WHISKY', company: 'Prayag', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4686, unitRatePerBottle: 97.63, openingBottles: 0, receiptBottles: 240, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-42', pid: 1173, brandNo: '1047', brandName: 'OLD TIMER BLUE CLASSIC WHISKY', company: 'Others', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4686, unitRatePerBottle: 97.63, openingBottles: 0, receiptBottles: 240, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-43', pid: 1174, brandNo: '1150', brandName: 'ROYAL STREET FINE GRAIN WHISKY', company: 'Radico', category: 'WHISKY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 140, unitRatePerCase: 4686, unitRatePerBottle: 97.63, openingBottles: 0, receiptBottles: 240, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-44', pid: 1175, brandNo: '1199', brandName: "MCDOWELL'S NO.1 LUXURY SUPREME WHISKY", company: 'USL Diageo', category: 'WHISKY', pt: '1L', packQty: 9, sizeMl: '1000ml', mrp: 940, unitRatePerCase: 7050, unitRatePerBottle: 783.33, openingBottles: 0, receiptBottles: 54, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-45', pid: 1176, brandNo: '5121', brandName: 'CARLSBERG PREMIUM SMOOTH MILD DANISH BEER', company: 'Carlsberg', category: 'BEER', pt: 'LB', packQty: 12, sizeMl: '650ml', mrp: 260, unitRatePerCase: 2475, unitRatePerBottle: 206.25, openingBottles: 0, receiptBottles: 168, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-46', pid: 1177, brandNo: '1182', brandName: 'BLACK DOG CENTENARY BLACK RESERVE AGED & RARE BLENDED SCOTCH WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 1320, unitRatePerCase: 22400, unitRatePerBottle: 933.33, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-47', pid: 1178, brandNo: '1183', brandName: 'BLACK DOG TRIPLE GOLD RESERVE BLENDED SCOTCH WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 1930, unitRatePerCase: 32600, unitRatePerBottle: 1358.33, openingBottles: 0, receiptBottles: 24, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-48', pid: 1179, brandNo: '1151', brandName: 'MAGIC MOMENTS REMIX GREEN APPLE PREMIUM FLAVOURED VODKA', company: 'Radico', category: 'VODKA', pt: 'P', packQty: 24, sizeMl: '375ml', mrp: 450, unitRatePerCase: 7500, unitRatePerBottle: 312.50, openingBottles: 0, receiptBottles: 192, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-49', pid: 1180, brandNo: '1183', brandName: 'BLACK DOG TRIPLE GOLD RESERVE BLENDED SCOTCH WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 3730, unitRatePerCase: 32400, unitRatePerBottle: 2700.00, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-50', pid: 1181, brandNo: '1182', brandName: 'BLACK DOG CENTENARY BLACK RESERVE AGED & RARE BLENDED SCOTCH WHISKY', company: 'USL Diageo', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 2560, unitRatePerCase: 22100, unitRatePerBottle: 1841.67, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-51', pid: 1182, brandNo: '1241', brandName: 'ST REMY VSOP FRENCH BRANDY FRANCAIS', company: 'Others', category: 'BRANDY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 3560, unitRatePerCase: 31500, unitRatePerBottle: 2625.00, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-52', pid: 1183, brandNo: '1234', brandName: 'M2 MAGIC MOMENTS VERVE LEMON LUSH PREMIUM FLAVOURED VODKA', company: 'Radico', category: 'VODKA', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 1150, unitRatePerCase: 9800, unitRatePerBottle: 816.67, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-53', pid: 1184, brandNo: '9582', brandName: 'CUTTY SARK BLENDED SCOTCH WHISKY', company: 'Others', category: 'WHISKY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 2510, unitRatePerCase: 22100, unitRatePerBottle: 1841.67, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-54', pid: 1185, brandNo: '1230', brandName: 'MORPHEUS BLUE XO PREMIUM BRANDY', company: 'Radico', category: 'BRANDY', pt: 'N', packQty: 48, sizeMl: '180ml', mrp: 350, unitRatePerCase: 12100, unitRatePerBottle: 252.08, openingBottles: 0, receiptBottles: 48, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-55', pid: 1186, brandNo: '1230', brandName: 'MORPHEUS BLUE XO PREMIUM BRANDY', company: 'Radico', category: 'BRANDY', pt: 'Q', packQty: 12, sizeMl: '750ml', mrp: 1340, unitRatePerCase: 11600, unitRatePerBottle: 966.67, openingBottles: 0, receiptBottles: 12, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-56', pid: 1187, brandNo: '5116', brandName: 'KINGFISHER PLATINUM LAGER BEER', company: 'Kingfisher', category: 'BEER', pt: 'LB', packQty: 12, sizeMl: '650ml', mrp: 180, unitRatePerCase: 1712, unitRatePerBottle: 142.67, openingBottles: 0, receiptBottles: 348, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-57', pid: 1188, brandNo: '5119', brandName: 'KINGFISHER SPLENDID STRONG BEER', company: 'Kingfisher', category: 'BEER', pt: 'LB', packQty: 12, sizeMl: '650ml', mrp: 200, unitRatePerCase: 1890, unitRatePerBottle: 157.50, openingBottles: 0, receiptBottles: 4032, stockInBottles: 0, stockOutBottles: 0 },
  { id: 'p-58', pid: 1189, brandNo: '5122', brandName: 'BUDWEISER PREMIUM KING OF BEERS', company: 'AB InBev', category: 'BEER', pt: 'LB', packQty: 12, sizeMl: '650ml', mrp: 240, unitRatePerCase: 2290, unitRatePerBottle: 190.83, openingBottles: 0, receiptBottles: 1200, stockInBottles: 0, stockOutBottles: 0 },
];

export const TRANSFER_SOURCE_STOCK: Record<string, Array<{
  productId: string;
  brandNo: string;
  brandName: string;
  sizeLabel: string;
  packQty: number;
  mrp: number;
  cases: number;
  bottles: number;
  btlRate: number;
}>> = {
  '24074082': [
    { productId: 'tr-1', brandNo: '1216', brandName: 'TROPICANA VSOP BRANDY', sizeLabel: '48 | 180 ml', packQty: 48, mrp: 99, cases: 1, bottles: 0, btlRate: 70.38 },
    { productId: 'tr-2', brandNo: '0959', brandName: "SIRI'S CLASSIC RED VSOP BRANDY", sizeLabel: '48 | 180 ml', packQty: 48, mrp: 140, cases: 4, bottles: 12, btlRate: 97.63 },
    { productId: 'tr-3', brandNo: '0860', brandName: 'ROYAL ARMS PREMIUM FRENCH BRANDY', sizeLabel: '48 | 180 ml', packQty: 48, mrp: 160, cases: 6, bottles: 0, btlRate: 113.94 },
    { productId: 'tr-4', brandNo: '1007', brandName: "GRAYSON'S KINGSWELL SELECT INDIAN BRANDY", sizeLabel: '12 | 750 ml', packQty: 12, mrp: 590, cases: 3, bottles: 4, btlRate: 407.75 },
    { productId: 'tr-5', brandNo: '1095', brandName: "OFFICER'S CHOICE FINEST BRANDY", sizeLabel: '48 | 180 ml', packQty: 48, mrp: 160, cases: 10, bottles: 24, btlRate: 111.71 },
  ],
};

export interface MultiOutletCompanyRow {
  product: string;
  byStore: Record<string, { cases: number; amount: number; cont: number }>;
}

export const MULTI_OUTLET_REPORT_DATA: {
  rows: MultiOutletCompanyRow[];
  storeTotals: Record<string, { saleAmount: number; totalCounter: number; shortExcess: number }>;
} = {
  rows: [
    { product: 'Tilaknagar', byStore: { '24074082': { cases: 65, amount: 612580, cont: 16.41 }, '24074084': { cases: 71, amount: 677370, cont: 18.15 }, '24074085': { cases: 105, amount: 985980, cont: 26.42 }, '24074086': { cases: 66, amount: 618500, cont: 16.57 }, '24074083': { cases: 87, amount: 839100, cont: 22.45 } } },
    { product: 'Radico', byStore: { '24074082': { cases: 119, amount: 759930, cont: 20.99 }, '24074084': { cases: 110, amount: 701750, cont: 19.39 }, '24074085': { cases: 115, amount: 705970, cont: 19.50 }, '24074086': { cases: 78, amount: 481150, cont: 13.29 }, '24074083': { cases: 154, amount: 970950, cont: 26.82 } } },
    { product: 'CHEEP', byStore: { '24074082': { cases: 101, amount: 483800, cont: 15.13 }, '24074084': { cases: 103, amount: 494290, cont: 15.45 }, '24074085': { cases: 159, amount: 761800, cont: 23.82 }, '24074086': { cases: 103, amount: 493350, cont: 15.42 }, '24074083': { cases: 201, amount: 965205, cont: 30.18 } } },
    { product: 'USL Diaegio', byStore: { '24074082': { cases: 38, amount: 302385, cont: 19.52 }, '24074084': { cases: 34, amount: 307750, cont: 19.87 }, '24074085': { cases: 53, amount: 410420, cont: 26.50 }, '24074086': { cases: 22, amount: 176425, cont: 11.39 }, '24074083': { cases: 38, amount: 351980, cont: 22.72 } } },
    { product: 'Kingfisher', byStore: { '24074082': { cases: 116, amount: 284130, cont: 22.10 }, '24074084': { cases: 101, amount: 250260, cont: 19.47 }, '24074085': { cases: 100, amount: 246340, cont: 19.16 }, '24074086': { cases: 73, amount: 181010, cont: 14.08 }, '24074083': { cases: 130, amount: 323890, cont: 25.19 } } },
    { product: 'S Blue', byStore: { '24074082': { cases: 52, amount: 286660, cont: 29.98 }, '24074084': { cases: 23, amount: 127210, cont: 13.30 }, '24074085': { cases: 60, amount: 325760, cont: 34.06 }, '24074086': { cases: 6, amount: 27860, cont: 2.91 }, '24074083': { cases: 32, amount: 188800, cont: 19.74 } } },
    { product: 'All Seasons', byStore: { '24074082': { cases: 18, amount: 132220, cont: 14.56 }, '24074084': { cases: 21, amount: 149710, cont: 16.49 }, '24074085': { cases: 42, amount: 308950, cont: 34.02 }, '24074086': { cases: 32, amount: 229110, cont: 25.23 }, '24074083': { cases: 11, amount: 88110, cont: 9.70 } } },
    { product: 'Pernod Seagrams', byStore: { '24074082': { cases: 13, amount: 140325, cont: 20.47 }, '24074084': { cases: 17, amount: 199835, cont: 29.16 }, '24074085': { cases: 10, amount: 94380, cont: 13.77 }, '24074086': { cases: 10, amount: 91855, cont: 13.40 }, '24074083': { cases: 14, amount: 158960, cont: 23.19 } } },
    { product: 'Sentini', byStore: { '24074082': { cases: 9, amount: 64670, cont: 10.07 }, '24074084': { cases: 12, amount: 87040, cont: 13.55 }, '24074085': { cases: 50, amount: 358770, cont: 55.85 }, '24074086': { cases: 10, amount: 70470, cont: 10.97 }, '24074083': { cases: 8, amount: 61420, cont: 9.56 } } },
    { product: 'SPY', byStore: { '24074082': { cases: 24, amount: 146760, cont: 28.58 }, '24074084': { cases: 9, amount: 52070, cont: 10.14 }, '24074085': { cases: 24, amount: 149330, cont: 29.08 }, '24074086': { cases: 7, amount: 43250, cont: 8.42 }, '24074083': { cases: 17, amount: 122150, cont: 23.78 } } },
    { product: 'Block Buster', byStore: { '24074082': { cases: 17, amount: 40430, cont: 13.78 }, '24074084': { cases: 35, amount: 90360, cont: 30.79 }, '24074085': { cases: 20, amount: 49600, cont: 16.90 }, '24074086': { cases: 29, amount: 64100, cont: 21.84 }, '24074083': { cases: 20, amount: 49000, cont: 16.70 } } },
    { product: 'Prayag', byStore: { '24074082': { cases: 8, amount: 58840, cont: 20.96 }, '24074084': { cases: 9, amount: 60800, cont: 21.66 }, '24074085': { cases: 2, amount: 8550, cont: 3.05 }, '24074086': { cases: 13, amount: 89690, cont: 31.95 }, '24074083': { cases: 7, amount: 62880, cont: 22.40 } } },
    { product: 'AB InBev', byStore: { '24074082': { cases: 16, amount: 59090, cont: 26.67 }, '24074084': { cases: 15, amount: 57330, cont: 25.88 }, '24074085': { cases: 5, amount: 15130, cont: 6.83 }, '24074086': { cases: 9, amount: 31540, cont: 14.24 }, '24074083': { cases: 15, amount: 58460, cont: 26.39 } } },
    { product: 'Allied Blenders', byStore: { '24074082': { cases: 3, amount: 30450, cont: 19.73 }, '24074084': { cases: 4, amount: 45900, cont: 29.74 }, '24074085': { cases: 3, amount: 24150, cont: 15.65 }, '24074086': { cases: 1, amount: 6580, cont: 4.26 }, '24074083': { cases: 2, amount: 47250, cont: 30.62 } } },
    { product: 'Bacardi', byStore: { '24074082': { cases: 4, amount: 15790, cont: 10.24 }, '24074084': { cases: 4, amount: 26170, cont: 16.98 }, '24074085': { cases: 5, amount: 13130, cont: 8.52 }, '24074086': { cases: 3, amount: 7150, cont: 4.64 }, '24074083': { cases: 9, amount: 91920, cont: 59.62 } } },
    { product: 'Others', byStore: { '24074082': { cases: 5, amount: 28110, cont: 21.30 }, '24074084': { cases: 7, amount: 39510, cont: 29.94 }, '24074085': { cases: 3, amount: 19790, cont: 15.00 }, '24074086': { cases: 4, amount: 23330, cont: 17.68 }, '24074083': { cases: 1, amount: 21210, cont: 16.07 } } },
    { product: 'Carlsberg', byStore: { '24074082': { cases: 5, amount: 15750, cont: 23.88 }, '24074084': { cases: 4, amount: 12530, cont: 19.00 }, '24074085': { cases: 7, amount: 20660, cont: 31.33 }, '24074086': { cases: 1, amount: 1560, cont: 2.37 }, '24074083': { cases: 4, amount: 15450, cont: 23.43 } } },
    { product: 'Amber Spirits', byStore: { '24074082': { cases: 2, amount: 13090, cont: 26.18 }, '24074084': { cases: 2, amount: 12440, cont: 24.88 }, '24074085': { cases: 0, amount: 0, cont: 0 }, '24074086': { cases: 3, amount: 13750, cont: 27.50 }, '24074083': { cases: 0, amount: 10720, cont: 21.44 } } },
    { product: 'Mohan Meakin', byStore: { '24074082': { cases: 1, amount: 9320, cont: 19.73 }, '24074084': { cases: 2, amount: 14070, cont: 29.78 }, '24074085': { cases: 1, amount: 5240, cont: 11.09 }, '24074086': { cases: 0, amount: 0, cont: 0 }, '24074083': { cases: 1, amount: 18610, cont: 39.39 } } },
    { product: 'Fratelli', byStore: { '24074082': { cases: 1, amount: 3510, cont: 12.69 }, '24074084': { cases: 2, amount: 11350, cont: 41.05 }, '24074085': { cases: 1, amount: 3680, cont: 13.31 }, '24074086': { cases: 1, amount: 1360, cont: 4.92 }, '24074083': { cases: 0, amount: 7750, cont: 28.03 } } },
    { product: 'Teachers', byStore: { '24074082': { cases: 0, amount: 0, cont: 0 }, '24074084': { cases: 0, amount: 0, cont: 0 }, '24074085': { cases: 0, amount: 0, cont: 0 }, '24074086': { cases: 0, amount: 0, cont: 0 }, '24074083': { cases: 1, amount: 22100, cont: 100.0 } } },
    { product: 'BIRA', byStore: { '24074082': { cases: 0, amount: 0, cont: 0 }, '24074084': { cases: 7, amount: 20680, cont: 100.0 }, '24074085': { cases: 0, amount: 0, cont: 0 }, '24074086': { cases: 0, amount: 0, cont: 0 } } },
    { product: 'OLD TAVERN DELUXE WHISKY', byStore: { '24074082': { cases: 0, amount: 0, cont: 0 }, '24074084': { cases: 0, amount: 0, cont: 0 }, '24074085': { cases: 0, amount: 0, cont: 0 }, '24074086': { cases: 0, amount: 0, cont: 0 }, '24074083': { cases: 3, amount: 16400, cont: 100.0 } } },
    { product: 'ROYAL GREEN', byStore: { '24074082': { cases: 1, amount: 3760, cont: 100.0 }, '24074084': { cases: 0, amount: 0, cont: 0 }, '24074085': { cases: 0, amount: 0, cont: 0 }, '24074086': { cases: 0, amount: 0, cont: 0 } } },
    { product: 'SNJ', byStore: { '24074082': { cases: 1, amount: 2270, cont: 71.16 }, '24074084': { cases: 0, amount: 0, cont: 0 }, '24074085': { cases: 1, amount: 920, cont: 28.84 }, '24074086': { cases: 0, amount: 0, cont: 0 } } },
    { product: 'NV Group', byStore: { '24074082': { cases: 0, amount: 0, cont: 0 }, '24074084': { cases: 0, amount: 0, cont: 0 }, '24074085': { cases: 1, amount: 1690, cont: 100.0 }, '24074086': { cases: 0, amount: 0, cont: 0 } } },
  ],
  storeTotals: {
    '24074082': { saleAmount: 3493870, totalCounter: 3508745, shortExcess: -14875 },
    '24074084': { saleAmount: 3438425, totalCounter: 3498375, shortExcess: -59950 },
    '24074085': { saleAmount: 4510240, totalCounter: 4536350, shortExcess: -26110 },
    '24074086': { saleAmount: 2652040, totalCounter: 2661110, shortExcess: -9070 },
    '24074083': { saleAmount: 4493379, totalCounter: 4574325, shortExcess: -80946 },
  },
};

export const INITIAL_INDENT_ROWS: IndentEstimateRow[] = [
  { id: 'ind-1', selected: false, company: 'Pernod Seagrams', brandName: 'BP', brandNo: '475', caseRate: 13838.8, sold30Days: 48, inHouseStock: 13, commitment: 100, liftedCase: 37, pending: 63, indentCase: 30, packs: { '2L': 1, '1L': 0, Q: 17, P: 8, N: 4, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-2', selected: false, company: 'Pernod Seagrams', brandName: 'RS', brandNo: '259', caseRate: 9255.6, sold30Days: 126, inHouseStock: 60, commitment: 50, liftedCase: 25, pending: 25, indentCase: 10, packs: { '2L': 0, '1L': 0, Q: 3, P: 3, N: 4, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-3', selected: false, company: 'Pernod Seagrams', brandName: '100 PIPE.', brandNo: '551', caseRate: 22005.8, sold30Days: 9, inHouseStock: 7, commitment: 15, liftedCase: 3, pending: 12, indentCase: 0, packs: { '2L': 0, '1L': 0, Q: 0, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-4', selected: false, company: 'Pernod Seagrams', brandName: 'RS Barrel', brandNo: '648', caseRate: 10862.6, sold30Days: 5, inHouseStock: 1, commitment: 5, liftedCase: 1, pending: 4, indentCase: 1, packs: { '2L': 0, '1L': 0, Q: 0, P: 0, N: 1, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-5', selected: false, company: 'USL Diageo', brandName: 'MC PLATINUM', brandNo: '424', caseRate: 9315.4, sold30Days: 57, inHouseStock: 55, commitment: 100, liftedCase: 12, pending: 88, indentCase: 0, packs: { '2L': 0, '1L': 0, Q: 0, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-6', selected: false, company: 'USL Diageo', brandName: 'KETLE V', brandNo: '8112', caseRate: 29917.8, sold30Days: 0, inHouseStock: 0, commitment: 0, liftedCase: 0, pending: 0, indentCase: 1, packs: { '2L': 0, '1L': 0, Q: 1, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-7', selected: false, company: 'USL Diageo', brandName: 'S.OFF GREEN', brandNo: '7148', caseRate: 12576.8, sold30Days: 2, inHouseStock: 0, commitment: 0, liftedCase: 0, pending: 0, indentCase: 3, packs: { '2L': 0, '1L': 0, Q: 1, P: 1, N: 1, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-8', selected: false, company: 'Bacardi', brandName: 'BAC BLACK', brandNo: '7505', caseRate: 8216.8, sold30Days: 18, inHouseStock: 11, commitment: 0, liftedCase: 3, pending: 0, indentCase: 1, packs: { '2L': 0, '1L': 0, Q: 0, P: 1, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-9', selected: false, company: 'Bacardi', brandName: 'BAC LEMON', brandNo: '7105', caseRate: 12231.8, sold30Days: 6, inHouseStock: 1, commitment: 0, liftedCase: 1, pending: 0, indentCase: 1, packs: { '2L': 0, '1L': 0, Q: 0, P: 0, N: 1, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-10', selected: false, company: 'Bacardi', brandName: 'BAC ORANGE', brandNo: '7111', caseRate: 12231.8, sold30Days: 2, inHouseStock: 1, commitment: 0, liftedCase: 1, pending: 0, indentCase: 1, packs: { '2L': 0, '1L': 0, Q: 1, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
  { id: 'ind-11', selected: false, company: 'Tilaknagar', brandName: 'MH BRANDY', brandNo: '605', caseRate: 7433.2, sold30Days: 171, inHouseStock: 65, commitment: 250, liftedCase: 174, pending: 76, indentCase: 0, packs: { '2L': 0, '1L': 0, Q: 0, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 } },
];

export const PROFIT_LOSS_ROWS: Array<{ account: string; debit?: number; credit?: number; bold?: boolean }> = [
  { account: 'OP. STOCK - VALUE', debit: 8720648, bold: true },
  { account: 'CL. STOCK - VALUE', credit: 12296510, bold: true },
  { account: 'SALES', credit: 14305295, bold: true },
  { account: 'PURCHASE A/C', debit: 17207005, bold: true },
  { account: 'MRP Rounding Up', debit: 698240 },
  { account: 'Special Cess', debit: 2413770 },
  { account: 'TCS', debit: 146473 },
  { account: 'EXCISE TUROVER TAX', debit: 1669898 },
  { account: 'PURCHASE', debit: 12278624 },
  { account: 'ADMINISTRATION EXPENCES', debit: 689615, bold: true },
  { account: 'BREKAGE', debit: 2600 },
  { account: 'OTHER', debit: 29100 },
  { account: 'LIQUOR TRANSPORT VEHICLE', debit: 51205 },
  { account: 'FOOD', debit: 7450 },
  { account: 'OWNER', debit: 67260 },
  { account: 'CURRENT BILL', debit: 22900 },
  { account: 'SHOP RENT', debit: 200000 },
  { account: 'EMPLOYEE SALARY', debit: 91200 },
  { account: 'ZAMBIENT', debit: 40000 },
  { account: 'HIZRA', debit: 400 },
  { account: 'STATIONARY', debit: 500 },
  { account: 'GHMC', debit: 1000 },
  { account: 'CONSTRUCTION', debit: 176000 },
  { account: 'LOSS', debit: 0, credit: 15463, bold: true },
];

export const MOBILE_SALE_ITEMS = [
  { label: '(25.1%) Pernod Seagrams', dir: 'up', cases: 10, btls: 116, amount: 146700, bg: '#d4c3d0', color: '#212529' },
  { label: '(15.2%) Gentleman', dir: 'up', cases: 19, btls: 161, amount: 88985, bg: '#f5ccd0', color: '#212529' },
  { label: '(85.8%) GOOD DAY WHISKY', dir: 'up', cases: 17, btls: 118, amount: 76325, bg: '#dad8d6', color: '#212529' },
  { label: '(14.2%) RKS GENTLEMAN ...', dir: 'up', cases: 2, btls: 42, amount: 12660, bg: '#eceae8', color: '#212529' },
  { label: '(10.4%) Mansion House', dir: 'up', cases: 8, btls: 82, amount: 60630, bg: '#08eb55', color: '#212529' },
  { label: '(8.9%) USL Diaegio', dir: 'up', cases: 4, btls: 127, amount: 51740, bg: '#fe6e5e', color: '#212529' },
  { label: '(7.2%) Officers Choice', dir: 'up', cases: 5, btls: 51, amount: 42190, bg: '#ce9ee1', color: '#212529' },
  { label: '(5.3%) Bacardi', dir: 'up', cases: 3, btls: 73, amount: 31040, bg: '#ff9618', color: '#212529' },
  { label: '(2.1%) Captain Deva', dir: 'up', cases: 2, btls: 10, amount: 12240, bg: '#f8ef74', color: '#212529' },
  { label: '(1.9%) Radico', dir: 'up', cases: 1, btls: 5, amount: 11310, bg: '#cce3f5', color: '#212529' },
];

export const MOBILE_DISCOUNT_ITEMS = [
  { company: 'Khajuraho', amount: 49010, bg: '#fdf48b', color: '#212529' },
  { company: 'Gentleman', amount: 45680, bg: '#f7d2d9', color: '#212529' },
  { company: 'Radico', amount: 33942, bg: '#cfe5f6', color: '#212529' },
  { company: 'Skyy', amount: 33500, bg: '#8ced2f', color: '#212529' },
  { company: 'AC PREMIUM', amount: 26764, bg: '#005188', color: '#ffffff' },
  { company: 'Unibev', amount: 22896, bg: '#f6d4d2', color: '#212529' },
  { company: 'Mansion House', amount: 22085, bg: '#0bf15b', color: '#212529' },
  { company: 'Bira', amount: 17112, bg: '#ff420f', color: '#212529' },
  { company: 'Teachers', amount: 15372, bg: '#9f9b98', color: '#212529' },
  { company: 'Independent', amount: 14880, bg: '#15abff', color: '#212529' },
];

export const SYNDICATE_DAILY_SERIES = [
  { date: '09-Nov-25', 'Ambica Wines': 0, 'S V Wines': 235000, 'Bhavani Wines': 220000, 'SV WINES': 358000, 'S V wines': 195000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 315000 },
  { date: '10-Nov-25', 'Ambica Wines': 0, 'S V Wines': 185000, 'Bhavani Wines': 220000, 'SV WINES': 295000, 'S V wines': 132000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 245000 },
  { date: '11-Nov-25', 'Ambica Wines': 0, 'S V Wines': 228000, 'Bhavani Wines': 202000, 'SV WINES': 232000, 'S V wines': 148000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 382000 },
  { date: '12-Nov-25', 'Ambica Wines': 0, 'S V Wines': 224000, 'Bhavani Wines': 186000, 'SV WINES': 242000, 'S V wines': 175000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 248000 },
  { date: '13-Nov-25', 'Ambica Wines': 0, 'S V Wines': 222000, 'Bhavani Wines': 168000, 'SV WINES': 278000, 'S V wines': 134000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 208000 },
  { date: '14-Nov-25', 'Ambica Wines': 0, 'S V Wines': 208000, 'Bhavani Wines': 201000, 'SV WINES': 235000, 'S V wines': 212000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 234000 },
  { date: '15-Nov-25', 'Ambica Wines': 0, 'S V Wines': 200000, 'Bhavani Wines': 228000, 'SV WINES': 225000, 'S V wines': 152000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 229000 },
  { date: '16-Nov-25', 'Ambica Wines': 0, 'S V Wines': 270000, 'Bhavani Wines': 254000, 'SV WINES': 322000, 'S V wines': 260000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 246000 },
  { date: '17-Nov-25', 'Ambica Wines': 0, 'S V Wines': 0, 'Bhavani Wines': 0, 'SV WINES': 0, 'S V wines': 0, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 224000 },
  { date: '18-Nov-25', 'Ambica Wines': 0, 'S V Wines': 0, 'Bhavani Wines': 0, 'SV WINES': 0, 'S V wines': 0, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 0 },
  { date: '08-Nov-25', 'Ambica Wines': 0, 'S V Wines': 232000, 'Bhavani Wines': 214000, 'SV WINES': 298000, 'S V wines': 130000, 'Keerthi wines': 0, 'Bhavani Wines (II)': 0, 'Abhishek Wines': 241000 },
];
