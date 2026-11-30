# The collection screen's cards cut in half

**Line:** The collection screen's cards cut in half — in a window that is not 16 by 9, every panel standing on a meta screen is cut at its own frame, as it is in a 16 by 9 window: the collection screen's four panels and the browse a pile's right click raises on the collection and launch screens, through a change of window too. Done when that holds on the shots named under Verify, `docs/PHASER.md` says what the mask does with a camera's place, and `npm run check`, `npm test` and `npm run lint` pass.

**Spec:** `docs/META-SCREENS.md` _The collection screen_, second paragraph, as it stands: "its cards cut where its head ends and at its foot". `docs/LOOK.md` _The chrome_, **The collection screen's panels**, as it stands: "Its cards are cut at that rule and at the inside of the rim's foot". Neither page changes: the screen breaks them today in any window that is not 16 by 9.

`docs/PHASER.md`, _Filters and masks_, second bullet. The sentence "A mask's source game object is drawn to a dynamic texture each frame through the view camera (`src/filters/Mask.js:208-244`), so a rectangle in design units lands where that camera puts it; it is never added to a display list, or it paints, and the controller's destroy takes the dynamic texture and not the source." becomes:

"A mask's source game object is drawn to a dynamic texture each frame through the view camera (`src/filters/Mask.js:208-244`), by that camera's scroll and zoom and not by its place: the capture builds the camera's place into a matrix it hands on only for a source that has a parent container (`src/textures/DynamicTexture.js:899-914`, `src/renderer/webgl/renderNodes/DynamicTextureHandler.js:310-321`), while the object's own sheet is laid down at its filter camera's place. A rectangle in design units therefore clips a camera's place short wherever the camera is cut away from the canvas's corner, as a meta screen's is in a window that is not 16 by 9, and a panel keeps its source moved by that place, in the camera's units. The source is never added to a display list, or it paints, and the controller's destroy takes the dynamic texture and not the source."

The citations are read again at the delivery and corrected where the lines differ; where the fix lands another way than a source moved, the second sentence's last clause says what stands.

Player-facing text: none.

**Doc-impact:** `docs/PHASER.md`.

**Scope:**

- In: the mask of every panel `createPanel` makes clips at the panel's frame wherever the camera drawing it is cut on the canvas, and goes on doing so when the window changes and when the screen's shape changes under it.
- In: the browse on a meta screen, which is a panel of the same making and is cut the same way today.
- Out: the chronicle screen. Its cameras are cut at the canvas's corner, so its panels, the pinned achievements, the log and its browses, are right today and stay untouched in what they show.
- Out: the half line of cards at a panel's foot before any scrolling. It is the scroll's fold, as the pages say; the user confirmed the bug is the other cut.
- Out: a spec. `DOGMAS.md` _Testing_ keeps a pixel out of every test and gives clipping to the visual check.
- Out: the harness. Whether every visual check of a meta screen takes a window that is not 16 by 9 from now on is the user's to order.
- Out: anything else a window that is not 16 by 9 shows on a meta screen: the bars, a scrim's reach.
- Corner, decided: the frame's zone, which takes the pointer, stands right today and does not move.
- Reconcile: nothing the player could tell apart. `filtersFollow` (`src/ui/design-space.ts`) already lays a panel's sheet where its camera is cut; the mask's source following the same camera's place stands beside it or in it, the implementer's choice.

**Traps:**

- The cause, measured at the intake on a 1920 by 940 window: the panel's camera is cut at x 125, 1671 wide; the panel's filter camera stands at 125 too (`filtersFollow`); the mask's dynamic texture is 1920 by 940, the canvas; the stencil lands 125 pixels left of the cards it clips. On a 1500 by 1000 window it lands 78 pixels up. Leaving the mask's `viewCamera` undefined changes nothing.
- The fix tried on the running game: the stencil moved by the camera's place divided by its zoom, on each axis, puts the right edge and the foot on the frame in both windows. The left edge and the top were not looked at: nothing stood there. They are under Verify.
- By reading alone, untried: a stencil held by a container, itself off every display list, would have Phaser apply the place, since `startCapture` keeps the matrix it multiplies the place into only when it took it from a parent container.
- The camera's place is not a constant. `holdDesignSpace` cuts the camera again at every change of window, and `shapeScreen` changes the shape between screens, the overlay's camera taking the shape of the screen under it: the place is read as it stands, as `filtersFollow` reads it ahead of every draw.
- `cut` in `createPanel` writes the stencil's place and size at every lay that changes the frame or the overflow, and `place` calls it: a move written once is lost at the next cut.
- The camera's place is in the backing store's pixels and its zoom is `renderFactor()`, so both carry the pixel density. The intake tried a density of 1 alone in a window with bars.
- The software renderer and the real graphics card show the same cut: the shots under Verify are read off the default headless run.
- `src/ui/map.ts` hands its marks to `filtersFollow` with no mask: nothing of it changes.
- A comment is a trap alone and may cite `docs/PHASER.md`; none restates this dossier.
- The intake's probe is parked at `.playwright/halved/probe.spec.ts`, outside the tree. It plants a campaign that learned the Stone Age, opens the deck editing mode at 1920 by 940, or 1500 by 1000 under `HALVED_TALL=1`, shoots it, moves every stencil by hand and shoots again, then shoots the pile's browse. Its shots of today stand beside it: `1920x940-gpu-collection.png`, `1500x1000-gpu-collection.png`, `browse-wide.png`.

**Plan:**

1. `src/ui/panel.ts`, and `src/ui/design-space.ts` where the following lives there: a panel's mask clips at its frame wherever its camera is cut, read as the camera stands. Leaves every panel on a meta screen cut at its frame in any window.
2. `docs/PHASER.md`, as written out above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: the line is a clip's place, the visual check's.

The implementer's shots, through the parked probe copied into `e2e/`, cut down to shooting, run alone (`npx playwright test e2e/<its name> -x`) and deleted after, on the campaign that learned the Stone Age, at 1920 by 940 and at 1500 by 1000, and once at 1536 by 752 with a density of 1.25: the collection mode at rest and scrolled by half a line, the deck editing mode at rest and with both panels scrolled, the civilization mode, the pile's browse. Each shot is read and reported: every card, the pile and every row whole up to its panel's frame; a card scrolled past the head cut at the rule and never drawn over the head; nothing drawn past a frame on any side; and one shot taken after `setViewportSize` from 1280 by 720 to 1920 by 940 with the screen standing, cut the same.

Then the `visual-check` skill, on a new campaign from the bare address at 1920 by 940: the collection mode's seventh column and the pile whole, the deck editing mode's rows whole to their right end, the browse's eighth column whole, and the chronicle screen's pinned achievements and a pile's browse as they were.

CI proves on the push the specs that walk a panel: `browse`, `civilization-mode`, `collection`, `deck-editing`, `frame-press`, `launch`, `log`, `piles`, `pin`, `window`.
