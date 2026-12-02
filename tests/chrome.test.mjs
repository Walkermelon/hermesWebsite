import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, htmlFiles } from './helpers.mjs';
import { SCREENS } from '../js/screens.js';
import { buildNav, buildFooter } from '../js/chrome.js';

test('buildNav links every screen', () => {
  const html = buildNav('index.html');
  for (const s of SCREENS) {
    assert.ok(html.includes(`href="${s.file}"`), `nav missing ${s.file}`);
    assert.ok(html.includes(s.nav), `nav missing label ${s.nav}`);
  }
});

test('buildNav marks only the current screen', () => {
  const html = buildNav('souls.html');
  assert.match(html, /aria-current="page"/);
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1);
  const current = html.match(/<a[^>]*aria-current="page"[^>]*>/)[0];
  assert.ok(current.includes('href="souls.html"'));
});

test('buildNav is pure — same input, same output, no globals', () => {
  assert.equal(buildNav('birth.html'), buildNav('birth.html'));
  assert.notEqual(buildNav('birth.html'), buildNav('art.html'));
});

test('buildNav emits a nav landmark', () => {
  assert.match(buildNav('index.html'), /^<nav\b/);
});

test('buildFooter names the author and links the sources page', () => {
  const f = buildFooter();
  assert.match(f, /sources\.html/);
  assert.match(f, /NAME_EID_PLACEHOLDER|EID/);
});

// Review Focus 2: nav is JS-injected, so it must survive JS being off.
test('every page has a noscript fallback linking all ten screens', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    const block = html.match(/<noscript>[\s\S]*?<\/noscript>/);
    assert.ok(block, `${f} has no <noscript> fallback`);
    for (const s of SCREENS) {
      assert.ok(
        block[0].includes(`href="${s.file}"`),
        `${f} noscript fallback is missing ${s.file}`,
      );
    }
  }
});

test('every page loads the stylesheet and the module entry point', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    assert.match(html, /href="css\/styles\.css"/, `${f} missing stylesheet`);
    assert.match(html, /<script type="module" src="js\/site\.js">/, `${f} missing entry`);
  }
});
