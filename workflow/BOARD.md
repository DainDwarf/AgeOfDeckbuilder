# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The flourishes** — a beat of its own for each moment that passes flat today, an achievement reached, a building standing up and a victory among them, cut one moment a line from the pool's list.
- **Life at rest** — idle motion where nothing is happening: the player's unspent units swaying until they dim, herds wandering in their tiles and the pool's other candidates, each loop at its own pace whatever the Animation speed.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The count of units still holding a move** — a silver button over End turn reads the count of the player's units the map does not dim, under the units' shield, down at none, on the settle phase, while a deal stands and from the End turn press until the next hand; resting on it reads `Units that can still act`, a press on it does nothing; the dim and the count are one rule in `src/rules/`; `e2e/units-count.spec.ts` green. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/MAP-SCREEN.md`. [board/count-of-units-holding-a-move.md](board/count-of-units-holding-a-move.md)
- **The next unit, by key and by the count** — a key and a left click on the count's button select the next of the player's units the map does not dim, cycling through them, the map panning to centre on it as a log line's click does; the button wears its hover and pressed looks from then.
- **The map's zoom decided again** — the map's default, minimum and maximum zoom decided again: with every graphical aspect reworked, the map can and should show more of itself.
