export const columns = ['File', 'Level', 'Finding', 'Why it matters'];
/** Checks one SVG as text. Returns [{ level: 'fix' | 'look' | 'ok', finding, why }]. */
export function checkSvg(source) {
  const out = [], add = (level, finding, why) => out.push({ level, finding, why });
  const text = source.replace(/<!--[\s\S]*?-->/g, '');
  const root = /<svg\b[^>]*>/i.exec(text)?.[0];
  if (!root) { add('fix', 'No <svg> tag', 'This is not an SVG file, or it is damaged.'); return out; }
  const attr = (name) => new RegExp(`\\s${name}\\s*=\\s*(["'])(.*?)\\1`, 'i').exec(root)?.[2] ?? null;
  if (!/<\/svg>\s*$/i.test(text) && !/<svg\b[^>]*\/>\s*$/i.test(text)) add('fix', 'No closing </svg> at the end', 'The file may be cut off. Browsers refuse to draw broken XML from a file.');
  if (attr('xmlns') !== 'http://www.w3.org/2000/svg') add('fix', 'xmlns is missing or wrong', 'It works pasted into HTML, but fails as an <img> or when opened as a file.');
  const box = attr('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (!box) add('fix', 'No viewBox', 'Without one the drawing is cropped or stays small when resized.');
  else if (box.length !== 4 || box.some((n) => !Number.isFinite(n)) || box[2] <= 0 || box[3] <= 0) add('fix', 'viewBox is not four usable numbers', 'Browsers ignore it, so the drawing will not scale.');
  if (!attr('width') && !attr('height')) add('look', 'No width or height', 'Fine in CSS layouts. Some apps and converters fall back to a default size.');
  if (/<script\b/i.test(text)) add('fix', 'Contains a <script>', 'Scripts can run if the file is opened directly. Most upload forms reject it.');
  if (/\son[a-z]+\s*=\s*["']/i.test(text) || /(?:href|src)\s*=\s*["']\s*javascript:/i.test(text)) add('fix', 'Contains event handlers or javascript: links', 'These run code, like a script tag.');
  if (/<(?:image|use|script|feImage)\b[^>]*href\s*=\s*["']\s*(?:https?:)?\/\//i.test(text) || /url\(\s*["']?\s*(?:https?:)?\/\//i.test(text) || /@import/i.test(text)) add('fix', 'Loads something from another address', 'Outside files are blocked when the SVG is used as an <img>, so parts go missing.');
  if (/data:image\/(?:png|jpe?g|webp|gif)/i.test(text)) add('look', 'Has a bitmap picture inside', 'That part turns blurry when enlarged and cannot be cut or recoloured as a vector.');
  if (/<text\b/i.test(text)) add('look', 'Has live text', 'It changes shape where the font is not installed. Convert it to outlines for print or cutting.');
  if (/<foreignObject\b/i.test(text)) add('look', 'Uses foreignObject', 'Many editors and converters skip this HTML content.');
  if (/xmlns:(?:inkscape|sodipodi|sketch)\b|<metadata\b|<sodipodi:|adobe\.com/i.test(text)) add('look', 'Carries editor data', 'It can be removed to make the file smaller without changing the drawing.');
  const long = (text.match(/\d\.\d{5,}/g) ?? []).length;
  if (long > 20) add('look', `${long} numbers with 5 or more decimals`, 'Rounding to 2 or 3 places usually looks the same and saves space.');
  if (!out.length) add('ok', 'Nothing found', 'None of the checks here flagged this file.');
  return out;
}
export function run(items) {
  const rows = items.flatMap(({ name, text }) => checkSvg(text).map((f) => ({ bad: f.level === 'fix', cells: [name, { fix: 'Fix', look: 'Look at', ok: 'OK' }[f.level], f.finding, f.why] })));
  return { rows, note: items.length ? `${items.length} ${items.length === 1 ? 'file' : 'files'} checked, ${rows.filter((r) => r.bad).length} things to fix` : '' };
}
