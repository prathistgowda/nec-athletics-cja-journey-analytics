# NEC Athletics CJA Journey Analytics · Apr–Jul 2023

![NEC Athletics CJA Journey Analytics](assets/social-preview.jpg)

[![CI](https://github.com/prathistgowda/nec-athletics-cja-journey-analytics/actions/workflows/ci.yml/badge.svg)](https://github.com/prathistgowda/nec-athletics-cja-journey-analytics/actions)
![Tests](https://img.shields.io/badge/tests-15%2F15-brightgreen)
![Synthetic](https://img.shields.io/badge/data-synthetic%20only-blue)

**Live demo:** https://prathistgowda.github.io/nec-athletics-cja-journey-analytics/
**Repository:** https://github.com/prathistgowda/nec-athletics-cja-journey-analytics

## Demo

![Animated demo](assets/demo.gif)

## What it proves

A college athletics visit is not a recruiting journey until identity, cross-domain stitching, segments, fallout, attribution, and consent all agree. This interactive synthetic case-study system models:

- Entry pages: **schedule, live stats, roster/player, game recap, facilities**
- Downstream journey: **program view → request info → apply start → apply submit**
- Identity stitching: ECID-only vs login-stitched vs cross-domain, with reported-person inflation
- CJA analysis: segments, ordered fallout, entry-page waterfall, game-day cohort
- Attribution: first-touch / linear / last-touch / none
- Game-day spike handling: segmented vs blended
- Consent/governance and AJO follow-up readiness gating

Outputs: readiness score/verdict, funnel/fallout, waterfall, cohort rates, severity findings with fixes, 5-layer evidence table, timeline, copyable report, JSON download.

## Presets (8)

Clean recruiting journey · Cross-domain break · ECID-only inflation · Game-day spike blended · Segment missing · Attribution missing · Consent over-collection · AJO follow-up, no consent.

## Honesty boundary

College-side CJA reporting only (Apr–Jul 2023 context). **All numbers are illustrative/synthetic** — not official NEC data, measured results, or endorsement. No collaborating company is named or implied. Not an Adobe or NEC official tool. Verify design choices against current Experience League documentation and a sandbox before production use.

## Run locally

```bash
npm test
npm start   # http://localhost:4173
```

No dependencies. Deterministic engine in `src/engine.js`; UI in `index.html` + `src/app.js` + `src/styles.css`.

## Companion flagships

- AJO Journey Failure Simulator — https://github.com/prathistgowda/ajo-journey-failure-simulator
- Identity Graph Breakpoint Simulator — https://github.com/prathistgowda/identity-graph-breakpoint-simulator
- XDM Ingestion Contract Validator — https://github.com/prathistgowda/xdm-ingestion-contract-validator
- Consent Propagation & Suppression Proof Engine — https://github.com/prathistgowda/consent-propagation-suppression-proof-engine

MIT License.


## Expert decision brief

- **Decision:** Trust the fallout or restate it — ECID-only counting inflates persons.
- **Failure seam:** Cross-domain visits split one prospective student into several reported persons; game-day spikes blend into recruiting intent.
- **Proof to demand:** Person definition stated before the chart; cross-domain identity stitching verified; data view, segment, and attribution window fixed and named; consent scope checked before AJO follow-up.
- **Hold / rollback trigger:** Person count cannot be reconciled fragments → persons. Restate with the definition, never publish the inflated number.

Synthetic, deterministic proof only — verify product behaviour against current Adobe Experience League documentation and sandbox evidence before applying to a live org.

## Resume skill mapping

CJA connections, data views, segments, calculated metrics, derived fields, waterfall/fallout, attribution, and A/B measurement — the resume's New England College CJA work (Apr–Jul 2023), with illustrative synthetic figures only.

No client name or client data is published here; examples are synthetic and labelled.
