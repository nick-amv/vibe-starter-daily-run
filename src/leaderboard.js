/**
 * Scores.
 *
 * While you are on GitHub Pages you have no server — Pages can only hand out
 * files. So scores live in the browser here: they are yours and only yours.
 *
 * That is temporary, and the screen says so honestly. When you want other
 * people to see the scores, you need a real server — that is what the server
 * module is about. Then you only fill in SCHOOL_API below; the rest of this
 * file stays the same.
 *
 * And one thing to keep in mind for later: a score sent by a browser CAN BE
 * FAKED. Open the console, call submitScore(999999), and you are the champion.
 * That is why a real server has to compute the score itself instead of taking
 * your word for it. The security module goes into this.
 */
import { todayKey } from './seed.js';
import { playerName } from './telegram.js';

/** Fill this in once you get to your own server. Empty = works locally. */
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
    if (!res.ok) throw new Error(`server said ${res.status}`);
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
    if (!res.ok) throw new Error(`server said ${res.status}`);
    return res.json();
  }
  return localBoard()[day] || [];
}
