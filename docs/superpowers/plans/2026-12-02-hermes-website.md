# Hermes Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a ten-page static website arguing that Hermes' scattered roles are one role — crossing boundaries — with every claim tied to a verified ancient source, deployed to GitHub Pages.

**Architecture:** Hand-written static HTML, one file per screen, served from repo root. A single stylesheet. Four small ES modules: screen data, pure chrome builders, a hotspot controller, and a DOM entry point. Tests are content audits run by Node's built-in test runner against the HTML files on disk — they enforce citation structure, naming consistency, and relative paths rather than unit-testing trivia.

**Tech Stack:** HTML5, CSS3, vanilla ES modules. `node --test` (Node 26 built-in, zero dependencies) for audits. Playwright MCP for browser verification. GitHub Pages for hosting.

**Spec:** `docs/superpowers/specs/2026-12-02-hermes-website-design.md`

## Global Constraints

- **No runtime dependencies.** No bundler, framework, build step, or `npm install`. `package.json` exists only to set `"type": "module"` and a `test` script; it declares no dependencies.
- **No external network requests from any page.** No CDN fonts, no hotlinked images. Fonts and images are committed to the repo.
- **All hrefs and srcs are relative.** `css/styles.css`, never `/css/styles.css`. The site is served from the subpath `/hermesWebsite/`.
- **Naming, locked.** Use: Hermes, Zeus, Odysseus, Maia, Mount Kyllene, Argos Panoptes (then Argos), Kirke, Apollodoros, *kerykeion*. Never: Mercury, Jupiter, Jove, Ulysses, Cyllene, Argus, Circe, Apollodorus, *caduceus* — except inside a first-mention parenthetical gloss, or on `argos.html` and `wrapup.html` where the Roman tradition is named deliberately.
- **Every quoted passage carries** the work, precise line numbers, and the named public-domain translator. Translators: Evelyn-White (1914) for the *Homeric Hymns* and Hesiod; Murray (1919) for the *Odyssey*; Frazer (1921) for Apollodoros.
- **No line number ships unverified.** Task 3 produces `docs/verified-citations.md` by checking every citation against actual public-domain translation text. Later tasks quote only from that file. A citation that cannot be confirmed is cut, not guessed.
- **Every episode page carries the boundary element** (`<section class="boundary">`) in the same position with the same markup shape.
- **One `<h1>` per page.** Semantic `<nav>`, `<main>`, `<footer>` landmarks on every page.
- **Author identity:** every page footer shows the author's name and UT EID. Until Walker supplies them, use the literal string `NAME_EID_PLACEHOLDER`, which Task 11 asserts is gone.

## Review Focus

Failure modes the spec implies that no feature task would otherwise exercise. Each has a test assigned to the task that owns the code.

1. **Absolute paths break the live site.** Served from `/hermesWebsite/`, a single `/css/styles.css` yields an unstyled page. → tested in Task 1 (`structure.test.mjs`), over every HTML file.
2. **JavaScript disabled or module load failure kills navigation.** Nav is JS-injected, so without the `<noscript>` fallback the site becomes a set of orphan pages with no way between them. → tested in Task 2, asserting every page contains a `<noscript>` block linking to all ten screens.
3. **A citation drifts out of sync with the sources page.** A quote edited on an episode page but not on `sources.html` produces a bibliography that contradicts the body. → tested in Task 3, asserting every citation string on an episode page also appears on `sources.html`.
4. **The vase image fails to load and takes the argument with it.** The art screen's claims are about a picture; if it 404s, alt text is the only carrier. → tested in Task 8, asserting substantive alt text of at least 120 characters naming the attributes, plus a browser check that the file resolves.
5. **Hotspots are unreachable without a mouse.** Buttons positioned by percentage are easy to make click-only, failing keyboard and screen-reader users. → tested in Task 8, asserting each hotspot is a `<button>` with `aria-expanded` and `aria-controls`, plus keyboard verification in a real browser.

---

### Task 1: Repo skeleton, screen manifest, structural audits

**Files:**
- Create: `package.json`, `.gitignore`, `README.md`, `js/screens.js`
- Create: `tests/helpers.mjs`, `tests/structure.test.mjs`
- Create: ten empty-but-valid HTML stubs at repo root

**Interfaces:**
- Consumes: nothing.
- Produces: `js/screens.js` exporting `SCREENS` — an ordered array of `{ file: string, nav: string, title: string, episode: boolean }`. Every later task imports this. `tests/helpers.mjs` exporting `ROOT: string`, `read(file: string): string`, `htmlFiles(): string[]`, `stripTags(html: string): string`, `EPISODES: string[]`.

- [ ] **Step 1: Write the failing test**

`tests/helpers.mjs`:

```js
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const read = (file) => readFileSync(join(ROOT, file), 'utf8');
export const htmlFiles = () =>
  readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
// The <noscript> nav is identical on every page; excluding it keeps word
// counts and name audits honest about actual page content.
export const stripTags = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<noscript>[\s\S]*?<\/noscript>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
export const EPISODES = [
  'birth.html', 'cattle.html', 'art.html',
  'moly.html', 'souls.html', 'argos.html',
];
```

`tests/structure.test.mjs`:

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — cannot resolve `../js/screens.js`.

- [ ] **Step 3: Write the minimal implementation**

`package.json`:

```json
{
  "name": "hermes-website",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "description": "Hermes: The Messenger God — final project site",
  "scripts": {
    "test": "node --test \"tests/*.test.mjs\"",
    "serve": "python3 -m http.server 8000"
  }
}
```

`.gitignore`:

```
node_modules/
.DS_Store
*.log
```

`js/screens.js`:

