# City mode's painters through one door

**Line:** turning city mode on and off repaints through the door a full redraw paints through, in place of a hand-picked subset of it, nothing on the screen changing; while a command plays out nothing enters or leaves city mode, and ending the turn leaves it before its play-out. Done when: turning city mode on and off paints the map through the render every landed change paints through, with no painter called by hand beside it; a unit held by a press stays under the pointer through any render; while a play-out runs, every way into and out of city mode does nothing; pressing End turn in city mode leaves the mode before the end of turn's play-out begins; `docs/MAP-SCREEN.md` _City mode_ says so; `npm run check`, `npm test` and `npm run lint` pass; `e2e/city-mode.spec.ts` passes with its three new tests.

**Spec:** `docs/MAP-SCREEN.md` _City mode_. In its paragraph beginning "A press beside the tiles leaves the mode standing", after the sentence ending "and left by that key, by the back key, or by the Close button of city mode's panel.", add:

> While a command plays out the mode is neither entered nor left: the city key and a left click on the player's city's own tile do nothing, culture and idle on the resource bar and the panel's Close are dead, and the back key's step out of city mode does nothing, the menu not raised in its place. Ending the turn leaves the mode before its play-out begins.

The dead look is the standing one, nothing to add: `docs/LOOK.md` (a dead button keeps its own look and wears no hover) and `docs/INTERFACE.md` (the arrow over a dead button). Everything else city mode shows stands as the pages say it. No player-facing text.

**Doc-impact:** `docs/MAP-SCREEN.md`.

**Scope:**

- In: `showCityMarks` in `src/ui/map.ts` paints through `render`; the doors into and out of city mode in `src/ui/chronicle-scene.ts`, the bar's two readings (`src/ui/resource-bar.ts`, through `entersCityMode`) and the panel's Close (`src/ui/city-panel.ts`).
- The toggle: `render` already paints everything that reads `marking` (the tiles' dark, the yields, the city's badge and bars, the held marks, the selection's unit, the light), checked one by one at intake; the steady screen in and out of the mode does not change.
- Following, settled with the user:
  1. A unit held by a press stays under the pointer through the toggle, as it does today: a render no longer puts a carried unit's marker back on its tile until the pointer moves. The Icons button and the console's veils, which already render, gain the same.
  2. A unit sliding home after a release lands at once when the mode toggles mid-slide, as under any render.
  3. The units' fade in city mode stays a switch on the units' layer (`setFiltersForceComposite`) beside the render, as the hex grid's and the discs' display switches are: nothing to repaint.
  4. The yield overlay (`showYields`) and the claim's aim (`aimClaim`) keep their own one painter each: each state feeds that one painter alone. Out of this line.
  5. The toggle pays a command's render, which every landed command already pays: no measure.
- Dead through a play-out (the scene's `playing`, from the moment a play-out starts to the moment its screen stands): the city key; a left click on the player's city's own tile once selected (it selects as any click would, and enters nothing); culture and idle on the resource bar, dead as they already are once the mode is on, keeping their gold where they wear it; the panel's Close, dead by `docs/LOOK.md`'s rule; and the back key's city-mode step, which takes the press and does nothing, never falling through to the menu. The back key's earlier steps (an inspection, the hand's selection, the map's selection and the claim) still run as today.
- Ending the turn: a press on End turn that starts the end of turn's play-out first leaves city mode by the one way out (`leaveCityMode`: the frame and the panel down, the selection dropped, the map out of the mode), then plays out. End turn under the minimized deal window brings the window back, as today, and leaves nothing. Every other command's play-out (an assign, a reassign, a claim, a card, a deal's choice) leaves the mode standing as it is, dead through its play-out.
- Out: the Icons button and the veils still render mid-play-out, cutting the motion in the air, as today. Culture's reading on the panel (aiming the claim) during a play-out is unchanged.
- Reconcile, all "goes through the standing one as it is": the toggle through the render the Icons button and the veils already use; the dead doors through the play-out flag the hand and End turn already go dead by; the bar's two readings through the `entersCityMode` predicate they already read; End turn's leave through `leaveCityMode`.

**Traps:**

- `render` calls `motion.takeDown()` first (`src/ui/map.ts`), and `paintUnit` stops a marker's tweens and sets it on its tile. Grab's `follow` (`src/ui/map-grab.ts`) moves a carried marker on `pointermove` only, so a still pointer would leave a held unit at home after a render: that is item 1's fix.
- `leaveCityMode` refusing during a play-out means End turn must leave **before** `playOut` sets `this.sequence`; leaving after would be refused. `playOut` itself refuses while another sequence runs, and End turn is dead then anyway.
- The back key's chain in the scene's key handler reads `if (leaveCityMode()) return;` and falls through to `raiseMenu`: a refused leave in city mode must still return.
- `enterCityMode` calls `dismiss()`, and `playStages` calls it at a play-out's start: the selection is already gone when a play-out runs.
- On the settle phase `leaveCityMode` shows the settle phase's frame and panel (`showSettleStanding`); the end of turn's play-out then ticks the phase over and the render takes them down. Nothing to add.
- `stopMotion` kills tweens whose promises then wait for ever (`docs/PHASER.md` _Time and tweens_): the homing slide is not awaited, so item 2 is safe; nothing new may await a tween a render can kill.
- Close is a chrome button (`createChromeButton` in `src/ui/chrome.ts`): if it has no dead state, it gets one by `docs/LOOK.md`'s rule (own look, no hover, the arrow), not a new look.

**Plan:**

1. The toggle through the render: `showCityMarks` sets its state, drops the held population and sets the units' fade, then paints through `render`. A carried unit's marker stays where its press carries it through any render. The screen unchanged, `e2e/city-mode.spec.ts` green.
2. The doors dead through a play-out: entering and leaving refused while the scene plays out, the bar's two readings and Close dead with them, the back key's city step taking the press.
3. End turn leaves city mode before its play-out.
4. `docs/MAP-SCREEN.md`'s sentences, and three tests in `e2e/city-mode.spec.ts`:
   - a unit held by a press stays under the still pointer as the city key turns the mode on, and as it turns it off;
   - while a command plays out (a reassign in city mode, a move out of it, at whatever animation speed keeps the play-out long enough to press into), the city key, culture and idle, Close and the back key leave the mode as it stood, and the back key raises no menu;
   - End turn pressed in city mode leaves the mode before the play-out: the frame and the panel are down while it plays and after.

Files: `src/ui/map.ts`, `src/ui/map-grab.ts` (where the carried marker is put back, the implementer's call), `src/ui/chronicle-scene.ts`, `src/ui/resource-bar.ts`, `src/ui/city-panel.ts`, `src/ui/chrome.ts` if Close needs a dead state, `docs/MAP-SCREEN.md`, `e2e/city-mode.spec.ts`.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof spec: `npx playwright test e2e/city-mode.spec.ts -x`.
- CI proves on the push, listed for the hand-back: `e2e/held-press.spec.ts`, `e2e/icons.spec.ts`, `e2e/console.spec.ts`, `e2e/settle.spec.ts`, `e2e/end-of-turn-reading.spec.ts`, `e2e/population-badge.spec.ts`, `e2e/yields.spec.ts`, `e2e/minimize.spec.ts`, and the rest of the suite.
