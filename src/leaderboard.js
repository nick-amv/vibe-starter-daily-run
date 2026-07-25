/**
 * Таблица рекордов.
 *
 * Пока ты на GitHub Pages, сервера у тебя нет — Pages умеет отдавать только
 * файлы. Поэтому здесь рекорды лежат в браузере: они твои и только твои.
 *
 * Это временно и это честно написано на экране. Когда захочешь, чтобы рекорды
 * видели все, тебе понадобится настоящий сервер — об этом модуль про сервер.
 * Тогда достаточно будет прописать SCHOOL_API ниже, остальной код не изменится.
 *
 * И сразу важное на будущее: счёт, который прислал браузер, ПОДДЕЛЫВАЕТСЯ.
 * Открыл консоль, вызвал submitScore(999999) — и ты чемпион. Поэтому настоящий
 * сервер обязан проверять счёт сам, а не верить на слово. Разбираем в модуле
 * про безопасность.
 */
import { todayKey } from './seed.js';
import { playerName } from './telegram.js';

/** Появится, когда доберёшься до своего сервера. Пока пусто — работает локально. */
const SCHOOL_API = '';

const KEY = 'daily-run:scores';

function localBoard() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export async function submitScore(score) {
  const day = todayKey();
  const name = playerName();

  if (SCHOOL_API) {
    const res = await fetch(`${SCHOOL_API}/scores`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ day, score }),
    });
    if (!res.ok) throw new Error(`сервер ответил ${res.status}`);
    return res.json();
  }

  const all = localBoard();
  const mine = all[day] || [];
  mine.push({ name, score, at: Date.now() });
  mine.sort((a, b) => b.score - a.score);
  all[day] = mine.slice(0, 20);
  localStorage.setItem(KEY, JSON.stringify(all));
  return all[day];
}

export async function loadBoard() {
  const day = todayKey();
  if (SCHOOL_API) {
    const res = await fetch(`${SCHOOL_API}/scores?day=${encodeURIComponent(day)}`);
    if (!res.ok) throw new Error(`сервер ответил ${res.status}`);
    return res.json();
  }
  return localBoard()[day] || [];
}
