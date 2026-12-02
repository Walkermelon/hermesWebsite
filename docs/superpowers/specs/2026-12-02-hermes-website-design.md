# Hermes: The Messenger God — Design Spec

**Date:** 2026-12-02
**Author:** Walker (with Claude)
**Course deliverable:** Final project, intro Greek & Roman mythology
**Hard deadline:** Monday, December 7, 11:59pm (48-hour grace period applies)

---

## 1. Purpose

Build a static website that serves as the final project for an introductory Greek
and Roman mythology course. The site presents one argument about Hermes across
eight screens, using ancient sources as evidence, and includes the required
project commentary.

The site is submitted to Canvas as a **live URL** (GitHub Pages), published from
the existing `github.com/Walkermelon/hermesWebsite` repository.

### Thesis

Hermes appears to hold an incoherent set of jobs: thief, herald, inventor,
guide of the dead, helper of heroes. The site argues these are **one job**.
Hermes is the god who crosses lines that no one else may cross, and who makes
crossing safe for others.

Every episode screen is organized to expose one specific boundary, so the reader
assembles the pattern before the wrap-up states it.

### Success criteria

1. Every episode screen quotes and precisely cites at least one ancient source.
   (Course minimum is one source for the whole project; the site far exceeds it.)
2. The thesis is stated on the home screen and visibly reinforced by an
   identical structural element on all six episode screens.
3. The art screen's hotspots work by mouse, keyboard, and touch, and land
   correctly on the object at every viewport width.
4. The commentary screen satisfies the course requirement to reflect on
   conception, process, challenges, and future direction.
5. The site loads with no external network requests beyond the page itself —
   no CDN fonts, no hotlinked museum images.
6. Readable and navigable on a phone.
7. Greek names are spelled consistently and Roman equivalents are never
   substituted silently.

### Non-goals

- No build step, bundler, framework, or package dependencies.
- No CMS, no content collections, no Markdown pipeline.
- No analytics, cookies, comment system, or contact form.
- Not a survey of Hermes. Material that does not serve the boundary thesis is
  cut, however interesting.

---

## 2. Approach decision

Hand-written static multi-page HTML/CSS/vanilla JS, no build step.

Considered and rejected:

- **Eleventy/Astro with layouts.** Solves nav duplication properly and would let
  prose live in Markdown. Rejected because nine pages of rarely-edited content
  don't justify a toolchain, and `npm install` introduces a failure mode five
  days before a hard deadline.
- **Single-page scroll narrative.** Rejected because it fights the screen-based
  outline, eliminates per-screen URLs, and makes an interactive art module
  awkward mid-scroll on mobile.

---

## 3. Architecture

### File layout

Flat at repo root so GitHub Pages serves it with zero configuration.

```
index.html          Home — the question and the thesis
birth.html          Maia and the cave on Mount Kyllene
cattle.html         The theft of Apollo's cattle; the invention of the lyre
art.html            Interactive vase — the attributes of a boundary-crosser
moly.html           Odysseus, Kirke, and the moly
souls.html          Leading the dead
argos.html          Argeiphontes — the killing of Argos
wrapup.html         All his jobs, resolved into one (includes the herms)
commentary.html     Project commentary (course requirement)
sources.html        Full citations with translators credited
css/styles.css      Single stylesheet
js/site.js          Shared nav/footer injection + art hotspot behavior
img/                Committed CC0 image assets
fonts/              Self-hosted woff2 display face (open license)
README.md           What this is, how to run it locally, deploy notes
```

### Shared chrome

`js/site.js` holds a single ordered array of screens and injects the `<nav>` and
`<footer>` into every page, so navigation is defined once rather than maintained
in nine copies. Each page includes a `<noscript>` list of plain anchor links as
a fallback, so navigation survives with JavaScript disabled.

The nav marks the current screen via a `data-screen` attribute on `<body>`,
matched against the screen array.

### Module boundaries

`js/site.js` contains two independent units with no shared state:

- **Chrome renderer.** Input: `document.body.dataset.screen`. Effect: injects
  nav and footer. Depends on nothing else.
- **Hotspot controller.** Input: `.hotspot` buttons and their
  `data-target` panel ids, present only on `art.html`. Effect: toggles panel
  visibility and ARIA state. Exits immediately if no hotspots are on the page.

Either can be changed without touching the other.

---

## 4. Content model

Every episode screen uses the same three-part structure:

1. **The episode.** Tight narration of what happens.
2. **The passage.** A block quote of the actual ancient text, with precise
   citation and named translator. Visually distinct from narration so primary
   source is never confusable with commentary.
3. **"The boundary crossed."** A short closing block, styled identically on all
   six episode screens, naming the specific line Hermes crosses here.

Element 3 is the mechanism of the argument. Its consistency is a requirement,
not a stylistic preference.

### Source map

