/**
 * Тесты игры. Сейчас они проверяют игру-заглушку — когда перепишешь `game.js`,
 * перепиши и их. Тест, который проверяет удалённую механику, хуже, чем никакой:
 * он зелёный и ничего не значит.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/seed.js';
import { createGame, meta } from '../src/game.js';

const mk = (onScore = () => {}) => createGame({ rng: makeRng(42), onScore, onGameOver: () => {} });

test('у игры есть название и длительность забега', () => {
  assert.ok(meta.title && meta.title.length > 0, 'без названия игра не попадёт в шапку');
  assert.ok(meta.seconds > 0, 'забег не может длиться ноль секунд');
});

test('игра рисует что-то и не падает на пустом кадре', () => {
  const game = mk();
  const calls = [];
  const fakeCtx = {
    beginPath: () => calls.push('beginPath'),
    arc: () => calls.push('arc'),
    fill: () => calls.push('fill'),
    set fillStyle(v) {},
  };
  game.update(0.016);
  game.draw(fakeCtx, 400, 600);
  assert.ok(calls.includes('arc'), 'ожидали, что игра что-нибудь нарисует');
});

test('попадание по цели увеличивает счёт', () => {
  let score = 0;
  const game = mk((n) => (score = n));
  const ctx = { beginPath() {}, arc() {}, fill() {}, set fillStyle(v) {} };
  game.draw(ctx, 400, 600); // нужен кадр, чтобы у цели появились экранные координаты

  const before = score;
  // бьём ровно в центр цели — координаты движок кладёт в target при отрисовке
  game.pointer(ctxTargetX(game, ctx), ctxTargetY(game, ctx));
  assert.ok(score > before, `счёт должен вырасти: было ${before}, стало ${score}`);
});

test('счёт не уходит в минус при промахах', () => {
  let score = 0;
  const game = mk((n) => (score = n));
  const ctx = { beginPath() {}, arc() {}, fill() {}, set fillStyle(v) {} };
  game.draw(ctx, 400, 600);
  for (let i = 0; i < 10; i++) game.pointer(-999, -999); // мимо
  assert.equal(score, 0, 'отрицательный счёт в таблице рекордов выглядит сломанным');
});

// заглушка держит экранные координаты цели внутри себя; достаём их через отрисовку
function ctxTargetX(game, ctx) {
  const seen = [];
  game.draw({ beginPath() {}, arc: (x) => seen.push(x), fill() {}, set fillStyle(v) {} }, 400, 600);
  return seen[0];
}
function ctxTargetY(game, ctx) {
  const seen = [];
  game.draw({ beginPath() {}, arc: (x, y) => seen.push(y), fill() {}, set fillStyle(v) {} }, 400, 600);
  return seen[0];
}
