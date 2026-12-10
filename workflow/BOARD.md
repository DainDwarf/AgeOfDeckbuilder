# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The specs shaved** — `DOGMAS.md` _Testing_ holds the rule of what a spec asserts of a motion, and the 38 tests listed in the dossier are gone from `e2e/`, with the five spec files they empty and every helper they leave without a caller; `npm run check` and `npm run lint` pass. Doc-impact: none. [board/the-specs-shaved.md](board/the-specs-shaved.md)
- **The kept motion specs trimmed** — each test the dossier lists asserts what its entry says and nothing of what its entry takes away, its title saying so; no spec reads how long a wait on the held clock took; `sway.spec.ts`'s carried-unit test is folded into its states test; `e2e/reached.spec.ts` proves it. Doc-impact: none. [board/the-kept-motion-specs-trimmed.md](board/the-kept-motion-specs-trimmed.md)
- **One opening per spec file** — the tests of a spec file share one booted page, each opening its save through the doors Import and Continue go through, a re-entry measured at 2.5 s against a boot's 5 to 8; the game holds the save and each setting in memory once read, so each is set back through its own door between tests, and a test on a held clock, a reload or another pixel density keeps a boot of its own.
- **The herds wander** — each animal of a herd drifts inside its tile while nothing happens to it.
- **Smoke off a hearth** — as a try, smoke rising off the fires the map draws, from Kenney's puffs; taken or dropped on its page.
- **The main menu's picture drifts** — the main menu's picture moving slowly behind its block, held still by the same option.
