/**
 * Token Séance — Pure scoring engine
 * No DOM, no network, fully deterministic and unit-testable.
 */

/**
 * Compute score for a pool object
 * @param {Object} pool - Pool data with reserve_in_usd, volume_usd.h24, pool_created_at, price_change_percentage.h24
 * @returns {Object} - { total, factors: [{key, points, max, ratio}], verdict, causeOfDeath, resurrectThreshold }
 */
export function scorePool(pool) {
  const factors = [
    computeLiquidityScore(pool),
    computeVolumeScore(pool),
    computeAgeScore(pool),
    computePriceChangeScore(pool)
  ];

  const total = factors.reduce((sum, f) => sum + f.points, 0);

  const verdict = getVerdict(total);
  const causeOfDeath = computeCauseOfDeath(factors, verdict);
  const resurrectThreshold = computeResurrectThreshold(factors, verdict);

  return {
    total,
    factors,
    verdict,
    causeOfDeath,
    resurrectThreshold
  };
}

function computeLiquidityScore(pool) {
  const liq = Number(pool.reserve_in_usd) || 0;
  const points = liq >= 1 ? Math.min(35, Math.log10(liq) * 7) : 0;
  return { key: 'liquidity', points, max: 35, ratio: points / 35 };
}

function computeVolumeScore(pool) {
  const vol = Number(pool.volume_usd?.h24) || 0;
  const points = vol >= 1 ? Math.min(30, Math.log10(vol) * 6) : 0;
  return { key: 'volume', points, max: 30, ratio: points / 30 };
}

function computeAgeScore(pool) {
  const created = pool.pool_created_at;
  if (!created) return { key: 'age', points: 0, max: 15, ratio: 0 };

  const createdDate = new Date(created);
  const now = new Date();
  const days = (now - createdDate) / (1000 * 60 * 60 * 24);

  let points;
  if (days < 1) {
    points = 3;
  } else if (days < 7) {
    points = 8;
  } else if (days < 30) {
    points = 12;
  } else {
    points = 15;
  }

  return { key: 'age', points, max: 15, ratio: points / 15 };
}

function computePriceChangeScore(pool) {
  const pct = Number(pool.price_change_percentage?.h24) || 0;
  let points;
  if (pct >= 0) {
    points = 20;
  } else if (pct >= -10) {
    points = 14;
  } else if (pct >= -30) {
    points = 7;
  } else {
    points = 0;
  }
  return { key: 'priceChange', points, max: 20, ratio: points / 20 };
}

function getVerdict(total) {
  if (total >= 60) return 'ALIVE';
  if (total >= 30) return 'UNDEAD';
  return 'DEAD';
}

function computeCauseOfDeath(factors, verdict) {
  if (verdict !== 'DEAD') return null;
  // Find factor with lowest ratio
  let minRatio = Infinity;
  let cause = null;
  for (const f of factors) {
    if (f.ratio < minRatio) {
      minRatio = f.ratio;
      cause = f.key;
    }
  }
  return cause;
}

function computeResurrectThreshold(factors, verdict) {
  if (verdict !== 'DEAD') return null;
  const cause = computeCauseOfDeath(factors, verdict);
  if (!cause) return null;

  const causeFactor = factors.find(f => f.key === cause);
  // Target is reaching 30 total points (UNDEAD threshold)
  const current = factors.reduce((sum, f) => sum + f.points, 0);
  const needed = 30 - current;
  if (needed <= 0) return null;

  // How much would the cause factor need to increase to cover the gap?
  const increaseNeeded = needed / causeFactor.max;
  return {
    factor: cause,
    pointsNeeded: needed,
    threshold: causeFactor.max * (causeFactor.ratio + increaseNeeded)
  };
}