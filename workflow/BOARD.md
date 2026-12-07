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

- **A population lost** — a population taken from a city shows on the map, whatever takes it but a unit card: the badge dips to half its size and comes back reading its new number, and a flourish plays with the dip, the badge's own shape and the city's building turned red, the red the resource bar's reading stands on for a population about to be taken, and population's glyph leaving the tile in that red behind a minus sign; several taken together each play their own; the neutral's city in sight plays it without the glyph; the play-out waits for each dip and never for the flourish, but for a city's last population, whose flourish holds the ending or the neutral's city leaving; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a hazard striking as the turn ends show the badge at rest on its old number, then smaller than it stands and reading its new number with the flourish standing, then at rest with the flourish still standing, then no flourish and the chronicle the turn's outcome, and sees a city's last population taken leave no ending raised while the red plays and the ending raised once it has. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/a-population-lost.md](board/a-population-lost.md)
- **A unit made of a population** — what the city's badge plays as a unit card turns one population into its unit, judged against a population lost.
- **A capture** — a flourish as a site, a camp or a city is captured, one line for the three.
- **The capstone's standing effect** — what a landed capstone does on every turn shown on the screen while it lasts, a standing reading and no motion: the rule it lays over the tiles, the cards it adds, the raid on its way.
- **The capstone lands** — a flourish of its own as the capstone lands, where its window rises as any deal's today.
- **Victory and defeat** — the ending rising differently for a victory and for a defeat, each judged against the other.
- **A technology learned** — a flourish on the campaign screen as a technology is learned.
- **A card bought** — a flourish on the collection screen as a card is bought.
- **One effect, one look** — the flourishes' effects checked for differences nobody meant, the attack's glint beside a claimed tile's first among them: the same effect used everywhere it makes sense, an artist's file favoured over a shape drawn by code.
