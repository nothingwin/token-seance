# Token Séance — Design

## Architecture
Single static page, vanilla JS modules, no dependencies, no build step.

- `src/index.html` — page shell, séance-room layout, card grid container.
- `src/app.js` — boot, fetch orchestration, render loop.
- `src/score.js` — pure scoring engine (no DOM, unit-testable).
- `src/style.css` — theme.

## Scoring model (deterministic, sums to 100)
| Factor | Max pts | Rule |
|---|---|---|
| Liquidity USD | 35 | min(35, log10(liq) * 7) for liq ≥ 1 |
| 24h volume USD | 30 | min(30, log10(vol) * 6) for vol ≥ 1 |
| Pool age | 15 | <1d: 3 · 1–7d: 8 · 7–30d: 12 · >30d: 15 |
| 24h price change | 20 | ≥0%: 20 · −10..0%: 14 · −30..−10%: 7 · <−30%: 0 |

Classification: 60+ ALIVE · 30–59 UNDEAD · 0–29 DEAD.
Cause of death = factor with the lowest (points / max) ratio; resurrection threshold =
the value that factor needs to reach the next classification band.

## Data mapping (GeckoTerminal trending_pools)
Pool attributes used: `reserve_in_usd`, `volume_usd.h24`, `pool_created_at`,
`price_change_percentage.h24`, `name`; base token symbol from relationships.

## Error handling
Fetch failure → error panel + retry. Malformed pool entries are skipped, never crash render.
