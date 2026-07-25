#!/usr/bin/env node
/**
 * Гейт школы вайб-кодинга.
 *
 * Это не линтер и не тесты. Это проверка, что ты сделал то, без чего проект
 * разваливается: написал, что делаешь, и оставил проекту память о себе.
 *
 * Пока гейт красный — деплой не поедет и лидерборд не подключится.
 * Никакого ИИ здесь нет: только наличие файлов и разделов в них.
 *
 *   node scripts/check.mjs          все уровни
 *   node scripts/check.mjs --level 1   только первый
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? null : process.argv[i + 1];
};
const onlyLevel = arg('--level') ? Number(arg('--level')) : null;

const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : null);

/**
 * Убрать html-комментарии.
 * Инструкции в шаблоне лежат в комментариях и содержат те же слова, что мы ищем
 * («данные», «правила», «лицо») — без этого гейт зеленел бы на пустом файле.
 */
const stripComments = (md) => (md == null ? null : md.replace(/<!--[\s\S]*?-->/g, ''));

/** Плейсхолдеры из шаблона. Если они на месте — ученик файл не трогал. */
const PLACEHOLDER = /(<!--\s*ЗАПОЛНИ|\.\.\.|TODO:\s*заполни|ЗАМЕНИ ЭТО)/i;

