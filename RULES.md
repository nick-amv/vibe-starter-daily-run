# Project rules

<!--
FILL this in. This file is for the AI: what is allowed, what is not, how things
are done here. Without it the assistant will reinvent the same things in circles
and you will re-explain yourself in the same words every session.

Below is a starting set. Keep what fits, delete what does not, add your own.
-->

## How to treat the code

- My file is `src/game.js`. Change anything else only if I explicitly asked.
- Do not rewrite a whole file when I asked to change one thing.
- Do not add libraries without asking. The project must run without a build step.

## Not allowed in this project

- **No `Math.random()` in the game.** Only the `rng` from `seed.js` — otherwise every
  player gets a different level and the leaderboard stops meaning anything.
- Do not touch `.github/workflows/` or `scripts/check.mjs` — that is the gate.
- No keys or passwords in the code.

## How things are done here

- If you change a mechanic, fix the test instead of deleting it.
- Small commits with a message that says what changed, not "update".

## My decisions

<!-- FILL: what is already decided and not up for debate. Details go in DECISIONS.md -->
