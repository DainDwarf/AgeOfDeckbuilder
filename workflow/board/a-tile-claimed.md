# A tile claimed

**Line:** a flourish as a tile enters a border, over the border giving way. Done when a tile entering a city's border on the map plays, in that border's colour, a line of light run round the tile from where the border reached it, the tile lit then fading, and glints along its edge, over everything the map draws on its tiles and waited on by nothing; the tile a claim selects wears the selection's rim once the flourish has ended; Kenney's two star textures stand in the repository with their licence record, and Kenney on the Credits window; the proof spec passing.

**Spec:**

[`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) → _Motion_, a paragraph after "**A border gives way as it takes a tile**…":

> **A tile entering a border is lit**: with the border giving way, a flourish plays on the tile, in the colour of the border that takes it ([`LOOK.md`](LOOK.md)). It keeps the rules of a yield's rise: nothing waits for it, the map does not move for it, off the screen it plays unseen, and whatever the map draws again meanwhile it plays on. Where a claim selects its tile, the tile is selected from the claim and its rim is drawn once the flourish has ended; a selection moved elsewhere meanwhile wears its marks at once.

[`docs/LOOK.md`](../../docs/LOOK.md), a paragraph after "**The claim marks.**…":

> **A tile entering a border.** The tile is lit in the colour of the border that takes it, the neutral's as the player's: a line of light runs round its edge, both ways from the corner the border reached it by, and closes on the far corner; the whole tile glows and fades under it; and glints spark along the edge behind the line, Kenney's stars, each in its turn from the near corner to the far one. All of it is light added to what it passes over, the same at every claim, and gone once it has played.

Same page → _The selection_, after "…It starts from the rim at rest the moment the tile is selected or the card is aimed…": the sentence becomes "It starts from the rim at rest the moment the tile is selected or the card is aimed, or, on a tile its claim selects, the moment the rim is drawn, the claim's flourish ended ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)), and goes on as long as that selection or that aim stands, whatever the map draws again meanwhile."

Same page → _The map's order_: "…a yield rising from a tile; and the infopanel…" becomes "…a yield rising from a tile and the flourish of a tile entering a border; and the infopanel…".

`public/assets/LICENSES.md`, a new entry, in the form of the others:

> ## Kenney's Particle Pack
>
> - **What:** two particle textures, white on nothing, in `kenney-particle-pack/`, Kenney's licence file beside them: `star_01` and `star_06`.
> - **From:** Kenney Vleugels, <https://kenney.nl/assets/particle-pack>, Particle Pack 1.1, the transparent PNG files as released.
> - **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory." No credit is required; the Credits window gives one.
> - **Credit:** Particles: Kenney, [kenney.nl](https://kenney.nl)

The Credit line is the one player-facing text: the Credits window reads "Particles: Kenney, kenney.nl", the user's call on 2026-12-05.

[`docs/LOOK.md`](../../docs/LOOK.md) → _The packs_: "- **Kenney's Particle Pack and Smoke Particles**, CC0: the effects' particle textures. They ask nothing." becomes "- **Kenney's Particle Pack and Smoke Particles**, CC0: the effects' particle textures. They ask nothing, and Kenney is credited on the Credits window."

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`, `public/assets/LICENSES.md`.

**Scope:**

- In: the same changes the border gives way for — the player's claim in city mode, a card that takes a tile into the player's border, the neutral's claim where the tile is in sight — each in its border's own colour (`FACTION_COLOURS`), started with the border's fade.
- The values, the user's picks off the page (https://claude.ai/artifact/GC1UrUpjrPFZzQAoVddL4z; the drawing is `PLAY.drawn`, `PLAY.wash`, `PLAY.glints` and `geometryOf` in `.playwright/claim-flourish/page.src.html`, the reference for anything this list leaves open). The flourish lasts 700 ms at strength 0.8 and size 1, `t` running 0 to 1 over it; lengths are shares of a tile's width, read off a tile 74 px wide.
  - The start corner: of the tile's six, the one farthest along the mean of the ways to the neighbours the border held before the change.
  - The line: two paths from the start corner, one each way round, three edges each, to the opposite corner; each drawn out to the share `1 − (1 − t/0.6)²` of its length over the first 60% of the flourish and whole after; at full strength until 60%, then fading evenly to nothing at the end; a core 3% of a tile wide over a glow 7% wide at 45% of the core's strength and blurred about 13% of a tile; round ends and joins; added light.
  - The tile lit: the tile's hexagon at 97% of its size, filled with the colour at strength × 0.5 laid plainly and again at strength × 0.25 as added light, both shaped by a rise to full over the first 20% and an even fall to nothing at the end.
  - The glints: ten, set evenly round the whole edge from the start corner, the i-th at the share `(i + 0.5) / 10`; each plays over half the flourish, starting later the farther it stands from the start corner round the nearer way, the farthest at the half; its size and its strength both rise evenly to full over its first 40% and fall evenly after; full size between 42% and 62% of a tile's width and a turn of up to 0.4 rad, both fixed per glint, the same at every claim; `star_06` and `star_01` in turn; tinted the colour; added light.
- Where it stands: over everything the map draws on its tiles, with a yield rising, and under the infopanel, the note and the tooltip; it is the map's, so it follows the zoom and the pan.
- The reconcile chose: the flourish takes the rules and the place of a yield's rise as they are (waited on by nothing, unseen off the screen, the map never moved, the Animation speed, its marks its own so a render takes nothing down), the two lengths apart, a yield being read and a flourish glanced at; the line of light and the lit tile stay apart from the selection's rim, one passing in the border's colour, the other standing in white.
- The rim held: on the city-mode claim alone, the one door that selects its tile. The tile is selected at the claim as today — the infopanel, the keys, a second press all read it selected — and only the rim's drawing waits; it appears at rest as the flourish ends, with no fade of its own, and its breath starts there.
- Corner cases decided here: a selection moved off the tile before the flourish ends wears its marks at once, and the held rim never comes; the tile selected again during its flourish (a press elsewhere, then on it) wears its rim at once; a second claim while a flourish plays starts its own beside it, each playing whole; leaving city mode, ending the turn or a render landing mid-flourish leaves it playing; leaving the chronicle screen ends it with nothing left behind; a card's door holds no rim, selecting nothing; the neutral's plays without holding the end of turn; a tile out of sight plays nothing; at ×2 and ×4 the flourish and the rim's wait shorten together.
- Out: the settle's tile (the next board line's); the claim marks' leaving and the panel's readings, at once as today; a sound.

