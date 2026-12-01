# The regions' pictures

**Line:** **The regions' pictures** — `npm run menu-picture -- --region <region>` deals a map of the region bare, shoots it from the running game and writes the region's picture into the store; the Temperate's and the Archipelago's pictures stand in `store/regions/`, each with its key, its file and its measures named in one module under `src/ui/`, nothing drawing them yet; `tools/menu-picture-cut.test.ts` holds the region cut's arithmetic and `npm test` passes. Doc-impact: `CLAUDE.md` (the command's row), `public/assets/LICENSES.md`, `public/assets/store/README.md` where it lists folders.

**Spec:** no design page changes here: the launch screen's line writes what a region's picture is into `docs/META-SCREENS.md` when it draws them. What this line makes, settled at the launch screen's intake with the user (2026-12-01):

- A region's **picture** is a map of the region as the game deals it, bare: no feature, no site, no camp, no other city, every tile charted and in sight, nothing of the interface on it. It shows the kind of land and is never the map a launch deals.
- One picture to a region's name, the same in every age: it is dealt on the last age, in the order of history, that holds a region of that name (today the Stone Age for both).
- The user's picks: seed 37 for the Temperate, seed 37 for the Archipelago, each cut about the map's middle tile.
- The file covers 16 tiles across and 8 tile widths down about the map's middle tile, 665 by 333 of the map's units, at 2 pixels a map unit: 1330 by 666 pixels, a JPEG at quality 86. The launch screen cuts a round 8 tiles across out of its middle and shows its whole width in a panel.
- `CLAUDE.md`'s `npm run menu-picture` row gains: "`--region <region>` writes that region's picture into the store instead: a map of the region dealt bare (no feature, no site, no camp, no other city) on the last age that holds it, seed 37 unless `--seed` names another, shot whole about its middle tile; `--persona`, `--turn` and `--civilization` are refused beside it."
- `public/assets/LICENSES.md`, a new entry after _The main menu's picture_:

  ```
  ## The regions' pictures

  - **What:** one picture to a region, in `store/regions/`: a map of the region as the game deals it, bare, shot from the game by `npm run menu-picture -- --region <region>`. It shows David Baumgart's hex tiles whole.
  - **From:** the game itself, shot on <the day of the shot>; a later shot replaces a file.
  - **Licence:** the terms of the packs it shows, each recorded in this file and credited by its own entry. The files sit in the store, never in this repository, as the main menu's picture does.
  ```

**Doc-impact:** `CLAUDE.md`, `public/assets/LICENSES.md`, `public/assets/store/README.md` if it lists the store's folders.

**Scope:** In: the flag on the standing command, the bare deal, the shot, the two files, the module naming them, the cut's test, the three records above. Out: loading the pictures at the boot and drawing them (the launch screen's line); a picture for a region the game does not hold. Decided here: the reconcile took the main menu's picture's command as the door, the region a parameter of it, never a second command; the picture goes to the store beside the main menu's because it shows Baumgart's tiles whole; a region no age holds is refused before anything is written, as a bad seed is. The delivery runs the command for both regions: the user's say for these two shots was given at the intake, and the hand-back names both files so the user looks at them.

**Traps:**

- The bare map is a catalogue changed in memory, never a source edit: the region with `camps: 0`, `sites: []`, `featureShares: []` and `neutralFromCentre: undefined`, the chronicle launched on it and planted as the standing command plants its own. The intake's throwaway spec did exactly this and is parked at `.playwright/launch/zz-launch-maps.spec.ts` (git-ignored; it may be gone): read it for the recipe, never commit it.
- The features must be left out of the deal, not hidden: a resumed chronicle opens under the capstone's window, which stops every press, so the Icons button cannot be pressed to take the discs down.
- The chronicle is shot on the settle phase as launched, never played: no persona, no turn.
- On a 1280 by 720 window at the zoom the chronicle screen opens on, a map unit is a pixel of the page, and the whole map of radius 12 is 1040 units wide: the file's 665 by 333 box fits inside the map with room to spare, and `sidesOffTheMap` is the standing check.
- Chromium cuts a clip's size to whole pixels of the page before scaling to the density (the standing command's `shotBox` comment): pick the box in whole page pixels so the file comes out 1330 by 666.
- The store is a git submodule: `public/assets/store/README.md` says how a file enters it; the submodule's commit lands before the repository's.
- The Credits window reads `public/assets/LICENSES.md`'s `- **Credit:**` lines (`src/ui/credits.ts`): this entry has none, as the main menu's picture has none.

**Plan:**

1. `tools/menu-picture-cut.ts` and its test: the region picture's box about the middle tile, held by a test beside the standing ones.
2. `tools/menu-picture-body.ts` and `tools/flags.ts` where the flags live: `--region` taken, the flags it refuses refused, the bare deal, the shot written to the region's file; the standing picture's path untouched.
3. A module under `src/ui/` naming each region's picture: its key, its file under the assets folder, its pixels and how many map units a pixel shows, as `src/ui/main-menu-picture.ts` names the main menu's.
4. Run the command for `temperate` and `archipelago`; look at both files; commit them in the store.
5. The three records: `CLAUDE.md`, `public/assets/LICENSES.md`, the store's readme.

**Verify:** `npm run check`, `npm test`, `npm run lint`; `npm run menu-picture -- --region temperate` and `-- --region archipelago`, each file opened and looked at. No spec proves this line: nothing on a screen changes. CI proves nothing new on the push.
