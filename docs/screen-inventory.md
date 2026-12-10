# Complete Screen, Navigation & Component Inventory — LiquorCounter.mp4

> Source of truth: `LiquorCounter.mp4` (Duration: `07:44` / `464s`, Native resolution: `1280x720`, `30 fps`).
> Reference frames extracted under `reference/frames_1fps/`, `reference/frames_scene/`, `reference/frames_rapid/`, and `reference/screens/`.

---

## 1. Navigation Inventory

### 1.1 Outlet Mode Top Horizontal Navigation (`00:02`–`02:36`)
- **Left Branding**: `[LC Logo] Liquor Counter [Janapriya Wines]` (note: Govira ownership notice placed discreetly as required without replacing layout).
- **Top Menu Items (right-aligned horizontal text links)**:
  1. `RETAIL` (menu present in outlet mode; items not opened in video — marked uncertain)
  2. `PRODUCT` (menu present; items not opened in video — marked uncertain)
  3. `STOCK` dropdown (`00:03`–`00:04`):
     - `Upload ICDC` (opens Add ICDC upload screen)
     - `Add ICDC` (visible in dropdown; manual ICDC entry inferred)
     - `Stock Transfer` (opens Stock Transfer screen; also demonstrated at `04:13`–`04:45`)
     - `Outside/Return Stock` (visible in dropdown; not opened in video)
  4. `SALE` dropdown (`00:18`–`00:19`):
     - `TAB Entry` (triggers Select Store modal -> Sale Entry screen)
     - `WEB Entry(B)` (bottle-based web sale entry option — not opened in video)
     - `Edit Sale` (visible in dropdown; not opened in video)
     - `Add Category` (visible in dropdown; not opened in video)
     - `Admin Entries` (visible in dropdown; not opened in video)
  5. `REPORTS` dropdown (`04:48`–`05:00`):
     - `Sale Report` (multi-outlet report demonstrated `05:01`–`05:38`)
     - `Expense Report`
     - `Profit/Loss Report` (demonstrated in slide at `06:53`–`07:15`)
     - `Sale Sheet` (demonstrated as rendered PDF/print sheet `02:39`–`03:16`)
     - `Tags Report`
     - `Stock Position` (Excise-style `Exes Sheet` demonstrated `03:18`–`03:51`)
     - `Stock Lifting`
     - `Purchase Report`
     - `Purchase Details`
     - `Transfer Details`
     - `Transfer Report`
     - `Shorts`
     - `Indent Estimate` (demonstrated in slide at `06:09`–`06:50`)
  6. `CREDITS` (top-level item; not opened in video)
  7. `User Account` (`[user circle icon] 24084EG13sa` in Outlet mode, `[user circle icon] KUNTHAKAL` in Syndicate mode, `[user circle icon] shivasyn` in legacy Syndicate slide) -> Logout / Profile / Outlet switching.

### 1.2 Syndicate Mode Top Horizontal Navigation (`04:06`–`05:38`)
- Left Branding: `Liquor Counter [KUNTHAKAL]`
- Menu items: `PRODUCT`, `STOCK`, `SALE`, `REPORTS`, `CREDITS`, `[user icon] KUNTHAKAL` (note `RETAIL` is omitted in Kunthakal syndicate header; older 2021 syndicate slide at `07:22` shows `PRODUCT`, `STOCK`, `SALE`, `REPORTS`, `SCHEMES`, `ADMIN`, `shivasyn`).

### 1.3 Mobile Navigation (`07:31`–`07:38`)
- Dark navy top bar (`#0b203f`): `LC` on left, current page label (`HOME`, `SALE REPORT`, `DISCOUNT`) on right.
- `HOME` screen displays 8 full-width stacked outlined menu buttons:
  1. `In House Stock - 1,01,78,029`
  2. `Day Wise Balance Sheet`
  3. `Sale Report`
  4. `Sale Comparison`
  5. `Stock Lifting With Discount`
  6. `Stock Lifting`
  7. `Company Wise Discount`
  8. `Logout`

