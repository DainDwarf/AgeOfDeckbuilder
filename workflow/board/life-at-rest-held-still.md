# Life at rest held still

**Line:** **Life at rest held still**: Ambient animation, a fourth row of the Graphics window reading On or Off, holds still everything that loops by itself when Off: the units' bob, the selection's, the aim's and the attack's breaths, the folded tab's glow under a landed capstone, and a victory's standing glints, which go. Until it is first pressed, it follows the system's reduced-motion setting; once pressed, it is kept in the browser. `e2e/ambient-animation.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Spec:**

- `docs/INTERFACE.md` _The menu_, the Graphics paragraph: "**Graphics** lists **Fullscreen**, **Interface size**, **Animation speed** and **Ambient animation**." After the Animation speed sentence, add: "Ambient animation is a row reading whether what loops by itself moves, On or Off, a press turning it: Off, everything [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_ names as looping by itself stands still, on every screen, and nothing else changes. Until the player first presses it, it reads what the system the browser runs on asks for, Off where the system asks for less motion and On otherwise, and follows the system as it changes; once pressed, it is the player's and is kept in the browser from one launch to the next. A change takes at once."
- `docs/CHRONICLE-SCREEN.md` _Motion_:
  - _Life at rest moves where nothing changes_: replace "An option of the Graphics window of Settings holds all of it still." with "Ambient animation, off in the Graphics window of Settings ([`INTERFACE.md`](INTERFACE.md)), holds all of it still, and the breaths and glints below with it."
  - _Your units still to act bob_: add "With Ambient animation off no unit bobs: each comes back to rest and stands still, and bobs again from rest once it is on."
  - _Every motion on the chronicle screen plays at the speed set_: after "…a breath plays no change, it marks what stands.", add "With Ambient animation off each of them stands still: the marks of the selection, the aim and the attack at rest, the folded tab's glow at the strength its breath starts from, and a victory's ribbon with no glints staying, its first glints still played; each starts again from rest once it is on."
- `docs/LOOK.md`:
  - _The map_, **The selection.**: after "…whatever the map draws again meanwhile.", add "With Ambient animation off each rim stands at rest, and only the line from the lifted card tells an aim from a selection."
  - _The pieces on the map_, **A unit's ring.**: add "With Ambient animation off it stands at rest, as the rim it stands for does."
  - _The pieces on the map_, **The attack's marks.**: after the breath sentence, add "With Ambient animation off the rings stand at rest."
  - _The pieces on the map_, **A unit at rest.**: add "With Ambient animation off it stands at rest."
  - _The chrome_, **A landed capstone**: add "With Ambient animation off the folded tab's glow stands still at the strength its breath starts from."
  - _The chrome_, **A victory and a defeat.**: after "…smaller and fainter than the first.", add "With Ambient animation off only the glow stays: no glints go on sparking."
- The text table (`src/ui/text.ts`): `'graphics.ambient-animation': 'Ambient animation'`. The row reads the standing `'graphics.on'` / `'graphics.off'`.

**Doc-impact:** `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`, as above.

**Scope:**

- In: the setting and how it is kept; the row; the six loops held: the unit's bob, the selection's breath (the selected tile's rim and the selected unit's ring), the aim's breath (its rims and rings), the attack's rings' breath, the folded tab's glow's breath and a victory's standing glints.
- Out: every flourish, every motion of a change and the play-out, the first glints on a victory's ribbon, Animation speed, the change of screen. The herds, the smoke and the main menu's picture are held by this setting in their own lines.
- Decided here:
  - **Turned Off while a loop plays.** A bob dies away over its 400 ms, as it does when dimmed. The breaths go straight to rest: the rims and rings at their rest and the tab's glow at the strength its breath starts from (deep 0). A victory's standing glints go at once.
  - **Turned On.** Every loop starts again from rest. A bob starts on its own beat. The breaths start from rest at once. A victory still standing sparks again.
  - **What a redraw does.** A breath that is held still still sets its marks again at rest whenever the map draws them again. The `again()` contract stands.
  - **A landed capstone held still.** Its glow comes in as it lands, which is a flourish, and settles, and no breath follows. A victory held still plays its first glints, then keeps only the glow, including where a play-out let go of stands the screen whole.
  - **The system's setting.** It is read through the browser's `prefers-reduced-motion` and followed live until the row is first pressed. A press turns the reading the row shows to its other value and keeps that value. After that, the system is never read again.
  - **The row's place.** It is the fourth row, under Animation speed. The window grows by one row and every screen still holds it. Controls' Default leaves it alone.
- **Reconcile** (taken with the picks):
  - **A.** The setting is kept the way Animation speed is kept: one browser entry, read once and then held in memory, written through `storage.ts`.
  - **B.** The row reads Fullscreen's On/Off words through the shared row builder.
  - **C.** Every loop is held through the one shared door that starts it, the breath/cycle code in `src/ui/breath.ts`. It is not checked separately at each place that loops. The bob's rest (`src/ui/bob.ts`) and the victory's "no glints stay" are the two places that need more than the door.

**Traps:**

- **The system's setting reaches the tests.** Headless Chromium can report the system's own reduced-motion setting. Pin `reducedMotion: 'no-preference'` in `playwright.config.ts`'s `use`, so every spec sees Ambient animation On on any machine. The proof spec sets the media itself with `page.emulateMedia({ reducedMotion })`.
- **The scenes keep running under the menu.** The menu does not pause the chronicle screen: a press on the row takes on the map, the ledger and the ending screen standing under it, live.
- **`cycle` draws at once.** It hands `moved(0)` as it begins, and the ending draws glints from that. Held still must draw none.
- **A held breath must still answer `again()` and `stop()`.** The map calls both on every redraw and on close.
- **The glossary.** "idle" is a glossary term, so the row's name is Ambient animation. "animation" and "ambient" are not glossary terms.
- **The test name.** `e2e/graphics.spec.ts` lists the window's rows in its test name and in `rows`. It is updated for the fourth row.
- The Phaser traps on tweens at the wall clock's pace: `docs/PHASER.md`.

**Plan:**

1. The setting module beside `src/ui/animation-speed.ts`: the kept entry, the system's reading followed until it is pressed, a way for the loops to hear a change. Its pure rule (what is read from what is stored and what the system asks) gets a Vitest test. This leaves a setting nothing reads yet.
2. The row in `src/ui/menu.ts`, under Animation speed, plus the text entry and the `playwright.config.ts` pin. This leaves a row that turns and is kept.
3. The loops held: `src/ui/breath.ts` (the door), `src/ui/bob.ts`, `src/ui/fold-tab.ts`, `src/ui/ending-screen.ts`, and wherever `src/ui/map.ts` needs it to hear the change. This leaves the whole behaviour.
4. `e2e/ambient-animation.spec.ts` and `e2e/graphics.spec.ts`'s rows.
5. The docs sentences above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `npx playwright test e2e/ambient-animation.spec.ts -x`. It covers:

- the row reading On under `no-preference` and Off under `reduce` before any press;
- a press turning it and keeping it across a reload, with the system ignored from then on;
- with it Off, a unit of the player's at rest, the selected tile's rim at rest and the folded tab's glow steady under a landed capstone;
- turned back On, the bob and the rim moving again;
- a victory's ribbon with no glint staying after its first.

It reuses `sway.spec.ts`'s, `capstone.spec.ts`'s and the ending specs' helpers through `e2e/chronicle-screen.ts`. Also run `npx playwright test e2e/graphics.spec.ts -x`. CI proves the whole suite on the push.
