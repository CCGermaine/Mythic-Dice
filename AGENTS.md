# AGENTS.md

Mythic Dice is an Owlbear Rodeo extension for a Mythic Bastionland table. Vite and `@owlbear-rodeo/sdk`.

- Dev: `npm install && npm run dev`. Build: `npm run build`. Test: `npm test`.
- Install link for players: https://ccgermaine.github.io/Mythic-Dice/manifest.json (see `README.md`).
- How rolls behave: `docs/how-it-works.md`. How the public site is updated: `docs/hosting.md`.
- Source art lives in `art/` (not shipped). `dice-renders/` and Krita files are gitignored.

## Rules

- Never push to main or master, never force-push, and never deploy (including publishing to `gh-pages`), enable timers, or restart services without Christian's explicit yes in chat.
- Never print, log, or commit secrets or tokens. `.env` and `discord.env` stay untracked.
- Run `npm test && npm run build` and check both succeed before reporting done. If a `_handoff/reports/` folder exists, write the report there.
- Bug-to-lint-rule: when the same bug or mistake shows up a second time, add an automatic check (lint rule, test, or guard script) that fails on it, rather than a note. Show that the check fails on the old code.
- Keep changes small, one feature per build.