---

## 2. Component Inventory

1. **Top Gradient Header Bar**: 54px high icy-blue gradient (`#dbeffd` to `#cbe5f8`) with bottom drop shadow, LC mark + `Liquor Counter [OUTLET]`, horizontal uppercase nav items, and hover/click dropdown menus with leading icons.
2. **Page Pill Badge**: Rounded-right navy pill (`#005288`, white text, `border-radius: 16px`) below header left edge (`Home`, `Add ICDC`, `Sale Entry`, `Dashboard`, `Stock Transfer`, `Sale Report`).
3. **KPI Summary Cards**: Colored elevated rounded cards (`border-radius: 6px`, drop shadow) with large white Indian-formatted numeric value, uppercase label (`STOCK POSITION`, `STOCK LIFTING`, `SHORTS`), small checkbox/square indicator, and translucent white right icon.
4. **Card Panels & Toggle Segmented Buttons**: White elevated cards (`box-shadow: 0 2px 8px rgba(0,0,0,0.12)`) with top-right `[DAILY | MONTHLY]` or `[MONTH | TILL DATE]` dark-navy/grey segmented toggle buttons.
5. **Outlined Floating-Label Inputs & Selects**: Material-style bordered fieldsets/inputs with small uppercase top-left label (`CLOSING DATE *`, `CLOSING CASES`, `CLOSING BOTTLES`, `FROM STORE`, `TO STORE`, `DATE *`, `START *`, `END *`, `STORES`, `SELECT CATEGORY`).
6. **Navy Primary & Action Buttons**: Deep navy (`#003466`) rectangular/slightly rounded (`4px`) uppercase buttons (`PROCESS`, `SUBMIT`, `PREVIOUS`, `NEXT`, `SAVE SALE`, `CLOSE COUNTER`, `GET`, `ADD`).
7. **Confirmation Dialogs & Status Modals**: Centered white modal card over dark semi-transparent backdrop (`rgba(0,0,0,0.5)`) with question text and royal-blue `YES`/`NO` or `OK` buttons (`#2748b8`).
8. **Please Wait... Loading Overlay**: Full-screen semi-transparent grey backdrop (`rgba(0,0,0,0.45)`) with centered bold white `Please Wait...` (or `Please wait...`).
9. **Bottom Toast Snackbar**: Centered bottom dark charcoal snackbar (`#2b2b2b`, white text `Sale Added Successfully` with red/pink `OK` action).
10. **4-Step Wizard Modal (`COUNTER CLOSING ON <DATE>`)**: Large modal (`~98%` width) with header + `[x]` close button, 4-step horizontal progress indicator (`1 PREVIEW`, `2 OTHER INCOME`, `3 EXPENSES`, `4 CLOSING`), inner scrollable content, `Back` / `Next` / red `SUBMIT` footer.
11. **Multi-Select Store Chip Control**: Outlined `STORES` box containing dark-teal/navy chips (`S V Wines x`, `Bhavani ... x`, `SV WINES x`) + `+5` overflow badge + dropdown checklist.
12. **Print / PDF Report Sheets (`Sale Sheet`, `Exes Sheet`)**: Monochrome crisp bordered grid tables rendered in a PDF/document viewer frame (`#525659` viewer surround over white A4/Landscape pages).

---

## 3. Complete Screen-by-Screen Inventory (10-Point Specification)