```js
// Single source of truth for navigation order and page titles.
// Imported by js/chrome.js (browser) and tests/ (node).
export const SCREENS = [
  { file: 'index.html',      nav: 'Home',       title: 'Hermes: The Messenger God',       episode: false },
  { file: 'birth.html',      nav: 'Birth',      title: 'Born in a Cave on Kyllene',       episode: true  },
  { file: 'cattle.html',     nav: 'The Theft',  title: 'The Cattle and the Lyre',         episode: true  },
  { file: 'art.html',        nav: 'The Gear',   title: 'Reading the Attributes',          episode: true  },
  { file: 'moly.html',       nav: 'The Moly',   title: 'Holding the Human Shape',         episode: true  },
  { file: 'souls.html',      nav: 'The Dead',   title: 'Leading the Souls',               episode: true  },
  { file: 'argos.html',      nav: 'Argos',      title: 'Argeiphontes',                    episode: true  },
  { file: 'wrapup.html',     nav: 'Wrap-up',    title: 'One Job After All',               episode: false },
  { file: 'commentary.html', nav: 'Commentary', title: 'Project Commentary',              episode: false },
  { file: 'sources.html',    nav: 'Sources',    title: 'Ancient Sources and Translations', episode: false },
];
```

Then create all ten HTML files using exactly this stub, substituting `TITLE` (the manifest `title`) and `SCREEN` (the filename without `.html`). For `index.html` only, the `<title>` element is the bare site name without the ` — Hermes: The Messenger God` suffix, to avoid repeating it:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>TITLE — Hermes: The Messenger God</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body data-screen="SCREEN">
  <main>
    <h1>TITLE</h1>
  </main>
  <script type="module" src="js/site.js"></script>
</body>
</html>
```

Create `css/styles.css` and `js/site.js` as empty files for now so the stub's references resolve.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS, 6 tests.

- [ ] **Step 5: Write README.md**

```markdown
# Hermes: The Messenger God

Final project for an introductory Greek and Roman mythology course.
A static website arguing that Hermes' scattered roles — thief, herald,
inventor, guide of the dead — are one role: he is the god who crosses
boundaries.

**Live site:** https://walkermelon.github.io/hermesWebsite/

## Running locally

The pages use ES modules, which browsers refuse to load over `file://`.
Serve over HTTP instead:

    npm run serve        # python3 -m http.server 8000

Then open http://localhost:8000/

## Tests

    npm test             # node --test "tests/*.test.mjs"

The tests are content audits, not unit tests. They check that every
episode page carries a properly cited passage with a named translator,
that citations match the sources page, that no Roman name variant has
leaked in, and that no absolute path would break on the GitHub Pages
subpath.

## Documents

- Design spec: `docs/superpowers/specs/2026-12-02-hermes-website-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-02-hermes-website.md`
- Verified citations: `docs/verified-citations.md`
```

- [ ] **Step 6: Commit**

```bash
git add package.json .gitignore README.md js/ css/ tests/ *.html
git commit -m "Add repo skeleton, screen manifest, and structural audits"
```

---

### Task 2: Shared chrome, design system, home page

**Files:**
- Create: `js/chrome.js`, `js/site.js`, `css/styles.css`, `fonts/`
- Modify: `index.html`, and all nine other HTML files (add `<noscript>` nav)
- Test: `tests/chrome.test.mjs`

**Interfaces:**
- Consumes: `SCREENS` from `js/screens.js`.
- Produces: `js/chrome.js` exporting `buildNav(currentFile: string): string` and `buildFooter(): string`, both pure — they take a filename and return an HTML string, touching no globals. `js/site.js` is the DOM entry point and exports nothing. CSS custom properties on `:root` consumed by all later pages: `--ground`, `--ink`, `--terracotta`, `--rule`, `--measure`.

- [ ] **Step 1: Write the failing test**

`tests/chrome.test.mjs`:

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/chrome.test.mjs`
Expected: FAIL — cannot resolve `../js/chrome.js`.

- [ ] **Step 3: Write the minimal implementation**

`js/chrome.js`:

```js
import { SCREENS } from './screens.js';

export function buildNav(currentFile) {
  const items = SCREENS.map((s) => {
    const current = s.file === currentFile ? ' aria-current="page"' : '';
    return `<li><a href="${s.file}"${current}>${s.nav}</a></li>`;
  }).join('');
  return `<nav aria-label="Screens"><ul class="nav-list">${items}</ul></nav>`;
}

export function buildFooter() {
  return [
    '<footer>',
    '<p class="byline">NAME_EID_PLACEHOLDER</p>',
    '<p class="footer-note">',
    'Final project, introduction to Greek and Roman mythology. ',
    'All ancient passages quoted from public-domain translations; ',
    'see <a href="sources.html">Sources</a>.',
    '</p>',
    '</footer>',
  ].join('');
}
```

`js/site.js`:

```js
import { buildNav, buildFooter } from './chrome.js';
import { initHotspots } from './hotspots.js';
import { SCREENS } from './screens.js';

function currentFile() {
  const screen = document.body.dataset.screen;
  const match = SCREENS.find((s) => s.file === `${screen}.html`);
  return match ? match.file : 'index.html';
}

function mountChrome() {
  const main = document.querySelector('main');
  if (!main) return;
  main.insertAdjacentHTML('beforebegin', buildNav(currentFile()));
  main.insertAdjacentHTML('afterend', buildFooter());
  // The <noscript> fallback needs no cleanup: browsers do not render its
  // contents when scripting is enabled.
}

mountChrome();
initHotspots();
```

`js/hotspots.js` — stub for now, fully implemented in Task 8:

```js
// Art-screen hotspot controller. No-ops on pages without hotspots.
export function initHotspots() {
  const buttons = document.querySelectorAll('.hotspot');
  if (buttons.length === 0) return;
}
```

Fetch the display face so the `font-family` declarations below are actually
backed by a file. Cormorant Garamond is licensed under the SIL Open Font
License, which permits redistribution, so the `woff2` and its licence are
committed to the repo:

```bash
mkdir -p fonts
# Resolve the woff2 URL (the API returns woff2 only for modern UA strings).
curl -s 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap' \
  -H 'User-Agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36' \
  | grep -o 'https://[^)]*\.woff2' | head -1
# Download it, then the licence.
curl -sL '<woff2-url>' -o fonts/cormorant-garamond-600.woff2
curl -sL 'https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/OFL.txt' \
  -o fonts/OFL-cormorant-garamond.txt
```

Verify both files are non-empty and that the `woff2` is under ~60 KB. If the
download fails, delete `Cormorant Garamond` from the `font-family` stacks below
and rely on the Palatino/Georgia fallbacks — do **not** leave a font named in
CSS with no file behind it.