**Traps:**

- This is the first effect in the tree and the first particle texture: nothing throws one today. `docs/PHASER.md` holds nothing on particle emitters; the bundled page is `node_modules/phaser/skills/particles/SKILL.md` if an emitter is chosen, and ten glints the same at every claim need none. An emitter runs on its scene's clock, which the Animation speed does not scale (`docs/PHASER.md` → _Time and tweens_): whatever plays the flourish runs on the map scene's tween manager's time, as a yield's rise does (`riseOver` in `src/ui/map-motion.ts`, a counter tween driving pooled marks).
- `docs/PHASER.md` → _Textures_: the game loads no file through Phaser's loader; the boot decodes its files as images of the page and paints its sheets (`src/ui/sheet.ts`), and a texture under a key that never loaded draws Phaser's placeholder and throws nothing. A power-of-two texture is mipmapped; a glint is drawn far smaller than the 512-pixel file.
- Kenney's transparent files are white with their light in the alpha, so a tint colours them as it colours a glyph. `star_01` and `star_06` are read from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Particles\PNG (Transparent)\`, the licence from `Particles\License.txt`; CC0 files sit in the repository under `public/assets/`, never in the store. The Credits window is drawn from the licence record's Credit lines (`src/ui/menu.ts` reads the record), and `src/ui/credits.test.ts` and `e2e/credits.spec.ts` read its entries: the new line takes its place on the window with no other change, and the window is looked at for its fit with one line more.
- `docs/PHASER.md` → _Shapes and Graphics_: a Graphics has no curve, no clip and no blur, and joins a stroke's segments only above a width of 2 in its own units; the glow's blur is a canvas's or a texture's. _Filters and masks_: a filter costs a pass over its camera's whole frame, 9 ms a frame under software, so the glow is no filter.
- Added light in a dark colour adds little: the neutral's blue reads on the page because its strokes stack. The flourish is judged in both colours.
- The border's own colour is darkened on a held tile in fog; a tile entering a border in sight is never in fog, so the flourish takes the colour whole.
- `src/ui/chronicle-scene.ts` → `act`: the claim's play-out is followed by `select(view.pressedOn(found.tile))`, which draws the rim; `select` returns early on a tile selected already. The rim's breath (`src/ui/breath.ts`) starts at the selection and runs at the wall clock; a render while the rim is held must not draw it, and one after must.
- `e2e/chronicle-screen.ts` → `ringsAndRims` and the specs that read the rim right after a claim (`city-mode` among them) open on the fastest speed, where the wait is under two tenths of a second: a reading of the rim waits out the flourish.
- The page drew the flourish in screen pixels over a still shot; on the map its measures are the tile's, so it scales with the zoom, and the proof reads its marks, never a pixel.

**Plan:**

1. `public/assets/kenney-particle-pack/`, `public/assets/LICENSES.md`, the boot's sheets (`src/ui/sheet.ts` and where the map's sheets are named): the two stars and the licence file in the repository, recorded, and drawable by the map. Leaves the textures standing, nothing drawing them.
2. A module of its own beside `src/ui/yield-rise.ts`, with its Vitest file: the flourish's geometry and its curves as pure functions — the start corner, the two paths, where each glint stands and when, each part's strength at a moment. Leaves the measures tested.
3. `src/ui/map.ts`, `src/ui/map-motion.ts`: the flourish's marks in the map's order with a yield rising, played from the change that makes the border give way, in the border's colour, on the tween manager's time. Leaves the flourish playing through the three doors.
4. `src/ui/chronicle-scene.ts` and the selection's marks: the rim of a tile its claim selects drawn once the flourish has ended. Leaves the rim held.
5. `e2e/chronicle-screen.ts`: the rim's reading waits out a flourish; a helper reads the flourish's marks. `e2e/claim.spec.ts` extended.
6. `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` as the Spec writes them.

Estimated at 350 to 450 lines.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/claim.spec.ts -x`, opened on the designed speed, which proves: a claim in city mode plays the flourish on the tile claimed, its marks standing over a yield's glyphs and in the player's border's colour, the line starting from the corner on the border's side; the tile is selected at once and wears no rim while the flourish plays, then wears it; a press on another tile during the flourish selects it with its rim at once and the first rim never comes; a population assigned during the flourish leaves it playing; a card that takes a tile plays it with no rim held; the neutral's claim in sight plays it in the neutral's colour while the end of turn goes on, and one out of sight plays nothing; it takes a quarter as long at ×4; the console logs nothing. Every tile is read from the rules. CI proves the rest on the push, among it `city-mode`, `neutral`, `map-order`, `credits`, `boot`, `console`, `breath`, `yield-rise` and `settle`. The visual check judges both colours on the card (`docs/PHASER.md` → _Textures_, the launch arguments).