### Screen 1: Login Screen
1. **Reference Timestamp**: `00:00` – `00:01.8` (`reference/screens/01_login.png`)
2. **Screen Title**: `Liquor Counter` (Login)
3. **Navigation Path**: Entry point (`/login`)
4. **Layout Structure**: Full-bleed background photograph of wine/liquor shelf bottles, top-left white header strip (`LC Liquor Counter`), right-side dark translucent overlay panel (`rgba(0,0,0,0.55)`) holding vertical login form.
5. **Visible Fields**: `USERNAME` text input (pre-shown `24084EG13sa`), `PASSWORD` masked input (`......`).
6. **Buttons & Actions**: Full-width royal blue `LOGIN` button (`#065bd9`), underlined `FORGOT PASSWORD` link below button.
7. **Table Columns**: None.
8. **Modal Behaviour**: `FORGOT PASSWORD` action (exact modal not demonstrated in video — marked uncertain, implement clean password-reset inquiry modal).
9. **Expected User Interaction**: Enter username/password (or select demo outlet/syndicate credential), click `LOGIN` or press Enter -> transitions to Home Dashboard (`Janapriya Wines` or `KUNTHAKAL`).
10. **Responsive Behaviour**: Desktop centered-right form overlay; mobile stacks form cleanly over dark scrim.

### Screen 2: Outlet Home Dashboard
1. **Reference Timestamp**: `00:02` – `00:04`, `00:14` – `00:19` (`reference/screens/02_home_outlet.png`)
2. **Screen Title**: `Home` (Outlet: `[Janapriya Wines]`)
3. **Navigation Path**: Post-login / Click brand logo or `Home`
4. **Layout Structure**: Top nav bar, `Home` pill badge, 3 horizontal equal-width KPI cards (`STOCK POSITION`, `STOCK LIFTING`, `SHORTS`), below which 2 equal-width bottom cards (`LAST 10 DAY SALE` bar chart on left, `SLOW MOVING PRODUCTS` table card on right). Note `00:14` shows updated `STOCK POSITION` `3,54,08,360` and `STOCK LIFTING` `3,19,41,315` immediately after ICDC submission (`+3,53,280` & `+3,34,883`).
5. **Visible Fields**: None (chart toggle `DAILY` / `MONTHLY`).
6. **Buttons & Actions**: `DAILY` / `MONTHLY` segmented buttons; KPI cards; top nav dropdowns (`STOCK`, `SALE`, `REPORTS`, etc.).
7. **Table Columns**: `SLOW MOVING PRODUCTS` card headers: `Name`, `Size`, `Clearance` (shows `No Data!!!` when empty).
8. **Modal Behaviour**: Dropdown menus overlay top cards.
9. **Expected User Interaction**: View outlet KPIs, toggle `DAILY`/`MONTHLY` chart, navigate via top bar.
10. **Responsive Behaviour**: KPI cards wrap/stack on tablet/mobile; bottom 2 cards stack vertically.

### Screen 3: Upload / Add ICDC
1. **Reference Timestamp**: `00:04` – `00:11` (`reference/screens/03_icdc_empty_error.png`, `03b_icdc_populated.png`, `03c_icdc_confirm_modal.png`, `03d_icdc_success_modal.png`)
2. **Screen Title**: `Add ICDC`
3. **Navigation Path**: `STOCK` -> `Upload ICDC` (or `Add ICDC`)
4. **Layout Structure**: `Add ICDC` pill badge; Row 1: `SELECT STORE`, `INVOICE DATE`, `ICDC No`; Row 2: `Choose File | <filename>`, `PROCESS` button, right-aligned `Sheet Date : 15-Nov-2026` (when processed); Row 3: Full-width scrollable product entry table (empty shows `Please add products!!!`); Row 4: Totals summary bar (`42`, `0`, `272950`); Row 5: Bottom fixed footer with `CHALLAN :` (`Reference No`, `Amount`), `Issue Price`, `CESS`, `ADD. PREV. FEE`, `ADD. RET`, `TCS`, `Invoice Value`, and `SUBMIT` button.
5. **Visible Fields**: `SELECT STORE` dropdown (`None` initially -> `Janapriya Wines - 24084EG13`), `INVOICE DATE` date input (`15-Nov-2026`), `ICDC No` text input (`ICDC08425046134833`), File picker (`Choose File`), plus editable/parsed table rows & footer values.
6. **Buttons & Actions**: `Choose File`, `PROCESS` (validates file presence -> shows red alert `File is required.` if missing; otherwise `Please Wait...` -> populates invoice items, header fields, challan & tax breakdown), `SUBMIT` (opens `Are you sure you want to submit 15-Nov-2026 invoice` `[YES] [NO]`), `[OK]` on `Invoice submitted Successfully`.
7. **Table Columns**: `No` | `✓` (green checkmark/include toggle) | `BRAND NO.` | `BRAND NAME` | `SIZE` (`12 | 750 ml`) | `MRP` | `CASES` | `BOTTLES` | `UNIT / BTL` (`7818 / 651.5`) | `TOTAL`.
8. **Modal Behaviour**: Confirmation dialog (`YES`/`NO`), Success dialog (`Invoice submitted Successfully` -> `OK` resets form).
9. **Expected User Interaction**: Select PDF/sample ICDC -> click `PROCESS` -> review parsed lines, totals & challan -> click `SUBMIT` -> `YES` -> `OK`.
10. **Responsive Behaviour**: Horizontal scroll for dense table on smaller viewports; footer wraps cleanly.

