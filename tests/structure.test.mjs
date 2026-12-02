import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, read, htmlFiles } from './helpers.mjs';
import { SCREENS } from '../js/screens.js';

test('every screen in the manifest exists on disk', () => {
  for (const s of SCREENS) {
    assert.ok(existsSync(join(ROOT, s.file)), `missing ${s.file}`);
  }
});

test('every html file on disk is in the manifest', () => {
  const known = new Set(SCREENS.map((s) => s.file));
  for (const f of htmlFiles()) {
    assert.ok(known.has(f), `${f} is not registered in js/screens.js`);
  }
});

test('manifest has exactly six episode screens', () => {
  assert.equal(SCREENS.filter((s) => s.episode).length, 6);
});

// Review Focus 1: absolute paths break on the Pages subpath.
test('no absolute or protocol-relative asset paths', () => {
  const bad = /(?:href|src)\s*=\s*"(\/(?!\/)|\/\/)/g;
  for (const f of htmlFiles()) {
    const hits = read(f).match(bad) ?? [];
    assert.deepEqual(hits, [], `${f} uses an absolute path: ${hits.join(', ')}`);
  }
});

test('each page declares exactly one h1 and the core landmarks', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${f} h1 count`);
    assert.match(html, /<main\b/, `${f} missing <main>`);
    assert.match(html, /<body[^>]*data-screen="/, `${f} missing data-screen`);
  }
});

test('each page sets lang and utf-8', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    assert.match(html, /<html[^>]+lang="en"/, `${f} missing lang`);
    assert.match(html, /charset="utf-8"/i, `${f} missing charset`);
  }
});

test('each page h1 and title match the manifest', () => {
  for (const s of SCREENS) {
    const html = read(s.file);
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim();
    assert.equal(h1, s.title, `${s.file} h1 does not match manifest title`);
    // The home page would otherwise read "Hermes: The Messenger God — Hermes:
    // The Messenger God", so it carries the site name alone.
    const expected = s.file === 'index.html'
      ? s.title
      : `${s.title} — Hermes: The Messenger God`;
    assert.ok(
      html.includes(`<title>${expected}</title>`),
      `${s.file} <title> should be "${expected}"`,
    );
  }
});
