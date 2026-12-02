import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, read, stripTags } from './helpers.mjs';

const html = () => read('art.html');

test('the vase image is committed to the repo, not hotlinked', () => {
  const srcs = [...html().matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(srcs.length > 0, 'art.html has no image');
  for (const src of srcs) {
    assert.ok(!/^https?:/.test(src), `image is hotlinked: ${src}`);
    assert.ok(existsSync(join(ROOT, src)), `image file missing: ${src}`);
  }
});

// Review Focus 4: if the image fails to load, alt text carries the argument.
test('the vase has substantive alt text naming the attributes', () => {
  const alt = html().match(/<img[^>]+alt="([^"]*)"/)?.[1] ?? '';
  assert.ok(alt.length >= 120, `alt text too thin (${alt.length} chars): "${alt}"`);
  for (const thing of ['hat', 'staff', 'sandal']) {
    assert.ok(alt.toLowerCase().includes(thing), `alt text does not mention the ${thing}`);
  }
});

// Review Focus 5: hotspots must work without a mouse.
test('each hotspot is a button wired to a panel with ARIA', () => {
  const buttons = html().match(/<button[^>]*class="[^"]*hotspot[^"]*"[^>]*>/g) ?? [];
  assert.ok(buttons.length >= 3, `expected at least 3 hotspots, found ${buttons.length}`);
  for (const b of buttons) {
    assert.match(b, /aria-expanded="false"/, `hotspot missing aria-expanded: ${b}`);
    assert.match(b, /aria-controls="([^"]+)"/, `hotspot missing aria-controls: ${b}`);
    assert.match(b, /data-target="([^"]+)"/, `hotspot missing data-target: ${b}`);
    assert.match(b, /style="[^"]*(?:left|--x):\s*[\d.]+%/, `hotspot not positioned in %: ${b}`);
  }
});

test('every hotspot target panel exists and holds its content in the HTML', () => {
  const targets = [...html().matchAll(/data-target="([^"]+)"/g)].map((m) => m[1]);
  for (const id of targets) {
    assert.ok(html().includes(`id="${id}"`), `no panel with id ${id}`);
  }
  // Panels must be real content, not JS-generated, so the page degrades.
  const text = stripTags(html());
  for (const term of ['petasos', 'kerykeion']) {
    assert.ok(text.includes(term), `panel content missing ${term}`);
  }
});

test('the art screen makes the sandals argument', () => {
  const text = stripTags(html());
  assert.ok(/myrtle/i.test(text), "the hymn's woven sandals are the whole point");
  assert.ok(/4\.7\d/.test(text) || /79/.test(text) || /68/.test(text), 'cite the hymn passage on the sandals');
});

test('the vase is credited with museum and accession number', () => {
  const text = stripTags(html());
  assert.ok(/accession|inv\./i.test(text), 'no accession number credited');
  assert.ok(/public domain|CC0/i.test(text), 'image licence not stated');
});

test('the pending art credit placeholder is resolved on sources.html', () => {
  assert.ok(!read('sources.html').includes('ART_CREDIT_PENDING'),
    'sources.html still has the placeholder art credit');
});
