# A building built

**Line:** **A building built** — a building built where the map plays its tile's change is stamped onto its tile, and so is what an improvement placed lays on the ground, each under a flourish of dust thrown out from its foot and of its own shape lit, which nothing waits for; a building or an improvement the map comes to draw later, a city's own building, a feature placed and whatever leaves a tile play as before; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, Kenney's four new files stand under `public/assets/` with their licence record, and a spec sees a building played through a worker stand larger than at rest with the hand dead, then at rest under its flourish with the hand live, and the flourish gone once its length has passed.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_. A new paragraph, after **A tile entering a border is lit**:

> **A building built is stamped onto its tile**: a building built where the map plays its tile's change lands from larger than it stands, coming out of see-through as it lands, and a flourish plays on it as it lands: dust thrown out from its foot, and its own shape lit ([`LOOK.md`](LOOK.md)). An improvement placed plays the same: what it lays on the ground is stamped and lit, and its disc comes as any mark of a tile comes. Whoever builds plays it, and a building built over another plays it once the other has left. The play-out waits for the landing, as for any change of a tile, and never for the flourish, which keeps the rules of a tile entering a border's but holds no selection's rim. Only the build plays it: a building or an improvement built out of sight, which the map comes to draw later, comes as any mark of a tile comes, and so does a city's own building.

`docs/LOOK.md`, _The map_, **The map's order**. "a yield rising from a tile and the flourish of a tile entering a border" becomes:

> a yield rising from a tile and the flourishes of a tile entering a border and of a building built

`docs/LOOK.md`, a new paragraph after **A tile entering a border.**:

> **A building built, an improvement placed.** What was built is stamped as an achievement's check mark is, more gently, a painting being far larger than a glyph: it lands from a little larger than it stands, where it stands in the map's order. As it lands, dust is thrown out all round its foot, Kenney's puffs of smoke in an earth pale, spreading low over the ground, rising a little and thinning; and the building's own shape, or the shape of what an improvement lays on the ground, is lit in a warm pale light, added to what it passes over and soon faded. The flourish lasts as long as a tile entering a border's and plays as strong, stands where that one stands, over the unit that built, and is gone once it has played. The dark patch a building lies on fades in under it as it lands.

No new player-facing sentence. The Credits window's line for Kenney stays the one line it is.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_), `docs/LOOK.md` (**The map's order**, the new paragraph).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/RQu5EebgkWtni2Veo9qANT; its source is `.playwright/built-flourish/page.src.html`, which opens on the picked set, and `node .playwright/built-flourish/look.cjs <looks>.json` shoots its frame at any moment, `?tab=farm|megalith|tannery|stage|neutral|pit|pitbeside|pasture|irrigation&t=<ms>&close`). Every length is at the designed speed and follows the Animation speed set; `W` is a tile's width.

