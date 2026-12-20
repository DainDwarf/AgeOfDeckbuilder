# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

## Lines

- **The build ships what the game opens** — a build holds, of the store, the files the game names and each pack's own papers and no other, on Pages and on itch alike; the game refuses to ask for a file it does not name; a build fails where a named file is missing from the store; and `npm run itch` refuses to push a build past one of itch's limits for a browser game, naming the limit and the number. Doc-impact: none. [board/the-build-ships-what-the-game-opens.md](board/the-build-ships-what-the-game-opens.md)
- **The sheets painted ahead** — the build paints the sheets and the boot loads them finished, the form they ship in, kept exact or compressed with loss, being its intake's first question; the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced there.
- **The sheets cut to their ink** — the build lays each sheet out tight, most of them being under a quarter inked; measured again once the sheets are painted ahead, and dropped where the gain is small.
- **The dark wait** — something stands on the screen while the game boots, the page being dark and empty until the main menu; re-evaluated against the boot the three lines above leave, and dropped where that boot no longer asks for it.
