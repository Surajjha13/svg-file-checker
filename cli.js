// Usage: node cli.js file.svg [more.svg]
import { readFileSync } from 'node:fs';
import { checkSvg } from './lib/file-checker.js';
const files = process.argv.slice(2);
if (!files.length) { console.error('Usage: node cli.js file.svg [more.svg]'); process.exit(2); }
let bad = false;
for (const file of files) {
  for (const f of checkSvg(readFileSync(file, 'utf8'))) {
    console.log(`${file}: ${f.level.toUpperCase()} ${f.finding}. ${f.why}`);
    bad ||= f.level === 'fix';
  }
}
process.exit(bad ? 1 : 0);
