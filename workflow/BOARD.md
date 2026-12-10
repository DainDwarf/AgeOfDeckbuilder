# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The units to act sway** — a unit of the player's the map leaves undimmed bobs on the chronicle screen and stands still while dimmed, selected, aimed at, in city mode and through an end of turn's play-out, `e2e/sway.spec.ts` proving it. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/units-to-act-sway.md](board/units-to-act-sway.md)
- **Life at rest held still** — an option of the Graphics window that holds still everything that loops by itself, life at rest, the folded tab's glow under a landed capstone and the glints on a victory's ribbon among it, moving by default; whether the selection's and the aim's breaths are held too is settled at its intake.
- **The herds wander** — each animal of a herd drifts inside its tile while nothing happens to it.
- **Smoke off a hearth** — as a try, smoke rising off the fires the map draws, from Kenney's puffs; taken or dropped on its page.
- **The main menu's picture drifts** — the main menu's picture moving slowly behind its block, held still by the same option.
