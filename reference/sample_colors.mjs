import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

function getHex(png, x, y) {
  const idx = (png.width * y + x) << 2;
  const r = png.data[idx];
  const g = png.data[idx + 1];
  const b = png.data[idx + 2];
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function sample(file, points) {
  const png = PNG.sync.read(fs.readFileSync(file));
  console.log(`\n=== ${path.basename(file)} (${png.width}x${png.height}) ===`);
  for (const [label, x, y] of points) {
    console.log(`  ${label} (${x},${y}): ${getHex(png, x, y)}`);
  }
}

sample('reference/frames_1fps/frame_0001.png', [
  ['login_btn_blue', 980, 396],
  ['login_card_bg', 900, 220],
  ['login_logo_blue', 25, 45],
  ['login_title_text', 100, 45],
]);

sample('reference/frames_1fps/frame_0003.png', [
  ['header_bg_left', 50, 30],
  ['header_bg_right', 1100, 30],
  ['page_bg', 640, 290],
  ['pill_badge_blue', 35, 90],
  ['kpi_green', 150, 170],
  ['kpi_orange', 550, 170],
  ['kpi_blue', 950, 170],
  ['tab_active_dark_blue', 470, 323],
  ['tab_inactive_bg', 550, 323],
]);

sample('reference/frames_1fps/frame_0008.png', [
  ['icdc_table_hdr_navy', 300, 232],
  ['icdc_row_even', 300, 268],
  ['icdc_row_odd', 300, 304],
  ['icdc_submit_navy', 1050, 658],
  ['icdc_process_navy', 520, 195],
  ['icdc_footer_bg', 400, 658],
]);

sample('reference/frames_1fps/frame_0023.png', [
  ['sale_next_navy', 600, 425],
  ['sale_prev_disabled', 180, 425],
  ['sale_selected_card_bg', 980, 175],
  ['sale_selected_card_border', 900, 150],
  ['sale_save_navy', 980, 630],
]);

sample('reference/frames_1fps/frame_0086.png', [
  ['closing_step_blue', 29, 120],
  ['closing_table_hdr_blue', 290, 295],
  ['closing_btn_blue', 52, 405],
]);

sample('reference/frames_1fps/frame_0127.png', [
  ['closing_submit_red', 1218, 545],
]);

sample('reference/frames_1fps/frame_0315.png', [
  ['multi_chip_blue', 490, 138],
  ['multi_hdr_navy', 400, 180],
  ['multi_hdr_sub_navy', 400, 206],
]);

sample('reference/frames_1fps/frame_0336.png', [
  ['multi_total_sale_navy', 400, 667],
  ['multi_total_counter_blue', 400, 696],
]);

sample('reference/frames_1fps/frame_0438.png', [
  ['dash_v1_topbar', 600, 140],
  ['dash_v1_red_card', 850, 210],
]);

sample('reference/frames_1fps/frame_0452.png', [
  ['mobile_topbar_navy', 150, 155],
  ['mobile_green_row', 470, 425],
  ['mobile_coral_row', 470, 455],
  ['mobile_purple_row', 470, 485],
]);

// Copy canonical screen screenshots into reference/screens/
const screenMap = {
  '01_login.png': 'reference/frames_1fps/frame_0001.png',
  '02_home_outlet.png': 'reference/frames_1fps/frame_0003.png',
  '02b_home_stock_menu.png': 'reference/frames_1fps/frame_0004.png',
  '03_icdc_empty_error.png': 'reference/frames_1fps/frame_0005.png',
  '03b_icdc_populated.png': 'reference/frames_1fps/frame_0009.png',
  '03c_icdc_confirm_modal.png': 'reference/frames_1fps/frame_0010.png',
  '03d_icdc_success_modal.png': 'reference/frames_1fps/frame_0011.png',
  '04_sale_menu.png': 'reference/frames_1fps/frame_0019.png',
  '04b_sale_store_modal.png': 'reference/frames_1fps/frame_0020.png',
  '04c_sale_entry.png': 'reference/frames_1fps/frame_0023.png',
  '04d_sale_entry_edited.png': 'reference/frames_1fps/frame_0042.png',
  '04e_sale_save_confirm.png': 'reference/frames_1fps/frame_0055.png',
  '04f_sale_close_confirm.png': 'reference/frames_1fps/frame_0063.png',
  '05a_closing_step1_loading.png': 'reference/frames_1fps/frame_0066.png',
  '05b_closing_step1_preview.png': 'reference/frames_1fps/frame_0071.png',
  '05c_closing_step2_other_income.png': 'reference/frames_1fps/frame_0086.png',
  '05d_closing_step3_expenses.png': 'reference/frames_1fps/frame_0094.png',
  '05e_closing_step3_added.png': 'reference/frames_1fps/frame_0104.png',
  '05f_closing_step4_short.png': 'reference/frames_1fps/frame_0127.png',
  '05g_closing_step4_excess.png': 'reference/frames_1fps/frame_0148.png',
  '06a_sale_sheet_top.png': 'reference/frames_1fps/frame_0160.png',
  '06b_sale_sheet_summary.png': 'reference/frames_1fps/frame_0184.png',
  '06c_sale_sheet_expenses.png': 'reference/frames_1fps/frame_0183.png',
  '07a_excise_sheet_top.png': 'reference/frames_1fps/frame_0203.png',
  '07b_excise_sheet_totals.png': 'reference/frames_1fps/frame_0221.png',
  '08a_excel_export_left.png': 'reference/frames_1fps/frame_0233.png',
  '08b_excel_export_right.png': 'reference/frames_1fps/frame_0242.png',
  '09a_syndicate_home.png': 'reference/frames_1fps/frame_0252.png',
  '10a_stock_transfer_from.png': 'reference/frames_1fps/frame_0262.png',
  '10b_stock_transfer_product.png': 'reference/frames_1fps/frame_0277.png',
  '10c_stock_transfer_added.png': 'reference/frames_1fps/frame_0282.png',
  '11a_reports_dropdown.png': 'reference/frames_1fps/frame_0292.png',
  '11b_multi_sale_report.png': 'reference/frames_1fps/frame_0315.png',
  '11c_multi_sale_report_totals.png': 'reference/frames_1fps/frame_0336.png',
  '12_indent_estimate.png': 'reference/frames_1fps/frame_0370.png',
  '13_profit_loss.png': 'reference/frames_1fps/frame_0415.png',
  '14_legacy_dashboard.png': 'reference/frames_1fps/frame_0438.png',
  '15_syndicate_dashboard_alt.png': 'reference/frames_1fps/frame_0445.png',
  '16_mobile_screens.png': 'reference/frames_1fps/frame_0452.png',
};

const screensDir = path.resolve('reference', 'screens');
fs.mkdirSync(screensDir, { recursive: true });
for (const [dest, src] of Object.entries(screenMap)) {
  fs.copyFileSync(src, path.join(screensDir, dest));
}
console.log(`\nCopied ${Object.keys(screenMap).length} canonical screens to reference/screens/`);
