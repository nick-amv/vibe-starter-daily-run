/**
 * Два теста, которые уже есть. Это твой поводок для ИИ: когда попросишь его
 * «добавь фичу», эти тесты покажут за две секунды, не сломал ли он то, что
 * работало. Дописывай свои сюда же.
 *
 * Запуск:  npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, seedFromKey, todayKey, dailyRng } from '../src/seed.js';

test('один и тот же день даёт одну и ту же последовательность', () => {
  const a = makeRng(seedFromKey('2026-07-25'));
  const b = makeRng(seedFromKey('2026-07-25'));
  const first = Array.from({ length: 20 }, () => a());
  const second = Array.from({ length: 20 }, () => b());
  assert.deepEqual(first, second, 'у двух игроков в один день уровень обязан совпасть');
});

test('разные дни дают разные последовательности', () => {
  const a = makeRng(seedFromKey('2026-07-25'))();
  const b = makeRng(seedFromKey('2026-07-26'))();
  assert.notEqual(a, b, 'иначе завтра будет тот же самый забег');
});

test('rng.int попадает в границы и включает их', () => {
  const rng = makeRng(1);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = rng.int(1, 6);
    assert.ok(Number.isInteger(v), 'должно быть целое');
    assert.ok(v >= 1 && v <= 6, `вышло за границы: ${v}`);
    seen.add(v);
  }
  assert.equal(seen.size, 6, 'должны встретиться все шесть значений, включая 1 и 6');
});

test('ключ дня — это дата по UTC, без времени', () => {
  assert.equal(todayKey(new Date('2026-07-25T23:59:59Z')), '2026-07-25');
  assert.equal(todayKey(new Date('2026-07-26T00:00:01Z')), '2026-07-26');
});

test('dailyRng работает и не выходит за 0..1', () => {
  const rng = dailyRng(new Date('2026-07-25T10:00:00Z'));
  for (let i = 0; i < 500; i++) {
    const v = rng();
    assert.ok(v >= 0 && v < 1, `значение вне диапазона: ${v}`);
  }
});
