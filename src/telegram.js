/**
 * Обвязка Telegram Mini App.
 *
 * Одна и та же страница открывается и в обычном браузере, и внутри Telegram.
 * Внутри Telegram доступен объект window.Telegram.WebApp — тема, вибрация, имя
 * игрока. В браузере его нет, и всё должно продолжать работать. Поэтому здесь
 * везде проверки: есть — используем, нет — тихо обходимся.
 */

export const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

/** Сказать Telegram, что страница загрузилась, и подтянуть его цвета. */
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

/** Короткая вибрация. В браузере молча ничего не делает. */
export function haptic(kind = 'light') {
  tg?.HapticFeedback?.impactOccurred?.(kind);
}

/** Как подписать игрока в таблице рекордов. */
export function playerName() {
  const u = tg?.initDataUnsafe?.user;
  if (u) return u.username || u.first_name || 'Игрок';
  let n = localStorage.getItem('daily-run:name');
  if (!n) {
    n = 'Игрок' + Math.floor(Math.random() * 900 + 100);
    localStorage.setItem('daily-run:name', n);
  }
  return n;
}
