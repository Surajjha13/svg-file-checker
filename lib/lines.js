// Shared helpers: split pasted lines into fields, read numbers, write CSV.
/** Tabs win (spreadsheet paste), then semicolons or comma+space, then plain commas. */
export function fields(line) {
  const parts = line.includes('\t') ? line.split('\t') : /,\s|;/.test(line) ? line.split(/,\s+|;/) : line.split(',');
  return parts.map((p) => p.trim()).filter(Boolean);
}
export const lines = (text) => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
/** "$1,250.50" -> 1250.5; anything that is not one number -> null. */
export function number(text) {
  const s = String(text).trim().replace(/^\$/, '').replace(/,(?=\d{3}(\D|$))/g, '');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}
export const round = (n, places = 2) => Number(n.toFixed(places));
/** Quotes where needed and stops cells that start with = + - @ from running as formulas. */
export function toCsv(columns, rows) {
  const cell = (v) => {
    let s = String(v ?? '');
    if (typeof v !== 'number' && /^[=+\-@\t]/.test(s)) s = `'${s}`;
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return [columns, ...rows.map((r) => (r.error ? [r.input, r.error] : r.cells))].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
