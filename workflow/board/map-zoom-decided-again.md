# The map's zoom decided again

**Line:** The map's zoom decided again — the chronicle screen opens on the map's middle tile at the zoom that holds every tile within 8 of it inside the frame; the wheel and the zoom keys go out no further than the zoom that holds the whole region with half a tile round it, and in no closer than 5; a notch stays ×1.3; `npm run menu-picture` writes today's two kinds of picture unchanged; `e2e/map.spec.ts` green. Doc-impact: `docs/MAP-SCREEN.md`.

**Spec:** `docs/MAP-SCREEN.md`, a new section after _Selecting_, landing with its ✅ as the pages' sections do:

> ## The view ✅
>
> **The map opens on its middle.** Whenever the chronicle screen opens, on a new chronicle or a resumed one, the map stands framed on its middle tile, as close as the frame lets it come while every tile within a reach of that tile stands inside it, whatever the window and the interface size. Zoomed out, the map goes no further than the zoom that holds the whole region inside the frame with a little room round it; zoomed in, no closer than a set zoom. A region too small for the reach opens as far out as the map goes. A change of the window or of the interface size leaves the zoom where it stood, brought inside what the new frame allows.

The numbers stay in the code, not on the page: the reach 8 tiles, the room round the region half a tile's width on each side, the closest zoom 5, a notch ×1.3. No player-facing text.

**Doc-impact:** `docs/MAP-SCREEN.md`.

**Scope:**

- In: the opening zoom and centre, the two zoom limits, the clamp on resize, the two picture commands kept as they are, the spec.
- What the fit measures (from the page that settled it, https://claude.ai/artifact/FvhfgBQdGtmgPCuu8gykJy): "inside the frame" is the frame the map is held in (`trayNow().mapFrame`), and a tile counts by its face's box, its middle ± `TILE_SIZE` as `boxOf` reads the region. The opening zoom is the larger of the two that fit in width and in height, taken at the smaller; the region's least zoom likewise, the box widened by half a tile's width (`√3·TILE_SIZE/2`) on each side. Measured with these rules: 1920 × 1080 at 100% opens at 1.78 (a tile 74 px), out to 1.16; a 1280 × 720 screen in units opens at 1.12, out to 0.73; 2560 × 1440 at 100% opens at 2.44, out to 1.59. A small difference in what "inside" adds (the end of turn's `CLEARANCE`, for one) is the implementer's, not a deviation.
- Decided here: the opening is never further out than the least zoom and never closer than the most; the opening is worked out only as the screen opens, a resize or an interface size change only clamping the zoom standing into the new limits; the pan bound (`KEPT`) is unchanged; the map's type floor sentence in `docs/LOOK.md` stands — the opening is never under 1.12, where the city's population (11 units) reads 12.3.
- At 5 and an interface size of 150% or more a painting is drawn past its file's pixels (122% on a 1920 window, 162% at 2560 × 1440 at 200%): accepted.
- Reconcile: the end of turn's `hold` and the log's centring pan with the zoom standing; the opening's fit is a zoom and stays apart from them. The two picture commands (`tools/menu-picture-body.ts`) count on the map opening at one map unit to a pixel of a 1280 × 720 window: they keep writing the same pictures, by whatever means the implementer picks (the shot taken at the zoom the picture needs, not the zoom the screen opens on).
- Out: the far view (an idea), any change to the pan bound, the notch, the keys.

**Traps:**

- The zoom limits now depend on the screen: the least zoom is read from the region and the frame, so it changes with every resize; `docs/PHASER.md` on a camera taking its zoom and scroll at render applies to anything read right after the opening.
- `tools/menu-picture-body.ts` shoots the chronicle screen as it opens on a 1280 × 720 window and its `DENSITY` and `shotBox` assume a map unit is a CSS pixel there; with the opening at 1.12 the shot would silently hold less map at the same size — its size check passes. Prove it by writing both kinds to a scratch `--out` and comparing with the stored files.
- Specs run at 1280 × 720, where the opening goes from 1 to 1.12: about 17.6 rows stand in the frame where 19.7 did, so a spec reaching a tile 9 or more rows from the middle, or counting wheel notches from an opening at 1 (the city mode and breath specs zoom in by notches), may need its own pan or a changed count. CI's whole suite proves it on the push.
- The wheel's `-100` zooms in and clamps at the closest zoom; with 5 a spec zooming "all the way in" takes more notches.

**Plan:**

1. `src/ui/map-camera.ts`: the opening zoom and the two limits as `docs/MAP-SCREEN.md` _The view_ says, the resize clamping the zoom standing. Leaves the game opening framed on the reach.
2. `tools/menu-picture-body.ts` (and `tools/menu-picture-cut.ts` if it must): the pictures shot at the zoom they need. Leaves both commands writing today's pictures.
3. `e2e/map.spec.ts`: tests beside "a wheel notch zooms the map about the pointer" — the chronicle screen opens with every tile within 8 of the middle inside the frame and a tile 9 out along the frame's tighter measure outside it; wheeled out to the end, the whole region stands in the frame and one more notch changes nothing; wheeled in to the end, a tile stands 5 × its width at zoom 1, and one more notch changes nothing. Then any spec the change moves.
4. `docs/MAP-SCREEN.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; `npx playwright test e2e/map.spec.ts -x`; `npm run menu-picture -- --out <scratch>.jpg` and `npm run menu-picture -- --region temperate --out <scratch>.jpg`, each compared with the stored picture (`git diff` must show nothing written into `public/assets/`). CI proves the whole suite on the push; list for the hand-back any spec the delivery changed beyond `map.spec.ts`.