### Screen 4: Sale Entry (TAB Entry)
1. **Reference Timestamp**: `00:18` – `01:04` (`reference/screens/04_sale_menu.png` .. `04f_sale_close_confirm.png`)
2. **Screen Title**: `Sale Entry`
3. **Navigation Path**: `SALE` -> `TAB Entry` -> Store Selection Modal (`SELECT STORE` -> `OK`)
4. **Layout Structure**:
   - Store Selection Modal on entry: centered white modal with `SELECT STORE` dropdown + blue `OK` button.
   - Main 2-column split screen (~68% left workspace / ~32% right product list sidebar):
     - **Left Area**: `Sale Entry` pill badge; Row 1: `CLOSING DATE *` (`15-Nov-2026`) with `(i)` info circle and `*last opening date 16-Oct-2024` caption below, centered `Total sale :18,000`; Row 2: Active product context line (`1199-MCDOWELL'S NO.1 LUXURY SUPREME WHISKY - Q - 750ml - 0(720)` or `0(Rs360-1944b, Rs370-48b, )`); Row 3: Two large outlined inputs side by side (`CLOSING CASES` and `CLOSING BOTTLES`); Row 4: Elevated white summary strip with 4 columns (`OPENING`, `CLOSING`, `SALE`, `PRICE`); Row 5: Two wide action buttons (`PREVIOUS` — disabled grey when at index 0 — and `NEXT` — dark navy `#003466`).
     - **Right Sidebar**: Outlined `SEARCH PRODUCT` input; scrollable stack of product cards (each showing `BrandNo-Name - Size` on top line, and 4 columns below: `Opening`, `Closing`, `Sale`, `Price`; selected card has `#b7d9f2` light blue fill and `#003466` border); fixed bottom pair of full-width dark navy buttons: `SAVE SALE` and `CLOSE COUNTER`.
5. **Visible Fields**: `CLOSING DATE *`, `CLOSING CASES`, `CLOSING BOTTLES`, `SEARCH PRODUCT`.
6. **Buttons & Actions**: `PREVIOUS`, `NEXT`, `SAVE SALE` (confirm `Are you sure you want to Save Sale on 15-Nov-2026?` -> `YES`/`NO` -> `Please wait...` -> snackbar `Sale Added Successfully` / `OK`), `CLOSE COUNTER` (confirm `Are you sure you want to Close Counter 15-Nov-2026?` -> `YES`/`NO` -> opens Counter Closing modal).
7. **Table Columns**: Summary strip columns (`OPENING`, `CLOSING`, `SALE`, `PRICE`); right sidebar card mini-columns (Opening, Closing, Sale, Price).
8. **Modal Behaviour**: Store select modal, Save confirmation modal, Close Counter confirmation modal, `(i)` info tooltip/popover, plus snackbar.
9. **Expected User Interaction**: Select store -> edit `CLOSING CASES` / `CLOSING BOTTLES` (auto-recalculates Closing bottles, Sale bottles, Price, Total Sale, and highlights sidebar card light blue) -> click `NEXT`/`PREVIOUS` or click any right-panel product card or filter via `SEARCH PRODUCT` -> click `SAVE SALE` -> click `CLOSE COUNTER`.
10. **Responsive Behaviour**: Stacks right product panel below main entry card on <=820px viewports.