`css/styles.css`:

```css
/* Display face, self-hosted — no external request. SIL OFL, see fonts/. */
@font-face {
  font-family: "Cormorant Garamond";
  src: url("../fonts/cormorant-garamond-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}

/* Palette drawn from Attic pottery: clay ground, slip-dark ink. */
:root {
  --ground: #f4efe6;
  --ground-raised: #fbf8f2;
  --ink: #241a14;
  --ink-soft: #5c4a3d;
  --terracotta: #a8431c;
  --rule: #d8cdbb;
  --measure: 34rem;
}

*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--ground);
  color: var(--ink);
  font-family: Charter, "Bitstream Charter", "Iowan Old Style", Georgia, serif;
  font-size: 1.0625rem;
  line-height: 1.65;
}

h1, h2, h3, .nav-list, .kicker {
  font-family: "Cormorant Garamond", Palatino, "Palatino Linotype", Georgia, serif;
}

/* Only the 600 weight is self-hosted, so headings must not ask for 700. */
h1, h2, h3 { font-weight: 600; }
h1 { font-size: clamp(1.9rem, 1.3rem + 2.4vw, 3rem); line-height: 1.12; margin: 0 0 1rem; }
h2 { font-size: clamp(1.3rem, 1.1rem + 0.9vw, 1.7rem); margin: 2.5rem 0 0.6rem; }

main {
  max-width: var(--measure);
  margin: 0 auto;
  padding: 2.5rem 1.25rem 4rem;
}

a { color: var(--terracotta); text-decoration-thickness: 1px; text-underline-offset: 2px; }

/* Navigation */
nav { border-bottom: 1px solid var(--rule); background: var(--ground-raised); }
.nav-list {
  display: flex; flex-wrap: wrap; gap: 0.25rem 1.1rem;
  max-width: 60rem; margin: 0 auto; padding: 0.85rem 1.25rem; list-style: none;
}
.nav-list a { text-decoration: none; font-size: 0.95rem; letter-spacing: 0.02em; }
.nav-list a:hover { text-decoration: underline; }
.nav-list a[aria-current="page"] { color: var(--ink); font-weight: 600; border-bottom: 2px solid var(--terracotta); }

/* Primary source quotations — always visually separable from narration. */
blockquote.passage {
  margin: 1.8rem 0;
  padding: 0.2rem 0 0.2rem 1.25rem;
  border-left: 3px solid var(--terracotta);
  font-size: 1.05rem;
}
blockquote.passage p { margin: 0 0 0.6rem; }
blockquote.passage cite {
  display: block;
  font-size: 0.85rem; font-style: normal; color: var(--ink-soft);
  letter-spacing: 0.02em;
}

/* The boundary element — identical on all six episode screens. */
.boundary {
  margin: 3rem 0 0;
  padding: 1.4rem 1.5rem;
  background: var(--ground-raised);
  border-top: 3px solid var(--terracotta);
}
.boundary h2 {
  margin: 0 0 0.5rem;
  font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.14em;
  color: var(--terracotta); font-family: inherit;
}
.boundary p { margin: 0; }

.kicker { color: var(--ink-soft); font-size: 1.05rem; margin: 0 0 1.5rem; }
.greek { font-style: italic; }

footer {
  border-top: 1px solid var(--rule);
  max-width: 60rem; margin: 3rem auto 0; padding: 1.5rem 1.25rem 3rem;
  font-size: 0.85rem; color: var(--ink-soft);
}
.byline { font-weight: 600; color: var(--ink); margin: 0 0 0.4rem; }

:focus-visible { outline: 3px solid var(--terracotta); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

@media print {
  nav, .hotspot { display: none; }
  body { background: #fff; color: #000; }
  main { max-width: none; }
}
```

- [ ] **Step 4: Add the noscript fallback to all ten pages**

Insert immediately after `<body ...>` in every HTML file — the same block in each, since `site.js` removes it once modules load:

```html
  <noscript>
    <ul class="nav-list">
      <li><a href="index.html">Home</a></li>
      <li><a href="birth.html">Birth</a></li>
      <li><a href="cattle.html">The Theft</a></li>
      <li><a href="art.html">The Gear</a></li>
      <li><a href="moly.html">The Moly</a></li>
      <li><a href="souls.html">The Dead</a></li>
      <li><a href="argos.html">Argos</a></li>
      <li><a href="wrapup.html">Wrap-up</a></li>
      <li><a href="commentary.html">Commentary</a></li>
      <li><a href="sources.html">Sources</a></li>
    </ul>
  </noscript>
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, all tests across both files.

- [ ] **Step 6: Write the home page**

Fill `index.html`'s `<main>`. The thesis must be stated outright — this is the screen where the argument is made explicit:

- `<h1>`: Hermes: The Messenger God
- A `.kicker` paragraph posing the problem: Hermes holds a set of jobs that look unrelated — newborn cattle thief, herald of Zeus, inventor of the lyre, helper of Odysseus, guide of the dead.
- A short section stating the thesis in plain terms: these are one job. He is the god who crosses lines no one else may cross, and who makes crossing survivable for others.
- A section, "How to read this site," explaining that each following screen takes one episode and names the boundary it crosses, and that the pattern is the point.
- Roughly 350–450 words total. Do not cite a passage here; the home screen frames, the episode screens prove.

- [ ] **Step 7: Verify in a browser**

Run: `npm run serve`, then load `http://localhost:8000/` with Playwright MCP. Confirm the nav renders above `<main>`, the footer below it, "Home" carries the current-page marker, and no console errors appear.

- [ ] **Step 8: Commit**

```bash
git add js/ css/ tests/ *.html
git commit -m "Add shared chrome, design system, and home page"
```

---

### Task 3: Verify citations, build the sources page, write the birth screen

This is the project's highest-risk task. It establishes the citation apparatus every later screen depends on, and it is the task that converts recalled line numbers into verified ones.

**Files:**
- Create: `docs/verified-citations.md`
- Modify: `sources.html`, `birth.html`
- Test: `tests/citations.test.mjs`, `tests/names.test.mjs`

