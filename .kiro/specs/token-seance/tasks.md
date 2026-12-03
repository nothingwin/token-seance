# Token Séance — Tasks

- [ ] 1. Implement `src/score.js` — pure scoring engine per design.md, exporting `scorePool(pool)` → `{ total, factors: [{key, points, max, ratio}], verdict, causeOfDeath, resurrectThreshold }`
- [ ] 2. Unit tests in `tests/score.test.mjs` (node:test) covering band edges (29/30, 59/60) and each factor cap
- [ ] 3. Implement `src/app.js` — fetch trending pools, map attributes, render cards, error/retry state
- [ ] 4. Implement `src/index.html` + `src/style.css` — séance theme, card grid, score breakdown bars
- [ ] 5. README with run instructions (`python3 -m http.server` or open file) and Kiro usage write-up
- [ ] 6. Verify: tests pass, page renders live data, no console errors
