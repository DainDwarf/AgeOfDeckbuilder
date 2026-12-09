# A background image

**Line:** - **A background image** — the chronicle screen's map stands on a black marble beyond its disc, fixed to the land, under its wash and the disc's shadow, and the collection screen stands on the same marble to the window's edges; the licence record and the Credits window carry ambientCG; `e2e/marble.spec.ts` passes. Doc-impact: `docs/LOOK.md`, `docs/INTERFACE.md`, `docs/META-SCREENS.md`.

**Spec:**

`docs/LOOK.md`:

- _Two families_, the Pictures item: after the sentence on the ages' landscapes, add: "**A photograph of black marble**, ambientCG's, paints the ground the chronicle screen's map and the collection screen stand on (_The marble_, below)."
- _The fog and the uncharted_: its last clause "and nothing is drawn beyond the disc: it ends where the void meets the page." becomes "and the disc ends where the void meets the marble, which lies beyond it (_The marble_, below)."
- A new paragraph after _An age's painting_: "**The marble** is a photograph of polished black marble webbed with thin pale veins, repeated without a seam as far as the screen reaches. On the chronicle screen it lies beyond the disc, fixed to the land: it pans and zooms with the map, and the disc throws a soft dark shadow onto it a little past its rim. On the collection screen it stands still behind the panels and reaches the window's edges. On both it lies under a wash of the scrim's colour, a little lighter than the launch screen's, and on the chronicle screen the map stands over that wash, untouched by it."
- _The collection screen's panels_: "so the page shows between two of them and round them" becomes "so the marble shows between two of them and round them".
- _The packs_, after the item on Kenney's particles: "- **ambientCG's Marble 016**, CC0: the marble. It asks nothing, and ambientCG is credited on the Credits window."

`docs/INTERFACE.md` _The window_:

- "and the map fills the screen under them all." becomes "and the map fills the screen under them all, the marble beyond its disc."
- "the main menu's picture, the launch screen's painting and the campaign screen's grounds reach past the design to the window's edges, the navbar reaches them on each of its three screens, the collection screen's panels standing inside the design on the page's own dark," becomes "the main menu's picture, the launch screen's painting, the campaign screen's grounds and the collection screen's marble reach past the design to the window's edges, the navbar reaches them on each of its three screens, the collection screen's panels standing inside the design,".

`docs/META-SCREENS.md` _The collection screen_, first sentence: "The room the navbar leaves the collection screen holds two panels," becomes "The room the navbar leaves the collection screen stands on the marble ([`LOOK.md`](LOOK.md)) and holds two panels,".

Player-facing text: the Credits window's line comes from the licence record's Credit row: `Marble: ambientCG, [ambientcg.com](https://ambientcg.com)`.

**Doc-impact:** `docs/LOOK.md`, `docs/INTERFACE.md`, `docs/META-SCREENS.md`.

**Scope:**

In, settled on a live mockup against the game's own camera rules and shots (the page diffed against the game's shots at about one colour level):

