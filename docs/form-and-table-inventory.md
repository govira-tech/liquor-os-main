# Field-by-Field Form & Table-Column Inventory

---

## Part A — Field-by-Field Form Inventory

### 1. Login Form (`00:00`)
| Field Label | Type | Placeholder / Sample | Validation | Notes |
|---|---|---|---|---|
| `USERNAME` | text | `24084EG13sa` | Required | Accepts outlet ID (`24084EG13sa`) or syndicate ID (`KUNTHAKAL`) |
| `PASSWORD` | password | `••••••` | Required | Masked input; demo credentials hint provided |
| `LOGIN` | submit button | — | Disabled/Alert if empty | Redirects to Outlet or Syndicate Home |
| `FORGOT PASSWORD` | link | — | — | Opens reset dialog |

### 2. Add / Upload ICDC (`00:04`–`00:11`)
| Field Label | Type | Sample Value | Validation / Behaviour |
|---|---|---|---|
| `SELECT STORE` | select | `None` -> `Janapriya Wines - 24084EG13` | Auto-filled on PDF `PROCESS` or selectable manually |
| `INVOICE DATE` | date (`dd-MMM-yyyy`) | `15-Nov-2026` | Auto-filled on PDF `PROCESS` or editable |
| `ICDC No` | text | `ICDC08425046134833` | Auto-filled on `PROCESS` |
| File Picker (`Choose File`) | file (`.pdf`) | `ICDC - 24084EG13_1...2-25_Janapriya Wines.pdf` | Clicking `PROCESS` without file displays pink banner `File is required.` |
| `CHALLAN` (`Reference No`, `Amount`) | display/editable | `80209055472024`, `334720` | Populated after `PROCESS` |
| `Issue Price` | currency decimal | `272,950.00` | Sum of line totals |
| `CESS` | currency decimal | `1,797.69` | Calculated/parsed tax component |
| `ADD. PREV. FEE` | currency decimal | `6,286.80` | Additional privilege fee |
| `ADD. RET` | currency decimal | `50,533.00` | Additional retail excise tax |
| `TCS` | integer/currency | `3316` | Tax collected at source |
| `Invoice Value` | currency decimal | `334,883.49` | `Issue Price + CESS + ADD. PREV. FEE + ADD. RET + TCS` |

### 3. Sale Entry (`00:20`–`01:04`)
| Field Label | Type | Sample Value | Validation / Behaviour |
|---|---|---|---|
| `SELECT STORE` (Modal) | select | `Janapriya Wines - 24084EG13` | Required before loading sheet |
| `CLOSING DATE *` | date (`dd-MMM-yyyy`) | `15-Nov-2026` | Shows `*last opening date 16-Oct-2024` below |
| `CLOSING CASES` | integer input | `88` -> `86` | Auto-recalculates `CLOSING`, `SALE`, `PRICE`, `Total sale` live |
| `CLOSING BOTTLES` | integer input | `0` -> `12` | Total closing bottles = `(Closing Cases * packQty) + Closing Bottles` |
| `SEARCH PRODUCT` | text search | `""` | Filters right-hand product card list by brand no, name, or size |

### 4. Counter Closing — Stages 2, 3, 4 (`01:21`–`02:36`)
| Stage | Field Label | Type | Sample Value | Behaviour |
|---|---|---|---|---|
| 2: Other Income | `Category:` | select | `STOCK_OUT` (plus synthetic `EMPTY_BOTTLES`, `RENTAL`, `OTHER`) | Required to `ADD` |
| 2: Other Income | `Amount:` | number | `0` | Required > 0 |
| 2: Other Income | `Comment:` | textarea/input | `""` | Optional note (resizable handle visible at bottom-right) |
| 3: Expenses | `Category:` | select | `STOCK_OUT` (plus `BREAKAGE`, `TRANSPORT`, `SALARY`, `RENT`, `OTHER`) | Required to `ADD` |
| 3: Expenses | `Amount:` | number | `100` | Updates `Total : 100` |
| 3: Expenses | `Comment:` | textarea/input | `""` | Optional note |
| 4: Closing | `UPI` | numeric input | `4000` | Right-aligned numeric box |
| 4: Closing | `CARD` | numeric input | `8000` | Right-aligned numeric box |
| 4: Closing | `CASH` | numeric input | `5000` / `7000` | Updates `TOTAL COUNTER`, `SHORT`/`Excess`, `Closing Balance` live |

### 5. Stock Transfer (`04:16`–`04:45`)
| Field Label | Type | Sample Value | Behaviour |
|---|---|---|---|
| `FROM STORE` | searchable select | `S V Wines - 24074082` | Filters `TO STORE` (excludes `FROM STORE`) & loads stock |
| `TO STORE` | searchable select | `SV WINES - 24074085` | Destination outlet |
| `DATE *` | date | `18-Nov-2026` | Transfer date |
| `SELECT PRODUCT` | searchable select | `TROPICANA VSOP BRANDY (180 ml) (1216)` | Disabled/warns `*Please select FromStore and ToStore` until both chosen |
| `BRAND NO.` / `BRAND NAME` / `SIZE` / `STOCK` | read-only fields | `1216` / `TROPICANA VSOP BRANDY` / `48 | 180ml` / `1/0` | Appears when product selected |
| `CASES *` / `BOTTLES *` | integer inputs | `1` / `0` | Validates against `CUR STK` (`1/0`), `ADD` appends row |

