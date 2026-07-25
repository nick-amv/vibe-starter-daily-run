/**
 * Run of the day: everyone gets the same level today.
 *
 * The trick is that the randomness is not real. It is computed from the date,
 * so you and your classmate get the exact same sequence of "random" numbers.
 * That is where the point of a leaderboard comes from: you played the same thing.
 *
 * You do not need to touch this file. `game.js` receives a ready-made rng.
 */

/** A string like "2026-07-25" in UTC, so the day flips for everyone at once. */
export function todayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Date -> one number. An ordinary string hash (FNV-1a), nothing magic. */
export function seedFromKey(key) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * The mulberry32 pseudo-random generator.
 * Same seed -> same sequence. Always.
 * Returns a function rng(): a number from 0 to 1.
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
  /** Integer from min to max, both included. */
  rng.int = (min, max) => min + Math.floor(rng() * (max - min + 1));
  /** A random element of an array. */
  rng.pick = (arr) => arr[rng.int(0, arr.length - 1)];
  return rng;
}

/** The generator for today, ready to use. */
export function dailyRng(now = new Date()) {
  return makeRng(seedFromKey(todayKey(now)));
}
