/**
 * Formats numbers using Indian numbering system (e.g. 3,50,55,080).
 */
export function formatIN(val: number, decimals = 0): string {
  if (!Number.isFinite(val)) return '0';
  return val.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats YYYY-MM-DD into DD-MMM-YYYY (e.g. 15-Nov-2026).
 */
export function formatDateDDMMMYYYY(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Nov', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const y = parts[0];
  const mIdx = parseInt(parts[1], 10) - 1;
  const d = parts[2];
  return `${d}-${months[mIdx] ?? parts[1]}-${y}`;
}

/**
 * Formats YYYY-MM-DD into DD-MMM-YY (e.g. 15-Nov-25).
 */
export function formatDateShort(iso: string): string {
  const full = formatDateDDMMMYYYY(iso);
  const parts = full.split('-');
  if (parts.length !== 3) return full;
  return `${parts[0]}-${parts[1]}-${parts[2].slice(-2)}`;
}

/**
 * Formats YYYY-MM-DD into DD-MM-YYYY (e.g. 22-08-2020).
 */
export function formatDateDDMMYYYY(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}
