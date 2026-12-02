import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, htmlFiles, stripTags, EPISODES } from './helpers.mjs';

// REQUIRED by the Task 3 ruling: content audits skip pages marked
// data-stub="true", so this assertion is the only thing stopping an
// unwritten page from shipping. Do not weaken it.
test('no page is still an unwritten stub', () => {
  for (const f of htmlFiles()) {
    assert.ok(
      !/data-stub/.test(read(f)),
      `${f} is still marked as a stub — its content was never written`,
    );
  }
});

test('all six episode screens are written and audited', () => {
  // Guards against the stub marker being deleted without content being added.
  for (const f of EPISODES) {
    const html = read(f);
    assert.match(html, /<blockquote class="passage">/, `${f} has no cited passage`);
    assert.match(html, /<section class="boundary">/, `${f} has no boundary element`);
  }
});

test('no placeholder strings survive anywhere', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    for (const ph of ['NAME_EID_PLACEHOLDER', 'ART_CREDIT_PENDING', 'TODO', 'TBD', 'Lorem ipsum']) {
      assert.ok(!html.includes(ph), `${f} still contains ${ph}`);
    }
    assert.ok(!/\b(NARRATION|ANALYSIS|VERIFIED (QUOTED )?TEXT|SUBSTANTIVE DESCRIPTION|ONE[ -]SENTENCE)\b/.test(html),
      `${f} still contains a plan scaffold marker`);
  }
});

test('the author is identified for grading credit', () => {
  // The footer is injected, so check the source of truth.
  const chrome = read('js/chrome.js');
  assert.ok(!chrome.includes('NAME_EID_PLACEHOLDER'), 'author identity not filled in');
  assert.match(chrome, /EID/i, 'footer should label the EID');
});

test('no page makes an external network request', () => {
  for (const f of htmlFiles()) {
    const html = read(f);
    // Any external src= is a network dependency: img, script, iframe.
    const srcs = [...html.matchAll(/\bsrc="(https?:)?\/\/[^"]+"/g)].map((m) => m[0]);
    assert.deepEqual(srcs, [], `${f} loads an external resource: ${srcs.join(', ')}`);
    // External href= is fine on <a> (citations should link out) but never on
    // <link>, which would fetch a stylesheet or font at render time.
    const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
    for (const l of links) {
      assert.ok(
        !/href="(https?:)?\/\//.test(l),
        `${f} has an external <link>: ${l}`,
      );
    }
    assert.ok(
      !/fonts\.(googleapis|gstatic)\.com/.test(html),
      `${f} references Google Fonts; the display face must be self-hosted`,
    );
  }
});

test('outbound citation links are safe and well-formed', () => {
  for (const f of htmlFiles()) {
    const anchors = [...read(f).matchAll(/<a\b[^>]*href="https?:\/\/[^"]*"[^>]*>/g)].map((m) => m[0]);
    for (const a of anchors) {
      assert.match(a, /rel="[^"]*noopener/, `${f}: external link needs rel="noopener": ${a}`);
    }
  }
});

test('every page has a meta description for a shareable link', () => {
  for (const f of htmlFiles()) {
    assert.match(read(f), /<meta name="description" content="[^"]{40,}"/, `${f} missing meta description`);
  }
});

test('every internal link resolves to a real page', () => {
  const pages = new Set(htmlFiles());
  for (const f of htmlFiles()) {
    const links = [...read(f).matchAll(/href="([^"#:]+\.html)(?:#[^"]*)?"/g)].map((m) => m[1]);
    for (const l of links) {
      assert.ok(pages.has(l), `${f} links to missing page ${l}`);
    }
  }
});

// Deliberately a low floor: these screens are meant to read as a short
// overview, not a research paper. The floor only catches a page that was
// gutted by accident.
test('each episode page still has enough content to make its point', () => {
  for (const f of ['birth.html', 'cattle.html', 'moly.html', 'souls.html', 'argos.html', 'wrapup.html']) {
    const words = stripTags(read(f)).split(/\s+/).length;
    assert.ok(words >= 200, `${f} is only ${words} words`);
  }
});
