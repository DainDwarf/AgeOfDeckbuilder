# Smoke off a hearth

**Line:** Smoke off a hearth — smoke rising off the cities' buildings and the camps. Done when the building of each city in sight and each camp in sight smokes from its roof as `docs/CHRONICLE-SCREEN.md` _Smoke rises off the cities and the camps_ and `docs/LOOK.md` _Smoke over a roof_ say, gives no smoke once its tile is in fog, and lets its smoke rise away with Ambient animation off; `e2e/sway.spec.ts` proves it; CI is green.

**Spec:** three new or changed sentences in standing paragraphs, and two new paragraphs, written out here. No player-facing text: the line adds no word to the screen.

In `docs/CHRONICLE-SCREEN.md` _Motion_, the paragraph **Life at rest moves where nothing changes**, its last sentence becomes:

> Ambient animation, off in the Graphics window of Settings ([`INTERFACE.md`](INTERFACE.md)), holds all of it still, the smoke rising no more, and the breaths and glints below with it.

In the same page, right after the paragraph **The herds wander**:

> **Smoke rises off the cities and the camps**: the building of each city in sight, the player's and the neutral's, and each camp in sight smoke as life at rest: puffs rise one after another out of a roof of the building's painting, widening as they climb and thinning to nothing, so a thin column always stands over it ([`LOOK.md`](LOOK.md)); each building puffs on a beat of its own. It smokes whatever else plays: through an end of turn, in city mode, on a selected tile and under whatever stands on its tile. A building whose tile leaves sight smokes no more, the puffs already risen rising away, and smokes again once its tile is in sight; a building in fog gives no smoke. A building coming onto the map smokes once its coming has ended; a building leaving the map smokes no more as it starts to leave, the puffs already risen rising away. A chronicle opened finds each column already standing. With Ambient animation off no puff rises any more and the puffs already risen rise away; once it is on, the smoke rises again from the roof. A building on a card's face and on the infopanel gives no smoke, nor does the main menu's picture.

In `docs/INTERFACE.md`, the Graphics window's Ambient animation row, the sentence "Off, everything [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_ names as looping by itself stands still, on every screen, and nothing else changes." becomes:

