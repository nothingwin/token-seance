# Token Séance — Requirements

## Introduction
Token Séance is a client-side web app (Frankenstein category, Kiroween 2026) that
stitches together three incompatible things: live keyless crypto market APIs, a
haunted séance-room UI, and a deterministic on-device scoring engine. It "summons"
trending Solana tokens from the GeckoTerminal public API and classifies each one as
ALIVE, UNDEAD, or DEAD via a transparent vitality score, then issues a
"resurrection verdict" for dead ones. No backend, no API keys, no build step.

## Requirements

### Requirement 1: Summoning (data fetch)
**User story:** As a visitor, I want the app to fetch live trending pools so that I see real market data, not fixtures.
#### Acceptance Criteria
1. WHEN the page loads THEN the app SHALL fetch `https://api.geckoterminal.com/api/v2/networks/solana/trending_pools` with no API key.
2. IF the fetch fails THEN the app SHALL show a "the spirits are silent" error state with a retry button.
3. WHEN data arrives THEN the app SHALL render one card per pool (max 20).

### Requirement 2: Vitality scoring
**User story:** As a visitor, I want each token scored by visible rules so that the verdict is explainable.
#### Acceptance Criteria
1. The score SHALL be computed on-device from: liquidity USD, 24h volume USD, pool age, and 24h price change, using the weights in design.md.
2. Score 60–100 SHALL classify as ALIVE, 30–59 as UNDEAD, 0–29 as DEAD.
3. Each card SHALL show the score breakdown (per-factor points), not just the total.

### Requirement 3: Resurrection verdict
**User story:** As a visitor, I want a verdict for DEAD tokens so that I know what would revive them.
#### Acceptance Criteria
1. WHEN a token is DEAD THEN the card SHALL name its weakest factor as the "cause of death".
2. The verdict SHALL state the numeric threshold that factor must cross to reach UNDEAD.

### Requirement 4: Séance presentation (Costume-grade polish)
1. The UI SHALL use a dark séance-room theme (candle-glow accents, serif display type) with no external assets.
2. The app SHALL work from `file://` and from any static host (e.g. GitHub Pages) with zero build step.

## Out of scope
Wallet connection, trading, alerts, any backend or persistence beyond localStorage-free session state.
