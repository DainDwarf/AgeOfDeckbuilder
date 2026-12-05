# The border takes a tile over

**Line:** the border gives way as a tile enters it, where it is redrawn at once today. Done when a tile entering a city's border on the map — by the player's claim in city mode, by a card, by the neutral's claim where the tile is in sight — shows the stretch of border it wore fading out as the stretch it takes fades in, over the length and the ease a tile's painting changes by, the border everywhere else standing as it was, nothing waiting on it and everything else of the change drawn at once as today; the proof spec passing.

**Spec:**

[`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) → _Motion_, a paragraph after "**A tile's yield rises over it**…" and before "**A flourish never slows the turn**…":

> **A border gives way as it takes a tile**: when a tile enters a city's border, by a claim or by a card, the map draws at once what the change leaves, and the border alone gives way: the stretch it wore fades out as the stretch it takes fades in, as long as a tile's painting takes to change and eased as it is, and the border stands as it was everywhere else. Nothing waits for it: a press acts at once and the end of turn goes on, the border finishing over what plays next, as a yield's rise does. A tile entering a border that is still giving way finds it whole. The neutral's claim plays it where the tile claimed is in sight, and the map does not move for it.

No other page changes: `docs/LOOK.md` → _The borders_ says what a border looks like standing, and it stands the same. No player-facing text: the change reads no word.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: every change that takes a tile into a border that stands already — the player's claim in city mode, a card that takes a tile into the player's border, the neutral's claim in the enemy phase — on a tile drawn in sight.
- The values, the user's picks off the page (https://claude.ai/artifact/GC1UrUpjrPFZzQAoVddL4z, its source in `.playwright/claim-flourish/`): 400 ms on the game's `EASE`, the length and ease a tile's painting crossfades by. The reconcile chose that the border goes through that standing fade as it is, the two sharing one length; nothing else of the tree does this job, the game holding no drawing kept under another outside a tile's paintings.
- What is seen: a true dissolve from the border as it stood to the border as it stands — the line and the band both, the corners that round differently beside the tile among them — and no other part of any border changing strength at any moment of it.
- Follows the Animation speed, as every motion of the map does; it is not at the wall clock.
- Corner cases decided here: a tile entering a border mid-fade stands the first fade whole at once and fades from there; any other redraw of the border mid-fade (a tile's fog changing, a camp charted, a border lost) stands the whole border at once on what it is asked to draw; a render that leaves the border as it is neither restarts nor cuts the fade; the claim marks leave at once and city mode's discs, dark and readings change at once, as today; a tile claimed out of sight, in fog or uncharted, is drawn as today, the fog keeping what it last saw; a save opened, a chronicle resumed and the first paint of a border fade nothing; leaving the chronicle screen mid-fade leaves nothing behind.
- Out: the player's city's own tile at the settle, a border's first tile, drawn at once as today (the next board line's); the flourish on the tile claimed and the selection's rim held for it (the line after this one); any change to the border's look once it stands.

**Traps:**

- `src/ui/map-border.ts`: every faction's band is painted on one canvas over the whole disc and uploaded whole; each faction's line is a Graphics, stroked a stretch at a time, each stretch knowing its tile. `paint` runs on every render and returns early where the tiles worn are the ones last drawn; it redraws for a fog change and for a camp as it does for a claim, so the fade is asked for by the claim's change and by nothing else.
- Two whole borders crossfaded by their alphas are not a dissolve: at mid-fade the line everywhere lets a quarter of the ground through and the band's strongest part drops from 60% to about 51%, so the whole border breathes at every claim. The Spec's "stands as it was everywhere else" rules that out. What differs between the two drawings is local: the stretches on the tile claimed and on the tiles beside it.
- Measured on the builder's Stone town, a 1920 window: the border's canvas is 2048 a side, 22 MB on the card with its mipmaps; one upload of it (`refresh`, mipmaps included) takes 17 ms under Playwright's software drawing and 1 to 2 ms on a card; a 2D copy of the whole canvas takes 0.4 ms under software. So one more painting or one more upload at the claim is free, and an upload of the whole canvas on every frame of the fade is not: CI draws about ten frames a second.
- `docs/PHASER.md` → _Textures_: a canvas texture is mipmapped at a power-of-two side and read through its levels when drawn small, the border's image cropped to a box snapped out to 16 texels for it (the comment in `discCanvas`); a second image laid over part of the first meets it along an edge the levels straddle. A canvas texture's `clear` and `draw` read the whole canvas back unless told not to. A texture made under a key that stands throws: a scene's canvas goes through `sceneCanvas`, which removes it at the scene's shutdown (_Across a restart_).
- `docs/PHASER.md` → _Time and tweens_: the map scene's tween manager carries the Animation speed; a tween killed or a scene shut down announces nothing, so nothing awaits this fade.
- `src/ui/map-motion.ts`: the `held` change answers nothing, so the scene renders at once on what it leaves, and that render is where the border is painted; it must stay so (the play-out waits for nothing here). The same change is the settle's, on a chronicle holding no tile yet, which stays drawn at once. A change out of sight is told by `sightOn`.
- The three doors a tile enters a border by: the city command's play-out in `src/ui/chronicle-scene.ts` (the `claim` group), a card's play-out through the hand, and the enemy phase's play-out of the neutral's `claim` group.
- A darkened stretch (a held tile in fog) keeps its darkened colour through the fade.
- The specs that read the border right after a claim (`borderStretches`, `borderStrokes`, `borderColours` in `e2e/chronicle-screen.ts`, read by `city-mode`, `neutral`, `map` and others) open on the fastest speed, where the fade is a tenth of a second: a reading taken inside it is a reading of a border giving way.

**Plan:**

1. `src/ui/map-border.ts` (and `src/ui/map-fade.ts` where a painting helper is shared): the border can be asked to give way from what it wears to what it is handed, a dissolve of the changed stretches alone, standing whole at once on any other redraw. Leaves the mechanism, nothing asking for it.
2. `src/ui/map.ts`, `src/ui/map-motion.ts`: a tile entering a standing border in sight asks for it, through the three doors; the settle and a change out of sight do not. Leaves the fade playing, the length and ease shared with a tile's painting.
3. `e2e/chronicle-screen.ts`: the border's readings wait out a fade, or read what it gives way to; a helper reads how far the fade stands. The proof spec `e2e/claim.spec.ts`.
4. `docs/CHRONICLE-SCREEN.md` as the Spec writes it.

Estimated at 250 to 350 lines.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/claim.spec.ts -x`, opened on the designed speed, which proves: after a claim in city mode the tile is held, selected and its readings changed at once while the border still gives way, the stretch it takes standing partly faded and a stretch away from the tile standing whole; a population assigned during the fade is assigned and the fade goes on; the fade ends on the border the rules give; it takes a quarter as long at ×4; a card that takes a tile plays it with city mode off; the neutral's claim in sight plays it while the end of turn goes on, and one out of sight plays nothing. Every tile and every number is read from the rules. CI proves the rest on the push, among it `city-mode`, `city-mode-change`, `neutral`, `map`, `map-order`, `settle`, `fog`, `population-badge` and `yield-rise`.
