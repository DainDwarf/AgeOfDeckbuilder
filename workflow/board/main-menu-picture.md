# The main menu's picture

**Line:** The main menu's picture — a played Stone Age map behind the main menu, darkened: one picture shipped with the game, and the way it is shot again when the map's look changes. Done when the main menu stands over one picture of a Stone Age map with a chronicle played on it, washed dark, the same at every boot; the picture reaches the window's edges on a window as wide as 3440 by 1440 and as tall as 16 by 10, and a scrim risen over the main menu darkens it as far; the picture is one file in the store, recorded in `public/assets/LICENSES.md`; `npm run menu-picture` plays the chronicle, shoots it and writes that file; `npm run check` passes and `e2e/main-menu.spec.ts` is green.

**Spec:** the sentences below, written out. The picture the user settled is on https://claude.ai/artifact/BNm1B58KDmeyzvMXfWGQA3 (its "Your picks" state): the map of seed 37 with the builder's chronicle on it, the land's discs shown.

`docs/META-SCREENS.md`, _The main menu_, at the end of its first paragraph: "Behind the block stands a picture of a Stone Age map with a chronicle played on it, darkened, the same picture at every boot. It reacts to nothing, and it reaches the window's edges where the window is wider or taller than the design."

`docs/INTERFACE.md`, _The window_: "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows, the page bare around them." becomes "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows, the page bare around them; the main menu's picture alone reaches past the design to the window's edges, and a scrim risen over the main menu darkens it as far."

`docs/LOOK.md`:

- The main menu's paragraph (after **A window**) gains at its end: "Behind the panel stands a picture of the game's own map, shot from the game: a Stone Age map with a chronicle played on it, the whole of it charted and in sight, the land's discs shown, nothing of the interface on it, drawn larger than the map screen opens on. A wash of the scrim's colour lies over it, lighter than a scrim, so the land still reads beside the panel and the panel reads over it. Past the map's last tile the picture is the page's colour, as the map screen is."
- _The packs_, David Baumgart's entry: "His files therefore never sit in the public repository: they live in a store of their own the build reads, and the credit stands on the Credits window." becomes "His files therefore never sit in the public repository: they live in a store of their own the build reads, the main menu's picture with them, which shows his tiles whole, and the credit stands on the Credits window."

`public/assets/LICENSES.md`, a new entry after Fantasy RPG Cursors (gold), with no Credit line, as Simple Icons' has none:

- Heading: `## The main menu's picture`
- "**What:** the picture behind the main menu, in `store/main-menu/`: the game's own map with a chronicle played on it, shot from the game by `npm run menu-picture`. It shows David Baumgart's hex tiles, locations and painted icons whole, and the glyphs the map's discs wear."
- "**From:** the game itself, shot on <the day of the shot>; a later shot replaces the file."
- "**Licence:** the terms of the packs it shows, each recorded above and credited by its own entry. David Baumgart's keep it out of this repository: his tiles whole and bare, at about their own size, stand close to the files themselves. The file sits in the store, never in this repository."

`CLAUDE.md`, _Commands_, a row after `npm run sim`: "`npm run menu-picture` | Plays a Stone Age chronicle headlessly, shoots its map from the running game and writes the main menu's picture into the store: seed 37 played by the builder to turn 42, the city settled on the easternmost tile the settle admits, every technology reaching the age learned. `--seed`, `--persona`, `--turn` and `--civilization <json|path>` name another chronicle, the civilization the campaign's first without it; `--out <path>` another file. Run on the user's say only; the shot is looked at before the store takes it."

No player-facing sentence is new: the picture reads nothing, and it takes no line on the Credits window.

The look's measures, read off the page and off the intake's shot; they stand in the code and on no page:

