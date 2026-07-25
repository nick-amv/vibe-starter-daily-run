# <!-- FILL: the name of your game -->

## What this is

<!-- FILL: one sentence — what it is and who it is for. If it does not fit in one sentence, you have not figured it out yet. -->

## Done when

<!-- FILL: 3-5 items you can actually CHECK. Not "looks nice", but "a friend opens the link on their phone and plays without me explaining anything". -->

- ...
- ...
- ...

## Not in v1

<!-- FILL: what you deliberately cut. This list matters more than the list of what you built — it is the reason the project will ever be finished. -->

- ...

---

<!-- Everything below is instructions. You can leave it as is. -->

## Run it locally

```bash
npm run serve     # opens on http://localhost:5173
npm test          # run the tests
npm run ship      # tests + gate: exactly what GitHub will check
```

## What already works, and what is yours

**You own exactly one file: `src/game.js`.** Everything else is the plumbing that
projects usually die on:

| File | What it does |
|---|---|
| **`src/game.js`** | **your game. The stub in there is meant to be replaced** |
| `src/seed.js` | run of the day: everyone gets the same level today |
| `src/main.js` | game loop, timer, score, canvas on high-dpi screens |
| `src/leaderboard.js` | scores |
| `src/telegram.js` | running inside Telegram: theme, haptics, player name |
| `scripts/check.mjs` | the gate |
| `.github/workflows/ship.yml` | gate + deploy to GitHub Pages |

The contract for `game.js` is written at the top of the file itself. Read it instead of guessing.

## The gate: why the build is red

Until the sections above are filled in, **nothing deploys**. This is not spite — it is the only
reliable way to stop yourself from writing code before you know what you are building.

The gate has levels:

| Level | Checks | Unlocks |
|---|---|---|
| 1 | README: the idea, the DoD, what you cut | deploy and a live link |
| 2 | `ARCHITECTURE.md`, `RULES.md`, `DECISIONS.md`, `TODO.md` | the leaderboard |
| 3 | at least 2 tests of your own | shipping updates |

Check locally with `npm run check`. There is no AI in it — only whether files and sections exist,
so reading `scripts/check.mjs` is encouraged rather than forbidden.

> **Yes, the template's own build is red. On purpose.** This README is not filled in, so the gate
> has to complain. A gate that goes green on an empty template is worth nothing. Yours turns green
> the moment you fill the sections in.

## Put it on the internet

1. In your repo: `Settings → Pages → Source: GitHub Actions`.
2. Fill in the README so the gate goes green.
3. `git push` — a minute later you have a link you can drop in a chat.

## The habit that will save you about twenty times

**Commit before you ask the AI for anything big.**
Not "just in case" — always. Rolling back is not a defeat, it is a tool. People who do not commit
are afraid to ask for bold things, and so they build boring ones.

## A note on language

This template is in English on purpose, even though the course is not English-only. You will be
pasting these files into an AI assistant, and models are noticeably better with English code and
comments. Your own game, your own README, your own commits — write those in whatever language you
think in.
