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

- **Income flies in from the tiles** — whenever a tile yields to the player's city's stock, at income or by a card, one glyph to each point it gives appears on the tile's middle, 14 units a side, rises 14 units over 1200 ms at the designed speed and fades over the last four tenths of it, the resource bar taking those points as the glyphs appear; at income the tiles yield 160 ms apart in the rules' order, the upkeep one such gap after the last, and the end of turn goes on as the last of them lands, waiting for no rise; a card's play waits for none either; the bar's 400 ms tick at income is gone and growth's stands; `docs/CHRONICLE-SCREEN.md` _Motion_ and `docs/LOOK.md` say what the player sees, and `e2e/yield-rise.spec.ts` catches a rise at an end of turn and at a card's play. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/income-flies-in-from-the-tiles.md](board/income-flies-in-from-the-tiles.md)
- **The selection and the aim breathe** — the selected tile's rim loops slowly between its resting strength and a lower one and the tiles a card is aimed at loop faster, each at its own pace whatever the Animation speed, the aim's rims pooled; whether a unit's ring breathes too is this line's question.
- **From one screen to the next** — every change of screen, into a chronicle, out of it and between the meta screens, passes through a transition in place of an instant swap.
- **The count of units still holding a move** — a count of the player's units still holding a move reads on the chronicle screen, on the resource bar or by the end-turn button.
- **The key to the next unit** — a key jumps the camera to the next of the player's units still holding a move.