> Off, everything [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_ names as looping by itself stands still, the smoke rising no more, on every screen, and nothing else changes.

In `docs/LOOK.md` _The pieces on the map_, right after the paragraph **A herd at rest.**:

> **Smoke over a roof.** The smoke is Kenney's puffs that a unit killed throws, taken in turn, left white, each turned its own way. A city's building and a camp smoke out of one roof of the painting: where the painting holds several, the one at the back, and the hearth out of its back yurt. A puff comes in quickly over the roof, then rises, slowing as it climbs into the tile behind its own, drifting a little east and wavering as it goes, widening and turning slowly, and thins away to nothing. It is drawn with the buildings, over a tile's discs and a site's pointer, and under the selection's marks and the units; it is never darkened, standing only over tiles in sight.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`, `docs/INTERFACE.md`.

**Scope:**

- In: the buildings `hearth`, `village`, `neutral-village`, `camp` and `stone-camp` (`src/ui/marks.ts` `BUILDING_PAINTINGS`) on a tile in sight, whoever holds it, inside or outside a border, in city mode or not, selected or not, under a unit or not.
- Out: every other building (the Shelter, the Farm, the Tannery, the sites, the monument's stages and the rest); a card's face, the infopanel and the main menu's picture; Kenney's black smoke and any new file.
- The motion, as picked on the pitch page (https://claude.ai/artifact/TD2vVGnc4g5aDJNWoaWc1u, source in `.playwright/smoke/page/index.html`, every star taken but the rate). In the map's units and the wall clock's seconds, `a` being a puff's share of its life from 0 to 1:
  - **The roof.** One roof per building, a spot in the painting's own pixels, laid where the map lays that painting on the tile (the piece's place and drawn size): `villageThatched00` (150, 136), `villageThatched01` (110, 128), `villageThatched02` (128, 130), `villageThatched03` (150, 138), each the back hut, the village's painting being the one its tile wears; `strongholdThatched00` (146, 142), the longhouse's ridge; `banditCamp00` (104, 14), the red tent's peak; the hearth's `houseYurt00` (50, 7) on its back yurt alone, the piece at (0.5, −6.7).
  - **Puffs:** 0.8 a second per roof, each born at its turn's time moved by up to ±0.175 of the gap between two, so the column never ticks. Each lives 4 s. The four files of a kill's smoke (`DUST_FILES` in `src/ui/built-flourish.ts`) in turn, with no tint.
  - **Rise:** 30 units over its life, `30 · (1 − (1 − a)^1.6)` up from the roof.
  - **Across:** a start of its own within ±0.75 units of the roof; a drift east of `8 · a^1.6` units; a waver of `1.5 · a · sin(2π(1.3a + φ))` units, `φ` its own.
  - **Width:** the file's box drawn `(8 + 16 · √a) · s` units across, `s` its own between 0.8 and 1.2, its height by the file's own proportions.
  - **Strength:** at its thickest 0.9: `0.9 · a / 0.15` until `a` = 0.15, then `0.9 · ((1 − a) / 0.85)^1.3`.
  - **Turn:** a start of its own, any way round, and 40° more over its life.
  - The draws are each puff's own, never the same across roofs; they are the screen's, and nothing here touches `src/rules/`.
- Its pace is the wall clock's whatever the speed set, as the bob's and the herds' are.
- **Steady at the opening:** a screen opened (a launch, Continue, Import, a reload) shows each column already standing, as if it had been smoking for a puff's whole life.
- **What stops it:** only its tile out of sight, its building leaving the map, and Ambient animation off. In each, no new puff is born, and every puff already risen lives out its life. When the cause goes (the tile in sight again, Ambient animation on), puffs are born again from the roof, so the column grows back from the roof, never appearing whole. A screen opened with Ambient animation off shows no smoke.
- **A building coming** (the city settled, a building built in place of one, a camp coming into sight) smokes once its coming motion has ended, its column growing from the roof. **A building leaving** (a capture, a building taken off) smokes no more from the start of its leaving.
- **A redraw** of the tile or of the map leaves the puffs where they stand; a building swapped for another (a village replacing a hearth, a camp captured) takes its own roof.
- **City mode's dark** on a held tile is not fog: a city there smokes, its smoke undarkened.
- **The menu's picture:** `npm run menu-picture` shoots the running game, Ambient animation on today; it shoots with Ambient animation off from this line on (the browser asking for less motion), so the picture holds no smoke. The pictures in the store are not shot again.
- **Reconcile, as chosen:** the files are a kill's smoke's, already loaded, with no tint where the kill's take the dust's colour, a difference that is meant; the motion is the smoke's own, not `smokeAt`'s. The wall clock and the Ambient animation switch go through the machinery the bob and the herds use (`src/ui/breath.ts`, `src/ui/ambient-animation.ts`, `src/ui/animation-speed.ts`'s `atWallClock`), not a third copy. Sight is the map's own reading, as the herds' is.

**Traps:**

- A building is one to three images named `building-<key>` and `building-<key>-<n>` (`src/ui/map.ts`, around the `pieces.list[at].setName` of its paint), taken anew on each paint; the village picks one of its four files by the tile's place (`numberedFiles(..., 'villageThatched', 4)` in `marks.ts`). The roof is read off the piece the tile actually wears, after each paint.
- A building's coming and leaving are tweens (the build's stamp, the crossfade of a painting changed, a capture's leaving, `stopMotion` before a repaint): the smoke never tweens a building's image and starts or stops on those motions' edges.
- The herds' loop (`src/ui/herd-wander.ts`) runs on a cycling clock tween and reads sight through the map; its comment on a cycle losing a frame is a trap the smoke's own clock meets if it is built the same way. The bob's loop is driven on `PRE_UPDATE` (`docs/PHASER.md`).
- The new group stands in the buildings stratum after `site-pointers` (`createMapView`, `src/ui/map.ts`), so the Icons button, which hides the discs' and the pointers' layers, never hides the smoke.
- Kenney's transparent puffs are grey in their colour channels: no tint draws them as the page did. A kill's smoke is tinted `LOOK.dust`; nothing here changes it.
- The frame was measured on the Stone town of seed 5 under the software renderer: 183 ms with no puff, with 20 and with 60 moving (`.playwright/smoke/`'s copy spec); the cost is nothing to budget.
- Specs run with Ambient animation on (`playwright.config.ts` `reducedMotion: 'no-preference'`): every city in sight in every spec smokes. A spec counting the objects of a layer or of a tile, or reading a pixel over a city, meets the puffs.
- `DOGMAS.md` _Code_ "Game logic is deterministic" binds `src/rules/` only. A pure piece of the puff (where and how strong it stands at a share of its life) may sit in its own module beside the herds' walk with a Vitest test on a rule a player could state (a puff only rises; it has thinned to nothing at its life's end; none is born once its building has stopped), never on a number.

**Plan:**

1. The puff itself: a pure description of a puff's place, width, strength and turn over its life, and of which puffs of a roof stand at a time given when the roof started and stopped, with its Vitest test — leaves the motion defined and tested, nothing on screen yet.
2. The roofs: each smoking building's painting given its roof, beside its pieces in `src/ui/marks.ts` — leaves every roof readable from a tile's painted pieces.
3. The map driving it: a group of puffs over the discs and the pointers, each smoking building in sight puffing on the wall clock, starting steady at the opening, stopping and starting again on fog, Ambient animation, a building's coming and leaving — leaves the smoke rising in the game.
4. The menu's picture shot with Ambient animation off (`tools/menu-picture-body.ts`'s page) — leaves the tool shooting no smoke.
5. The proof test in `e2e/sway.spec.ts`, beside the herds' and the bob's, on a held clock: a chronicle with the player's city in sight and a camp in fog; puffs stand over the city's roof and none over the camp; Ambient animation turned off through the Graphics row, no puff stands once a puff's life has passed — leaves the line proven.
6. The sentences and paragraphs into `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md` and `docs/INTERFACE.md` as the Spec writes them — leaves the pages saying it.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/sway.spec.ts -x`; CI runs the whole suite on the push, `e2e/map.spec.ts`, `e2e/built.spec.ts`, `e2e/camps.spec.ts`, `e2e/settle.spec.ts` and `e2e/ambient-animation.spec.ts` among them for a building's coming and leaving and the switch.