- **The file.** ambientCG's Marble 016, the 2K JPG pack (`https://ambientcg.com/get?file=Marble016_2K-JPG.zip`), its `Marble016_2K-JPG_Color.jpg` alone, 2048 × 2048, re-encoded at JPEG quality 88 (about 1.1 MB, from 4.0 MB), into `public/assets/marble/`. CC0: it lives in the repository, not the store. 2K, not 4K: the 4K file is 3.3 MB and 64 MB of graphics memory against 16, for a grain that only goes soft at the closest zoom at the disc's edge.
- **The chronicle screen.** The marble lies beyond the disc, under every tile, repeating without end in every direction, fixed to the land: it pans with the map and zooms with it, full follow on both (the user's pick over still or a slower follow). Its grain: one repeat of the file spans **1765 map units** (about 42.5 tiles across; a tile is √3·24 units wide), the grain the user judged on — the Stone Age map at turn 12 on a 1920 × 1080 window, zoomed furthest out (zoom 1.16), one texel per window pixel. The grain is the same on every map, so a larger disc shows it finer when zoomed furthest out. Over the marble lies the scrim's colour (`LOOK.scrim.colour`, 0x0d1014) at **0.75**; no blur. The map is not under the wash.
- **The disc's shadow.** Over the wash and under the tiles, the disc's outline — every tile's hexagon, the void's included — throws a black shadow, as a canvas `shadowBlur` of **64 map units** at alpha **0.5**, laid twice (so at most 0.75 at the rim and fading outward). It grows and shrinks with the zoom, as the land does. Since the void tiles are opaque, only what falls past the rim shows.
- **The collection screen.** The same marble, under the same 0.75 wash: one ground for both screens (the user: "just use black marble 016 for the collection as well"; the page's separate collection dial had been left at its default). It stands still, reaches the window's edges past the design, under the navbar and the panels, in every mode. Its grain: one repeat spans **1365 design units** (one texel per window pixel on a 1920 × 1080 window, where a design unit is 1.5 pixels), so a 16:9 window shows the same grain on both screens when the map is furthest out. Where it is laid from is free.
- **Credits.** A `public/assets/LICENSES.md` section in the shape of Kenney's CC0 sections: What, From (ambientCG, `https://ambientcg.com/view?id=Marble016`, the 2K JPG's colour map re-encoded at quality 88), Licence (CC0 1.0, as ambientCG's licence page has it: "All ambientCG assets are provided under the Creative Commons CC0 1.0 Universal License"; no credit required, the Credits window gives one), Credit `Marble: ambientCG, [ambientcg.com](https://ambientcg.com)`.

Out:

- Fades between screens still go through the page's own dark; the launch screen, the campaign screen and the main menu keep their grounds.
- The ages' paintings are not the chronicle's ground (tried, turned down for the texture).
- **The main menu's picture and the regions' pictures stay as shot.** `npm run menu-picture` hides the marble and the disc's shadow before it shoots, so a later re-shoot stays today's; the tool is not run in this line.

Reconcile:

- The collection screen's ground and the chronicle screen's ground become one: one file, one wash strength, one place the marble's texture and wash are defined. They differ only by what is meant: fixed to the land and repeating with the camera on the chronicle screen, still on the collection.
- The launch screen's ground (`createGroundPicture` in `src/ui/main-menu.ts`, a picture laid as small as covers a box, under a scrim-coloured wash) stays apart: the marble repeats instead of covering, and on the chronicle screen it follows a camera. Its wash is the same kind, the scrim's colour at a strength, and the new strength sits beside `launchWash` and `mainMenuWash` in `LOOK`.
- The disc's shadow and the navbar's shadow on the launch screen stay apart: one is the map's, in map units, the other a panel's.

Corner cases:

- An extra-wide window on the chronicle screen: the marble fills whatever the map camera shows; nothing changes in the camera's rules.
- City mode's dark, the fog and the uncharted are unchanged; the hex grid is unchanged (it is drawn over the ground, the marble under all of it).
- A save or chronicle from before the line needs nothing: the ground is drawn, never saved.

**Traps:**

- `docs/PHASER.md` _Cameras_: every camera draws the whole scene. The map scene's ground must be drawn by the map's camera alone, under the tiles, and by no other camera the scene holds.
- `docs/PHASER.md` _Textures_: Playwright's headless Chromium draws by software, so a texture repeated over the whole window costs fill on every frame on CI; one object for the marble, not one per screen-sized piece, and the shadow drawn once into a texture of its own (it is blurred, so it needs no resolution past about one texel per map unit), never blurred per frame. `docs/PHASER.md` _Filters and masks_ before reaching for a filter for the shadow.
- The ground must hold no pointer: a press beyond the disc reaches what it reaches today (the map's drag, nothing selected).
- `tools/menu-picture-body.ts` hides the scenes over the map (`OVER_THE_MAP`) before its shot; the marble and the shadow live in the map scene, so it must hide them by the names they are given.
- The collection screen holds the design space (`holdDesignSpace`), and the launch screen's ground shows how a ground reaches past the design to the window's edges and is laid again on a resize (`onResize`, `groundBox`).
- The main menu's picture, the region pictures and the paintings already enter the boot's texture list in `src/main.ts` (`WHOLES`); the marble needs to be a texture that repeats, which a sheet's frame is not.

**Plan:**

1. The file and its record: `public/assets/marble/` holds the re-encoded colour map; `public/assets/LICENSES.md` has its section; the Credits window lists ambientCG (its test reading the record keeps passing). Leaves the game unchanged on screen.
2. The marble on the chronicle screen: the map scene lays the marble beyond the disc, fixed to the land at its grain, under the wash, then the disc's shadow over the wash, then the tiles. Leaves the chronicle screen standing on it.
3. The marble on the collection screen: the same texture and wash, still, to the window's edges, laid again on a resize. Leaves both screens done.
4. `tools/menu-picture-body.ts` hides the marble and the shadow before its shot.
5. `e2e/marble.spec.ts`: on the chronicle screen the marble stands under the map with the marble's texture, and after a wheel notch and a pan a tile and the marble's repeat stand where they stood relative to each other (fixed to the land) at the grain above; on the collection screen at an extra-wide window the marble reaches the window's four edges, as `launch.spec.ts` reads the launch's painting reaching them.
6. The three `docs/` pages as the Spec writes them.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/marble.spec.ts -x`; then `launch.spec.ts`, `collection.spec.ts`, `map.spec.ts` and `map-order.spec.ts` as CI runs them on the push (`npm run e2e` is CI's). The visual check after the delivery shoots the chronicle screen furthest out and pushed to a corner on the Stone Age map, and the collection screen at 2560 × 1080.
