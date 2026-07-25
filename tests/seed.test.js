/**
 * The two tests that already exist. This is your leash for the AI: when you ask
 * it to "add a feature", these show you in two seconds whether it broke what was
 * already working. Add yours here.
 *
 * Run:  npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, seedFromKey, todayKey, dailyRng } from '../src/seed.js';

test('the same day produces the same sequence', () => {
  const a = makeRng(seedFromKey('2026-07-25'));
  const b = makeRng(seedFromKey('2026-07-25'));
  const first = Array.from({ length: 20 }, () => a());
  const second = Array.from({ length: 20 }, () => b());
  assert.deepEqual(first, second, 'two players on the same day must get the same level');
});

test('different days produce different sequences', () => {
  const a = makeRng(seedFromKey('2026-07-25'))();
  const b = makeRng(seedFromKey('2026-07-26'))();
  assert.notEqual(a, b, 'otherwise tomorrow is the exact same run');
});

test('rng.int stays in range and includes both ends', () => {
  const rng = makeRng(1);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = rng.int(1, 6);
    assert.ok(Number.isInteger(v), 'must be an integer');
    assert.ok(v >= 1 && v <= 6, `out of range: ${v}`);
    seen.add(v);
  }
  assert.equal(seen.size, 6, 'all six values must show up, 1 and 6 included');
});

test('the day key is a UTC date with no time in it', () => {
  assert.equal(todayKey(new Date('2026-07-25T23:59:59Z')), '2026-07-25');
  assert.equal(todayKey(new Date('2026-07-26T00:00:01Z')), '2026-07-26');
});

test('dailyRng works and never leaves 0..1', () => {
  const rng = dailyRng(new Date('2026-07-25T10:00:00Z'));
  for (let i = 0; i < 500; i++) {
    const v = rng();
    assert.ok(v >= 0 && v < 1, `value out of range: ${v}`);
  }
});
