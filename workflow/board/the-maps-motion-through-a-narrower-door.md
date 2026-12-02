# The map's motion through a narrower door

**Line:** the map's motion asks the map for what a stage needs through a door much narrower than the 25 of the map's own things it is handed today, the things `src/ui/map-marks.ts` exports for the map and its motion alone sorted with it, nothing on the screen changing. Done when: the map hands its motion 10 things or fewer, none of them a layer or a painter of one kind of mark; what `src/ui/map-marks.ts` exported for the map and its motion alone stands in a module of the map's own and no longer in it; nothing `map-marks.ts` exports is read by no other file; `npm run check`, `npm test` and `npm run lint` pass; every motion plays as today.

**Spec:** no `docs/` page describes this code; the spec is the screen as it stands. `docs/CHRONICLE-SCREEN.md` (a change plays on the map as it stood, and the map draws what the change leaves once it has played) and the motions' curves and lengths in `src/ui/map-motion.ts` are held unchanged. No player-facing sentence.

**Doc-impact:** none — a code-only reshaping that names no module on any page.

**Scope:**

- In: the door the map hands its motion (`MapInMotion` in `src/ui/map-motion.ts`, built in `src/ui/map.ts`), and the split of `src/ui/map-marks.ts`.
- The door narrows to two kinds of thing, besides the sight, the chronicle the map stands on, the render and the pan the motion already asks: a tile's change, worked out on the map's side — the marks that go, those that slide along the row and to where, those that come, whether the ground crossfades and with which beach, and the beaches beside and the river pieces at its corners that swap — and a unit's marker, with what repaints it. The motion keeps the timing alone: every curve, length, delay, order, the flight token, the settle and the pan before a tile's change, as they stand.
- Sorted from `map-marks.ts`: the 44 exports read by `map.ts`, by `map-motion.ts` or by both and by no other file move to a module of the map's own, beside it (not into `map.ts`, already 1793 lines). The 23 read by other files stay. The 4 read by no other file (`CITY_COLOURS`, `paintedBounds`, `ImprovementMarks`, `PlatedNumber`) stop being exported. A private helper both halves need goes where the implementer finds it reads best; the count is re-taken at delivery by import, since words like `Mark` and `Lying` collide with English in a plain search.
- Out: the map's other doors — `createMapGrab`'s, the border's, the rivers', the camera's — and turning city mode on and off, which is the next line's (City mode's painters through one door). No motion changes curve or length: that is the motions' review line.
- Reconcile, all chosen "become one":
  1. The full paint of a tile (`paintTile` in `map.ts`) and the motion between two faces of a tile (`between` in `map-motion.ts`) each walk the same eight kinds of mark — the feature's ground, its disc and icon, an improvement's ground, the ditches, the improvements, the building's patch, the building, the site's pointer — in the same order. They become one list of a tile face's marks that both read: the paint paints every entry, the change compares two faces' entries.
  2. The beaches beside a changed tile (`shoresBeside`, motion side) and the river pieces at its corners (`riversAt`, map side) both answer the paintings beside a change, new ones and kept ones, faded across each other. Both are answered map-side, the same way, as part of the tile's change.
  3. What the map draws live, asked of the map as it stands (`live`) and of any chronicle (`liveOn`), becomes one question.
- Corner cases decided here: a tile not drawn live carries the unit the fog keeps in its full paint (`unitShown`, painted from `fogUnitPool`); that unit is not one of the eight marks and is not compared by a tile's change today — it stays so. A tile newly drawn still fades in whole from its full paint. A change that leaves the face alike and moves no beach and no river piece still answers nothing, so the scene renders it.

**Traps:**

- A mark that goes or slides is found today by its name in its layer and its visibility (`mark.on.list.find(... name ... visible)`); the names are built by the helpers being moved (`featureMarksOn`, `improvementMarksOn`, `buildingStandsAs`, `sitePointerAs`, `building-patch-<key>`). The one list of item 1 must keep each name the full paint sets, or a mark drawn by the paint is never found by the change and is left standing while its successor grows.
- Every painter draws from a pool (`crossfadePool`, `lyingPool`, `ditchPool`, the building and improvement pools…) that `paintTiles` hides at each render; a tile's change takes from them mid-flight and the render's settle hides them again. Taking the paint out of the map must not take a pool out of `paintTiles`' hide list.
- The render calls `motion.takeDown()` first (`render` in `map.ts`): a render while a motion is in the air takes the flight, and the motion's later steps read `flight === token` to stop. The order of `takeOff` against the paint calls in a tile's change is what makes a render mid-pan win; keep where the token is taken.
- `stopMotion` in `paintTile`/`paintUnit` kills the tweens on what it repaints; a killed tween's promise waits for ever (`docs/PHASER.md` _Time and tweens_, `killTweensOf`). Do not add a wait on a tween the paint may kill.
- The depths a crossfading face and a beach over it stand at (`CROSSFADE_RISE`, `SHORE_RISE` in `map.ts`) are the map's; they move with whatever paints them.
- No spec watches a tile's change mid-flight: the specs see the state each motion settles on, which a render paints whole either way. A slip in the tile's change shows only while it plays.

**Plan:**

1. The map's own marks: the 44 exports leave `src/ui/map-marks.ts` for a module beside it, importers repointed, the 4 unread exports made private. Leaves the screen as it stands, `npm run check` green.
2. One list of a tile face's marks, which `paintTile` paints from; the screen unchanged.
3. The tile's change worked out on the map's side from that list — marks gone, sliding, coming, the crossfade and its beach, the beaches beside and the river pieces at the corners — and handed to the motion as one answer; `between`'s and `shoresBeside`'s comparing leaves `src/ui/map-motion.ts`, its timing staying. The layers and the single-mark painters leave the door.
4. The sight's two questions become one; the door counted: 10 or fewer.

Files: `src/ui/map-marks.ts`, the new module of the map's own marks, `src/ui/map.ts`, `src/ui/map-motion.ts`, and the importers of the moved exports (`src/ui/map-path.ts`, `src/ui/placed-marks.ts`, `src/ui/card-face.ts` and the others the compiler names). The comments in `e2e/chronicle-screen.ts` that point at a function in `src/ui/map-marks.ts` by file are repointed where that function moved.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof spec: `npx playwright test e2e/fog.spec.ts -x` — it plays an attack and tiles charted through the end of turn and reads the map the motions settle on.
- The diagnosis the line needs, kept out of the tree: one throwaway spec at the designed speed shoots frames mid-flight of a tile's change (a terraform or a building placed by a card) and of an attack, on HEAD before the change and on the delivery after, and compares them; the report names the run and what it showed.
- CI proves on the push, listed for the hand-back: `e2e/broken-motion.spec.ts`, `e2e/city-mode.spec.ts`, `e2e/console.spec.ts`, `e2e/end-of-turn-reading.spec.ts`, `e2e/graphics.spec.ts`, `e2e/population-badge.spec.ts`, `e2e/pointer-sweep.spec.ts`, and the rest of the suite.
