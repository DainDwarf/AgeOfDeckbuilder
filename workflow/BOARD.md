# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The yield overlay button** — the resource bar opens on a button, left of food's reading, that does what the yield key does and is sunk while the overlay shows any resource, the five core readings and the button heard as the switch, and the tile's tutorial lights the button with the five core readings; `npm run check`, `npm test` and `npm run lint` pass, and `e2e/yields.spec.ts` passes. Doc-impact: `docs/MAP-SCREEN.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/yield-overlay-button.md](board/yield-overlay-button.md)
- Change units and improvements so that they are exhausted too
- **Storytelling** — a Stone Age science card rewarded by the Fire technology, that is exhausted on use and lets you pick an exhausted card.
- Nomadic capstone sooner?
- Tech tree tutorial "learned now, by one of you chronicle" -> "learned by one of your chronicle"
- Cannot inspect a tech tree node's panel, need a hover safe zone like the minicards
