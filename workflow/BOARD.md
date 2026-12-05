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

- **A window of the menu that scrolls** — a window of the menu never stands taller than the screen less a margin over and under: past that, Credits' list and Controls' rows scroll inside their window by the wheel, the two keys that pan up and down and a drag, cut under the dark line at the gold band's foot and over a faint rule standing over the buttons, a browse's scrollbar inside the rim, the title, the two buttons and the version holding still; a window the screen holds whole stands as it did; `e2e/credits.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`, `docs/LOOK.md`. [board/a-window-of-the-menu-that-scrolls.md](board/a-window-of-the-menu-that-scrolls.md)
- **The city settled** — a flourish as the player's city is settled, where it is drawn at once today.
- **An achievement reached** — a flourish on the achievement's row of the ledger as it is reached, where the row changes at once today.
- **War declared** — a flourish as the player declares war and the neutral turns hostile, where nothing plays after the warning today.
- **The turn's banner** — the new turn announced as it opens, its number on a banner, beyond the roll in the End turn button's chip.
- **A building built** — a flourish of its own as a building is built, apart from what any other change of a tile plays.
- **A unit killed** — a flourish as a unit is killed, past the shrink it leaves the map by today.
- **The city grows** — a flourish on the player's city as it grows, where the badge's number is swapped at once today.
- **A capture** — a flourish as a site, a camp or a city is captured, one line for the three.
- **The capstone's standing effect** — what a landed capstone does on every turn shown on the screen while it lasts, a standing reading and no motion: the rule it lays over the tiles, the cards it adds, the raid on its way.
- **The capstone lands** — a flourish of its own as the capstone lands, where its window rises as any deal's today.
- **Victory and defeat** — the ending rising differently for a victory and for a defeat, each judged against the other.
- **A technology learned** — a flourish on the campaign screen as a technology is learned.
- **A card bought** — a flourish on the collection screen as a card is bought.
