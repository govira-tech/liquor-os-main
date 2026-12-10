# Workflow Sequences, State Changes & Unverified Elements

---

## 1. Demonstrated End-to-End Workflows

### Workflow A — Login & Outlet Home (`00:00`–`00:03`)
1. User arrives on Login overlay (`24084EG13sa` / password).
2. Clicks `LOGIN` -> authenticates and routes to `Home` dashboard for `[Janapriya Wines]`.
3. Top bar switches to Outlet Navigation (`RETAIL`, `PRODUCT`, `STOCK`, `SALE`, `REPORTS`, `CREDITS`, `24084EG13sa`).
4. 3 KPI cards render (`STOCK POSITION`, `STOCK LIFTING`, `SHORTS`) + `LAST 10 DAY SALE` chart (`DAILY`/`MONTHLY`) + `SLOW MOVING PRODUCTS`.

### Workflow B — Upload ICDC (`00:03`–`00:15`)
1. Hover/click `STOCK` -> `Upload ICDC`.
2. Clicking `PROCESS` without selecting a file renders pink validation alert `File is required.`.
3. Selecting an ICDC PDF (or sample ICDC file in our demo) populates filename next to `Choose File`.
4. Click `PROCESS` -> shows `Please Wait...` overlay -> auto-populates `SELECT STORE`, `INVOICE DATE`, `ICDC No`, `Sheet Date`, product table rows (with green `✓`), case/bottle/total footer (`42`, `0`, `272950`), `CHALLAN` info, tax fields (`Issue Price`, `CESS`, `ADD. PREV. FEE`, `ADD. RET`, `TCS`, `Invoice Value`).
5. Click `SUBMIT` -> modal `Are you sure you want to submit 15-Nov-2026 invoice` (`YES`/`NO`).
6. Click `YES` -> modal `Invoice submitted Successfully` (`OK`) -> clears form and increments Home KPIs (`STOCK POSITION` & `STOCK LIFTING`).

### Workflow C — Sale Entry (`00:17`–`01:04`)
1. Hover/click `SALE` -> `TAB Entry`.
2. `SELECT STORE` modal appears; choose outlet -> click `OK` -> `Please wait...` -> loads `Sale Entry` split view.
3. Active product at index 0 (`1199-MCDOWELL'S NO.1 LUXURY SUPREME WHISKY - Q - 750ml - 0(720)`).
4. `PREVIOUS` is disabled on first item; `CLOSING CASES` (`88`) -> edit to `86`, `CLOSING BOTTLES` (`0`) -> `12` (`86 * 12 + 12 = 1044` closing bottles; `1056 - 1044 = 12` sold; `12 * 720 = 8640`; `Total sale :8,640`).
5. Selected card in right list gets light-blue highlight and live-updated numbers (`1056 | 1044 | 12 | 8640`).
6. Click `NEXT` -> advances to `1199-... - P - 375ml` (handles multi-MRP batch string `0(Rs360-1944b, Rs370-48b, )`); typing `80` cases and `46` bottles updates `CLOSING` = `1966`, `SALE` = `26`, `PRICE` = `9360`, `Total sale :18,000`.
7. User can scroll or search in `SEARCH PRODUCT` and click any card to jump directly.
8. Click `SAVE SALE` -> confirmation `Are you sure you want to Save Sale on 15-Nov-2026?` (`YES`/`NO`) -> `Please wait...` -> snackbar `Sale Added Successfully   OK`.
9. Click `CLOSE COUNTER` -> confirmation `Are you sure you want to Close Counter 15-Nov-2026?` (`YES`/`NO`).

