import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags, htmlFiles, isStub } from './helpers.mjs';

// Roman and Latinized forms are errors everywhere except where the Roman
// tradition is discussed on purpose, or inside a first-mention gloss.
const BANNED = ['Mercury', 'Jupiter', 'Jove', 'Ulysses', 'Cyllene', 'Argus', 'Circe', 'Apollodorus', 'caduceus'];
const DELIBERATE = new Set(['argos.html', 'wrapup.html', 'sources.html', 'commentary.html']);

// Quoted ancient text is the translator's wording, not ours: Evelyn-White
// writes "Cyllene", Murray writes "Circe", Frazer writes "Argus". Altering a
// quotation to match our spelling convention would be a worse fault than the
// inconsistency itself, so the naming rule governs our prose only.
const stripQuotes = (html) =>
  html.replace(/<blockquote[\s\S]*?<\/blockquote>/g, ' ');

test('no Roman or Latinized name leaks outside its allowed context', () => {
  for (const f of htmlFiles()) {
    if (DELIBERATE.has(f) || isStub(f)) continue;
    const text = stripTags(stripQuotes(read(f)));
    const outside = text.replace(/\(([^)]*)\)/g, ' ');
    for (const name of BANNED) {
      assert.ok(
        !new RegExp(`\\b${name}\\b`, 'i').test(outside),
        `${f} uses "${name}" outside a quotation or parenthetical gloss`,
      );
    }
  }
});

// The exemption above is only principled if quotations really are verbatim.
// This pins the one case where we know the translator's spelling differs.
test('quoted passages keep the translator spelling rather than being edited', () => {
  const quoted = read('birth.html').match(/<blockquote[\s\S]*?<\/blockquote>/g)?.join(' ') ?? '';
  assert.ok(quoted.length > 0, 'birth.html has no quotation to check');
  assert.ok(
    quoted.includes('Cyllene'),
    'the Hymn quotation must preserve Evelyn-White\'s "Cyllene", not be silently changed to Kyllene',
  );
});

test('argos.html names Ovid explicitly where it uses the Roman version', () => {
  if (isStub('argos.html')) return;
  const text = stripTags(read('argos.html'));
  assert.ok(text.includes('Ovid'), 'argos.html uses Roman material without naming Ovid');
  assert.ok(text.includes('Apollodoros'), 'argos.html must lead with the Greek source');
});

test('the Greek forms are actually used', () => {
  const expected = {
    'birth.html': 'Kyllene',
    'moly.html': 'Kirke',
    'argos.html': 'Argos',
  };
  for (const [file, form] of Object.entries(expected)) {
    if (isStub(file)) continue;
    assert.ok(
      stripTags(read(file)).includes(form),
      `${file} must use the Greek form "${form}"`,
    );
  }
});

test('argos.html separates the Greek source from the Roman one', () => {
  const html = read('argos.html');
  const text = stripTags(html);
  assert.ok(text.includes('Argos Panoptes'), 'introduce the watcher as Argos Panoptes');
  assert.ok(text.includes('Argeiphontes'), 'the epithet is the point of this screen');
  assert.ok(/Roman/.test(text), 'the page must mark Ovid as Roman');
  // Mercury may appear here, but only while discussing Ovid.
  if (/Mercury/.test(text)) {
    assert.ok(/Ovid/.test(text), 'Mercury may only appear alongside Ovid');
  }
  const cites = html.match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
  assert.ok(cites.some((c) => /Apollodoros/.test(c)), 'must cite Apollodoros');
});
