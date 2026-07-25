/**
 * ЭТО ТВОЙ ФАЙЛ. Всё остальное в проекте — обвязка, которая уже работает:
 * забег дня, таймер, счёт, таблица рекордов, вход через Telegram, деплой.
 *
 * Здесь лежит игра-заглушка. Она специально простая — её надо заменить.
 * Придумай свою механику и перепиши этот файл целиком.
 *
 * ─── Контракт ────────────────────────────────────────────────────────────
 * createGame({ rng, onScore, onGameOver }) должна вернуть объект с методами:
 *
 *   update(dt)          dt — сколько секунд прошло с прошлого кадра
 *   draw(ctx, w, h)     ctx — обычный 2d-контекст канваса, w/h — размеры
 *   pointer(x, y)       клик или тап по канвасу
 *   key(code)           нажатая клавиша, например 'ArrowLeft'
 *
 * Любой метод можно не писать — движок вызовет только те, что есть.
 *
 *   rng()               «случайное» число 0..1, но одинаковое у всех сегодня
 *   rng.int(a, b)       целое от a до b включительно
 *   rng.pick(массив)    случайный элемент
 *   onScore(n)          сообщить движку текущий счёт
 *   onGameOver()        закончить забег досрочно
 *
 * ВАЖНО про rng: бери из него ВСЁ, что должно быть одинаковым у всех игроков.
 * Позовёшь Math.random() — у каждого будет свой уровень, и рейтинг развалится.
 */

export const meta = {
  title: 'Забег дня',
  howTo: 'Успей ткнуть в круг, пока он не исчез.',
  seconds: 45,
};

export function createGame({ rng, onScore }) {
  let score = 0;
  let target = null;

  // позиции целей заранее просчитаны из rng -> у всех сегодня одинаковые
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
      if (target.age >= target.life) spawn(); // не успел — цель ушла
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
