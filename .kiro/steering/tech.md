# Tech steering — Token Séance
- Vanilla HTML/CSS/JS only. Zero npm dependencies, zero build step, zero API keys.
- Scoring logic must stay pure and DOM-free in `src/score.js` so it is unit-testable with `node --test`.
- All network access goes to the public GeckoTerminal API only.
- The app must run from `file://` and any static host unchanged.