### Screen 5: Counter Closing (4-Stage Modal Wizard)
1. **Reference Timestamp**: `01:05` – `02:36` (`reference/screens/05a_closing_step1_loading.png` .. `05g_closing_step4_excess.png`)
2. **Screen Title**: `COUNTER CLOSING ON 15-Nov-2026`
3. **Navigation Path**: `Sale Entry` -> `CLOSE COUNTER` -> Confirm `YES`
4. **Layout Structure**: Full-width modal (`~98%` viewport width, white surface, `[x]` top-right close) with 4-step stepper (`1 PREVIEW`, `2 OTHER INCOME`, `3 EXPENSES`, `4 CLOSING`) and stage-specific body:
   - **Stage 1 (PREVIEW)**: Top-left invoice status (`*OH!!! Invoice Not Updated Today` while loading / `*Great!!! Today Invoice Updated` green when synced), top-right `Export Excel` link, crisp bordered monochrome table, bottom-left `Total Liquor Sale : 18000`, bottom-right blue `Next` button.
   - **Stage 2 (OTHER INCOME)**: `ADD Income` heading on left, `Total : 0` on right; 3 inline fields (`Category:` dropdown with `STOCK_OUT` etc., `Amount:`, `Comment:`) + `[ADD]` grey button; blue-header table (`DELETE`, `NAME`, `AMOUNT`, `COMMENT`); footer `Back` and `Next` buttons.
   - **Stage 3 (EXPENSES)**: Identical structure to Stage 2, titled `ADD EXPENSES`, `Total : 100`, adding `STOCK_OUT` `100` renders row with trash icon, `STOCK_OUT`, `100`, and updates `Total : 100`.
   - **Stage 4 (CLOSING)**: Ledger summary rows:
     - `LIQUOR SALE` (`18000`)
     - `OTHER INCOME` (`0`)
     - Bold divider + `TOTAL SALE` (`18000`)
     - `EXPENSES` (`100`)
     - `UPI` (editable right-aligned box `4000`)
     - `CARD` (editable right-aligned box `8000`)
     - `CASH` (editable right-aligned box `5000` / `7000`)
     - Bold divider + `TOTAL COUNTER` (`17100` / `19100`)
     - Right-aligned `SHORT : 900` (when Total Counter < Total Sale) OR `Excess : -1100` (when Total Counter > Total Sale)
     - Bottom status row: italic `Opening Balance : 0` (left), italic `Closing Balance : 900` or `-1100` (right)
     - Footer: blue `Back` (left), red `SUBMIT` button (right, `#e52b20`).
5. **Expected User Interaction**: Review Preview & optionally click `Export Excel` -> `Next` -> add any Other Income -> `Next` -> add Expenses (e.g., `STOCK_OUT`, `100`) -> `Next` -> enter `UPI`, `CARD`, `CASH` -> inspect `SHORT` / `Excess` live updates -> `SUBMIT` -> `Loading...` -> generates Sale Sheet / closes day.

