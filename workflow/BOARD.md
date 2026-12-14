# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **Phaser 4.3.0** — the game moved from 4.2.1 to 4.3.0, its cut opening on a probe, the bump pushed on a throwaway branch for CI's reds and a look at the strokes, whose joins now come to a point: the two traps its fixes disarm (the batch held to one texture unit, the diamond drawn as a turned Rectangle), `docs/PHASER.md`'s citations read again, and with them its claim that a restored context makes a texture anew with its mipmaps, which the 4.2.1 source denies, the two trap comments that repeat it and the listener that leans on it.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **A page per test again** — `e2e/shared-page.ts` is gone and every test boots a page of its own, the save and the fastest speed planted before its load; nothing in `e2e/` reaches the game's modules from inside the page; `DOGMAS.md` _Testing_ holds no shared page; CI green. Doc-impact: `DOGMAS.md`. [board/a-page-per-test-again.md](board/a-page-per-test-again.md)
- **The tutorials' read on every step** — the chronicle screen reads which tutorials' things stand, a sight read and a fog read among them, at every step of a play-out and every change of the selection, every tutorial seen or not: its cost is measured, and cut if it weighs.
- **The slowest tests back from CI's limit** — twelve tests run 39 to 48 s of the 60 s CI gives a test, so a runner 1.3 times slow reds one whatever the change: they are brought back from the limit.
- **The forge writes a chronicle in progress** — the save forge takes a seed, a persona and a turn and writes the chronicle played to there beside its campaign, so a visual check opens on a chronicle's state and never plays its way to it.
- **The monument's subgoals** — the monument capstone's goal gets subgoals, and the other two capstones are thought about: do they need subgoals.
