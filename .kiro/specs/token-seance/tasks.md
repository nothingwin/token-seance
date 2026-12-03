# Token Séance — Tasks

- [x] 1. Implement `src/score.js` — pure scoring engine per design.md, exporting `scorePool(pool)` → `{ total, factors: [{key, points, max, ratio}], verdict, causeOfDeath, resurrectThreshold }`
- [x] 2. Unit tests in `tests/score.test.mjs` (node:test) covering band edges (29/30, 59/60) and each factor cap
- [x] 3. Implement `src/app.js` — fetch trending pools, map attributes, render cards, error/retry state
- [x] 4. Implement `src/index.html` + `src/style.css` — séance theme, card grid, score breakdown bars
- [x] 5. README with run instructions (`python3 -m http.server` or open file) and Kiro usage write-up
- [x] 6. Verify: tests pass, page renders live data, no console errors