| Screen | Primary ancient source(s) | Boundary crossed |
|---|---|---|
| Birth | *Homeric Hymn* 4 (*to Hermes*) 1–19; Hesiod *Theogony* 938–939 | Cave to Olympos; born outside the legitimate household |
| Cattle & lyre | *Hom. Hymn* 4.68–86 (reversed tracks, woven sandals); 4.260–277 (denial in the cradle); 4.496–532 (the exchange; Apollo's golden staff) | Property lines — and, by reversing the tracks, direction itself |
| Art | The vase, cited by museum accession number | The attributes are crossing equipment |
| Moly | *Odyssey* 10.275–308 | Human and animal — Kirke unmakes men into swine; moly holds the line |
| Souls | *Odyssey* 24.1–14 | Living and dead; the only crossing that runs one way |
| Argos | Apollodoros *Bibliotheke* 2.1.3; the Homeric epithet *Argeiphontes* (*Od.* 1.38, 5.43); Ovid *Met.* 1.668–721 cited explicitly as later Roman | Waking and sleep — he shuts the eye that never shuts |
| Wrap-up | Thucydides 6.27 (mutilation of the herms, 415 BCE) | Resolves the pattern |

### Translations

Only public-domain translations are quoted, credited on every quote and listed
on `sources.html`:

- Hugh G. Evelyn-White (1914) — *Homeric Hymns*, Hesiod
- A. T. Murray (1919) — *Odyssey*
- J. G. Frazer (1921) — Apollodoros

**Implementation requirement:** every line number in the source map must be
verified against the actual public-domain translation text before it ships.
Line numbers recalled from memory are not acceptable in a cited project. Any
citation that cannot be confirmed is either corrected or the claim is cut.

### Two deliberate analytical moves

**The sandals disagreement (art screen).** Vase painters give Hermes winged
sandals for speed. In *Hymn* 4.79–86 the sandals he actually makes are woven
myrtle twigs, worn to *disguise his tracks*. The painters' sandals cross space;
the hymn's sandals hide the crossing. The screen presents this as evidence that
visual and textual traditions emphasize different functions of the same
attribute.

**The Argos names problem (Argos screen).** The familiar vivid version — lulling
Argos with pipes, then beheading him — is Ovid, and Ovid writes Mercury, not
Hermes. The screen leads with Apollodoros as the Greek source and cites Ovid
openly as the later Roman elaboration rather than blending the two. The
distinction is made visible on the page.

**The herms (wrap-up).** Herms were square stone pillars with a bearded head,
set at house doorways, city gates, and crossroads — which is to say, Athenians
physically placed Hermes on the line between inside and outside. Thucydides 6.27
records the panic in 415 BCE when they were defaced. This is the strongest
evidence for the thesis because it shows the boundary association in lived
religious practice, not only in narrative.

### Naming conventions (locked)

The rubric penalizes inconsistent spelling and Roman substitution, so forms are
fixed here rather than decided per page.

**Rule:** use the Greek transliteration throughout, and gloss the familiar
Latinized form in parentheses on first mention only — e.g. "Kirke (Latinized as
Circe)". This is consistent, and the gloss demonstrates awareness of the
difference rather than ignorance of it.

| Use | Not |
|---|---|
| Hermes | Mercury |
| Zeus | Jupiter / Jove |
| Odysseus | Ulysses |
| Maia, Mount Kyllene | Cyllene |
| Argos Panoptes, then Argos | Argus |
| Kirke | Circe |
| Apollodoros | Apollodorus |
| *kerykeion* | *caduceus* |

Apollo needs no note; the conventional English form is already the Greek one.
*Caduceus* and *Mercury* appear **only** on the Argos screen and the wrap-up,
where the Roman tradition is named and discussed deliberately.

Greek technical terms appear in italics with the Greek spelling on first use
(*πέτασος petasos*), then in plain italics thereafter. Because "Argos" is also a
city, the watcher is introduced as *Argos Panoptes*.

File names follow the same convention: `argos.html`, not `argus.html`.

---

## 5. The art screen

### Image sourcing

