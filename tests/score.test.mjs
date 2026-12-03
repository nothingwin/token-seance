import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { scorePool } from '../src/score.js';

// Helper: create a pool object with arbitrary overrides
function makePool(opts) {
  const d = (days) => {
    return new Date(Date.now() - days * 86400000).toISOString();
  };

  let pool_created_at;
  if (opts.age === '<1d') pool_created_at = d(0.5);
  else if (opts.age === '1-7d') pool_created_at = d(3);
  else if (opts.age === '7-30d') pool_created_at = d(10);
  else if (opts.age === '>30d') pool_created_at = d(45);
  else pool_created_at = d(1);

  const pool = {
    reserve_in_usd: opts.liq || 0,
    volume_usd: { h24: opts.vol || 0 },
    pool_created_at,
    price_change_percentage: { h24: opts.price || 0 }
  };

  return pool;
}

// Band edge tests with exact totals from design formula
test('scorePool band edge: 29 -> DEAD', () => {
  // liq 1000 (log10(1000)*7 = 21), vol 0 (0), age 1-7d (8), price -50 (0) = 29
  const pool = makePool({ liq: 1000, vol: 0, age: '1-7d', price: -50 });
  const result = scorePool(pool);
  assert.equal(result.total, 29);
  assert.equal(result.verdict, 'DEAD');
});

test('scorePool band edge: 30 -> UNDEAD', () => {
  // liq 1000 (21), vol 10 (log10(10)*6 = 6), age <1d (3), price -50 (0) = 30
  const pool = makePool({ liq: 1000, vol: 10, age: '<1d', price: -50 });
  const result = scorePool(pool);
  assert.equal(result.total, 30);
  assert.equal(result.verdict, 'UNDEAD');
});

test('scorePool band edge: 59 -> UNDEAD', () => {
  // liq 100 (log10(100)*7 = 14), vol 100000 (log10(100000)*6 = 30), age >30d (15), price -50 (0) = 59
  const pool = makePool({ liq: 100, vol: 100000, age: '>30d', price: -50 });
  const result = scorePool(pool);
  assert.equal(result.total, 59);
  assert.equal(result.verdict, 'UNDEAD');
});

test('scorePool band edge: 60 -> ALIVE', () => {
  // liq 10000 (log10(10000)*7 = 28), vol 10000 (log10(10000)*6 = 24), age 1-7d (8), price -50 (0) = 60
  const pool = makePool({ liq: 10000, vol: 10000, age: '1-7d', price: -50 });
  const result = scorePool(pool);
  assert.equal(result.total, 60);
  assert.equal(result.verdict, 'ALIVE');
});

// Factor cap tests
test('scorePool: liquidity caps at 35', () => {
  const pool = makePool({ liq: 1e10, vol: 0, age: '<1d', price: 0 });
  const result = scorePool(pool);
  const liqFactor = result.factors.find(f => f.key === 'liquidity');
  assert.equal(liqFactor.points, 35);
  assert.equal(liqFactor.max, 35);
});

test('scorePool: volume caps at 30', () => {
  const pool = makePool({ liq: 0, vol: 1e8, age: '<1d', price: 0 });
  const result = scorePool(pool);
  const volFactor = result.factors.find(f => f.key === 'volume');
  assert.equal(volFactor.points, 30);
  assert.equal(volFactor.max, 30);
});

test('scorePool: age <1d = 3', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '<1d', price: 0 });
  const result = scorePool(pool);
  const ageFactor = result.factors.find(f => f.key === 'age');
  assert.equal(ageFactor.points, 3);
});

test('scorePool: age 1–7d = 8', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '1-7d', price: 0 });
  const result = scorePool(pool);
  const ageFactor = result.factors.find(f => f.key === 'age');
  assert.equal(ageFactor.points, 8);
});

test('scorePool: age 7–30d = 12', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '7-30d', price: 0 });
  const result = scorePool(pool);
  const ageFactor = result.factors.find(f => f.key === 'age');
  assert.equal(ageFactor.points, 12);
});

test('scorePool: age >30d = 15', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '>30d', price: 0 });
  const result = scorePool(pool);
  const ageFactor = result.factors.find(f => f.key === 'age');
  assert.equal(ageFactor.points, 15);
});

test('scorePool: price >=0% = 20', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '<1d', price: 5 });
  const result = scorePool(pool);
  const priceFactor = result.factors.find(f => f.key === 'priceChange');
  assert.equal(priceFactor.points, 20);
});

test('scorePool: price -10..0% = 14', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '<1d', price: -5 });
  const result = scorePool(pool);
  const priceFactor = result.factors.find(f => f.key === 'priceChange');
  assert.equal(priceFactor.points, 14);
});

test('scorePool: price -30..-10% = 7', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '<1d', price: -20 });
  const result = scorePool(pool);
  const priceFactor = result.factors.find(f => f.key === 'priceChange');
  assert.equal(priceFactor.points, 7);
});

test('scorePool: price <-30% = 0', () => {
  const pool = makePool({ liq: 0, vol: 0, age: '<1d', price: -50 });
  const result = scorePool(pool);
  const priceFactor = result.factors.find(f => f.key === 'priceChange');
  assert.equal(priceFactor.points, 0);
});

// Verdict and cause of death tests
test('scorePool: DEAD with causeOfDeath and resurrectThreshold', () => {
  const pool = makePool({ liq: 1, vol: 1, age: '<1d', price: -50 });
  const result = scorePool(pool);
  assert.equal(result.verdict, 'DEAD');
  assert.ok(result.causeOfDeath);
  assert.ok(result.resurrectThreshold);
  assert.equal(result.resurrectThreshold.factor, result.causeOfDeath);
});

test('scorePool: ALIVE has null causeOfDeath and resurrectThreshold', () => {
  const pool = makePool({ liq: 1e6, vol: 1e6, age: '<1d', price: 0 });
  const result = scorePool(pool);
  assert.equal(result.verdict, 'ALIVE');
  assert.equal(result.causeOfDeath, null);
  assert.equal(result.resurrectThreshold, null);
});

test('scorePool: UNDEAD has null causeOfDeath and resurrectThreshold', () => {
  const pool = makePool({ liq: 100, vol: 100, age: '7-30d', price: -20 });
  const result = scorePool(pool);
  assert.equal(result.verdict, 'UNDEAD');
  assert.equal(result.causeOfDeath, null);
  assert.equal(result.resurrectThreshold, null);
});