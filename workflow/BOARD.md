# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **City mode's and the windows' sounds** — city mode is heard as its change starts, coming and going, the menu and a browse as each comes and goes, and a card shown large as each rises and is taken down, five sounds through the game's one table of sounds; a press that brings or takes one of them away is heard as that alone, a key is heard as what it brings or takes away, and what is taken down on the way to something else is heard as nothing; the five prepared files stand in the store with their entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`. [board/city-modes-and-the-windows-sounds.md](board/city-modes-and-the-windows-sounds.md)
- **The cards' and the turn's sounds** — the shuffle, the draw, income's yields and the turn's banner.
- **The windows' and the ledger's sounds** — a deal's window rising, an event's as a reward's, the capstone's window and its landing, and an achievement reached.
- **The stingers** — war declared's, the settle phase's ending's, a victory's and a defeat's, the music lowering under them.
- **The meta's music and sounds** — the screens of the meta play a music of their own, and a technology learned and a card bought are heard.
- **A card played and a unit's walk, as a test** — each heard over whole turns, then kept, kept as an option off by default, or dropped.
