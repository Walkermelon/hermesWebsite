import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags, writtenEpisodes } from './helpers.mjs';

const TRANSLATORS = /Evelyn-White|Murray|Frazer|Crawley/;

test('every episode page quotes at least one ancient passage', () => {
  for (const f of writtenEpisodes()) {
    assert.match(read(f), /<blockquote class="passage">/, `${f} has no passage`);
  }
});

test('every passage carries a cite with line numbers and a translator', () => {
  for (const f of writtenEpisodes()) {
    const quotes = read(f).match(/<blockquote class="passage">[\s\S]*?<\/blockquote>/g) ?? [];
    assert.ok(quotes.length > 0, `${f} has no passage`);
    for (const q of quotes) {
      assert.match(q, /<cite>[\s\S]*?<\/cite>/, `${f}: passage without <cite>`);
      const cite = q.match(/<cite>([\s\S]*?)<\/cite>/)[1];
      assert.match(cite, /\d+[.–-]/, `${f}: cite lacks line numbers: ${cite}`);
      assert.match(cite, TRANSLATORS, `${f}: cite lacks a translator: ${cite}`);
    }
  }
});

test('every episode page carries the boundary element', () => {
  for (const f of writtenEpisodes()) {
    const html = read(f);
    assert.match(html, /<section class="boundary">/, `${f} missing boundary element`);
    assert.match(html, /The boundary crossed/i, `${f} missing boundary heading`);
  }
});

// Review Focus 3: a citation must never drift out of sync with the bibliography.
test('every work cited on an episode page appears on sources.html', () => {
  const sources = stripTags(read('sources.html'));
  const works = new Set();
  for (const f of writtenEpisodes()) {
    const cites = read(f).match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
    for (const c of cites) {
      const text = stripTags(c);
      const work = text.split(/\d/)[0].trim().replace(/[,.]$/, '');
      if (work) works.add(work);
    }
  }
  assert.ok(works.size > 0, 'no cited works found on episode pages');
  for (const w of works) {
    assert.ok(sources.includes(w), `sources.html does not list "${w}"`);
  }
});

test('sources.html credits every translator used, with dates', () => {
  const s = stripTags(read('sources.html'));
  for (const t of ['Evelyn-White', 'Murray', 'Frazer', 'Crawley']) {
    assert.ok(s.includes(t), `sources.html missing translator ${t}`);
  }
  for (const year of ['1914', '1919', '1921', '1874']) {
    assert.ok(s.includes(year), `sources.html missing date ${year}`);
  }
});

// The verified-citations record is the authority later screens quote from;
// if a screen cites a work, that work must have been checked.
test('every cited work is recorded in docs/verified-citations.md', () => {
  // The record is Markdown, so "Hesiod, *Theogony*" has to be compared with
  // emphasis markers removed or it never matches the page's plain cite text.
  const verified = read('docs/verified-citations.md').replace(/[*_]/g, '');
  for (const f of writtenEpisodes()) {
    const cites = read(f).match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
    for (const c of cites) {
      const work = stripTags(c).split(/\d/)[0].trim().replace(/[,.]$/, '');
      assert.ok(
        verified.includes(work),
        `${f} cites "${work}", which has no entry in docs/verified-citations.md`,
      );
    }
  }
});

test('cattle.html covers the theft, the denial, and the exchange', () => {
  const text = stripTags(read('cattle.html'));
  for (const beat of ['lyre', 'tortoise', 'Apollo']) {
    assert.ok(text.includes(beat), `cattle.html does not mention ${beat}`);
  }
  const quotes = read('cattle.html').match(/<blockquote class="passage">/g) ?? [];
  assert.ok(quotes.length >= 2, 'cattle.html should quote at least two passages');
});

test('moly.html cites the Odyssey and names the moly', () => {
  const html = read('moly.html');
  const text = stripTags(html);
  assert.ok(text.includes('moly'), 'moly.html does not name the moly');
  assert.ok(text.includes('Kirke'), 'moly.html must use the Greek form Kirke');
  const cites = html.match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
  assert.ok(
    cites.some((c) => /Odyssey/.test(c)),
    'moly.html must cite the Odyssey',
  );
});

test('souls.html cites Odyssey 24 and handles the psychopompos title carefully', () => {
  const html = read('souls.html');
  const text = stripTags(html);
  assert.ok(/rhabdos|wand|staff/i.test(text), 'souls.html should discuss the golden wand');
  const cites = html.match(/<cite>([\s\S]*?)<\/cite>/g) ?? [];
  assert.ok(cites.some((c) => /Odyssey/.test(c) && /24/.test(c)), 'souls.html must cite Odyssey 24');
  // The title psychopompos is later than Homer; if used, it must be flagged as such.
  if (/psychopompos/i.test(text)) {
    assert.ok(
      /later|not Homeric|post-Homeric|title/i.test(text),
      'souls.html uses "psychopompos" without noting it is a later title',
    );
  }
});