**Interfaces:**
- Consumes: the design spec's source map; `EPISODES` from `tests/helpers.mjs`.
- Produces: `docs/verified-citations.md` — for each passage: an id, the work, verified line numbers, translator, the exact quoted text, and the URL of the public-domain source consulted. Every later episode task quotes only from this file. Also produces the episode-page HTML pattern (`blockquote.passage` + `cite` + `.boundary`) that Tasks 4–9 repeat.

- [ ] **Step 1: Verify every citation against public-domain source text**

For each passage in the spec's source map, fetch the public-domain translation and confirm the line numbers and wording. Primary places to look: the Perseus Digital Library (`www.perseus.tufts.edu`), Project Gutenberg (Evelyn-White's *Hesiod, the Homeric Hymns and Homerica*; Murray's *Odyssey*), and `topostext.org`.

Citations to confirm, each of which the spec asserts:

| id | Claim | Proposed citation |
|---|---|---|
| `hymn-birth` | Maia bears Hermes in a cave on Kyllene; he is the gods' herald | *Hom. Hymn* 4.1–9 |
| `hymn-oneday` | Born at dawn, plays the lyre by midday, steals the cattle by evening | *Hom. Hymn* 4.17–19 |
| `theogony-maia` | Maia bore Hermes, herald of the immortals | Hesiod *Theog.* 938–939 |
| `hymn-tracks` | He reverses the cattle's tracks and weaves sandals of myrtle twigs | *Hom. Hymn* 4.68–86 |
| `hymn-denial` | The infant denies the theft from the cradle | *Hom. Hymn* 4.260–277 |
| `hymn-exchange` | Lyre traded to Apollo; Apollo gives the golden staff | *Hom. Hymn* 4.496–532 |
| `od-moly` | Hermes gives Odysseus the moly against Kirke | *Od.* 10.275–308 |
| `od-souls` | Hermes summons the suitors' souls with the golden *rhabdos* | *Od.* 24.1–14 |
| `od-argeiphontes` | Homer's standing epithet for Hermes | *Od.* 1.38, 5.43 |
| `apollodoros-argos` | Hermes kills Argos Panoptes; hence *Argeiphontes* | Apollodoros 2.1.3 |
| `ovid-argos` | The pipes-and-beheading version — Roman, "Mercury" | Ovid *Met.* 1.668–721 |
| `thuc-herms` | The herms mutilated at Athens, 415 BCE | Thucydides 6.27 |

Record each as it is actually found. Where a line number is off, correct it. Where a passage cannot be located in a public-domain translation, **cut the claim and note the cut** — the screen is rewritten to rely on a passage that was verified. Note also that `od-argeiphontes` line numbers vary by edition; if 1.38 and 5.43 do not both check out, cite whichever occurrences do.

Write the results to `docs/verified-citations.md` with this structure per entry:

```markdown
### hymn-oneday

- **Work:** Homeric Hymn 4 (to Hermes), lines 17–19
- **Translator:** Hugh G. Evelyn-White, 1914 (public domain)
- **Source consulted:** <url>
- **Verified:** yes — line numbers and wording confirmed
- **Text:**
  > Born with the dawning, at mid-day he played on the lyre,
  > and in the evening he stole the cattle of far-shooting Apollo.
```

- [ ] **Step 2: Write the failing tests**

`tests/citations.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags, EPISODES } from './helpers.mjs';

const TRANSLATORS = /Evelyn-White|Murray|Frazer/;

test('every episode page quotes at least one ancient passage', () => {
  for (const f of EPISODES) {
    assert.match(read(f), /<blockquote class="passage">/, `${f} has no passage`);
  }
});

test('every passage carries a cite with line numbers and a translator', () => {
  for (const f of EPISODES) {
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
  for (const f of EPISODES) {
    const html = read(f);
    assert.match(html, /<section class="boundary">/, `${f} missing boundary element`);
    assert.match(html, /The boundary crossed/i, `${f} missing boundary heading`);
  }
});

// Review Focus 3: a citation must never drift out of sync with the bibliography.
test('every work cited on an episode page appears on sources.html', () => {
  const sources = stripTags(read('sources.html'));
  const works = new Set();
  for (const f of EPISODES) {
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

test('sources.html credits all three translators with dates', () => {
  const s = stripTags(read('sources.html'));
  for (const t of ['Evelyn-White', 'Murray', 'Frazer']) {
    assert.ok(s.includes(t), `sources.html missing translator ${t}`);
  }
  assert.match(s, /1914/);
  assert.match(s, /1919/);
  assert.match(s, /1921/);
});
```

