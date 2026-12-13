# Architecture

Static, dependency-free, GitHub Pages-ready.

- `src/engine.js` — deterministic evaluation: entry-page rates, segment factor, spike multiplier, identity stitch/inflation, funnel, waterfall, cohort, attribution credit, findings, evidence, timeline.
- `src/app.js` — controls/presets rendering, report copy, JSON download.
- `index.html` / `src/styles.css` — accessible dark UI, reduced-motion support.
- `tests/engine.test.js` — node:test suite (15 tests).

Design principle: identity decides who the person is; segments decide who counts; fallout/waterfall/cohort decide what happened; attribution decides who gets credit; consent decides whether follow-up may act. All data synthetic.