### Screen 6: Sale Sheet Report
1. **Reference Timestamp**: `02:37` – `03:17` (`reference/screens/06a_sale_sheet_top.png`, `06b_sale_sheet_summary.png`, `06c_sale_sheet_expenses.png`)
2. **Screen Title**: `Sale Sheet` (`Janapriya Wines,RAJAHMUNDRY` | `15-Nov-25 To 15-Nov-25`)
3. **Navigation Path**: `REPORTS` -> `Sale Sheet` (or post-Counter Closing report)
4. **Layout Structure**: App controls (date range filter, store select, Print PDF / Download Excel controls) + authentic dual-column dense monochrome print sheet inside viewer frame:
   - Header bar: Store Name (`Janapriya Wines,RAJAHMUNDRY`) left, Date range (`15-Nov-25 To 15-Nov-25`) right.
   - Two side-by-side product grid blocks (Items `1..106` on left half, `107..213` on right half, with `REC` column shaded light grey `#e2e2e2` and bolded!), ending with `TOTALS` row (`0`, `1,78,234`, `1,78,196`, `38`).
   - Below grids: `SUMMARY :-` 2-column table (`CLOSING STOCK`, `Liquor Sale`, `Beer Sale`, `Retail Sale`, `OTHER INCOME`, `TOTAL SALE`, `OPENING BALANCE`, `CASH`, `CARD`, `UPI`, `CHEQUE`, `EXPENSES`, `BALANCE`, `CLOSING BALANCE`).
   - Below summary: `EXPENSES :-` (`DATE`, `CATEGORY`, `AMOUNT`, `COMMENT`) and `OTHER INCOME :-` (`DATE`, `CATEGORY`, `AMOUNT`, `COMMENT`).
5. **Table Columns (per side)**: `SNO` | `NAME` | `PT` | `OB` | `REC` | `TTL` | `CB` | `SALE` | `MRP` | `TOTAL`.

### Screen 7: Excise-Style Report (`Exes Sheet` / `Stock Position`) & Excel Export
1. **Reference Timestamp**: `03:18` – `04:03` (`reference/screens/07a_excise_sheet_top.png`, `07b_excise_sheet_totals.png`, `08a_excel_export_left.png`, `08b_excel_export_right.png`)
2. **Screen Title**: `Stock Position` / `Excise Sheet` (`www.liquorcounter.in` / Govira watermark option)
3. **Navigation Path**: `REPORTS` -> `Stock Position` (and Excel download)
4. **Layout Structure**: Landscape register matching official paper excise register (`24084EG13` | `Janapriya Wines,RAJAHMUNDRY` | `15-Nov-25 To 15-Nov-25`):
   - Top row groups: `SNO`, `NAME`, `OPENING BALANCE` (9 pack columns: `2L`, `1L`, `Q`, `P`, `N`, `D`, `TIN`, `LB`, `SB`), `RECEIPTS` (9 cols), `ISSUES` (9 cols), `CLOSING BALANCE` (9 cols), ending with bold column totals row across all 36 size sub-columns!
   - **Excel Export (`salesheet_<ts>_<ts>.xlsx`)**: Demonstrated columns `A..AB`:
     `SNo`, `PID`, `Category`, `SubCategory`, `Origin`, `Manufacturer`, `HSNCode`, `BRAND NO`, `BRAND NAME`, `PT`, `QTY`, `OB`, `REC`, `STK In`, `TOTAL`, `CB`, `STK OUT`, `SALE`, `MRP BREAKUP`, `AMOUNT`, `CurMRP`, `CurBRate`, `Add.RET`, `Add.PRE.FEE`, `CESS`, `CurLPrice`, `CBLPrice`, `CBSalePrice`.

### Screen 8: Syndicate Dashboard (`KUNTHAKAL` & `shivasyndicate`)
1. **Reference Timestamp**: `04:06` – `04:15`, `07:22` – `07:30` (`reference/screens/09a_syndicate_home.png`, `15_syndicate_dashboard_alt.png`)
2. **Screen Title**: `Dashboard`
3. **Navigation Path**: Syndicate login (`KUNTHAKAL`) -> `Dashboard`
4. **Layout Structure**: `Dashboard` pill badge; Top full-width card: `LAST 11 DAY SALE` (multi-outlet grouped bar chart with store color legend: `Ambica Wines`, `S V Wines`, `Bhavani Wines`, `SV WINES`, `S V wines`, `Keerthi wines`, `Bhavani Wines`, `Abhishek Wines`) + `DAILY`/`MONTHLY` toggle; Bottom 2 cards: Left `STOCK LIFTING` bar chart with `MONTH`/`TILL DATE` toggle; Right `STOCK POSITION` pie/summary card.