`tests/names.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, stripTags, htmlFiles } from './helpers.mjs';

// Roman and Latinized forms are errors everywhere except where the Roman
// tradition is discussed on purpose, or inside a first-mention gloss.
const BANNED = ['Mercury', 'Jupiter', 'Jove', 'Ulysses', 'Cyllene', 'Argus', 'Circe', 'Apollodorus', 'caduceus'];
const DELIBERATE = new Set(['argos.html', 'wrapup.html', 'sources.html', 'commentary.html']);

const glosses = (text) => text.match(/\(([^)]*)\)/g)?.join(' ') ?? '';

test('no Roman or Latinized name leaks outside its allowed context', () => {
  for (const f of htmlFiles()) {
    if (DELIBERATE.has(f)) continue;
    const text = stripTags(read(f));
    const outside = text.replace(/\(([^)]*)\)/g, ' ');
    for (const name of BANNED) {
      assert.ok(
        !new RegExp(`\\b${name}\\b`, 'i').test(outside),
        `${f} uses "${name}" outside a parenthetical gloss`,
      );
    }
  }
});

test('argos.html names Ovid explicitly where it uses the Roman version', () => {
  const text = stripTags(read('argos.html'));
  assert.ok(text.includes('Ovid'), 'argos.html uses Roman material without naming Ovid');
  assert.ok(text.includes('Apollodoros'), 'argos.html must lead with the Greek source');
});

test('the Greek forms are actually used', () => {
  assert.ok(stripTags(read('birth.html')).includes('Kyllene'));
  assert.ok(stripTags(read('moly.html')).includes('Kirke'));
  assert.ok(stripTags(read('argos.html')).includes('Argos'));
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `node --test tests/citations.test.mjs tests/names.test.mjs`
Expected: FAIL — `birth.html` has no passage; `sources.html` lists no translators.

- [ ] **Step 4: Write sources.html**

Full bibliography in `<main>`, organized by work, each entry giving: the ancient work and the passages cited on this site, the translator with date, a note that the translation is public domain, and a link to the text consulted. Write every outbound link as `<a href="https://…" rel="noopener noreferrer">`; `tests/final.test.mjs` asserts this on all external anchors.

The work names here must match the `<cite>` text on the episode pages exactly up to the first digit, because that is how `tests/citations.test.mjs` pairs them — so a page citing `Apollodoros, Bibliotheke 2.1.3` requires the string `Apollodoros, Bibliotheke` to appear on this page. Add a short headnote explaining that all translations are public domain and why that matters (so the project quotes freely without infringing). Include the Met accession entry as a placeholder line for Task 8 to fill in, marked with the literal string `ART_CREDIT_PENDING` so Task 8's test can assert it is gone.

- [ ] **Step 5: Write birth.html using the verified passages**

Fill `<main>` following the three-part content model. This is the pattern Tasks 4–7 repeat:

```html
  <main>
    <h1>Born in a Cave on Kyllene</h1>
    <p class="kicker">ONE-SENTENCE FRAMING OF THE EPISODE</p>

    <p>NARRATION — 200-300 words. Maia, a daughter of Atlas, bears Hermes
      in a cave on Mount Kyllene in Arkadia, away from the household of
      the gods. Keep to what the hymn says.</p>

    <blockquote class="passage">
      <p>VERIFIED QUOTED TEXT from docs/verified-citations.md (hymn-birth)</p>
      <cite>Homeric Hymn 4 (to Hermes) 1&ndash;9, trans. Evelyn-White (1914)</cite>
    </blockquote>

    <p>ANALYSIS — 150-250 words on what the setting establishes.</p>

    <blockquote class="passage">
      <p>VERIFIED QUOTED TEXT (hymn-oneday)</p>
      <cite>Homeric Hymn 4 (to Hermes) 17&ndash;19, trans. Evelyn-White (1914)</cite>
    </blockquote>

    <section class="boundary">
      <h2>The boundary crossed</h2>
      <p>Hermes is born outside: outside the household, outside legitimacy,
        in a cave rather than on Olympos — and he does not stay there.
        2-4 sentences.</p>
    </section>
  </main>
```

Use Hesiod *Theog.* 938–939 as a second witness if it verified. Name the mountain Kyllene throughout, glossing "(Latinized as Cyllene)" at first mention only.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add docs/verified-citations.md sources.html birth.html tests/
git commit -m "Verify citations, add sources page and birth screen"
```

---

### Task 4: The cattle theft and the lyre

**Files:**
- Modify: `cattle.html`
- Test: `tests/citations.test.mjs` and `tests/names.test.mjs` already cover this page; add one page-specific assertion.

**Interfaces:**
- Consumes: verified passages `hymn-tracks`, `hymn-denial`, `hymn-exchange` from `docs/verified-citations.md`; the page pattern from Task 3 Step 5.
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

Append to `tests/citations.test.mjs`:

```js
test('cattle.html covers the theft, the denial, and the exchange', () => {
  const text = stripTags(read('cattle.html'));
  for (const beat of ['lyre', 'tortoise', 'Apollo']) {
    assert.ok(text.includes(beat), `cattle.html does not mention ${beat}`);
  }
  const quotes = read('cattle.html').match(/<blockquote class="passage">/g) ?? [];
  assert.ok(quotes.length >= 2, 'cattle.html should quote at least two passages');
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/citations.test.mjs`
Expected: FAIL — `cattle.html` has no passages.

- [ ] **Step 3: Write cattle.html**

Follow the Task 3 Step 5 pattern exactly: `h1`, `.kicker`, narration, `blockquote.passage` with `cite`, analysis, second passage, `section.boundary`.

Content requirements:
- Narration (250–350 words): the newborn leaves the cave, finds a tortoise and makes the lyre from its shell, drives fifty of Apollo's cattle out of Pieria, reverses their tracks so the trail runs backwards, and wears sandals he weaves himself. Apollo tracks him anyway; Hermes lies in the cradle; the quarrel goes to Zeus; it ends in an exchange — Hermes gives up the lyre, Apollo gives him the golden staff.
- Quote `hymn-tracks` and at least one of `hymn-denial` / `hymn-exchange`.
- Analysis (200–300 words): the reversed tracks are the detail to dwell on. He does not merely cross a property line; he makes the direction of the crossing unreadable. And the episode ends not in punishment but in a trade — the first exchange, which is why the thief becomes the god of heralds and of honest dealing.
- Boundary element: property lines, and the legibility of direction itself.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add cattle.html tests/citations.test.mjs
git commit -m "Add the cattle theft and lyre screen"
```

---

### Task 5: Odysseus, Kirke, and the moly

**Files:**
- Modify: `moly.html`
- Test: add a page-specific assertion to `tests/citations.test.mjs`

**Interfaces:**
- Consumes: verified passage `od-moly`; the page pattern from Task 3 Step 5.
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

Append to `tests/citations.test.mjs`:

```js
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/citations.test.mjs`
Expected: FAIL — `moly.html` has no content.

- [ ] **Step 3: Write moly.html**

Follow the Task 3 Step 5 pattern.

Content requirements:
- Narration (250–350 words): Odysseus' men go to Kirke's house and are turned into swine. As Odysseus goes to face her, Hermes meets him on the way — in the likeness of a young man — and gives him the plant that will protect him, explaining what Kirke will do and how to answer it. Name it the way Homer does: the gods call it *moly*. Gloss "Kirke (Latinized as Circe)" on first mention only.
- Quote `od-moly`.
- Analysis (200–300 words): Kirke's power is to unmake the boundary between human and animal — not to kill men but to turn them into something else. Hermes' countermeasure holds the line. Note what kind of help this is: not force, but knowledge and a passport-like object, exactly as on the art screen. Note too that Hermes arrives *on the way* — he meets Odysseus in transit, which is where Hermes always is.
- Boundary element: human and animal; the shape a person holds.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add moly.html tests/citations.test.mjs
git commit -m "Add the moly and Kirke screen"
```

