# CLAUDE.md

Guidance for Claude Code sessions in this repository.

## Project

**Age of Deckbuilder** (working name) — a card game, designed from scratch. The design is written at design altitude in the design pages, `docs/DESIGN.md` and the pages it names; the game is TypeScript on Phaser 4, built by Vite, played in the browser. [`DOGMAS.md`](DOGMAS.md) → _Stack_ holds the rule the tree is laid out by, `src/rules/` is pure, `src/ui/` only renders; → _Architecture_ holds the shape of the code.

## Three kinds of documentation

Every markdown file is one of them, and each kind has its place:

- **The repository's own files**, at the root. [`README.md`](README.md) says what the game is to a visitor; this file is the session's entry; [`DOGMAS.md`](DOGMAS.md) is the rules every session works by; [`CHANGELOG.md`](CHANGELOG.md) is player-facing release notes, written at version bumps only.
- **The workflow**, in `workflow/` — ephemeral. [`BOARD.md`](workflow/BOARD.md) (the version's rungs, each cut into lines when its turn comes, then the ordered lines with done-conditions; completion is deletion), `board/<slug>.md` task files beside it (die with their line), [`IDEAS.md`](workflow/IDEAS.md) (unordered pool, nothing promised), [`BALANCE.md`](workflow/BALANCE.md) (the balance issues met in play, held for the balance pass once the simulator can inform them), [`LOOK.md`](workflow/LOOK.md) (v0.0.6's pool, read at each rung's cut and deleted at the close), [`ROADMAP.md`](workflow/ROADMAP.md) (the versions to the demo, written in sand), and on a branch of several lines a `BRANCH.md` (its design first, its lines after; deleted before the merge).
- **The design**, in `docs/` — standing. Source of truth for _what is_ and _what was decided_. [`docs/index.md`](docs/index.md) is the map; [`docs/DESIGN.md`](docs/DESIGN.md) and the pages it names the game, [`docs/GLOSSARY.md`](docs/GLOSSARY.md) the closed gameplay vocabulary, `docs/ages/` one content page per age.

Code is the fourth lifespan, permanent, the source of truth for _how_. Nothing durable cites a board line, a task file or an idea.

## The four loops

- **`/todo`** — on the user's order, a request, bug or discovery becomes a board line — a title and one sentence, placed in order — a rung, or an idea. Never on Claude's own initiative.
- **`/intake`** — one board line, the first without a dossier, gets its design settled with the user: forks, contradictions with the docs, scope. Ends in a dossier a delivery session executes with no design question left. Or one rung gets cut into its lines.
- **`/deliver`** — take one dossiered line, implement through the `implementer` agent, land the trinity (code + `docs/` pages + line deleted), get the `egress-reviewer`'s verdict, commit and push, hand back once CI and the visual check have landed, stop.
- **`/upkeep`** — on the user's order; the delivery hand-back reminds them after 20 lines, 30 days, or 100 lines of parked leftovers since the last one: docs lint, board eviction, the **ratchet** — recurring corrections become `DOGMAS.md` lines — the memory lint with the leftovers' triage, and the upstream traps.

## Roles

- **Main session** (this one): design discussion with the user, intake, orchestration. Does not implement a board line inline when it has design latitude — it pitches, then delegates.
- **`implementer`** (Opus): executes an agreed plan; reports deviations instead of coding them.
- **`egress-reviewer`** (Opus, fresh context): reviews diff + docs + board line + the implementer's Verification and Deviations sections, nothing else, and runs no spec.
- **`ui-check`** (Sonnet): drives the running app with Playwright and reports what is broken on screen; spawned by the `visual-check` skill, never from this session.

## Non-negotiables

Full rules in [`DOGMAS.md`](DOGMAS.md). The ones no session may miss:

1. **Pitch before writing.** Orient freely; surface the plan before the first file changes.
2. **One line per turn.** Deliver a step, commit it, stop so the user can inspect. Claude owns commit granularity; a delivered line is pushed before its hand-back; any other commit's push waits for the user's say or rides the next delivery.
3. **Design is the spec.** Code that disagrees is wrong. A gap is reported as a deviation, never coded in silently, and a design page is never edited down to match an implementation.
4. **Report corner cases.** Anything the agreed design did not foresee goes in the report.
5. **One verb per concept.** Gameplay terms come from `GLOSSARY.md`; no synonyms, ever.
6. **No handholding.** Players learn, misplay, and lose. No guard rails, no safety nets; the only warnings are against discarding what the player has earned and against declaring war.
7. **Comments are for traps only.** `docs/` holds the why.

## Environment

- Windows 11. **Default to the PowerShell tool**; Bash only for genuine POSIX needs. Prefer Read/Grep/Glob/Edit/Write over shell commands for file work.
- In the Bash tool, never hand a `C:\...` path to `grep`/`test`/`[ -f ]` — it silently matches nothing. Use the Read tool or the `/c/...` form.
- Multi-line commit messages go through a scratchpad file and `git commit -F` — a PowerShell here-string turns `''` into two literal apostrophes.
- Long commands run with `run_in_background`; never a sleep poll. **After spawning a child agent or background task, finish any finite work and end the turn** — its completion resumes you.
- Node 24 and npm are on PATH. **Rust is not installed**: anything needing it — Tauri, the desktop build — is a board line of its own, never a step inside another one.
- Phaser is read, never remembered: the bundled pages in `node_modules/phaser/skills/`, and `docs/PHASER.md` for what they omit.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server. Background only; the `run` skill reads the URL from its output. |
| `npm run check` | TypeScript, no emit. |
| `npm test` | Vitest — the rules tests, the UI's pure functions' and the tools'. |
| `npm run e2e` | The whole Playwright/Chromium suite, starting the dev server itself; this is the CI check on every push, and a hook refuses it from a session. A session runs one spec at a time, stopping at its first failure, `npx playwright test e2e/<spec>.spec.ts -x`: the one proof spec the dossier names, and any spec that answers a question the implementer has. |
| `npm run lint` | Biome on the code, Prettier on the markdown: lint and format check. |
| `npm run fmt` | Fixes what `npm run lint` checks: Biome writes the code, Prettier unwraps the markdown. |
| `npm run build` | Vite build into `dist/`, holding the sheets painted ahead in Playwright's Chromium, one picture each, and of the store the files the built game asks for and the packs' papers; the build then opens what it wrote and fails where the game logs anything. Slow: background only. |
| `npm run itch` | Relative-base build, then butler pushes `dist/` to the itch page as the version git describes. It refuses to push a build past one of itch's limits for a browser game. CI runs it on each version's tag; a hand running it needs butler logged in. |
| `npm run forge -- <technology>...` | Writes a save file Import reads, a new campaign with the technologies named and their needs learned; `--influence <n>` sets its influence, `--out <path>` names the file, `--list [<age>]` prints the technology ids by age. |
| `npm run sim -- [<technology>...]` | Plays a cell headlessly with a persona and writes one CSV row per chronicle: `--age`, `--region`, `--persona` and `--seeds` name the cell, each defaulting to what the launch screen opens on, the idle and 20, `--seeds` taking a count or a range `<a>-<b>`; `--without <n>[,<n>...]` leaves the persona's gambits of those numbers out of its walk; `--off <switch>[,<switch>...]` plays the cell with its camps, its neutral, its events or its capstone switched off, the ones named; `--event <id>[,<id>...]` cuts the region's schedule to the events named, each at its weight; `--capstone <id>` names the capstone instead of drawing it; `--answer <event>:<answer>[,...]` fixes the answer taken whenever that event is dealt, the chronicle stopping as stuck on a deal that refuses it; `--goal <technology>` names the goal the personas' goal gambits go for, the capstone without it or once it is reached; `--civilization` hands in the civilization played, a JSON inline or in a file in the content's own format, the campaign's first without it; the age and the region learn what reaches them, the technologies named learn more; `--turns <n>` sets the turn cap, `--every <n>` writes one row more as each nth turn opens, `--out <path>` the file; `--trace <seed>` replays one seed naming the gambit behind each command; `--personas` prints each persona as its sentences. |
| `npm run menu-picture` | Plays a Stone Age chronicle headlessly, shoots its map from the running game and writes the main menu's picture into the store: seed 37 played by the builder to turn 42, the city settled on the easternmost tile the settle admits, every technology reaching the age learned. `--seed`, `--persona`, `--turn` and `--civilization <json\|path>` name another chronicle, the civilization the campaign's first without it; `--out <path>` another file. `--region <region>` writes that region's picture into the store instead: a map of the region dealt bare (no feature, no site, no camp, no other city) on the last age that holds it, seed 37 unless `--seed` names another, shot whole about its middle tile; `--persona`, `--turn` and `--civilization` are refused beside it. Run on the user's say only; the shot is looked at before the store takes it. |
