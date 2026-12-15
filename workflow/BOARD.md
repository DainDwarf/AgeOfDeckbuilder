# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **Phaser 4.3.0** — `package.json` pins 4.3.0 with the lockfile to match, every citation in `docs/PHASER.md` points at 4.3.0's line for its claim, the diamond's entry and every other a fix made moot gone, the texture unit's and the restored context's entries left to their lines, no page or trap comment naming 4.2.1, and check, test and lint green. Doc-impact: `docs/PHASER.md`, `docs/index.md`. [board/phaser-4-3-0.md](board/phaser-4-3-0.md)
- **The batch back on its texture units** — the batch no longer held to one texture unit, now that 4.3.0 fixes the tear it worked around: a rotated Text whole under software drawing, and the software frame measured before and after.
- **A restored context keeps a texture's filter** — `docs/PHASER.md`'s claim that a restored context makes a texture anew with its mipmaps corrected, the trap comments that repeat it cut, and the listeners cut down to what a restore does lose.
