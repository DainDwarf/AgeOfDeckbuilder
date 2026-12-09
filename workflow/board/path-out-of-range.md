# Change the path display when out of range

**Line:** Change the path display when out of range — a unit being aimed shows its path only while the pointer, or the unit dragged, is on a lit tile, and its attack only while it is on a marked unit; anywhere else neither is drawn, since letting go there does nothing; `e2e/path.spec.ts` proves the path gone beside the tiles, after a pointer and after a drag, and `e2e/attack.spec.ts` the attack's reading gone there. Doc-impact: `docs/MAP-SCREEN.md`.

**Spec:** `docs/MAP-SCREEN.md`, two paragraphs.

_A unit being aimed shows its path._ The sentence "Once the pointer leaves the lit tiles the path stays on the last one it was on, until the pointer is on a lit tile again, which takes the path, on a marked unit, which reads the attack in its place, or on the unit's own tile, which wears none, or the unit is let go." and the closing sentence "The path is the pointer's reading as any other: it stands under a pointer that never moved." go; the paragraph reads, whole:

> **A unit being aimed shows its path.** The lit tile the pointer is on wears the unit's path to it, the tiles it would cross from where it stands, and at its end the move points the unit would have left; a unit dragged over a lit tile shows the same. The path is the pointer's reading as any other: it stands under a pointer that never moved, goes when the pointer leaves the tile, and goes with the aim, so the screen draws a path only where letting go would walk it. A step or an attack lights the unit anew and keeps no path, and a tile lit no longer loses its path.

_A unit being aimed reads its attack._ Its last sentence, from "The attack is read as the path is and in its place" to the end, becomes:

> The attack is read as the path is and in its place, one of the two at a time: it stands under a pointer that never moved, goes when the pointer leaves the marked unit, and goes with the aim, and a step or an attack keeps none.

No player-facing text.

**Doc-impact:** `docs/MAP-SCREEN.md`. `docs/LOOK.md` _The path_ and _The attack's marks_ say nothing of the reading staying and need no change; `docs/PRESSES.md` already says a tile is reached only where nothing stands over it.

**Scope:**

- In: the path and the attack's reading (its arrow, the step's path drawn with it, the health it would remove read on the marked unit's bar) are taken down the moment the pointer is on anything but a lit tile, a marked unit or the unit's own tile, which wears none as today: a tile neither lit nor marked, a tile in the fog, anywhere off the map's tiles, whatever stands over the map (the hand, a panel, the ledger, the log, the frame, a window), and off the canvas. The same for a unit being dragged: its path or its attack goes as the drag leaves the lit tile or the marked unit, and a drag let go there brings the unit home with nothing drawn, as today minus the reading.
- A lit tile or a marked unit the pointer comes onto takes the path or the attack as today; one lit for an embark or a disembark is lit and keeps its path.
- A pointer that never moved keeps the reading as today: a unit lit anew under a resting pointer (the refusal of a press, a re-light that keeps the unit where it was) reads what the tile under it reads, through the standing re-light.
- A step or an attack keeps no reading, as today.
- Out: the path's and the arrow's look; the card aim and the claim, which already take their readings down off their tiles; a path past the reach (the idea "A move ordered over several turns" stays in `IDEAS.md`).
- Reconcile, one likeness: an aimed card's yield plates already go when the pointer leaves the tile (`docs/CHRONICLE-SCREEN.md` _A card being aimed reads the yield it would give_, `followAim` in `src/ui/map.ts`). The path and the attack now follow that rule in its words; the code may share the shape of `followAim`'s reading (what is under the pointer, else nothing) but nothing forces a merge — the implementer's call.

**Traps:**

- The unit's reading is followed once a frame in `followPointer` (`src/ui/map.ts`), which today returns early, leaving the reading standing, when the pointer is over something other than the map's catcher, when it is on no tile, and when the tile reads nothing: those three early returns are what the line turns into taking the reading down. `showReading(undefined)` already takes the path down and repaints the attacked unit's bar.
- `thingUnder` (`src/ui/pointer.ts`) answers nothing when the pointer is off the canvas and before its first move (`docs/PHASER.md`: `worldX`/`worldY` freeze where the pointer went out; `input.isOver` follows the canvas's `mouseover`/`mouseout`). Taking the reading down on "not the catcher" covers off the canvas through it; the before-the-first-move case has no reading to take down.
- The re-light after a command (the `kept`/`asBefore` block above `followPointer`) restores the reading from what the pointer read; it must keep working, since a refused press leaves the unit lit under a still pointer.
- `docs/PHASER.md`: Phaser re-checks what the pointer is over only on a move; the game's own once-a-frame read is the one to trust, never `pointerout`.

**Plan:**

1. `docs/MAP-SCREEN.md`: the two paragraphs as the Spec writes them.
2. `src/ui/map.ts`: the unit's once-a-frame reading takes the path and the attack down wherever the pointer is on neither a lit tile nor a marked unit, its doc comment saying so. Leaves the game drawing the rule.
3. `e2e/path.spec.ts`: the test now titled "keeps it beside the lit tiles" reads no path once the pointer is beside the tiles, and no path after the drag let go beside them; its title says what it now proves.
4. `e2e/attack.spec.ts`: the test whose title says "the reading stays beside the tiles" reads no attack, and the enemy's bar back at its health, once the pointer is beside the tiles; its title follows.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/path.spec.ts -x`, and `npx playwright test e2e/attack.spec.ts -x` for the edited attack test. CI's `npm run e2e` proves the rest on the push, `e2e/embark.spec.ts`, `e2e/press.spec.ts` and `e2e/held-press.spec.ts` among the specs that aim and drag units.