### 6. Multi-Outlet Sale Report (`05:01`–`05:38`)
| Field Label | Type | Sample Value | Behaviour |
|---|---|---|---|
| `START *` | date | `01-Nov-2026` | Report start date |
| `END *` | date | `18-Nov-2026` | Report end date |
| `STORES` | multi-select chip dropdown | `S V Wines`, `Bhavani Wines`, `SV WINES`, `+5` | Select/deselect outlets dynamically |
| `SELECT CATEGORY` | select | `COMPANY WISE` (also `BRAND WISE`, `CATEGORY WISE`, `SIZE WISE`) | Changes row grouping |

### 7. Indent Estimate (`06:09`–`06:50`)
| Field Label | Type | Sample Value | Behaviour |
|---|---|---|---|
| `Filter` (Company) | select | `ALL Company` | Filters brand rows by company |
| `Date` | date | `22-08-2020` | Reference date |
| `Days` | number | `2` | Coverage days multiplier for indent suggestion |
| `Indent Case` (per row) | inline number input | `30`, `10`, `0`, `1`, `3` | Edits `Investment` and pack-size breakdown (`2L`, `1L`, `Q`, `P`, `N`, `D`, `LB`, `SB`, `TIN`) |

### 8. Profit/Loss Report (`06:53`–`07:15`)
| Field Label | Type | Sample Value | Behaviour |
|---|---|---|---|
| `Start Date:` | date | `01-07-2020` | Period start |
| `End Date:` | date | `31-07-2020` | Period end |
| `GET DATA` | button | — | Computes ledger debits, credits, profit/loss |

---

## Part B — Table-Column Inventory

1. **Outlet Home — Slow Moving Products**: `Name` | `Size` | `Clearance`
2. **Add ICDC Table**: `No` | `✓` | `BRAND NO.` | `BRAND NAME` | `SIZE` | `MRP` | `CASES` | `BOTTLES` | `UNIT / BTL` | `TOTAL`
3. **Sale Entry — Summary Strip & Sidebar Cards**: `OPENING` | `CLOSING` | `SALE` | `PRICE`
4. **Counter Closing — Stage 1 Preview**: `NAME` | `PQ` | `OB` | `REC` | `SI` | `TOTALCB` | `SALE` | `SO` | `MRP` | `PRICE`
5. **Counter Closing — Stage 2 Income & Stage 3 Expenses**: `DELETE` | `NAME` | `AMOUNT` | `COMMENT`
6. **Sale Sheet Print Grid (Dual Side-by-Side Columns)**: `SNO` | `NAME` | `PT` | `OB` | `REC` | `TTL` | `CB` | `SALE` | `MRP` | `TOTAL`
   - Plus `SUMMARY :-` (Label | Value) and `EXPENSES :-` / `OTHER INCOME :-` (`DATE` | `CATEGORY` | `AMOUNT` | `COMMENT`)
7. **Excise Report (`Exes Sheet` / `Stock Position`)**:
   - `SNO` | `NAME` | `OPENING BALANCE (2L, 1L, Q, P, N, D, TIN, LB, SB)` | `RECEIPTS (2L..SB)` | `ISSUES (2L..SB)` | `CLOSING BALANCE (2L..SB)`
8. **Sale Sheet Excel Export**: `SNo`, `PID`, `Category`, `SubCategory`, `Origin`, `Manufacturer`, `HSNCode`, `BRAND NO`, `BRAND NAME`, `PT`, `QTY`, `OB`, `REC`, `STK In`, `TOTAL`, `CB`, `STK OUT`, `SALE`, `MRP BREAKUP`, `AMOUNT`, `CurMRP`, `CurBRate`, `Add.RET`, `Add.PRE.FEE`, `CESS`, `CurLPrice`, `CBLPrice`, `CBSalePrice`
9. **Stock Transfer Table**: `No` | `[trash]` | `BRAND NO.` | `BRAND NAME` | `SIZE` | `MRP` | `CUR STK` | `TRA CASES` | `TRA BTLS` | `BTL RATE` | `TOTAL`
10. **Multi-Outlet Sale Report**: `PRODUCT` | `TOTAL CASES` | Per Selected Store: `<Store Name>` -> (`Cases` | `Amount` | `Cont.`) + Bottom rows: `TOTAL SALE AMOUNT`, `TOTAL COUNTER`, `SHORT/EXCESS`
11. **Indent Estimate Table**: `[checkbox]` | `Brand Name` | `Brand No` | `Case Rate` | `Last 30 days Sold` | `In-House Stock` | `Commitment` | `Lifted Case` | `Pending` | `Indent Case` | `Investment` | `2L` | `1L` | `Q` | `P` | `N` | `D` | `LB` | `SB` | `TIN` | `Edit`
12. **Profit / Loss Table**: `Account` | `Debits` | `Credits`
