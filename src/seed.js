/**
 * Забег дня: у всех сегодня один и тот же уровень.
 *
 * Секрет простой — случайность не настоящая. Она вычисляется из даты, поэтому
 * у тебя и у одноклассника получается ровно одна и та же последовательность
 * «случайных» чисел. Отсюда и берётся смысл рейтинга: вы играете одно и то же.
 *
 * Этот файл трогать не нужно. Он нужен `game.js`, который получает готовый rng.
 */

/** Строка вида "2026-07-25" по UTC — чтобы день менялся у всех одновременно. */
export function todayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Дата -> одно число. Обычный строковый хеш (FNV-1a), ничего магического. */
export function seedFromKey(key) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Генератор псевдослучайных чисел mulberry32.
 * Одинаковый seed -> одинаковая последовательность. Всегда.
 * Возвращает функцию rng(): число от 0 до 1.
 */
export function makeRng(seed) {
  let a = seed >>> 0;
  const rng = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** Целое от min до max включительно. */
  rng.int = (min, max) => min + Math.floor(rng() * (max - min + 1));
  /** Случайный элемент массива. */
  rng.pick = (arr) => arr[rng.int(0, arr.length - 1)];
  return rng;
}

/** Готовый генератор на сегодня. */
export function dailyRng(now = new Date()) {
  return makeRng(seedFromKey(todayKey(now)));
}
