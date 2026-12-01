# The pointer's home

**Line:** The pointer's home — half of `src/ui/design-space.ts` is pointer handling, the clicks, the drags, the hovers and which cursor shows, under a name that promises the design space's layout facts; it gets a home of its own. Done when `src/ui/pointer.ts` holds the pointer's handling listed under Scope, `src/ui/design-space.ts` holds none of it, every importer reads each name from its new home, `docs/PHASER.md` cites `followPointer` in `src/ui/pointer.ts`, and `npm run check`, `npm test`, `npm run lint` and `e2e/cursor.spec.ts` pass.

**Spec:** no design page changes in substance; the line is code motion, nothing on screen moves. `docs/PHASER.md`, the bullet "**Phaser re-checks what the pointer is over only when the pointer moves**": its closing citation becomes "(`followPointer` in `src/ui/pointer.ts`)". Its bullet on listeners keeps "`whileUp` in `src/ui/design-space.ts`": `whileUp` stays. `workflow/LOOK.md`'s cursor entry: "(`followPointer`, `src/ui/design-space.ts`)" becomes "(`followPointer`, `src/ui/pointer.ts`)". No player-facing sentence.

**Doc-impact:** `docs/PHASER.md` (one citation's path).

**Scope:**

- In — moved to `src/ui/pointer.ts`, names unchanged: the press let go (`letGoOfPress`, `releaseOnBlur`, `onLetGoOffCanvas`); the click and its travel (`onClick`, `Travel`, the buttons' bits `HOLDS`); the drag (`DRAG_SLACK`, `dragged`, the grip `gripping` and `tookHold`); the stop over the scenes beneath (`stopsThePointer` and its `PointerMoves`); the scrim and what it tells a screen (`createScrim`, `COVERED`, `Scrim`, `awayUnder`); what a thing reacts to and the cursor it wears (`Commanded`, `Pointing`, `CLICKS`, `RESTS`, `NO_REACTION`, `reactsTo`, `SIGNS`, `cursorOver`, `wearCursor`); the hit test (`HitTested`, `hitPointInWorld`, `pressedWhere`); the hover and the frame's reading (`Hovering`, `hovers`, `Hover`, `onHover`, `thingUnder`, `followPointer`).
- Stays in `src/ui/design-space.ts`: the sizes, fonts, margin and bar height; `corners` and `hexagon`; the shape, the factor, the backing store, the screen's size and place, `heldByCamera`; following the window and the pixel ratio; the listener doors (`whileUp`, `onResize`, `afterResize`, `placedWhileUp`, `filtersFollow`); strata (`Stratum`, `stratumOf`); `followFactor` and `holdDesignSpace`; the texts (`resolutionAt`, `cutTexts`, `ownBoxOf`, `addText`, `shadowedBy`, `inked`, `TEXT_INSET`, `SizedStyle`).
- Out: `faintRule` and `crossingLine` stay put here; the line **The card face's strangers** gives them a home with the dashed-line drawer. No rename, no behaviour change, no new export beyond what the move needs.
- Reconcile, nothing merged: `src/ui/cursor.ts` stays the pictures and their files, which the new home reads; `src/ui/bindings.ts` stays the controls' settings; `keys.ts`, `map-grab.ts` and `scroll.ts` are surfaces using the pointer and stay as they are.

**Traps:**

- `followFactor` (staying) sets `scene.input.dragDistanceThreshold` from `DRAG_SLACK` (moving), and the moved code reads the design space (`createScrim` reads `placedWhileUp` and `heldByCamera`). The two modules must not import each other; how the slack reaches `followFactor` without a cycle is the implementer's call.
- `letGoOfPress` is read by `releaseOnBlur` and `awayUnder`, `HOLDS` by `onLetGoOffCanvas`, `onClick` and `followPointer`: all move together.
- `src/main.ts` imports `followPointer` and `releaseOnBlur` beside the window helpers: its import splits in two.
- Comments move with their code unchanged; the comment hook flags moved blocks over three lines: each is an existing trap, said so in the report, never paraphrased afresh.
- Nothing in `e2e/` imports `design-space.ts`; check none imports a moved name after.

**Plan:**

1. `src/ui/pointer.ts` made with the names above, `src/ui/design-space.ts` left with the rest; the slack reaching `followFactor` without an import cycle.
2. Every importer under `src/` (about 30 files, `src/main.ts` among them) reads each name from its home.
3. `docs/PHASER.md` and `workflow/LOOK.md` citations as in Spec.

**Verify:** `npm run check`, `npm test`, `npm run lint`. Proof: `npx playwright test e2e/cursor.spec.ts -x`. CI's on the push: `press.spec.ts`, `hover.spec.ts`, `buttons.spec.ts` and the rest of the suite, which all walk clicks.
