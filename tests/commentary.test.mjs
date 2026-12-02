import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags } from './helpers.mjs';

test('the commentary covers all four required areas', () => {
  const text = stripTags(read('commentary.html')).toLowerCase();
  const required = {
    'conception': /conceiv|began|started|chose|idea/,
    'process': /process|worked|built|drafted|revis/,
    'challenges': /challeng|difficult|problem|harder|struggl/,
    'future direction': /future|next|further|would add|go on/,
  };
  for (const [area, pattern] of Object.entries(required)) {
    assert.match(text, pattern, `commentary does not address ${area}`);
  }
});

test('the commentary is substantial enough to satisfy the assignment', () => {
  const words = stripTags(read('commentary.html')).split(/\s+/).length;
  assert.ok(words >= 500, `commentary is only ${words} words; aim for 600-900`);
});

test('the commentary discloses the use of AI assistance', () => {
  const text = stripTags(read('commentary.html'));
  assert.ok(/AI|Claude|language model/i.test(text),
    'the commentary must disclose how AI assistance was used');
});
