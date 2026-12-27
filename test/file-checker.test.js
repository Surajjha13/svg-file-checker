import test from 'node:test';
import assert from 'node:assert/strict';
import { run, checkSvg } from '../lib/file-checker.js';

const good = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10"><path d="M0 0h10v10z"/></svg>';
const found = (s) => checkSvg(s).map((f) => f.finding).join('|');
test('a clean file passes', () => assert.equal(checkSvg(good)[0].level, 'ok'));
test('missing parts', () => {
  assert.match(found('<svg width="10"></svg>'), /xmlns.*No viewBox/);
  assert.match(found('hello'), /No <svg>/);
  assert.match(found(good.replace('0 0 10 10', '0 0 ten 10')), /four usable numbers/);
  assert.match(found(good.replace('</svg>', '')), /closing/);
});
test('risky content', () => {
  assert.match(found(good.replace('<path', '<script>1</script><path')), /<script>/);
  assert.match(found(good.replace('<path', '<path onclick="x()"')), /event handlers/);
  assert.match(found(good.replace('<path', '<image href="https://example.com/a.png"/><path')), /another address/);
  assert.match(found(good.replace('<path', '<image href="data:image/png;base64,AAAA"/><path')), /bitmap/);
});
test('comments are ignored and links are not outside files', () => {
  assert.equal(checkSvg(good.replace('<path', '<!-- <script> --><path'))[0].level, 'ok');
  assert.equal(checkSvg(good.replace('<path', '<a href="https://example.com/"><path').replace('</svg>', '</a></svg>'))[0].level, 'ok');
});
test('several files', () => assert.equal(run([{ name: 'a', text: good }, { name: 'b', text: 'x' }]).rows.length, 2));
