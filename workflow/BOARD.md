# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The flourishes** — a beat of its own for each moment that passes flat today, an achievement reached, a building standing up and a victory among them, cut one moment a line from the pool's list.
- **Life at rest** — idle motion where nothing is happening: the player's unspent units swaying until they dim, herds wandering in their tiles and the pool's other candidates, each loop at its own pace whatever the Animation speed.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **A tool's Vite wipes the dev server's cache** — with `node_modules/.vite/deps` standing, a forge run, a sim run over several seeds and a menu picture's game served leave it as it was, proven by one Vitest test under `tools/`. Doc-impact: none. [board/tool-vite-cache.md](board/tool-vite-cache.md)
- **One ledger** — "ledger" names the pinned achievements' ledger alone and the ending screen's list of what a chronicle pays is its payout, on the pages and in the code, "payout" naming nothing else; check, test and lint pass. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/META.md`. [board/one-ledger.md](board/one-ledger.md)
- **The look's hands** — rewrite `docs/LOOK.md`'s picture rule: Baumgart's paintings are no longer the one hand with others as the exception, several styles are used in the game now (the age paintings beside his medallions, the region pictures); the brand marks on the links, drawn in the pale ink where their brands' rules ask black or white, come along.
- **INTERFACE's presses on a page of their own** — split `docs/INTERFACE.md`: _The presses_ with _A card's names and its label_ into a page of their own, the menu and the rest staying.