---

### Task 6: Leading the souls

**Files:**
- Modify: `souls.html`
- Test: add a page-specific assertion to `tests/citations.test.mjs`

**Interfaces:**
- Consumes: verified passage `od-souls`; the page pattern from Task 3 Step 5.
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

Append to `tests/citations.test.mjs`:

```js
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/citations.test.mjs`
Expected: FAIL — `souls.html` has no content.

- [ ] **Step 3: Write souls.html**

Follow the Task 3 Step 5 pattern.

Content requirements:
- Narration (250–350 words): at the opening of *Odyssey* 24, Hermes Kyllenios calls out the souls of the dead suitors, holding the golden *rhabdos* with which he lulls the eyes of whomever he wishes and wakes others out of sleep, and leads them down to the meadow of asphodel.
- Quote `od-souls`.
- Analysis (200–300 words): be precise about the title. Homer shows Hermes doing this work without calling him *psychopompos* — the title is later, and the page should say so rather than retroject it. That restraint is itself a close-reading move. Then: this is the one crossing that runs one way, and note that the same wand that moves souls also moves people between sleep and waking, which is the link to the Argos screen.
- Boundary element: living and dead; a crossing with no return.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add souls.html tests/citations.test.mjs
git commit -m "Add the psychopompos screen"
```

---

### Task 7: Argeiphontes — the killing of Argos

The screen where the Greek/Roman source problem is handled in the open.

**Files:**
- Modify: `argos.html`
- Test: `tests/names.test.mjs` already asserts Ovid and Apollodoros are named; add the source-distinction assertion.

**Interfaces:**
- Consumes: verified passages `apollodoros-argos`, `od-argeiphontes`, `ovid-argos`; the page pattern from Task 3 Step 5.
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

Append to `tests/names.test.mjs`:

```js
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/names.test.mjs`
Expected: FAIL — `argos.html` has no content.

- [ ] **Step 3: Write argos.html**

Follow the Task 3 Step 5 pattern, with one addition: a short, visually marked aside on the source problem.

Content requirements:
- Narration (250–350 words): Zeus desires Io; Hera sets Argos Panoptes, the all-seeing watcher whose eyes never all close at once, to guard her; Zeus sends Hermes, who kills Argos — and from this the epithet *Argeiphontes*, Argos-slayer.
- Quote `apollodoros-argos` (Frazer). Note that Homer already uses *Argeiphontes* as a standing epithet, citing `od-argeiphontes` — the epithet is older than any surviving full narrative of the killing, which is a genuinely interesting observation and belongs on the page.
- **The source aside** (150–250 words), in its own `<section class="source-note">`: the version most people picture — Hermes lulling Argos to sleep with pipes and then beheading him — comes from Ovid, *Metamorphoses* 1.668–721, a Roman poem that calls the god Mercury. This site leads with Apollodoros because the project is about Greek material; Ovid is named as the later Roman elaboration rather than blended in. Explain what the difference costs and reveals.
- Add CSS for `.source-note` in `css/styles.css`: dashed left border in `--rule`, smaller type, `--ink-soft`, so it reads as methodological aside rather than narrative.
- Analysis and boundary element: waking and sleep. Argos is a guard posted at a threshold whose defining trait is that he never fully closes his eyes; Hermes closes them. The wand that does it is the same one from the souls screen.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add argos.html css/styles.css tests/names.test.mjs
git commit -m "Add the Argos screen with explicit Greek/Roman source handling"
```

---

### Task 8: The interactive art screen

**Files:**
- Modify: `art.html`, `js/hotspots.js`, `css/styles.css`, `sources.html`
- Create: `img/<chosen-vase>.jpg`
- Test: `tests/art.test.mjs`

**Interfaces:**
- Consumes: `initHotspots()` stub from Task 2.
- Produces: `initHotspots(): void` — fully implemented; finds `.hotspot` buttons, toggles the panel named by each button's `data-target`, maintains `aria-expanded`, closes on `Escape`, and no-ops on pages with no hotspots.

- [ ] **Step 1: Source a public-domain vase image**

Query the Met's Open Access collection API — no key required:

```bash
curl -s 'https://collectionapi.metmuseum.org/public/collection/v1/search?q=Hermes&medium=Vases' | head -c 2000
```

Then for candidate ids:

```bash
curl -s 'https://collectionapi.metmuseum.org/public/collection/v1/objects/<id>' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["title"], "|", d["objectDate"], "|", d["isPublicDomain"], "|", d["primaryImage"], "|", d["accessionNumber"], "|", d["classification"])'
```

Accept a candidate only if `isPublicDomain` is `true` and Hermes' hat, staff, and sandals are actually legible in the image. Download to `img/`, keeping the file under roughly 600 KB so the page loads quickly:

```bash
curl -sL '<primaryImage>' -o img/hermes-vase.jpg
```

Record museum, title, date, technique, accession number, and the CC0/public-domain status. If no Met object works, try the Rijksmuseum or British Museum open collections. Per the spec: if no single vase shows the attributes clearly, use two images side by side — a hand-drawn illustration is not an acceptable fallback.

- [ ] **Step 2: Write the failing test**

`tests/art.test.mjs`:

```js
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
  assert.ok(/myrtle/i.test(text), 'the hymn\'s woven sandals are the whole point');
  assert.ok(/4\.7\d/.test(text) || /79/.test(text), 'cite the hymn passage on the sandals');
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
```

- [ ] **Step 3: Run it to verify it fails**

Run: `node --test tests/art.test.mjs`
Expected: FAIL — `art.html` has no image.

- [ ] **Step 4: Implement the hotspot controller**

`js/hotspots.js`:

