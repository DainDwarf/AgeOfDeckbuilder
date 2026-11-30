# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The palette** — the colours of what code still tints, read against every tileset and icon pack bought by then: the clashes measured, then the colour schemes for colour-blindness through the one look file; taken or dropped once the glyphs carry every meaning by shape.
- **Motion** — easing, flourish, idle, income flying in from the tiles, a unit walking its path, a transition into a chronicle and out of it, and the unit legibility readings. Its cut starts from the map's seams, the map having been split by size: the map's motion is handed 25 of the map's own things and gives back 3, 41 of the 71 things `src/ui/map-marks.ts` exports are read by the map alone or by the map and its motion, and turning city mode on repaints a hand-picked subset of what a full redraw paints, so city mode's painters getting one door wait for this cut too.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The collection screen** — the collection screen laid out again on the kit: a panel's paper under each of its panels, each panel's head on its paper over a faint rule, seven, five and eight stacks to a line, the civilizations' panel wide enough for its scrollbar, the kit's buttons and plates in place of its flat grey pieces, and the issues found at the intake fixed. Done when the three modes stand as `docs/META-SCREENS.md` and `docs/LOOK.md` say, `e2e/collection.spec.ts` passes on it, and `npm run check`, `npm test` and `npm run lint` pass. Doc-impact: `docs/META-SCREENS.md`, `docs/LOOK.md`. [board/the-collection-screen.md](board/the-collection-screen.md)
- **The collection screen made once** — the collection screen makes every panel again at each press and each mode change; its content is made once and changed in place, as the make-once dogma asks.
- **The tree** — the campaign screen on the kit: the ages' grounds, Stone's among them, the plates, a sign per technology, and an age's name cut at the room's left edge.
- **What an abandoned chronicle loses** — changing what is lost or not when abandoning a chronicle, ahead of the launch screen's line since it changes the abandoning warning.
- **The launch screen** — the launch screen on the kit: the regions as stills, the age's arrow, the piles and whether one keeps its city section's card face up, Launch and whether Continue stays beside it now that the main menu holds one, the counts at the bottom edge, its words saying that each chronicle is a new colony, and the kind label's tooltip that rises under the browse's scrim.
- **The pointer's home** — half of `src/ui/design-space.ts` is pointer handling, the clicks, the drags, the hovers and which cursor shows, under a name that promises the design space's layout facts; it gets a home of its own.
- **End turn out of the scene** — the End turn button, a whole widget living inside the chronicle scene with four helpers made only for it, becomes a piece of its own.
- **The card face's strangers** — `src/ui/card-face.ts` houses two things that are not about a card, the general text layout the plates, the answer plates and the summary read, and the dashed-line drawer two panels read; each gets a home that says what it is.
