/**
 * The Telegram Mini App shell.
 *
 * The same page opens both in a normal browser and inside Telegram. Inside
 * Telegram there is a window.Telegram.WebApp object — theme, haptics, the
 * player's name. In a browser there is none, and everything must keep working.
 * Hence the checks everywhere: use it if it is there, quietly skip if not.
 */

export const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

/** Tell Telegram the page has loaded, and pick up its colours. */
export function ready() {
  if (!tg) return;
  tg.ready();
  tg.expand?.();
  const t = tg.themeParams || {};
  const root = document.documentElement;
  if (t.bg_color) root.style.setProperty('--bg', t.bg_color);
  if (t.text_color) root.style.setProperty('--ink', t.text_color);
  if (t.hint_color) root.style.setProperty('--muted', t.hint_color);
  if (t.button_color) root.style.setProperty('--accent', t.button_color);
}

/** A short buzz. Does nothing in a browser, on purpose. */
export function haptic(kind = 'light') {
  tg?.HapticFeedback?.impactOccurred?.(kind);
}

/** How to label the player on the leaderboard. */
export function playerName() {
  const u = tg?.initDataUnsafe?.user;
  if (u) return u.username || u.first_name || 'Player';
  let n = localStorage.getItem('daily-run:name');
  if (!n) {
    n = 'Player' + Math.floor(Math.random() * 900 + 100);
    localStorage.setItem('daily-run:name', n);
  }
  return n;
}
