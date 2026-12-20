# The red unit test

**Line:** The red unit test — `npm test` is green on this machine in a whole run, Vitest capped at four workers here and on CI, the schedule's tests untouched and no test's limit added or raised, and `DOGMAS.md` → _Testing_ says the cap.

**Spec:** no `docs/` page. `DOGMAS.md` → _Testing_, the bullet **Rules tests are Vitest, in Node**, gains these sentences at its end, as written:

> The run is capped at four workers, here and on CI, as the Playwright suite is locally, so a timeout means a bug either way. Why: a worker per logical core slowed every test fourfold on a machine of twenty-four, and a test red in whole runs alone teaches a session to read past red.

No player-facing sentence.

**Doc-impact:** none — no `docs/` page speaks of how the unit run is scheduled; the rule is `DOGMAS.md`'s.

**Scope:**

- In: the worker cap in Vitest's configuration, flat, with no switch on CI; the `DOGMAS.md` sentences above; the board line deleted.
- Out: `src/rules/schedule.test.ts` and every other test file, untouched — the forty seeds, the walk to the fortieth turn, and the three limits tests already carry (`tools/forge-save.test.ts`, `tools/sim.test.ts`, `tools/vite-boot.test.ts`). No per-test limit and no global `testTimeout` is added or raised: the user's word.
- Out: the `test` script in `package.json` and the CI workflow, unchanged; the cap lives in the configuration so every way of starting Vitest takes it.
- Reconcile: the Playwright suite's local cap (`workers` in `playwright.config.ts`, four off CI, one on it) is the standing likeness. The two stay apart, two runners with two configurations, sharing the number and the dogma's reasoning; Playwright's is not touched.
- The memory note `e2e-timeouts-were-contention` carries a paragraph to cut once this line is delivered: the delivering session's, after the push.

**Traps:**

- Vitest has no configuration file of its own: its options are the `test` key of `vite.config.ts`.
- The cap was measured through the command line, `npx vitest run --maxWorkers=4`, on Vitest 4.1.11. The option's form in the configuration is read from Vitest's own types or pages in `node_modules`, never remembered.
- What was measured on 2026-12-20, one whole run each, 16 GB free: at twenty-four workers the walk ("a deal is due on the third turn to the seventh…") took 8.3 s and failed; at four it took 2.2 s, and no test without a limit of its own passed 2.5 s. The whole run lasted 49 s at four against 56 s at twenty-four: its length is `tools/vite-boot.test.ts`'s, 45 to 50 s on one worker whatever the cap.
- The user keeps a large game running. A whole run red at four workers is checked against free memory (`Win32_OperatingSystem.FreePhysicalMemory`) and reported with its output; it is never answered by a shorter walk, fewer seeds or a wider limit.
- CI's runner has four cores or fewer, so the cap changes nothing there; the unit job's time on the push is the check.

**Plan:**

1. `vite.config.ts`: the unit run capped at four workers. Leaves `npm test` green in a whole run.
2. `DOGMAS.md`: the sentences of the Spec, where it says. `npm run fmt` after, since Prettier holds the markdown.
3. `workflow/BOARD.md`: the line deleted, and this file with it.

**Verify:**

- `npm run check`, `npm run lint`.
- `npm test`, whole, twice: both green, and the walk's own time read off each run (`--reporter=verbose`, or the JSON reporter to a scratchpad file) under half the 5 s limit. A run where it is not is reported, not fixed.
- No spec proves the line: it never reaches the screen.
- CI on the push: the unit job green; the e2e shards are untouched by it.
