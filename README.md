# Hermes: The Messenger God

Final project for an introductory Greek and Roman mythology course.
A static website arguing that Hermes' scattered roles — thief, herald,
inventor, guide of the dead — are one role: he is the god who crosses
boundaries.

By Walker Jackson (UT EID wj4658).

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

There are no dependencies: the runner is Node's built-in `node --test`.

## Documents

- Design spec: `docs/superpowers/specs/2026-12-02-hermes-website-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-02-hermes-website.md`
- Verified citations: `docs/verified-citations.md`
