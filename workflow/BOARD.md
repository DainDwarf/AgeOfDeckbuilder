# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **The slow runner's other timeouts** — every spec's limit is 90 s where it was 60 s, one number in `playwright.config.ts`, and each of the ten passes of `map.spec`'s "however far the map is dragged, it cannot leave the frame" carries the map in two mouse moves after the press where it took ten, through the suite's one drag gesture, which every other drag asks as it asks today: every test asserts what it asserts today, `npm run check`, `npm test` and `npm run lint` pass, `e2e/map.spec.ts` proves it, and the report gives that test's local time before and after in one sitting. Doc-impact: none. [board/the-slow-runners-other-timeouts.md](board/the-slow-runners-other-timeouts.md)
- **Combat's sounds** — a blow is heard as its flourish starts, one sound from a unit whose range is one and another from a unit of a longer range, a unit killed as a third and a capture as a fourth, each through the game's one table of sounds, the near blow drawn from two takes; the five prepared files stand in the store with their two entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`. [board/combats-sounds.md](board/combats-sounds.md)
- **The city's sounds** — a building built, an improvement placed, the city settled, a tile claimed, softly, a population arriving, a population killed and a unit entering the map.
- **City mode's and the windows' sounds** — city mode coming in and going, and a window coming and going: the menu, a browse and a card shown large.
- **The cards' and the turn's sounds** — the shuffle, the draw, income's yields and the turn's banner.
- **The windows' and the ledger's sounds** — a deal's window rising, an event's as a reward's, the capstone's window and its landing, and an achievement reached.
- **The stingers** — war declared's, a victory's and a defeat's, the music lowering under them.
- **The meta's music and sounds** — the screens of the meta play a music of their own, and a technology learned and a card bought are heard.
- **A card played and a unit's walk, as a test** — each heard over whole turns, then kept, kept as an option off by default, or dropped.
