# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

## Lines

- **The sheets painted ahead** — `npm run build` paints the game's sheets in Chromium and writes each as one picture compressed with loss, the marble under its wash among them; a built game makes each sheet a texture from that picture and paints none at boot, and a build holds no loose picture that only a sheet draws from; a build opens what it wrote, on the main menu, the launch screen and a chronicle, and fails where the game logs anything or asks for a file the build does not hold; the dev server and the specs paint at boot as today. Doc-impact: `docs/PHASER.md`. [board/the-sheets-painted-ahead.md](board/the-sheets-painted-ahead.md)
- **The sheets cut to their ink** — the build lays each sheet out tight, most of them being under a quarter inked; measured again once the sheets are painted ahead, and dropped where the gain is small.
- **The dark wait** — something stands on the screen while the game boots, the page being dark and empty until the main menu; re-evaluated against the boot the three lines above leave, and dropped where that boot no longer asks for it.