### Workflow D — Counter Closing 4-Stage Wizard (`01:05`–`02:36`)
1. Opens `COUNTER CLOSING ON 15-Nov-2026` modal on Stage `1 PREVIEW` (`Fetching Data!!!` + `*OH!!! Invoice Not Updated Today`, then flips to `*Great!!! Today Invoice Updated` + product rows + `Total Liquor Sale : 18000`).
2. User can click `Export Excel` or `Next` -> moves to `2 OTHER INCOME`.
3. Optionally select `Category`, enter `Amount`, `Comment`, click `ADD` (updates `Total : <N>` and table). Click `Next` -> moves to `3 EXPENSES`.
4. Select `STOCK_OUT`, enter `100`, click `ADD` -> row appears with delete icon, `STOCK_OUT`, `100`, `Total : 100`. Click `Next` -> moves to `4 CLOSING`.
5. Stage 4 shows `LIQUOR SALE` (`18000`), `OTHER INCOME` (`0`), `TOTAL SALE` (`18000`), `EXPENSES` (`100`), inputs `UPI` (`4000`), `CARD` (`8000`), `CASH` (`5000`) -> `TOTAL COUNTER` (`17100`), `SHORT : 900`, `Closing Balance : 900`. Changing `CASH` to `7000` updates `TOTAL COUNTER` to `19100`, `Excess : -1100`, `Closing Balance : -1100`.
6. Click red `SUBMIT` -> `Loading...` -> finalizes counter closing and makes Sale Sheet & Excise Report reflect exact numbers!

### Workflow E — Sale Sheet, Excise Report & Excel Export (`02:37`–`04:03`)
1. `REPORTS` -> `Sale Sheet` renders dual-column dense grid (`1..106` & `107..213`), `TOTALS`, `SUMMARY :-`, `EXPENSES :-`, `OTHER INCOME :-`, with Print/PDF & Excel actions.
2. `REPORTS` -> `Stock Position` renders landscape Excise Register (`OPENING BALANCE`, `RECEIPTS`, `ISSUES`, `CLOSING BALANCE` across `2L, 1L, Q, P, N, D, TIN, LB, SB` + bottom totals).
3. Excel export produces `.xlsx` workbook matching `SNo..CBSalePrice` columns.

### Workflow F — Syndicate Dashboard, Stock Transfer & Multi-Outlet Sale Report (`04:05`–`05:39`)
1. Syndicate mode shows multi-store `LAST 11 DAY SALE` bar chart + `STOCK LIFTING` + `STOCK POSITION`.
2. `STOCK` -> `Stock Transfer`: pick `FROM STORE`, `TO STORE`, `DATE *`, search & select product -> inline row appears -> enter `CASES *` / `BOTTLES *` -> click `ADD` -> table populates with `CUR STK` highlighted light blue + tax summary footer (`TURNOVERTAX`, `TCS`, `MRP ROUND OFF`, `SPECIAL CESS`) -> `SUBMIT` transfers stock.
3. `REPORTS` -> `Sale Report`: select `START *`, `END *`, multi-select `STORES` chips (`+5` badge), `SELECT CATEGORY` (`COMPANY WISE`), click `GET` -> wide multi-store table with `Cases`, `Amount`, `Cont.` per store + pinned `TOTAL SALE AMOUNT`, `TOTAL COUNTER`, `SHORT/EXCESS`; cloud-download menu offers `Download Pdf` and `Download Excel`.

### Workflow G — Indent Estimate, Profit/Loss, Legacy Dashboard & Mobile (`05:40`–`07:39`)
1. `Indent Estimate`: filter by Company/Date/Days, edit `Indent Case` live to recalculate `Investment` and size distribution (`2L..TIN`), select rows to `DELETE`, click `Edit` pencil or `ADD`, export `PDF`.
2. `Profit/Loss Report`: choose `Start Date` & `End Date`, click `GET DATA`, display balanced Debits/Credits statement.
3. `Dashboard (V1)` and `Mobile` (`HOME`, `SALE REPORT`, `DISCOUNT`) views work interactively at `390x844` and via top-bar/view switcher.

---

## 2. Undetermined / Unseen Behaviour (Marked Synthetic / Inferred)