### Screen 9: Stock Transfer
1. **Reference Timestamp**: `04:13` – `04:45` (`reference/screens/10a_stock_transfer_from.png` .. `10c_stock_transfer_added.png`)
2. **Screen Title**: `Stock Transfer`
3. **Navigation Path**: `STOCK` -> `Stock Transfer`
4. **Layout Structure**: `Stock Transfer` pill badge; Row 1: `FROM STORE` searchable dropdown, `TO STORE` searchable dropdown, `DATE *` (`18-Nov-2026`); Row 2: `SELECT PRODUCT` searchable dropdown (`search with brandno or name`, shows red `*Please select FromStore and ToStore` until both chosen); Row 3 (appears when product chosen): `BRAND NO.`, `BRAND NAME`, `SIZE`, `STOCK`, `CASES *`, `BOTTLES *`, `[ADD]` button; Row 4: Dense dark-navy header table (`No`, `[trash]`, `BRAND NO.`, `BRAND NAME`, `SIZE`, `MRP`, `CUR STK`, `TRA CASES`, `TRA BTLS`, `BTL RATE`, `TOTAL`); Row 5: Totals row (`1`, `0`, `3378.24`); Row 6: Fixed footer (`TURNOVERTAX`, `TCS`, `MRP ROUND OFF`, `SPECIAL CESS`, `[SUBMIT]`).

### Screen 10: Multi-Outlet Sales Report
1. **Reference Timestamp**: `04:48` – `05:39` (`reference/screens/11a_reports_dropdown.png` .. `11c_multi_sale_report_totals.png`)
2. **Screen Title**: `Sale Report`
3. **Navigation Path**: `REPORTS` -> `Sale Report`
4. **Layout Structure**: `Sale Report` pill badge; Filter toolbar: `START *` (`01-Nov-2026`), `END *` (`18-Nov-2026`), `STORES` multi-select with chips (`S V Wines x`, `Bhavani ... x`, `SV WINES x`, `+5`), `SELECT CATEGORY` (`COMPANY WISE`, etc.), `GET` navy button, Cloud-download export button (opens menu: `Download Pdf`, `Download Excel`); Wide horizontally-scrollable comparison table with 2-tier navy header (`PRODUCT`, `TOTAL CASES`, `<Store Name>` spanning `Cases`, `Amount`, `Cont.`) and bottom pinned summary rows: `TOTAL SALE AMOUNT` (dark navy `#003267`), `TOTAL COUNTER` (medium blue `#0368a8`), `SHORT/EXCESS` (white row showing negative/positive variance).

### Screen 11: Indent Estimate
1. **Reference Timestamp**: `05:42` – `06:50` (`reference/screens/12_indent_estimate.png`)
2. **Screen Title**: `Indent Estimate`
3. **Navigation Path**: `REPORTS` -> `Indent Estimate`
4. **Layout Structure**: Top controls (`Filter: ALL Company`, `Date: 22-08-2020`, `Days: 2`, `GET` pill button, `ADD` pill button), second bar (`DELETE` pill button left, `PDF` red icon button right); Wide table with checkbox selection + color-coded left edge indicators (blue/orange/green):
   Columns: `[checkbox]` | `Brand Name` | `Brand No` | `Case Rate` | `Last 30 days Sold` | `In-House Stock` | `Commitment` | `Lifted Case` | `Pending` (red/blue) | `Indent Case` (editable input!) | `Investment` | `2L` | `1L` | `Q` | `P` | `N` | `D` | `LB` | `SB` | `TIN` | `Edit` (edit pencil icon).