- **What plays it.** A `retiled` change the map plays as a move between two faces of a tile it draws, among whose coming marks stands a building that is not a city's own, or an improvement. Whose build it is does not matter: the player's, the neutral's, a camp an event enters or the one raised on the neutral's fallen city. Out of sight the map draws no change, so nothing plays, as today.
- **What is stamped.** Of the marks that come: the building's paintings, and every painting an improvement lays on the ground, a ditch among them. Each is stamped about the point today's growth grows it about. A painting of an improvement re-laid because a building came onto its tile (large about the middle before, small at one side after) is stamped with that building.
- **The stamp.** 350 ms. The mark's size is its rest size times `1 + 0.7 × (1 − easedOut(p / 0.8))`, `p` the share of the 350 gone: from 1.7 times, at rest from 280 ms on. Its strength rises evenly from nothing to whole over the first 35 % (122 ms).
- **What comes as today.** The improvement's disc and icon, a site's pointer and every other coming mark grow from nothing over 250 ms, starting with the stamp. What leaves shrinks over 250 ms first, what stays slides over 150 ms, and the tile's painting crossfades over 400 ms from the start, all as today. The play-out waits for the whole of it: 350 ms for a build where today's is 250, 600 over another building where today's is 500.
- **The patch** a building lies on fades in from nothing over the first 60 % of the stamp (210 ms), eased as a tile's painting is, at its rest size.
- **The flourish** starts 262 ms into the stamp (three quarters through it) and lasts 700 ms, `t` its share gone. Nothing waits for it.
  - **The light.** A copy of each stamped painting's own shape, at rest size and place, filled flat in the built light (`#f1ecdf`, a new colour of the look, named for it), added to what it passes over, at a strength of `0.8 × 0.75 × bell(t / 0.8, 0.18)`: strongest 101 ms in, gone 560 ms in.
  - **The dust.** Eight puffs in the dust's colour (`#d9cdb2`, a new colour of the look, named for it), drawn over what they pass and not added, their textures in turn `whitePuff00`, `whitePuff08`, `whitePuff17`, `smoke_05`. Puff `i` of 0 to 7, from the foot `F`, with `scatter` the flourishes' own: its direction `2π × (i + 0.6 × scatter(i + 70)) / 8`; its distance `W × (0.2 + (0.3 + 0.12 × scatter(i + 9)) × easedOut(t))`; it stands at `F.x + cos(direction) × distance`, `F.y − 0.05 W + sin(direction) × distance × 0.42 − 0.07 W × t`; it is `W × (0.24 + 0.26 × easedOut(t)) × (0.8 + 0.4 × scatter(i + 31))` across; its strength `0.8 × 0.9 × bell(t, 0.12)`, strongest 84 ms in; turned by `6 × scatter(i) + 0.7 × t` radians.
  - **The foot.** For a building, the middle of the bottom edge of the box its paintings fill at rest. With no building coming, the improvement's painting on the ground where it is at least `0.2 W` wide: the middle of its box across, and its bottom edge or `0.3 W` under the tile's middle, whichever is higher. Otherwise (ditches, or nothing laid) `0.2 W` under the tile's middle.
  - One flourish a change of a tile, whatever came. An improvement whose painting does not lie (under a building that fills its tile) throws its dust and lights nothing.
- **Where it stands.** The stamped marks stay where they stand in the map's order: larger than their tile for a moment, they pass under the units, the discs and a building standing on the row below. The flourish stands in the flourishes' group, over everything the map draws, the unit that built included; no group is added to the map's order.
- **How it lives** is the claim's flourish's: nothing waits for it, it plays on over whatever the map draws again, off the screen it plays unseen, and what takes the claim's down takes it down. It holds no selection's rim.
- **The files.** `whitePuff00.png`, `whitePuff08.png` and `whitePuff17.png` from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Smoke\PNG\White puff\`, into a folder of their own under `public/assets/` with the pack's `license.txt` beside them; `smoke_05.png` from `...\Kenney Animations\Particles\PNG (Transparent)\` into `public/assets/kenney-particle-pack/`. `public/assets/LICENSES.md`: the Particle Pack's entry names its fourth file; a new entry for Kenney's Smoke Particles, from <https://kenney.nl/assets/smoke-particles> (the page shows no version), CC0 1.0 as its `license.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory."

Corner cases decided here:

- **Seen later.** A `charted` change, the map coming to draw what was built out of sight, plays today's growth and no flourish, whatever comes.
- **A city's own building** coming, at the settle, comes exactly as it does today and plays no flourish; The city settled is the next line.
- **A building built over another** (a stage of the monument): the old one shrinks as today, then the stamp.
- **A Pasture**: the herd's decor leaves as today, the feature's disc turns pale as today, the corral is stamped and lit.
- **A feature placed, a pillage, a removal, a capture's building leaving**: today's motion, no flourish.
- **A play-out let go of** leaves every mark at rest, whole, and the flourish down.
- **Two builds played one after another** each play their own flourish, the first finishing over the second's stamp.

Out: the settle and the city's own building; a unit killed, a capture and the lines after; a ring on the ground, a flash, glints, the production's orange and the city's colour for the light, the flourish under the units, the building landing from above, rising or fading in, all on the page and not picked.

What the reconcile chose:

- **The stamp**: the two become one. One rule of the stamp's size over time serves the check mark, war's glyph and the build, taking how much larger than rest it starts and how long it takes to land; the check mark's and war's keep their 2.4 times and 220 ms, the build takes 1.7 times and 280 ms. The build's stamp opens no ring and no flare, and its coming out of see-through is its own, slower. The difference is meant: at the check mark's numbers a building covers the tiles beside it.
- **The light** stays apart from a claimed tile's: that one lays a wash over the whole hexagon and adds light over the full flourish; this one adds light alone on the painting's own shape, brighter and sooner gone, as picked. It shares the flourish's length, its strength and its bell.
- **Dust** has no standing likeness: nothing throws a particle that is not light today. Its scatter is the flourishes' own.
- **The two colours** are new: the lights standing today are a border's colour, influence's gold and the log's red for an enemy.
- **Where it stands and how it lives** goes through the claim's flourish as it is. One difference is meant: the claim's holds the selection's rim until it ends, the build's holds nothing.

