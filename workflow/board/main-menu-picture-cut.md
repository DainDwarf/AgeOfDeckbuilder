# The main menu's picture cut on its side

**Line:** The main menu's picture cut on its side — the picture is shot from a map not big enough to cover the whole image, so it looks cut on its side; it shows map from edge to edge. Done when the main menu's picture shows map to its every edge: the store's file is shot again with the map two and a half units to a map unit and its middle tile 170 units right of the picture's middle, `npm run menu-picture` refuses a cut that reaches past the map's last tile, `docs/LOOK.md` says the picture is cut inside the map, and `npm run check` and `npm test` pass.

**Spec:** the sentences below, written out. The cut the user settled is on https://claude.ai/artifact/E3ZwvPsyeVsnvovg6VPXYE (its "★ Recommended" state): the same town, seed 37 played by the builder to turn 42, drawn larger and moved a little left.

`docs/LOOK.md`, the main menu's paragraph (after **A window**): "Past the map's last tile the picture is the page's colour, as the map screen is." becomes "The picture is cut inside the map and shows it to its every edge." The sentences before it stand as they are.

`public/assets/LICENSES.md`, _The main menu's picture_: the **From** line's day becomes the day of the delivery's shot. Nothing else of the entry changes.

No player-facing sentence is new. The command's refusal is the tool's own line on the terminal, as its standing ones are.

The look's measures; they stand in the code and on no page:

- The map stands in the picture at 2.5 design units to a map unit, where it stood at 2.1: 5 picture pixels to a map unit.
- The map's middle tile stands 170 units right of the picture's middle, where it stood 180, at its height.
- The picture keeps its 3440 by 1600 pixels, its half unit to a pixel, its JPEG at quality 80, its file and its wash.

**Doc-impact:** `docs/LOOK.md`. Outside `docs/`: `public/assets/LICENSES.md`.

**Scope:**

- In: the two measures of the cut in the command.
- In: the command refuses a picture whose box reaches past the map's last tile, before anything is written, naming the picture's sides it leaves the map on. The map is the chronicle's own tiles, so the refusal holds on any seed, any region and any radius a region is later given.
- In: one test holding that refusal on a fixture's map: a cut inside the map is admitted, a cut reaching past its last tile is refused.
- In: the delivery's own shot, with `--civilization workflow/decks/stone.json`, the deck the picked picture was played on. It is the picked picture where the command reads "seed 37 on turn 42, the city 104 map units east and 31 north of the map's middle tile"; where the rules have moved since and the town differs, the hand-back says so and shows the shot beside what differs.
- In: the file committed in the store and pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line).
- Out: a wider map dealt for the picture alone. The user took the game's own map, drawn larger.
- Out: the picture's size, its format, its wash, and anything the main menu draws. No file under `src/` changes.
- Out: a window wider or taller than the picture reaches. Past the picture's edges the page stands bare, as it does today.
- Out: another seed, another persona or another turn.
- Corner, decided: `CLAUDE.md`'s row for the command stands as it is. It names the recipe, and the recipe has not moved.
- Corner, decided: the refusal names sides, never a distance or the size that would cover. Whoever shoots again reads the cut off the page above or moves the measure and runs the command again.
- Reconcile, the two likenesses:
  - The refusal and the command's standing ones, a chronicle that ends before the turn named and a shot of another size than the picture's: the new one takes their form, a plain refusal before the file is written.
  - Where a tile stands on the page: the command reads it through the suite's `tileOnScreen` already, for the box and for the city's line, and the refusal reads the map's lattice the same way.

**Traps:**

- The intake shot this cut with the command itself, the two measures alone changed and the deck above handed in: a file of 3440 by 1600 pixels and 1.17 MB, the city's line reading as written under Scope, map at all four corners looked at true size, and two pixels of its whole rim near the page's colour. The shipped file is 1.16 MB.
- The cut is tight on purpose. A Stone Age map is a disc 12 tiles out, a hexagon with its points east and west: its rows are 31 map units apart and each row away from the middle one is half a tile shorter at either end. The picture's two left corners stand in the leftmost tile of the fifth row over and under the middle one, under four map units inside its western edge. At 170 units right the map holds the picture from about 2.48 units to a map unit.
- So the refusal is exact on the tiles' own hexagons, squashed as the map draws them (`SQUASH`, `src/ui/marks.ts`). The map's hit test (`src/ui/map.ts`) answers the nearest tile within a tile's radius, a circle wider than the hexagon at its flat edges: it admits a place past the map's last tile. A check on tile middles or on a bounding box refuses the picked cut.
- The shot's box is cut to whole pixels of the page before the density scales it (the comment in `shotBox`). At 5 picture pixels to a map unit the box is 688 by 320 page pixels and comes out 3440 by 1600 exactly. The window stays 1280 by 720; its canvas at a density of 5 is 6400 by 3600 pixels, and the intake's run drew it.
- The rules reach a plain Node tool through `tools/vite-boot.ts` alone, and Vitest picks up `tools/**/*.test.ts`. What the test needs must be importable without a browser; `tools/menu-picture-body.ts` imports Playwright at its top.
- `src/rules/fixtures.ts` holds maps a test builds through the rules; nothing outside a test imports it.
- `public/assets/store` is a submodule: the command writes into its working tree, and the store's own commit and push are the delivery's, ahead of `main`'s pointer. CI fetches the commit the pointer names.
- `workflow/decks/stone.json` is a workflow file: the command, `CLAUDE.md` and the design pages name no path under `workflow/`.
- A look's measures stand in the code: `docs/LOOK.md` takes the sentence above and no number.
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. The refusal and its test, in `tools/`. Leaves the command refusing today's cut, the picture in the store unchanged.
2. The two measures of the cut. Leaves the command admitting its own cut.
3. The shot, looked at whole and at its four corners at true size, then the file committed and pushed in the store, the day in `public/assets/LICENSES.md`, the pointer moved. Leaves the picture shipped.
4. `docs/LOOK.md`, as written out above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: no file under `src/` or `e2e/` changes, and the proof is the test and the command's own run, which refuses a cut off the map and a shot of another size. Then the `visual-check` skill on the main menu at 1720 by 720 and at 1280 by 800, bare and with Manage Save open: map at every edge of the window, the panel reading over it. The hand-back states the shipped file's weight and shows the shot. CI proves on the push the specs the store's new file reaches: `boot`, `failed-boot`, `main-menu`.