### Screen 12: Profit/Loss Report
1. **Reference Timestamp**: `06:51` – `07:15` (`reference/screens/13_profit_loss.png`)
2. **Screen Title**: `Profit/Loss Report`
3. **Navigation Path**: `REPORTS` -> `Profit/Loss Report` (breadcrumb shown in slide: `Dashboard > Discount > Profit/Loss Report`)
4. **Layout Structure**: Top controls: `Start Date:` (`01-07-2020`), `End Date:` (`31-07-2020`), `GET DATA` dark navy pill button; Centered crisp bordered 3-column accounting ledger (`Account`, `Debits`, `Credits`) with peach/tan header `#f5ded0`:
   Rows: `OP. STOCK - VALUE`, `CL. STOCK - VALUE`, `SALES`, `PURCHASE A/C` (subtotal + indented breakdown: `MRP Rounding Up`, `Special Cess`, `TCS`, `EXCISE TUROVER TAX`, `PURCHASE`), `ADMINISTRATION EXPENCES` (subtotal + indented expenses: `BREKAGE`, `OTHER`, `LIQUOR TRANSPORT VEHICLE`, `FOOD`, `OWNER`, `CURRENT BILL`, `SHOP RENT`, `EMPLOYEE SALARY`, `ZAMBIENT`, `HIZRA`, `STATIONARY`, `GHMC`, `CONSTRUCTION`), `LOSS` (or `PROFIT`), `TOTAL (RUPEES)`.

### Screen 13: Legacy Dashboard (Dark Bar Variant)
1. **Reference Timestamp**: `07:16` – `07:21` (`reference/screens/14_legacy_dashboard.png`)
2. **Screen Title**: `LC` Dashboard
3. **Navigation Path**: Accessible via view/legacy dashboard or toggle (also supports outlet overview)
4. **Layout Structure**: Dark navy header `#1d2d43` (`≡ LC`, right links `Sale Report`, `Stock Lift`, `InHouse Stock`); 4 KPI cards (`SALE` green `6,13,095`, `IN HOUSE STOCK` orange `81,34,698`, `THRESHOLD` blue `8,37,46,845` with `(i)`, `DISCOUNT DUES` red `10,00,000`); Middle row 3 panels (`Last 10 Days Sale` vertical bar chart, `Top Selling Products` list, `Highest Discount Dues` list); Bottom row 2 panels (`Category Wise Sale` pie chart, `Low Stock Products` list).

### Screen 14: Mobile Screens (`HOME`, `SALE REPORT`, `DISCOUNT`)
1. **Reference Timestamp**: `07:31` – `07:39` (`reference/screens/16_mobile_screens.png`)
2. **Screen Titles**: `LC — HOME`, `LC — SALE REPORT`, `LC — DISCOUNT`
3. **Navigation Path**: Viewport `<= 767px` (e.g. `390x844`) or Mobile Mode switcher
4. **Layout Structure**:
   - **Mobile HOME**: Dark navy `#0b203f` header (`LC` | `HOME`) + 8 full-width rectangular outlined menu buttons (`In House Stock- 1,01,78,029`, `Day Wise Balance Sheet`, `Sale Report`, `Sale Comparison`, `Stock Lifting With Discount`, `Stock Lifting`, `Company Wise Discount`, `Logout`).
   - **Mobile SALE REPORT**: Dark navy header (`LC` | `SALE REPORT`); Date filter row `Start: 21-08-2020`, `End: 21-08-2020`, `[Get]` blue button, plus two toggle switches (red & dark navy); Color-coded horizontal brand summary bars (`(25.1%) Pernod Seagrams`, arrow icon, cases, red bottles, amount); Sticky dark-navy footer summary (`Sale: 5,84,275`, `Expenses: 5,940`, `BEER Cases: 42`, `Card & Cash: 5,79,164`, `Diff: 829`).
   - **Mobile DISCOUNT**: Dark navy header (`LC` | `DISCOUNT`); Color-coded full-width horizontal company discount rows (`Khajuraho 49,010`, `Gentleman 45,680`, `Radico 33,942`, `Skyy 33,500`, `AC PREMIUM 26,764`, `Unibev 22,896`, `Mansion House 22,085`, `Bira 17,112`, `Teachers 15,372`, `Independent 14,880`).