An Attic vase showing Hermes with petasos, kerykeion, and winged sandals, from
an open-access collection whose images are released CC0 or public domain
(The Met's Open Access program is the first place to look). Requirements:

- Image license permits reuse without permission. Verified and recorded.
- Museum, accession number, approximate date, and technique
  (black-figure / red-figure) cited on the page.
- File downloaded and committed to `img/`. No hotlinking.

**Fallback:** if no single vase shows the attributes clearly, use two images
side by side rather than compromise on legibility. A hand-drawn illustration is
not an acceptable fallback, because the screen's value depends on it being a
real artifact.

### Interaction

- Each hotspot is a real `<button>`, positioned in **percentage** coordinates
  inside a relatively-positioned container, so it stays pinned to the object at
  all viewport widths.
- Keyboard reachable with a visible focus ring. `aria-expanded` and
  `aria-controls` tie each button to its panel.
- One panel open at a time. Opening another closes the first. `Esc` closes.
- Desktop: panel appears beside the image. Mobile: panel appears **below** the
  image, so a tapped hotspot is never hidden under its own panel.
- The vase carries substantive alt text describing the figure and attributes,
  not "vase."
- Every panel's content is present in the HTML, not generated by JS, so the
  screen degrades to a readable labeled list without JavaScript.

### Hotspot content

| Hotspot | Term | Point |
|---|---|---|
| Hat | *πέτασος petasos* | Wide-brimmed traveler's sun hat — gear for someone permanently on the road, never arrived |
| Staff | *κηρύκειον kerykeion* | The herald's staff; carrying it made a herald untouchable. Less a weapon than a passport |
| Sandals | winged sandals | The art/text disagreement described above |
| Cloak | *χλαμύς chlamys* | Short traveler's cloak — included only if clearly visible on the chosen vase |

Hotspot coordinates depend on the pose in the chosen image and therefore cannot
be authored until the image is selected. Image sourcing is an early
implementation step, and coordinate placement is verified visually in a real
browser at desktop, tablet, and phone widths.

---

## 6. Visual design

**Palette.** Drawn from the pottery: warm off-white ground, near-black brown
body text, one terracotta accent for links and the boundary element. Light
ground chosen for sustained prose readability; a black-figure inverse looks
striking briefly and then fatigues.

**Typography.** One display serif for headings, self-hosted as `woff2` under an
open license (SIL OFL or similar), committed to `fonts/`. Body text uses a
system serif stack. Self-hosting eliminates the external font request, so the
page renders identically regardless of the grader's network.

**The boundary element.** Identical treatment across all six episode screens:
terracotta rule, inset, same position at the bottom of the screen. Repetition is
what makes the pattern legible as an argument.

**Block quotes.** Distinct from narration — indent, left rule, and a citation
line in smaller type. Primary source must always be visually separable from
commentary.

**Restraint.** No Greek-key borders as general decoration, no faux stone or
papyrus textures, no scroll-jacking.

### Accessibility and responsiveness

- Single-column layout, fluid down to 320px.
- Body text contrast at least WCAG AA against the ground.
- All interactive elements keyboard reachable and visibly focusable.
- Any transition respects `prefers-reduced-motion`.
- Semantic landmarks (`<nav>`, `<main>`, `<footer>`) and one `<h1>` per page.
- Commentary and source pages print cleanly, as a submission backup.

---

## 7. Verification

Checked before the site is called done:

1. **Citation audit.** Every line number verified against the public-domain
   translation text. Every quote matched to its translator.
2. **Names audit.** Grep the pages for `Mercury`, `Jupiter`, `Jove`, `Ulysses`,
   `Cyllene`, `Argus`, `Circe`, `Apollodorus`, and `caduceus` to confirm no
   stray Roman or inconsistent form survives outside the first-mention glosses
   and the two screens where the Roman tradition is discussed deliberately.
3. **Browser verification.** Open the real site and drive it: every nav link
   resolves, every hotspot opens the correct panel by click and by keyboard,
   hotspots sit on target at desktop, tablet, and phone widths.
4. **No-JS check.** With JavaScript disabled, every page is readable and the
   `<noscript>` nav works.
5. **Network check.** No requests to third-party hosts.
6. **Deployed check.** After Pages goes live, load the public URL and confirm
   assets resolve — relative paths, no leading-slash paths that break on a
   project subpath.

---

## 8. Deployment

GitHub Pages from the existing `origin`
(`github.com/Walkermelon/hermesWebsite`), served from `main` at root.

`gh` CLI is not installed, so enabling Pages is a one-time manual step by the
repo owner: **Settings → Pages → Source: Deploy from a branch → `main` / `root`.**
Resulting URL: `https://walkermelon.github.io/hermesWebsite/`.

Because the site is served from a **subpath**, all asset and link hrefs must be
relative (`css/styles.css`, not `/css/styles.css`). This is the most likely
deployment failure and is explicitly verified in step 6 above.

---

## 9. Risks and open items

| Risk | Mitigation |
|---|---|
| Line numbers misremembered | Mandatory citation audit against PD source text; cut unverifiable claims |
| No suitable CC0 vase found | Two-image fallback; license verified and recorded before use |
| Leading-slash paths break on Pages subpath | All paths relative; verified on the live URL |
| Ovid/Mercury blended into Greek material | Handled explicitly on the page as a source-criticism move; names audit |
| Deadline | Content screens are independent; the six episode screens can ship incrementally |

**Open items requiring the author:**

1. **Name and UT EID** must appear on the site for grading credit. Placeholder
   until supplied.
2. **Commentary accuracy.** Claude drafts the commentary from the actual
   development process, but it describes Walker's project and must be revised
   into his own voice and verified as true before submission.
3. **Prose ownership.** All mythology prose is drafted for revision by the
   author, who remains the author of record.