```js
// Art-screen hotspot controller. No-ops on pages without hotspots.
export function initHotspots() {
  const buttons = [...document.querySelectorAll('.hotspot')];
  if (buttons.length === 0) return;

  const panels = new Map(
    buttons.map((b) => [b, document.getElementById(b.dataset.target)]),
  );

  function closeAll() {
    for (const [button, panel] of panels) {
      button.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    }
  }

  function open(button) {
    const wasOpen = button.getAttribute('aria-expanded') === 'true';
    closeAll();
    if (wasOpen) return;
    button.setAttribute('aria-expanded', 'true');
    const panel = panels.get(button);
    if (panel) panel.hidden = false;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => open(button));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const active = buttons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (!active) return;
    closeAll();
    active.focus();
  });

  closeAll();
}
```

- [ ] **Step 5: Write art.html**

Structure, with `left`/`top` percentages set from the chosen image:

```html
  <main>
    <h1>Reading the Attributes</h1>
    <p class="kicker">ONE SENTENCE: the gear is the argument.</p>
    <p>INTRO — 150-200 words on what vase painters consistently give him.</p>

    <figure class="vase">
      <div class="vase-frame">
        <img src="img/hermes-vase.jpg" alt="SUBSTANTIVE DESCRIPTION, 120+ chars, naming the broad-brimmed hat, the herald's staff, and the winged sandals, plus the figure's pose and the vase technique.">
        <button class="hotspot" style="left: 00.0%; top: 00.0%"
                data-target="panel-petasos" aria-expanded="false"
                aria-controls="panel-petasos">
          <span class="visually-hidden">The hat</span><span aria-hidden="true">1</span>
        </button>
        <!-- repeat for panel-kerykeion, panel-sandals, and panel-chlamys if visible -->
      </div>
      <figcaption>
        MUSEUM, title, approximate date, technique. Accession number.
        Image in the public domain (CC0).
      </figcaption>
    </figure>

    <div class="panels">
      <section class="panel" id="panel-petasos" hidden>
        <h2><span class="greek">πέτασος</span> petasos</h2>
        <p>The wide-brimmed traveller's sun hat. 80-120 words: gear for
          someone permanently on the road and never arrived.</p>
      </section>
      <section class="panel" id="panel-kerykeion" hidden>
        <h2><span class="greek">κηρύκειον</span> kerykeion</h2>
        <p>The herald's staff. 80-120 words: carrying it made a herald
          untouchable. Less a weapon than a passport.</p>
      </section>
      <section class="panel" id="panel-sandals" hidden>
        <h2>Winged sandals</h2>
        <p>80-150 words on the disagreement: painters give him wings for
          speed, but in the hymn the sandals he makes are woven myrtle
          twigs, worn to disguise his tracks. The painters' sandals cross
          space; the hymn's sandals hide the crossing.</p>
        <blockquote class="passage">
          <p>VERIFIED TEXT from hymn-tracks, the sandal lines</p>
          <cite>Homeric Hymn 4 (to Hermes) 79&ndash;86, trans. Evelyn-White (1914)</cite>
        </blockquote>
      </section>
    </div>

    <section class="boundary">
      <h2>The boundary crossed</h2>
      <p>Every attribute is equipment for crossing. 2-4 sentences.</p>
    </section>
  </main>
```

Add to `css/styles.css`: `.vase-frame { position: relative; }` with `img { display:block; width:100%; height:auto; }`; `.hotspot { position:absolute; transform:translate(-50%,-50%); width:2.25rem; height:2.25rem; border-radius:50%; border:2px solid var(--ground-raised); background:var(--terracotta); color:var(--ground-raised); cursor:pointer; }`; a `.visually-hidden` utility; `.panel` styling matching `.boundary`; and a `@media (max-width: 40rem)` block confirming `.panels` sits below the figure in source order (it already does, so no reordering is needed — document that).

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Verify hotspot placement and keyboard access in a real browser**

Run `npm run serve`, then with Playwright MCP against `http://localhost:8000/art.html`:
1. Screenshot at 1280×800, 768×1024, and 375×812. Confirm each hotspot sits on its object at all three widths; adjust the percentages and re-screenshot until they do.
2. Tab to each hotspot and press Enter. Confirm the right panel opens, `aria-expanded` flips to `true`, and the previously open panel closes.
3. Press Escape. Confirm the panel closes and focus returns to the button.
4. At 375px, confirm the open panel renders below the image, not over it.
5. Check the console for errors.

- [ ] **Step 8: Update sources.html and commit**

Replace `ART_CREDIT_PENDING` with the full image credit: museum, title, date, technique, accession number, public-domain status, and the collection URL.

```bash
git add art.html js/hotspots.js css/styles.css sources.html img/ tests/art.test.mjs
git commit -m "Add the interactive art screen with a public-domain vase"
```

---

### Task 9: Wrap-up with the herms

**Files:**
- Modify: `wrapup.html`
- Test: `tests/wrapup.test.mjs`

**Interfaces:**
- Consumes: verified passage `thuc-herms`; the six boundary statements written in Tasks 3–8.
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

`tests/wrapup.test.mjs`:

```js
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/wrapup.test.mjs`
Expected: FAIL — `wrapup.html` has no content.

- [ ] **Step 3: Write wrapup.html**

