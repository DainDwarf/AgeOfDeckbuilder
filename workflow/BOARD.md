# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The city's sounds, reviewed** — a building built, an improvement placed, a population arriving and a population killed are heard as the four files picked, a population arriving at four fifths of its file; the city settled, a tile entering a border and a unit entering kept as they are; the four prepared files stand in the store and the four they replace are gone from it, Kenney's RPG Audio with them; the licence record and Credits name their makers; `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: none. [board/the-citys-sounds-reviewed.md](board/the-citys-sounds-reviewed.md)
- **City mode's and the windows' sounds, reviewed** — city mode coming and going, a window coming and going and a card shown large heard again against candidates searched by what each marks, a deal's sound standing apart from whatever the windows become.
- **The interface's sounds, reviewed** — the press and the switch heard again against Kenney's two interface packs whole and candidates searched by what each marks.
- **A card played and a unit's walk, as a test** — each heard over whole turns, then kept, kept as an option off by default, or dropped.
