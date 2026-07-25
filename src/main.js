/**
 * Движок забега. Трогать не нужно — твой файл это `game.js`.
 *
 * Что здесь делается: заводится дневной генератор, крутится игровой цикл,
 * считается время, по окончании счёт уходит в таблицу рекордов.
 */
import { dailyRng, todayKey } from './seed.js';
import { createGame, meta } from './game.js';
import { submitScore, loadBoard } from './leaderboard.js';
import { tg, ready, haptic } from './telegram.js';

const $ = (sel) => document.querySelector(sel);
const canvas = $('#stage');
const ctx = canvas.getContext('2d');

const SECONDS = meta?.seconds ?? 45;
let game = null;
let score = 0;
let left = SECONDS;
let raf = 0;
let last = 0;
let running = false;

// ─── канвас под ретину и под любой экран ────────────────────────────────────
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);

// ─── цикл ───────────────────────────────────────────────────────────────────
function frame(t) {
  if (!running) return;
  const dt = Math.min((t - last) / 1000, 0.1); // клампим, чтобы после сворачивания не прыгнуло
  last = t;

  left -= dt;
  if (left <= 0) return finish();

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  game.update?.(dt);
  ctx.clearRect(0, 0, w, h);
  game.draw?.(ctx, w, h);

  $('#time').textContent = Math.ceil(left);
  raf = requestAnimationFrame(frame);
}

function start() {
  resize();
  score = 0;
  left = SECONDS;
  running = true;
  $('#score').textContent = '0';
  $('#panel').hidden = true;
  game = createGame({
    rng: dailyRng(),
    onScore: (n) => {
      score = n;
      $('#score').textContent = String(n);
    },
    onGameOver: finish,
  });
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

async function finish() {
  running = false;
  cancelAnimationFrame(raf);
  haptic('medium');
  $('#panel').hidden = false;
  $('#result').textContent = String(score);
  $('#again').textContent = 'Ещё раз';
  try {
    const board = await submitScore(score);
    renderBoard(board);
  } catch (e) {
    $('#board').textContent = 'Рекорды сейчас недоступны — счёт сохранён локально.';
  }
}

function renderBoard(board) {
  if (!board?.length) {
    $('#board').textContent = 'Ты первый сегодня.';
    return;
  }
  $('#board').innerHTML = board
    .slice(0, 10)
    .map((row, i) => `<li><span>${i + 1}. ${escapeHtml(row.name)}</span><b>${row.score}</b></li>`)
    .join('');
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ─── ввод ───────────────────────────────────────────────────────────────────
canvas.addEventListener('pointerdown', (e) => {
  if (!running) return;
  const r = canvas.getBoundingClientRect();
  game.pointer?.(e.clientX - r.left, e.clientY - r.top);
  haptic('light');
});
addEventListener('keydown', (e) => {
  if (running) game.key?.(e.code);
});

$('#again').addEventListener('click', start);
$('#share').addEventListener('click', () => {
  const text = `${meta.title} · ${todayKey()} · мой счёт ${score}. Попробуй побить: ${location.href}`;
  if (tg?.openTelegramLink) {
    tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(text)}`);
  } else if (navigator.share) {
    navigator.share({ text }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(text);
    $('#share').textContent = 'Скопировано';
  }
});

// ─── старт ──────────────────────────────────────────────────────────────────
ready();
$('#title').textContent = meta.title;
$('#howto').textContent = meta.howTo;
$('#day').textContent = todayKey();
loadBoard().then(renderBoard).catch(() => {});
start();
