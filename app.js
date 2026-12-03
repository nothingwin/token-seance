// Token Séance — Main app module
// Fetches trending pools and renders them

import { scorePool } from './score.js';

const API_URL = 'https://api.geckoterminal.com/api/v2/networks/solana/trending_pools';

// State
let poolsData = [];
let isLoading = false;
let isError = false;
let errorMessage = '';

// DOM elements
let container;
let errorPanel;
let retryBtn;

// Initialize on DOM ready
export function init() {
  container = document.getElementById('pools-grid');
  errorPanel = document.getElementById('error-panel');
  retryBtn = document.getElementById('retry-btn');

  if (retryBtn) {
    retryBtn.addEventListener('click', () => fetchPools());
  }

  fetchPools();
}

async function fetchPools() {
  if (isLoading) return;
  isLoading = true;
  isError = false;
  errorMessage = '';
  updateUIState();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const json = await response.json();
    poolsData = parsePools(json);
    render();
  } catch (err) {
    isError = true;
    errorMessage = err.message || 'The spirits are silent';
    poolsData = [];
    render();
  } finally {
    isLoading = false;
    updateUIState();
  }
}

function parsePools(json) {
  const pools = json.data || [];
  return pools.slice(0, 20).map(pool => {
    try {
      const attributes = pool.attributes || {};
      const relationships = pool.relationships || {};
      const tokens = relationships.tokens?.data || [];
      const baseToken = tokens.find(t => t.type === 'base_token');
      const symbol = baseToken?.attributes?.symbol || attributes.name || 'Unknown';

      return {
        symbol,
        name: attributes.name || symbol,
        reserve_in_usd: attributes.reserve_in_usd || 0,
        volume_usd: { h24: attributes.volume_usd?.h24 || 0 },
        pool_created_at: attributes.pool_created_at || null,
        price_change_percentage: { h24: attributes.price_change_percentage?.h24 || 0 }
      };
    } catch {
      return null;
    }
  }).filter(Boolean);
}

function render() {
  if (!container) return;

  if (isError || poolsData.length === 0) {
    if (isError) {
      const errorDiv = document.createElement('div');
      errorDiv.id = 'error-message';
      errorDiv.className = 'error-message';
      errorDiv.innerHTML = `<p>${errorMessage}</p><button id="retry-btn">Summon Again</button>`;
      container.innerHTML = '';
      container.appendChild(errorDiv);
      // Rebind retry button
      const btn = document.getElementById('retry-btn');
      if (btn) btn.addEventListener('click', () => fetchPools());
    } else {
      container.innerHTML = '<p class="empty-message">No pools found.</p>';
    }
    return;
  }

  const html = poolsData.map(pool => {
    const result = scorePool(pool);
    const cardClass = `card ${result.verdict.toLowerCase()}`;
    const breakdown = result.factors.map(f => {
      const pct = (f.points / f.max) * 100;
      return `
        <div class="factor-row">
          <span class="factor-name">${factorLabel(f.key)}</span>
          <span class="factor-score">${f.points.toFixed(1)} / ${f.max}</span>
          <div class="bar-container">
            <div class="bar" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    let verdictBadge = '';
    if (result.verdict === 'ALIVE') {
      verdictBadge = '<span class="verdict verdict-alive">ALIVE</span>';
    } else if (result.verdict === 'UNDEAD') {
      verdictBadge = '<span class="verdict verdict-undead">UNDEAD</span>';
    } else {
      verdictBadge = '<span class="verdict verdict-dead">DEAD</span>';
    }

    let deathInfo = '';
    if (result.causeOfDeath && result.resurrectThreshold) {
      deathInfo = `
        <div class="death-info">
          <p class="cause-of-death">
            <strong>Cause of death:</strong> ${factorLabel(result.causeOfDeath)} 
            (needs +${result.resurrectThreshold.pointsNeeded.toFixed(1)} pts to reach UNDEAD)
          </p>
        </div>
      `;
    }

    const symbolParts = pool.name.split(' / ');
    const symbol = symbolParts[0] || pool.symbol || pool.name;
    const headerText = `${symbol} — ${Math.round(result.total)}`;

    return `
      <div class="${cardClass}">
        <div class="card-header">
          <h2 class="token-symbol">${headerText}</h2>
          ${verdictBadge}
        </div>
        <div class="token-name">${escapeHtml(pool.name)}</div>
        <div class="score-breakdown">
          ${breakdown}
        </div>
        ${deathInfo}
      </div>
    `;
  }).join('');

  container.innerHTML = html;
}

function factorLabel(key) {
  const labels = {
    liquidity: 'Liquidity',
    volume: 'Volume (24h)',
    age: 'Pool Age',
    priceChange: 'Price Change (24h)'
  };
  return labels[key] || key;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function updateUIState() {
  if (isLoading) {
    document.body.classList.add('loading');
  } else {
    document.body.classList.remove('loading');
  }
}

// Export fetch for retry button
export { fetchPools };

// Auto-init if loaded in browser
if (typeof document !== 'undefined' && document.readyState !== 'loading') {
  init();
}