Content requirements:
- Open by listing the jobs again as they looked on the home screen, then restate them as the single job, now earned rather than asserted (150–250 words).
- A section gathering the six crossings in one place — one short line each, referring back to the screens. This is the payoff of the repeated boundary element.
- **The herms section** (300–400 words), the strongest evidence: square stone pillars with a bearded head, set at house doorways, at city gates, and at crossroads. Athenians put Hermes physically on the line between inside and outside, which is the thesis expressed in stone rather than in story. Quote `thuc-herms` on the mutilation of the herms in 415 BCE and the alarm it caused before the Sicilian expedition — people do not panic about defaced decoration; they panic when the markers guarding their thresholds are attacked.
- A closing section (150–250 words) that states what follows: the jobs are not a list, they are one function seen from different sides; and a messenger god is not a minor god but the one who makes the Olympian order reachable at all.
- Here the Roman tradition may be named if useful (the `names.test.mjs` allow-list permits it on this page), but only deliberately.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add wrapup.html tests/wrapup.test.mjs
git commit -m "Add wrap-up screen with the herms as material evidence"
```

---

### Task 10: Project commentary

The commentary is a course requirement and must be true. It describes Walker's process and is drafted from what actually happened during this build, for him to revise into his own voice.

**Files:**
- Modify: `commentary.html`
- Test: `tests/commentary.test.mjs`

**Interfaces:**
- Consumes: the git history of this repo, and `docs/verified-citations.md` (specifically, any citation that was corrected or cut).
- Produces: nothing other tasks consume.

- [ ] **Step 1: Write the failing test**

`tests/commentary.test.mjs`:

```js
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/commentary.test.mjs`
Expected: FAIL — `commentary.html` has no content.

- [ ] **Step 3: Write commentary.html**

600–900 words, first person, covering:
- **Conception:** why Hermes, and how the topic moved from "a god with a lot of jobs" to a specific arguable thesis about boundary-crossing. The honest version: the outline was organized by episode before it had an argument, and the argument came after.
- **Process:** the screen-by-screen build; why each screen ends with the same boundary element; the decision to put the thesis on the home screen rather than withholding it.
- **Challenges**, concretely — and only what actually happened, drawn from `docs/verified-citations.md` and the git log:
  - Checking line numbers against public-domain translations, and what had to be corrected or cut.
  - The Ovid problem on the Argos screen, and the decision to name the Roman source instead of blending it.
  - Choosing Greek spellings consistently, including the awkward ones.
  - Finding a vase whose attributes were legible and whose licence permitted reuse.
- **Future direction:** what a longer version would add — herms as an archaeological chapter of its own, Hermes Agoraios and the marketplace, or the Hymn's relationship to Delphic cult.
- **Disclosure:** a straight paragraph on how AI assistance was used — design discussion, drafting, and the build — and what Walker did himself: direction, selection, revision, and verification. Keep it factual.

Flag clearly, in the handoff message, that Walker must revise this into his own voice and confirm every statement is true before submitting.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add commentary.html tests/commentary.test.mjs
git commit -m "Add project commentary"
```

---

### Task 11: Final verification and deploy

**Files:**
- Modify: whichever files the audits flag; all ten HTML files (author identity)
- Test: `tests/final.test.mjs`

**Interfaces:**
- Consumes: everything.
- Produces: a live site at `https://walkermelon.github.io/hermesWebsite/`.

- [ ] **Step 1: Write the failing test**

`tests/final.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, htmlFiles, stripTags } from './helpers.mjs';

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

test('each episode page is substantial enough to carry an argument', () => {
  for (const f of ['birth.html', 'cattle.html', 'moly.html', 'souls.html', 'argos.html', 'wrapup.html']) {
    const words = stripTags(read(f)).split(/\s+/).length;
    assert.ok(words >= 350, `${f} is only ${words} words`);
  }
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test tests/final.test.mjs`
Expected: FAIL — placeholders still present; meta descriptions missing.

- [ ] **Step 3: Fill in author identity and meta descriptions**

Replace `NAME_EID_PLACEHOLDER` in `js/chrome.js` with Walker's name and UT EID as supplied. Add a distinct `<meta name="description">` to each of the ten pages, each one describing that specific screen.

- [ ] **Step 4: Run the full suite**

Run: `npm test`
Expected: PASS, every test in every file.

- [ ] **Step 5: Verify the whole site in a browser locally**

Run `npm run serve`, then with Playwright MCP:
1. Walk all ten pages. Confirm nav, footer, and current-page marker on each.
2. Screenshot each page at 375px and 1280px. Look for overflow, cramped type, and broken layout.
3. Confirm zero console errors anywhere.
4. Disable JavaScript and reload `index.html`. Confirm the `<noscript>` nav is visible and usable, and prose is readable. (Review Focus 2.)

- [ ] **Step 6: Commit and push**

```bash
git add -A
git commit -m "Fill author identity and meta descriptions; final audits pass"
git push -u origin main
```

- [ ] **Step 7: Enable GitHub Pages**

This needs the repo owner and cannot be scripted — `gh` is not installed. Ask Walker to do it:

> GitHub → `Walkermelon/hermesWebsite` → **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: **`main`**, folder: **`/ (root)`** → Save. First build takes a minute or two.

- [ ] **Step 8: Verify the deployed site**

Once Pages reports a deployment, load `https://walkermelon.github.io/hermesWebsite/` in a real browser and confirm:
1. The page is **styled** — if it is unstyled, an absolute path leaked past the Task 1 audit. (Review Focus 1.)
2. The vase image loads on `art.html`, and hotspots still land correctly.
3. Every nav link works on the live subpath.
4. The browser console is clean.
5. Hard-reload once to rule out a stale cache.

- [ ] **Step 9: Hand off**

Report to Walker: the live URL, the list of citations that were corrected or cut during verification, the vase chosen with its accession number and licence, and the two items he must personally do before submitting — revise the commentary into his own voice and confirm it is accurate, and read through the mythology prose as the author of record.

---

## Notes for the executor

- **Run `npm test` after every task**, not just the one you are on. The audits are global; content added in Task 7 can break a test written in Task 3, which is the point of them.
- **Do not invoke the runner with a bare directory.** On Node 26, `node --test tests` and `node --test tests/` both fail with `MODULE_NOT_FOUND`, because the argument is resolved as a module rather than scanned as a directory. Verified. Use `npm test` (which passes the quoted glob `"tests/*.test.mjs"`) or an explicit file path such as `node --test tests/chrome.test.mjs`. `tests/helpers.mjs` is correctly ignored by the glob, so it is never executed as a test.
- **Never invent a line number.** If `docs/verified-citations.md` does not contain a verified passage for a claim, either verify it the same way Task 3 did and add it, or rewrite the claim to rest on a passage that is verified.
- **Prose is drafted for revision.** Walker is the author of record. Write in clear, plain English; avoid inflated diction and avoid the phrase "the Greeks believed," which the rubric explicitly penalizes. Attribute beliefs to sources: "the Hymn presents," "Apollodoros reports."
- **Word budgets are guidance, not targets.** The `final.test.mjs` floor of 350 words per episode page is a floor, not a goal.