- The picture is 3440 by 1600 pixels, a JPEG at quality 80, drawn across 1720 by 800 units, half a unit to a pixel, its middle on the design's middle. The design's 1280 by 720 shows what the page shows.
- The map stands in it at 2.1 design units to a map unit, a map unit being a unit of the map screen at the zoom it opens on: 4.2 picture pixels to a map unit. The map's middle tile stands 180 units right of the picture's middle, at its height.
- The wash is the scrim's colour at 55 in a hundred, over the whole picture, drawn by the game: the file is not darkened. It is a new entry of the look, named for what it means, apart from the scrim's 82.
- Past the picture's edges, on a window wider than 1720 units to 720 or taller than 800 to 1280, the page's colour stands as it does today.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/INTERFACE.md`, `docs/LOOK.md`. Outside `docs/`: `public/assets/LICENSES.md` and `CLAUDE.md`'s Commands.

**Scope:**

- In: the picture drawn behind everything the main menu holds, under the wash, loaded at the boot with the files the game draws. A picture that cannot be loaded stops the boot, as any file the game draws.
- In: the picture and its wash reach the window's edges, the design's bars included, at every window shape the picture covers; the main menu's block stays the design's.
- In: a scrim risen over the main menu, the menu's windows' and a refused save's, darkens the picture to the window's edges, so no lighter strip of it stands beside the scrim. Whether the scrim reaches as far over the three other meta screens is the implementer's: the page under a scrim and the page bare read the same there.
- In: `npm run menu-picture`, which leaves the file in the store's folder and commits nothing. The recipe it fixes: every technology reaching the Stone Age learned with its needs, the age and the region the launch screen opens on for that campaign, the seed, the persona, the Settle card played on the tile the settle admits that stands furthest east (of two as far east, the one nearer the middle row), the chronicle driven to the opening of the turn named, both veils off, the land's discs shown, nothing of the interface drawn, the picture's box cut about the map's middle tile. It refuses a chronicle that ends before the turn named, naming the turn it ended on.
- In: the delivery's own shot, with `--civilization workflow/decks/stone.json`, the deck the picked picture was played on. It is the picked picture where the chronicle stands on turn 42 with the city about 104 map units east and 31 north of the map's middle tile; where the rules have moved since and the town differs, the hand-back says so and shows the shot beside what differs.
- In: the file committed in the store and pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line).
- Out: several pictures drawn at random; the user took one.
- Out: the picture in the public repository; the user took the store.
- Out: any motion of the picture, a pan or a drift, which is the Motion rung's to raise.
- Out: a second format or a smaller file for a small window; the Deliverable rung measures the boot again and may revisit the format.
- Out: shooting on CI or at the build: the command runs by hand, on the user's say, and its shot is looked at before the store takes it. Nothing shoots when the map's look changes.
- Corner, decided here and not shown on the page, which drew a window of 16 by 9 alone: a browser's window is almost never that shape, so a picture stopping at the design's edges would stand between two bars of the page's colour nearly every time. The picture is shot wider and taller than the design instead, and a window of another shape shows more of the map; the panel and the city keep their places at every shape.
- Corner, decided: the deck is no part of the fixed recipe. Without `--civilization` the command plays the campaign's first civilization, as `npm run sim` does, since a deck written into a tool rots as the cards change. A later shot is a different town anyway, which is why it is looked at.
- Corner, decided: the chronicle the picture shows holds a deal standing on turn 42. Nothing of it is drawn, the interface's scenes being hidden for the shot.
- Corner, decided: the picture is the same under every interface size and every setting; the Icons, Faction signs and Hex grid switches of a chronicle do not reach it.
- Reconcile, the three likenesses:
  - The wash and a window's scrim: stay apart, the difference meant, 55 in a hundred against 82 in the one colour. The user settled the 55 on the page, where the panel and its buttons had to read over the land without the land going out.
  - The command and `npm run sim`: the command goes through the simulator's own driver and personas and through the learning the simulator and the forge share, and takes the simulator's flags' names and forms where it takes the same thing (`--persona`, `--civilization`). It differs in what it must do that the simulator never does: settle the city on a tile named by a rule, and hand the chronicle to the running game.
  - The command and the e2e suite: planting a save, continuing it, lifting the veils through the console and reading where a tile stands on the screen are the suite's own helpers (`e2e/chronicle-screen.ts`), and the command goes through them as they are. It is no spec of the suite: CI never runs it.

**Traps:**

- `docs/PHASER.md` holds the Phaser facts this line rests on, a camera cut to a box and a restored context's textures among them. Read it before the code; what it does not hold is read in the package.
- Every meta screen's camera is held to the design's box (`holdDesignSpace`, `src/ui/design-space.ts`), the menu's scene among them, and `createScrim` sizes a scrim to `screenSize()`, which is 1280 by 720 under the `design` shape. So nothing a meta screen or the menu draws reaches the bars today; the picture, its wash and the scrim over them are the first things that must.
- The bars are the canvas's own background, `LOOK.page`; the land past the map's last tile in the shot is that colour too, which is why the picture's corners read as the page.
- The boot decodes the sheets' files and draws them onto sheets (`decodedFiles`, `drawSheets`, `src/ui/sheet.ts`, called from `src/main.ts`), and a file that did not load is refused there. The picture is the first file drawn whole as a texture of its own, 3440 by 1600: no frame of a sheet, decoded once, uploaded once. The game's config asks for mipmaps (`mipmapFilter` in `src/main.ts`); what that does to a texture whose sides are no power of two is read in the package before it is assumed.
- `assetAt` (`src/ui/sheet.ts`) is the address of a file under the assets folder at any base; the itch build's base is relative.
- How the intake shot it, which reproduced the page's picture: the chronicle screen opened on the planted save at its own zoom, the console's `uncharted` and `fog` entered, then the scenes `ui`, `overlay`, `menu` and `console` hidden through `window.game`, and the canvas shot. Neither a zoom nor a pan was sent, and a deal stands on turn 42, under which a key is not heard. The picture's own density needs neither: on a window of 1280 by 720 at a pixel density of 4.2 the map stands at 4.2 pixels to a map unit, and the picture is the box of 819.05 by 380.95 window pixels whose middle stands 85.71 left of the map's middle tile, cut by the screenshot's own clip. The map's own zoom moves by notches of 1.3 and 2.1 is none of them.
- The map's middle tile is `CENTRE` (`src/rules/map.ts`), and the suite reads where a tile stands on the screen (`tileOnScreen`). The map opens with it in the middle of the frame the band leaves, above the window's middle: 53 above it on the intake's window of 1400 by 900, which at 1280 by 720 leaves room for the box on every side.
- The easternmost tile the settle admits was found among the tiles within 5 of the map's middle, by the greater `q + r / 2`, then the lesser distance from the middle row; `admits` and `playedOn` in `e2e/chronicle-screen.ts` answer whether the settle admits a tile and play the card on it.
- The suite's config (`playwright.config.ts`) takes every spec under `e2e/` and starts the dev server itself, reusing one that stands. The command needs a running game and must stand where neither `npm run e2e` nor Vitest's `tools/**/*.test.ts` picks it up; `tsconfig.json` checks `tools/` and `e2e/` both. The rules reach a plain Node tool through `tools/vite-boot.ts` alone.
- `public/assets/store` is a submodule: the command writes into its working tree, and the store's own commit and push are the delivery's, ahead of `main`'s pointer. CI fetches the commit the pointer names.
- The Credits window is built from `public/assets/LICENSES.md` (`src/ui/credits.test.ts`, `e2e/credits.spec.ts`): an entry with no Credit line takes no line there, and a malformed one throws.
- `workflow/decks/stone.json` is a workflow file: the command, `CLAUDE.md` and the design pages name no path under `workflow/`.
- A look's measures stand in the code: the pages say "darkened" and "lighter than a scrim", never a number.
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. The command: `npm run menu-picture` and its row in `CLAUDE.md`. Leaves the picture written in the store's folder, the game unchanged.
2. The shot checked against the picked one, then the file committed and pushed in the store, its entry in `public/assets/LICENSES.md`, the pointer moved. Leaves the picture shipped and drawn by nothing.
3. The game: the picture loaded at the boot and drawn behind the main menu to the window's edges under its wash, the scrim over the main menu reaching as far. Leaves the game as the Spec says.
4. The three `docs/` pages, as written out above.
5. The spec: `e2e/main-menu.spec.ts` gains the picture's checks. Leaves `npm run check` green.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `npx playwright test e2e/main-menu.spec.ts -x`, which gains: on a window of 1720 by 720 the picture and its wash cover the whole window while the block keeps the design's place; with Manage Save open there the scrim covers the whole window; on a window of 1280 by 720 the picture's middle stands on the design's. Then the `visual-check` skill on the main menu at 1280 by 720 and at a wider window, bare and with Manage Save open. The hand-back states the shipped file's weight and the boot's time with the picture and without it, three runs each, measured the same way both times; the intake measured the cut at 3360 by 1600 off a coarser shot at 0.88 MB and 25 ms to decode, against a boot of about 2.4 s. CI proves on the push the specs the boot's new file and the wider scrim reach: `boot`, `failed-boot`, `credits`, `console`, `manage-save`, `menu`, `refused-save`, `window`.