**Traps:**

- `docs/PHASER.md`, _Shapes and Graphics_: a Shape carries no tint; the stamped marks are Images inside Containers (a building's pieces, a ditch's piece) or bare Images (a painting lying), and a copy filled flat is an Image under a tint mode, read in `node_modules/phaser/skills/v3-to-v4-migration/SKILL.md`. _Textures_: an Image's crop draws the part it keeps where that part stands in the whole frame, so a copy of a cropped piece takes its crop. _Layers, Containers and Groups_: a Container's `getBounds` counts the children it hides, and the pieces come from a pool whose spare ones are hidden. _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- **The flourishes playing are kept by their tile's key** (`src/ui/map-motion.ts`), one a tile, and `flourishEnding` answers the selection's rim from that map. A build's flourish on a tile whose claim's flourish still plays must neither take its place there nor be answered to the rim.
- **A flourish is completed, never stopped, when taken down**, and is carried by a counter that is not awaited: a waited tween is destroyed unannounced by a jump to the end, its marks left standing (the comment in `flourishOver`).
- **Today's growth changes a mark's scale alone.** The stamp changes its strength too, and a pooled mark keeps whatever a motion cut short left on it: a repaint over a stamp let go of must leave the mark whole.
- **`retiled` and `charted` reach the map through one door** (`tileChanged`); only the first plays the stamp and the flourish.
- **Which marks come is told by what each mark is** (`faceMarksOf`, `src/ui/map.ts`): a building, its patch, an improvement's painting lying, a ditch, an improvement's disc, a site's pointer each stand as a mark of their own kind.
- **The flourish's light stands over the units**, so the copies stand in the flourishes' group and not beside the marks they copy; `e2e/map-order.spec.ts` reads the map's groups in order and stays true with none added.
- **Every card that builds or places is played through a worker standing on the tile**: the unit covers the lower half of what is stamped, and the proof reads the marks by name, never by what shows.
- **The Credits window is built from `public/assets/LICENSES.md`** (`src/ui/menu.ts`, `src/ui/credits.test.ts`): a second entry for Kenney must leave one line for him on it.
- **The loose files are loaded by `src/main.ts`** beside the stars and the flare.
- The dust's textures are white on nothing, tinted by multiplying; the page turned Kenney's files into white with the light as their alpha, which leaves these four as they are.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the stamp standing, so it opens on the designed speed under an installed, held clock, as `e2e/claim.spec.ts` does.
- Every spec that builds or places waits a little longer for its play-out: a wait by a span of time, where one exists, becomes a wait for the state.

**Plan:**

1. The stamp's size over time as one rule taking where it starts and how long it lands, the check mark's and war's through it unchanged, `src/ui/row-flourish.test.ts` and `src/ui/war-declared-shape.test.ts` still true.
2. The build's shapes over time as pure functions with their test: the stamp's size and strength, the patch's strength, the light's strength, each puff's place, size, strength and turn, the foot.
3. The four files under `public/assets/`, their licence record, their loading; the two colours in the look.
4. The stamp in a tile's change: the stamped marks landing where today they grow, the patch fading in, everything else as today, on a `retiled` change alone and never for a city's own building.
5. The flourish: the light's copies and the dust in the flourishes' group, started as the stamp lands, waited on by nothing, living and taken down as the claim's, holding no rim.
6. The pages' sentences, as the Spec writes them.
7. The proof spec, and whatever wait in `e2e/` counted on a build's 250 ms.

Estimated at 450 to 600 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/built.spec.ts -x`, a new spec. On the designed speed, under a held clock: a building card played through a worker shows, partway through the stamp, the building standing larger than at rest with the hand dead; once the stamp's length has passed, the building at rest, the hand live, and the flourish's dust and light standing over the tile; once the flourish's length has passed, nothing of it. An improvement card played through a worker shows what it lays on the ground larger than at rest partway through, and its flourish after. A building the map comes to draw on a `charted` change shows no flourish.
- CI's on the push, never run locally: `map`, `map-order`, `fog`, `pillage`, `camps`, `irrigation`, `monument`, `neutral`, `sites`, `flood`, `trapping`, `claim`, `broken-motion`, `worker-instants`, `war-declared`, `reached`.