The following items appear in navigation menus or static slides without interactive footage in `LiquorCounter.mp4`, so their inner behaviour is implemented cleanly as clearly-labelled synthetic/demo behaviour without claiming to be verified original backend formulas:

1. **Unopened Top Menu Dropdown Contents**:
   - `RETAIL` menu items, `PRODUCT` menu items, `CREDITS` menu items, and User menu items (`Logout`, `Switch Outlet / Mode`).
   - `STOCK -> Add ICDC` (manual line entry) & `Outside/Return Stock`.
   - `SALE -> WEB Entry(B)`, `Edit Sale`, `Add Category`, `Admin Entries`.
   - `REPORTS -> Expense Report`, `Tags Report`, `Stock Lifting`, `Purchase Report`, `Purchase Details`, `Transfer Details`, `Transfer Report`, `Shorts`.
   *(All of these will either open clean faithful placeholder/functional views built with the exact same design system or clearly indicate synthetic demo sub-views so every single visible menu link works!)*
2. **Exact Backend Excise Duty / Tax Calculation Formulas**:
   - In `Add ICDC` and `Stock Transfer`, values like `CESS`, `ADD. PREV. FEE`, `ADD. RET`, `TCS`, `TURNOVERTAX`, `MRP ROUND OFF`, `SPECIAL CESS`, and `CurBPrice` / `CurLPrice` are shown on screen (`15-Nov-2026` Janapriya Wines ICDC and `18-Nov-2026` Tropicana transfer), but exact Telangana/Andhra Pradesh excise slab formulas across all brands aren't specified in the video. We preserve exact demonstrated values for those rows and use clearly documented proportional synthetic rate formulas for custom additions.
3. **PDF Upload Parsing (`Choose File -> PROCESS`)**:
   - The real server parses an ICDC PDF (`ICDC - 24084EG13_1...2-25_Janapriya Wines.pdf`). In our local browser-first app, selecting ANY file (or clicking a quick "Load Sample ICDC PDF" helper if desired, or uploading any `.pdf` / `.json` / `.csv`) triggers realistic processing: if the filename contains `jalsa` or any `.pdf` is selected without custom text, it parses the exact demonstrated Janapriya Wines 15-Nov-2026 ICDC batch (and can also parse JSON/CSV or filename hints), while preserving the exact `File is required.` error when no file is selected.
4. **FIFO Multi-MRP Batch Pricing Edge Cases**:
   - Shown on item `1199 - P - 375ml`: `0(Rs360-1944b, Rs370-48b, )`. We implement exact FIFO batch depletion across `Rs360 (1944b)` then `Rs370 (48b)`.
5. **Counter Closing Formula Sign Convention**:
   - Observed directly in video:
     - When `Total Sale = 18000`, `Expenses = 100`, `UPI = 4000`, `Card = 8000`, `Cash = 5000`: `TOTAL COUNTER = 17100` (`4000+8000+5000+100`! Notice `EXPENSES 100` IS INCLUDED in `TOTAL COUNTER = 17100`! Look at `frame_0127.png`: `100 + 4000 + 8000 + 5000 = 17100`! And `SHORT = 18000 - 17100 = 900`!).
     - When `Cash` changed to `7000`: `100 + 4000 + 8000 + 7000 = 19100`, and `Excess = 18000 - 19100 = -1100`, `Closing Balance = -1100`.
     - Notice we observed this EXACT arithmetic in `frame_0115.png`, `frame_0127.png`, and `frame_0148.png`! We will reproduce that EXACT arithmetic!
6. **Indent Estimate & Mobile Toggle Switches**:
   - In Indent Estimate, `Add` modal fields and `Edit` pencil modal fields are not opened in the video; we implement clean matching row edit/add modals.
   - In Mobile Sale Report, the two toggle switches (`red` and `dark navy`) are not toggled in the video; we wire them cleanly (e.g. Case/Bottle breakdown or Sort/Filter toggle) and document them as inferred controls.
