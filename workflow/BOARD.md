# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **Life at rest** — idle motion where nothing is happening: the player's unspent units swaying until they dim, herds wandering in their tiles and the pool's other candidates, each loop at its own pace whatever the Animation speed.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **A technology learned** — the campaign screen shows each technology learned since it last stood: the tree opens as it stood before, each learned medallion takes an achievement row's flourish on its round under a large check mark stamped and fading, its links are drawn along in gold, what it makes available comes out of the dark as its last link arrives and takes its pin, and an age reached has its ribbon lit; a medallion that is changing takes no pointer until its part has played, and the save keeps what is not shown yet and holds none once the screen has opened; `e2e/learned.spec.ts` proves it on a campaign the rules' own payment paid. Doc-impact: `docs/META-SCREENS.md`, `docs/META.md`, `docs/LOOK.md`. [board/a-technology-learned.md](board/a-technology-learned.md)
- **A card bought** — a flourish on the collection screen as a card is bought.
- **One effect, one look** — the flourishes' effects checked for differences nobody meant, the attack's glint beside a claimed tile's first among them: the same effect used everywhere it makes sense, an artist's file favoured over a shape drawn by code.
- **Change the path display when out of range**
