/**
 * Tests for the game. Right now they test the stub — when you rewrite
 * `game.js`, rewrite these too. A test that checks a mechanic you deleted is
 * worse than no test at all: it is green and it means nothing.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/seed.js';
import { createGame, meta } from '../src/game.js';

const mk = (onScore = () => {}) => createGame({ rng: makeRng(42), onScore, onGameOver: () => {} });
const fakeCtx = (onArc = () => {}) => ({
  beginPath() {},
  arc: onArc,
  fill() {},
  set fillStyle(v) {},
});

test('the game has a title and a run length', () => {
  assert.ok(meta.title?.length, 'without a title it will not show up in the header');
  assert.ok(meta.seconds > 0, 'a run cannot last zero seconds');
});

test('the game draws something and survives an empty frame', () => {
  const game = mk();
  let drew = false;
  game.update(0.016);
  game.draw(fakeCtx(() => (drew = true)), 400, 600);
  assert.ok(drew, 'expected the game to draw something');
});

test('hitting the target increases the score', () => {
  let score = 0;
  const game = mk((n) => (score = n));
  let x = 0, y = 0;
  game.draw(fakeCtx((cx, cy) => ((x = cx), (y = cy))), 400, 600);

  game.pointer(x, y);
  assert.ok(score > 0, `the score should go up, but it stayed at ${score}`);
});

test('the score never goes negative on misses', () => {
  let score = 0;
  const game = mk((n) => (score = n));
  game.draw(fakeCtx(), 400, 600);
  for (let i = 0; i < 10; i++) game.pointer(-999, -999);
  assert.equal(score, 0, 'a negative score looks broken on a leaderboard');
});
