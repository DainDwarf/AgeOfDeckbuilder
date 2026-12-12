# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The Gameplay window** — Settings lists Controls, Graphics and Gameplay; Gameplay holds a Tutorials row reading On or Off and Reset tutorials, both the campaign's and kept in the save, Reset tutorials greyed while no tutorial is seen; a new test in `e2e/tutorial.spec.ts` turns the row and resets the tutorials through the window and meets the settle phase's tutorial raised or not accordingly. Doc-impact: `docs/INTERFACE.md`, `docs/META.md`, `docs/LOOK.md`. [board/the-gameplay-window.md](board/the-gameplay-window.md)
- **Settlement's subgoals** — Settlement's goal reads its subgoals on the pinned achievements' ledger, capture a site, claim a tile, stock the production and build the Shelter, each checked off as it is done.
- **The city's tutorials** — population and city mode, culture and the claim, a stock left short taking one population.
- **The units' tutorials** — a unit with its move and its action, a unit card, a worker action card.
- **The map's tutorials** — a tile and what it yields, fog and sight.
- **The others' tutorials** — a site and its capture, the enemies with their camps and the attack, a trophy.
- **The schedule's tutorials** — an event and its answers, a hazard, the capstone.
- **The meta's tutorials** — the ending and each chronicle being a new colony, the technology tree with its goals and its pins, the launch screen, the collection and the deck; the first of them brings the tutorial to the meta screens, drawn and pressed as the chronicle screen's.
