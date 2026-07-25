/**
 * THIS FILE IS YOURS. Everything else in the project is plumbing that already
 * works: the run of the day, the timer, the score, the leaderboard, the
 * Telegram shell, the deploy.
 *
 * What is here now is a stub. It is deliberately dull — replace it.
 * Come up with your own mechanic and rewrite this file completely.
 *
 * ─── The contract ────────────────────────────────────────────────────────
 * createGame({ rng, onScore, onGameOver }) must return an object with:
 *
 *   update(dt)          dt = seconds since the previous frame
 *   draw(ctx, w, h)     ctx = plain 2d canvas context, w/h = size in css px
 *   pointer(x, y)       a click or a tap on the canvas
 *   key(code)           a pressed key, e.g. 'ArrowLeft'
 *
 * Any of them can be omitted — the engine only calls what exists.
 *
 *   rng()               a "random" number 0..1 — but the same for everyone today
 *   rng.int(a, b)       integer from a to b, both included
 *   rng.pick(array)     a random element
 *   onScore(n)          tell the engine the current score
 *   onGameOver()        end the run early
 *
 * IMPORTANT about rng: take EVERYTHING that must be identical for all players
 * from it. Call Math.random() and every player gets a different level, which
 * makes the leaderboard meaningless.
 */

export const meta = {
  title: 'Run of the day',
  howTo: 'Hit the circle before it disappears.',
  seconds: 45,
};

export function createGame({ rng, onScore }) {
  let score = 0;
  let target = null;

  // target positions are precomputed from rng -> everyone gets the same ones today
  const spots = Array.from({ length: 200 }, () => ({
    x: rng(),
    y: rng(),
    life: 0.7 + rng() * 0.7,
  }));
  let next = 0;

  function spawn() {
    const s = spots[next % spots.length];
    next++;
    target = { ...s, age: 0 };
  }
  spawn();

  return {
    update(dt) {
      if (!target) return;
      target.age += dt;
      if (target.age >= target.life) spawn(); // missed it — the target moves on
    },

    draw(ctx, w, h) {
      const pad = 40;
      const x = pad + target.x * (w - pad * 2);
      const y = pad + target.y * (h - pad * 2);
      const left = 1 - target.age / target.life;
      const r = 14 + left * 22;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${170 + left * 60} 80% ${45 + left * 15}%)`;
      ctx.fill();

      // remember where it landed on screen so pointer() can compare
      target.px = x;
      target.py = y;
      target.pr = r;
    },

    pointer(x, y) {
      if (!target || target.px === undefined) return;
      const hit = Math.hypot(x - target.px, y - target.py) <= target.pr + 6;
      score += hit ? 10 : -5;
      if (score < 0) score = 0;
      onScore(score);
      if (hit) spawn();
    },
  };
}
