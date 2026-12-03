# 🕯️ Token Séance

**Kiroween 2026 — Frankenstein category.** Three incompatible things stitched into one
app: a live keyless crypto market API (GeckoTerminal), a haunted séance-room UI, and a
deterministic on-device scoring engine that pronounces each token **ALIVE**, **UNDEAD**,
or **DEAD** — and for the dead, names the cause of death and what it would take to rise again.

## Run it
No build step, no dependencies, no API keys:

```bash
cd src && python3 -m http.server 8000   # then open http://localhost:8000
```

(or deploy `src/` to any static host, e.g. GitHub Pages.)

## How it works
- Fetches Solana trending pools from the public GeckoTerminal API.
- `src/score.js` scores each pool 0–100 from liquidity, 24h volume, pool age and 24h
  price change — every card shows the full per-factor breakdown.
- 60+ = ALIVE · 30–59 = UNDEAD · 0–29 = DEAD. Dead tokens get a resurrection verdict.

## Built with Kiro
This project is spec-driven: `.kiro/specs/token-seance/` holds requirements → design →
tasks, `.kiro/steering/` holds product/tech rules, `.kiro/hooks/` auto-runs the unit
tests on every source edit, and `.kiro/settings/mcp.json` keeps the project MCP-ready.
The implementation is generated and iterated by **Kiro CLI** against those specs.

## Pre-existing code disclosure
Only the repo skeleton (placeholder HTML/CSS/boot stub, spec, steering, hook and MCP
files) was prepared by hand before the Kiro build session. All application logic is
built with Kiro during the Submission Period.

## License
MIT — see `LICENSE`.
