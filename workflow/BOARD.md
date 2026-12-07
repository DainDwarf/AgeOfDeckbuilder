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

- **The city grows** — a population arriving in a city shows on the map: once the resource bar's readings have ticked, the food bar drains by what a growth spends, then the badge swells and settles reading its new number, and a flourish plays with the swell, the badge's own shape lit in the city's colour, a ring of light opening round it, the city's building lit and population's glyph rising over the tile; a population arriving by a card or an answer plays the same without the drain, several arriving together each their own; the neutral's city in sight plays it without the glyph; the play-out waits for the drain and each swell and never for the flourish; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a growth played through End turn show the badge at rest on its old number with the food bar full, then the bar part drained and the badge unmoved, then the badge larger than it stands and reading its new number with the flourish standing, then the badge at rest with the flourish still standing, then no flourish and the chronicle the turn's outcome. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`. [board/the-city-grows.md](board/the-city-grows.md)
- **A population lost** — a flourish on a city as a strike, an answer or a cost its stock cannot cover takes a population, where the badge's number is swapped at once today.
- **A unit made of a population** — what the city's badge plays as a unit card turns one population into its unit, judged against a population lost.
- **A capture** — a flourish as a site, a camp or a city is captured, one line for the three.
- **The capstone's standing effect** — what a landed capstone does on every turn shown on the screen while it lasts, a standing reading and no motion: the rule it lays over the tiles, the cards it adds, the raid on its way.
- **The capstone lands** — a flourish of its own as the capstone lands, where its window rises as any deal's today.
- **Victory and defeat** — the ending rising differently for a victory and for a defeat, each judged against the other.
- **A technology learned** — a flourish on the campaign screen as a technology is learned.
- **A card bought** — a flourish on the collection screen as a card is bought.
- **One effect, one look** — the flourishes' effects checked for differences nobody meant, the attack's glint beside a claimed tile's first among them: the same effect used everywhere it makes sense, an artist's file favoured over a shape drawn by code.
