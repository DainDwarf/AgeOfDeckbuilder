# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The palette** — the colours of what code still tints, read against every tileset and icon pack bought by then: the clashes measured, then the colour schemes for colour-blindness through the one look file; taken or dropped once the glyphs carry every meaning by shape.
- **Motion** — easing, flourish, idle, income flying in from the tiles, a unit walking its path, a transition into a chronicle and out of it, and the unit legibility readings.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The main menu** — a new screen on the kit that the game opens on. Done when any address but `continue` boots on the main menu; it holds the game's name on the kit's ribbon across the top of a panel listing Continue, Campaign, Chronicle and Collection, then Manage Save, Settings and Credits side by side, the links and the version; Continue opens the chronicle the save holds and stands greyed while it holds none; the back key leaves each of the three meta screens for it; the menu lists **Main menu** in **Campaign**'s place on every screen that wears the Menu button, and it opens the main menu; an import or a clear gone through lands on it; `npm run check` passes and `e2e/main-menu.spec.ts` is green. Doc-impact: `docs/GLOSSARY.md`, `docs/META-SCREENS.md`, `docs/INTERFACE.md`, `docs/META.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/main-menu.md](board/main-menu.md)
- **The main menu's picture** — a played Stone Age map behind the main menu, darkened: one picture shipped with the game, and the way it is shot again when the map's look changes.
- **The meta screens' bar** — the navbar goes and each meta screen is left by Back for the main menu, the influence reading as its glyph and its number with no word, on the kit, each screen's room 240 units wider.
- **The tree** — the campaign screen on the kit: the ages' grounds, Stone's among them, the plates, a sign per technology, and an age's name cut at the room's left edge.
- **What an abandoned chronicle loses** — changing what is lost or not when abandoning a chronicle, ahead of the launch screen's line since it changes the abandoning warning.
- **The launch screen** — the launch screen on the kit: the regions as stills, the age's arrow, the piles and whether one keeps its city section's card face up, Launch and whether Continue stays beside it now that the main menu holds one, the counts at the bottom edge, its words saying that each chronicle is a new colony, and the kind label's tooltip that rises under the browse's scrim.
- **The collection screen** — the kit's paper and buttons alone, its layout kept until v0.0.7, the graphical issues the user saw on it inspected first.
