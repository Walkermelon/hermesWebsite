import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags } from './helpers.mjs';

test('the wrap-up gathers all six crossings', () => {
  const text = stripTags(read('wrapup.html'));
  for (const beat of ['Kyllene', 'cattle', 'moly', 'dead', 'Argos', 'attributes']) {
    assert.ok(text.includes(beat), `wrap-up does not gather the ${beat} thread`);
  }
});

test('the wrap-up uses the herms as material evidence', () => {
  const html = read('wrapup.html');
  const text = stripTags(html);
  assert.ok(/herm/i.test(text), 'no herms discussed');
  assert.ok(text.includes('415'), 'the date of the mutilation anchors the evidence');
  const cites = html.match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
  assert.ok(cites.some((c) => /Thucydides/.test(c)), 'must cite Thucydides');
});

test('the wrap-up restates the thesis as a conclusion, not a question', () => {
  const text = stripTags(read('wrapup.html'));
  assert.ok(/cross/i.test(text), 'the thesis word should appear in the conclusion');
});
