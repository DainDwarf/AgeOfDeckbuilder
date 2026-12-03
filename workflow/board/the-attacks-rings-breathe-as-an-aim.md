# The attack's rings breathe as an aim

**Line:** **The attack's rings breathe as an aim** — each red ring on a unit the selected unit can attack breathes as an aimed card's rings do, in size from its own to 120% and back over 1000 ms, all of them in step, starting from rest the moment the unit is selected together with its white ring's breath, so the red is at rest whenever the white is; a red ring that comes while the selection stands joins the breath where it stands; `docs/LOOK.md` says so, and `e2e/breath.spec.ts` proves it.

**Spec:** one page. No player-facing text entry changes. The numbers are the look's and stand on no page.

`docs/LOOK.md` _The pieces on the map_, **The attack's marks**: its first sentence, "Each unit the selected unit can attack wears the unit's ring in the attack's colour, the enemies' red whoever the unit belongs to: the same ring in everything but its colour and its breath, lying where a selected unit's lies and holding still.", becomes

> Each unit the selected unit can attack wears the unit's ring in the attack's colour, the enemies' red whoever the unit belongs to: the same ring in everything but its colour and its breath, lying where a selected unit's lies. It breathes as an aimed card's rings do, at their pace and in size, all of the attack's rings in step: the breath starts from rest the moment the unit is selected, with its own ring's, so the two rest together, and a ring that comes while the selection stands joins the breath where it stands.

`docs/CHRONICLE-SCREEN.md` _Motion_ ("The marks of the selection and the aim breathe at the pace they were drawn at whatever the speed") and `docs/INTERFACE.md` _The menu_ ("as does a mark of the selection breathing") already hold the attack's rings, which `docs/LOOK.md` _The map's order_ counts among the marks of the selection: no edit.

What the user watched and took, on the line's page (https://claude.ai/artifact/UpdYBqPEYkfk27yPzA98rH, source in `.playwright/attack-breath/`): the real screen of the breath line's page (seed 1 of the Nomadic Age, the warrior on the city selected, an enemy beside it), the ring shots taken out and both rings drawn live by the port of `paintFaded`, today's state checked against the game's own shot at a mean of 1.7 of 255 over the cut. The star, taken in one word: `attack: aim, 1000 ms, size 120%, strength 100%`.

| Mark | Today | The line |
| --- | --- | --- |
| Each red ring on a unit the selected unit can attack | still | one breath every `AIM_BREATH` (1000 ms): the ring scales about its middle from 1 to 1.2 and back, its band and its strength held, the curve the aim's (`breathe`, `src/ui/breath.ts`) |
| The selected unit's white ring | one breath every 2000 ms | unchanged; the red's breath starts at the same moment, so the red rests at the white's start and at its deepest |
| The arrow, the path and its number, the red on the health bar, the skull | still | still |

**Doc-impact:** `docs/LOOK.md`.

**Scope:** In: the red rings' breath; the one sentence; the proof. Out, exactly as today: the rules (`src/rules/` is not touched); the white rings' and the rims' breaths; the arrow, the path, the health bar's reading; the reach.

Decided here:

- **The breath starts with the selection's**, at rest, whenever the selection's breath starts (another tile, another unit, a unit's tile selected in place of the unit or the reverse, the same unit selected again after a take-down), and a render that keeps the selection keeps it where it stands, as the selection's breath does.
- **A red ring that comes during a selection** (a step bringing an enemy into reach, the city marks or a deal taken down) joins the breath where it stands, never from rest. A red ring that leaves (its unit killed, the action spent) leaves the others breathing.
- **All the red rings breathe as one**, the one under the pointer's read attack included.
- **During an aim no red ring stands** (an aim takes the selection's marks down, as the breath spec's unit test reads today): nothing to decide.
- **The Animation speed changes no breath**, and nothing waits on it, as for the other breaths.

Reconcile, taken by the user: **the red rings breathe through the aim's breath as it stands** — `breathe` at `AIM_BREATH` with the ring's size breath (`ringBreathed`, `src/ui/map.ts`), the same pace, size and curve as an aimed card's rings; the only difference, meant, is the moment it starts (the selection's, not an aim's).

**Traps:**

- The red rings are taken from the same pool as the white ones (`ringAbout(tile, LOOK.attack)` in `paintRings`, `src/ui/map.ts`) and are kept nowhere today; `paintRings` hides every ring and takes them again at each render, and a take sets the container's scale back to one (the comment over `ringPool`). Whatever breathes them reapplies where the breath stands to whatever rings are taken, as `selectionBreath?.again()` and `aimBreath?.again()` do at the end of `paintRings`.
- The selection's breath is begun in `markSelected` (`src/ui/map.ts`), which also runs for a tile selected with no unit; `lightUnit` sets the targets after it. "In step" means the red's breath begins on the same frame as the selection's: two tweens begun in one call through `atWallClock` advance on the same deltas.
- `atWallClock` (`src/ui/animation-speed.ts`) keeps the wall clock's pace through a speed press; a breath goes through it.
- `breathe` hands `moved` its depth as it begins: a breath begun before any red ring is taken moves nothing, and must not throw.
- A breath is no motion of a play-out: a play-out's cut (`jumpToEnd`, `dropWaitedMotion`) neither stops it nor waits on it; the end of turn waits on none.
- The user's standing call: a tween's ends stay at their use sites and never enter `LOOK`.
- The specs read the rings through `marksShown` (`e2e/breath.spec.ts`), each ring's tile, colour and size (`UnitRingShown`, `e2e/chronicle-screen.ts`); the other specs read rings without their size.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md` _Testing_); the breath spec holds the page's clock (`heldOn`, `begun`, `ahead`) and asserts no pixel, frame count or coordinate.

**Plan:**

1. `src/ui/map.ts` (with `src/ui/breath.ts` only if it needs to): the attack's rings breathe at the aim's pace from the selection's start, through the standing breath. Leaves: the line as the table reads.
2. `e2e/breath.spec.ts`: the test now titled "a selected unit's ring grows to its largest half a breath on and back while the attack's ring on the unit it marks holds still, …" reads instead that the attack's ring on the enemy starts at rest with the white, is at its largest (the size an aimed card's ring reaches) when the selection's breath is a quarter through, is back at rest when the white is at its largest, and both are at rest at the selection's breath's end; its title says so. The rest of the test as it stands. Leaves: the proof.
3. `docs/LOOK.md` _The attack's marks_: the sentence of Spec.
4. `workflow/BOARD.md`: the line deleted, and this file with it.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/breath.spec.ts -x`. CI's on the push, listed at the hand-back: `unit-ring.spec.ts`, `attack.spec.ts`, `archer.spec.ts`, `minimize.spec.ts`, `frame-press.spec.ts`, `map-order.spec.ts`, `fog.spec.ts`, `console.spec.ts`. The feel is the user's, on new content only: nothing in the hand-back sends them to try it.
