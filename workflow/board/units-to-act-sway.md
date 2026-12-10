# The units to act sway

**Line:** The units to act sway — a unit of the player's that can still act sways where it stands until it dims, an embarked unit and its canoe as one mark. Done when a unit of the player's the map leaves undimmed bobs on the chronicle screen and stands still while dimmed, selected, aimed at, in city mode and through an end of turn's play-out, `e2e/sway.spec.ts` proving it, and `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` saying so.

**Spec:** `docs/CHRONICLE-SCREEN.md` _Motion_, a paragraph after **Life at rest moves where nothing changes**, written out:

> **Your units still to act bob**: a unit of the player's the map leaves undimmed ([`MAP-SCREEN.md`](MAP-SCREEN.md)) bobs where it stands, as life at rest: it rises a little and comes back down, slowly, again and again, its canoe and its halo with it, its health bar and its faction sign standing still ([`LOOK.md`](LOOK.md)). The units bob at one pace, each on a beat of its own: each starts from rest a share of one bob after it could, its share its own, so no two start together. A unit dimmed comes back to rest and stands still, and so do the unit selected, each unit a card being aimed admits, and a unit something happens to while that plays; each bobs again from rest once that has left it, while it stands undimmed. Every unit comes back to rest as End turn is pressed and stands still while the end of turn plays out, bobbing again from rest once the play-out has ended; a card's or an answer's play-out stills only the units it moves. In city mode every unit comes back to rest as the mode comes in, and bobs again from rest once the mode has gone. On the settle phase, where no unit is dimmed, every unit of the player's bobs. The neutral's units and the enemies' never bob.

`docs/LOOK.md` _The pieces on the map_, a paragraph after **A unit's health bar**, written out:

> **A unit at rest.** A unit that bobs rises by a small share of its painting's height and comes back down, easing at both ends as a breath does, more slowly than a landed capstone's glow breathes: its painting, its halo and its canoe rise together, and its health bar and its faction sign stand where they stand. Coming back to rest, the bob dies away over a moment and never stops where it stands.

No player-facing text.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_), `docs/LOOK.md` (_The pieces on the map_).

**Scope:**

- In: the bob on the map's units of the player's, its start, its coming to rest and every case of it stilling, the two paragraphs, the proof spec.
- Out: the Graphics window's option that holds life at rest still (the next line); the infopanel's card window (it shows the unit's card, never the map's mark); the neutral's and the enemies' units.
- Numbers picked on the page (https://claude.ai/artifact/BfnrfdwRC992xGUAiGw8sh, source and shots in `.playwright/sway/`): the bob rises 3 map units and back over 3600 ms; it comes back to rest over 400 ms. They go into the code, never the pages.
- The bob: from rest up to its height and back, eased at both ends, again and again: one bob is the whole rise and fall. The canoe, the halo and the painting move; the health bar, its heart, the badge and the faction sign stay.
- The beat: every start of a unit's bob, at a chronicle's opening, at a new turn, on being lit again mid-turn, on its selection leaving it, after city mode, waits the unit's own share of one bob, from nought to one bob, read off something of the unit's that stays the same across renders and saves (its number). Nothing staggers by faction or by tile.
- Coming to rest: the bob keeps running while its height eases from whole to nothing over the 400 ms, the unit then standing still at rest; the unit's dim lands at once as today. A unit that comes to rest and is lit again before the 400 ms have passed starts again from rest after its share.
- What stills a unit: dimmed (`unitsToAct`, the dim's question); selected; admitted by a card being aimed (the units wearing the aim's ring); a motion playing on its mark (the selection and the aim cover nearly every case in a turn, the end of turn's hold covers the enemy phase; any unit whose mark has a motion playing is still until it stands); End turn pressed, until the play-out has ended or been let go of; city mode, from the press entering it until the leaving has played. The settle phase dims nobody, so every unit of the player's bobs there.
- Pace: the bob and its coming to rest keep their pace whatever the Animation speed, as the breaths do.
- The reconcile, taken with "go": the bob goes through the shared breath as it is (`breathe` in `src/ui/breath.ts`: at the wall clock's pace, begun at rest, eased at both ends), its length a fourth entry beside the selection's, the aim's and the capstone's; it reads the dim's question as it is, so a unit bobs exactly while it stands undimmed; the coming to rest is the bob's own, nothing in the game easing a loop back to rest today (a selection's breath simply stops and the map draws its marks at rest); the beat of its own per unit is the bob's own, the aim's rims and the attack's rings staying in step by their rule.

**Traps:**

- `paintUnit` (`src/ui/map.ts`) stops every motion on the mark's `unitMotionTargets` and `asUnit` (`src/ui/map-marks.ts`) sets the canoe's, the halo's and the painting's places at every render: the bob is set again after the map draws, as the breaths are (`selectionBreath?.again()`, `aimBreath?.again()` in `map.ts`), or every render snaps the units to rest for a frame.
- The bob moves the canoe, the halo and the painting inside the unit's mark (its list's first three), never the mark itself: the walk, the lunge, the bump and city mode's ring layers move or reparent the mark, and `unitMarkOn` in `e2e/chronicle-screen.ts` finds a mark by its container standing exactly on its tile's face.
- `breathe` tweens a plain counter, so `stopMotion` on a mark's targets does not touch it; a bob's tween must not target the parts themselves, or `paintUnit`'s `stopMotion` kills it and `riseEnded`-style readings that ask `isTweening` on an object would see it forever.
- "Settle" is a glossary verb (the settle phase, settling a city): the motion's return is "comes to rest" in the pages and in the code's names, never "settles".
- The frame: measured at the intake on the builder's seed 5 town on turn 38 under the tests' software renderer, 100 ms a frame still and bobbing alike (six screen refreshes either way): no cost to answer for.
- A spec on the bob runs under a held clock: `heldClock`, then `clockAhead` (`e2e/breath.spec.ts` is the template). A unit's share of one bob makes its phase depend on its number: the spec reads it rather than guessing it, or reads the bob's height over at least two bobs.
- `docs/PHASER.md` for the tween traps: a tween's first frame moves nothing, a repeat hands its update the end it wrapped from (`src/ui/breath.ts`'s comment).

**Plan:**

1. The bob's length beside the three breaths' in `src/ui/breath.ts`; its rise and its coming-to-rest length where the unit's mark numbers stand: the numbers in place, nothing moving yet.
2. The map keeps a bob per unit of the player's, started from rest after its share, moving the canoe, the halo and the painting, set again after every render, brought to rest by each thing that stills a unit and started again when it has left: the units bob on the chronicle screen.
3. The two paragraphs in `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md`, written as above.
4. `e2e/sway.spec.ts`: a lit unit's painting, halo and canoe rise to the bob's height half a bob after its start and are back at rest at its end, its health bar and faction sign never moving; a dimmed unit never moves; a unit spent comes to rest within the coming-to-rest length; a selected unit, a unit a card being aimed admits, every unit in city mode and every unit through an end of turn's play-out stand at rest, and bob again from rest once that has passed; the bob keeps its pace under another Animation speed.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/sway.spec.ts -x`; `e2e/breath.spec.ts` and `e2e/embark.spec.ts` locally, one at a time, as the specs nearest the change; CI proves the rest on the push.