/** Непустая строка списка внутри секции README между заголовком и следующим `## ` */
function section(md, heading) {
  if (!md) return null;
  const re = new RegExp(`^##\\s*${heading}\\s*$`, 'im');
  const m = md.match(re);
  if (!m) return null;
  const rest = md.slice(m.index + m[0].length);
  const end = rest.search(/^##\s/m);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

function bullets(text) {
  if (!text) return [];
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^[-*]\s+\S/.test(l))
    .map((l) => l.replace(/^[-*]\s+/, ''))
    .filter((l) => !PLACEHOLDER.test(l));
}

const checks = [];
const check = (level, title, fn, why) => checks.push({ level, title, fn, why });

// ─── Уровень 1 · «Прицел» (M1). Без этого не деплоим. ────────────────────────
check(
  1,
  'README.md существует',
  () => (read('README.md') ? true : 'файла нет'),
  'Проект без README — это проект, о котором знаешь только ты, и то месяц.'
);

check(
  1,
  'В README есть идея одним предложением',
  () => {
    const s = section(read('README.md'), 'Что это');
    if (!s) return 'нет раздела «## Что это»';
    const line = s.split('\n').find((l) => l.trim() && !PLACEHOLDER.test(l));
    if (!line) return 'раздел пустой или там остался шаблон';
    if (line.trim().length < 25) return `слишком коротко (${line.trim().length} символов, нужно от 25)`;
    return true;
  },
  'Не влезло в предложение — значит ты ещё не понял, что делаешь.'
);

check(
  1,
  'В README есть DoD: 3–5 проверяемых пунктов',
  () => {
    const s = section(read('README.md'), 'Готово, когда');
    if (!s) return 'нет раздела «## Готово, когда»';
    const items = bullets(s);
    if (items.length < 3) return `пунктов ${items.length}, нужно 3–5`;
    if (items.length > 5) return `пунктов ${items.length} — это уже не v1. Вырежи лишнее в «Чего не будет»`;
    const vague = items.filter((i) => /красив|удобн|хорош|круто|интересн/i.test(i));
    if (vague.length) return `непроверяемый пункт: «${vague[0]}». Как ты это проверишь?`;
    return true;
  },
  'DoD пишется ДО кода. Иначе проект не заканчивается — он надоедает.'
);

check(
  1,
  'В README есть раздел «Чего в v1 не будет»',
  () => {
    const s = section(read('README.md'), 'Чего в v1 не будет');
    if (!s) return 'нет раздела «## Чего в v1 не будет»';
    const items = bullets(s);
    if (items.length < 1) return 'раздел пустой — а вырезать всегда есть что';
    return true;
  },
  'Взрослый навык — не добавить, а вырезать. Список отрезанного важнее списка сделанного.'
);

check(
  1,
  'В репозитории есть история (5+ коммитов)',
  () => {
    // в CI глубина клона может быть 1 — тогда проверку пропускаем, её сделает шаг actions/checkout
    const n = Number(process.env.SCHOOL_COMMIT_COUNT || 0);
    if (!n) return 'skip';
    return n >= 5 ? true : `коммитов ${n}, нужно от 5`;
  },
  'Коммит — точка сохранения. Кто не коммитит, тот боится просить у ИИ смелое.'
);

// ─── Уровень 2 · «Память проекта» (M2). Без этого не даём лидерборд. ─────────
const MEMORY_FILES = [
  ['ARCHITECTURE.md', 'карта проекта: где что лежит и кто за что отвечает'],
  ['RULES.md', 'правила проекта для ИИ: чего не делать'],
  ['DECISIONS.md', 'что решили и ПОЧЕМУ'],
  ['TODO.md', 'что делаем прямо сейчас'],
];

for (const [file, what] of MEMORY_FILES) {
  check(
    2,
    `${file} заполнен`,
    () => {
      const raw = read(file);
      if (!raw) return 'файла нет';
      const md = stripComments(raw);
      const body = md.replace(/^#.*$/gm, '').trim();
      if (body.length < 80) return `почти пусто (${body.length} символов, нужно от 80)`;
      if (PLACEHOLDER.test(body)) return 'внутри остался шаблон — замени на своё';
      return true;
    },
    what
  );
}

check(
  2,
  'ARCHITECTURE.md описывает все три слоя',
  () => {
    const md = stripComments(read('ARCHITECTURE.md'));
    if (!md) return 'файла нет';
    // заголовки в шаблоне есть всегда — смотрим, есть ли под ними текст
    const empty = ['Данные', 'Правила', 'Лицо'].filter((h) => {
      const body = section(md, h);
      return !body || body.replace(/[-*\s.]/g, '').length < 20;
    });
    return empty.length ? `слои без описания: ${empty.join(', ')}` : true;
  },
  'Данные → правила → лицо. Файл, который не влезает в голову, не влезает и в контекст.'
);

// ─── Уровень 3 · «Тесты» (M4). Без этого не выкатываем обновления. ───────────
check(
  3,
  'Есть хотя бы 2 своих теста',
  () => {
    const n = Number(process.env.SCHOOL_TEST_COUNT || 0);
    if (!n) return 'skip';
    return n >= 2 ? true : `тестов ${n}, нужно от 2 (к выпускному — 5)`;
  },
  'Тесты — поводок для ИИ: следующая просьба «добавь фичу» не сломает то, что работало.'
);

// ─── прогон ──────────────────────────────────────────────────────────────────
const RESET = '[0m', RED = '[31m', GREEN = '[32m', DIM = '[2m', YEL = '[33m';
const LEVEL_NAME = { 1: 'Прицел — нужен для деплоя', 2: 'Память проекта — нужна для лидерборда', 3: 'Тесты — нужны для обновлений' };

let failed = 0, skipped = 0, lastLevel = null;

for (const c of checks) {
  if (onlyLevel && c.level !== onlyLevel) continue;
  if (c.level !== lastLevel) {
    console.log(`\n${DIM}уровень ${c.level} · ${LEVEL_NAME[c.level]}${RESET}`);
    lastLevel = c.level;
  }
  let res;
  try {
    res = c.fn();
  } catch (e) {
    res = `проверка упала: ${e.message}`;
  }
  if (res === 'skip') {
    skipped++;
    console.log(`  ${DIM}—  ${c.title} ${YEL}(пропущено в этом окружении)${RESET}`);
  } else if (res === true) {
    console.log(`  ${GREEN}OK${RESET} ${c.title}`);
  } else {
    failed++;
    console.log(`  ${RED}НЕТ${RESET} ${c.title}`);
    console.log(`       ${RED}→ ${res}${RESET}`);
    console.log(`       ${DIM}${c.why}${RESET}`);
  }
}

console.log();
if (failed === 0) {
  console.log(`${GREEN}Гейт зелёный.${RESET} Можно деплоить.${skipped ? ` ${DIM}(${skipped} проверок пропущено)${RESET}` : ''}`);
  process.exit(0);
}
const plural = (n) => {
  const t = n % 100, o = n % 10;
  if (t >= 11 && t <= 14) return 'проверок';
  if (o === 1) return 'проверка';
  if (o >= 2 && o <= 4) return 'проверки';
  return 'проверок';
};
console.log(`${RED}Гейт красный: не пройдено ${failed} ${plural(failed)}.${RESET}`);
console.log(`${DIM}Это не придирка. Каждый пункт — то, обо что спотыкаются все, включая нас.${RESET}`);
process.exit(1);
