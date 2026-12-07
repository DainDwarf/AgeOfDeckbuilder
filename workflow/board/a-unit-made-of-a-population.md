# A unit made of a population

**Line:** **A unit made of a population** — the population a unit card turns into its unit shows on the map: the city's badge dips to half its size and comes back reading its new number, nothing turned red; population's glyph leaves the badge in a hop for where the unit enters, and as it lands the unit grows there as any unit entering does, a glint playing over it in the build's pale light; the neutral's city in sight plays the dip and the glint with no glyph, its unit growing with the dip; the play-out waits for the dip, the flight and the growth and never for the glint; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a unit card played from the player's city show the badge at rest on its old number, then smaller than it stands and reading its new number with the glyph on its way and no unit drawn, then the unit growing under the glint with the glyph gone, then the unit whole and the hand live with the glint still standing, then no glint.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, **A population killed shows on its city's badge**: its last sentence, "One population taken plays none of it: the one a unit card turns into its unit, which swaps the number at once.", becomes "One population taken plays none of it: the one a unit card turns into its unit, which plays its own."

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph after it:

> **A unit made of a population leaves its city's badge**: as a unit card turns one population of the player's city into its unit, the city's badge dips and comes back as for a population killed, reading its new number from the start, nothing turned red; population's glyph leaves the badge and hops to where the unit enters, and as it lands the unit grows there as any unit entering does, a glint playing over it as it grows ([`LOOK.md`](LOOK.md)). The neutral's city in sight plays the dip and the glint, no glyph leaving, its unit growing with the dip. The play-out waits for the dip, the glyph's flight and the unit's growth, and never for the glint, which keeps the rules of a city growing's flourish. Where the map moves to hold the tile the unit enters on, it moves before the dip, and it moves for nothing else. Where the map draws no badge on the city's tile none of it plays, the unit growing as any other; and a play-out let go of takes it down, the badge standing on its number and the unit whole. Only a unit made of a population plays it: a unit entering any other way grows with no glint.

`docs/LOOK.md`, a new paragraph after **A population killed.**:

> **A unit made of a population.** The badge dips as for a population killed, and nothing is turned red: nobody was killed. Population's glyph, as a yield's rise draws it, in its own colour and with no sign, leaves the badge's middle growing to its size, crosses to the middle of the unit's place in a hop, up and over, the higher the farther it goes, and goes into the unit as it lands, shrinking and fading where the unit starts to grow. The glint is one of the stars a claimed tile's edge glints with, opening wider than a tile and turning as it plays, over the flare a city growing's ring opens with, both about the unit's middle in the pale light of a building built, added to what they pass over, whoever's city it is; it starts as the unit starts to grow and is gone sooner than a tile entering a border's lights. It stands with the flourishes, over the city's bars and its badge where the unit enters on the city's own tile.

`docs/LOOK.md`, **The map's order.**: "a yield rising from a tile and the flourishes of a tile entering a border, of a building built, of a city growing, of a population killed, of an attack and of a unit killed" becomes "a yield rising from a tile, population's glyph on its way to a unit made of it, and the flourishes of a tile entering a border, of a building built, of a city growing, of a population killed, of a unit made of a population, of an attack and of a unit killed".

No player-facing string is added or changed: the log's lines stay as they are.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_: the new paragraph, a population killed's last sentence), `docs/LOOK.md` (the new paragraph, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/B8ba4FWcbvrfhLwqTecsGc; its source is `.playwright/unit-flourish/page.src.html`, which opens on the picked set, `PICKED` in it, the glint `page`; `node .playwright/unit-flourish/look.cjs <sheet> <columns> <width> <height> <looks>.json` lays frames of it out as one sheet, each look a label and a query, `tab=village|hearth|raft|neutral|killed&t=<ms>&view=close`, `t` counted from the moment the badge takes its new number; `sheet-1.jpg`, `sheet-3.jpg` and `sheet-5.jpg` beside it are the reference frames). Every length is at the designed speed and follows the Animation speed set.

- **What plays it.** A population taken from a city, the player's or the neutral's, that a unit entering follows straight after in the same play: every unit card, the one that enters on the city's tile, the one aimed at a water tile inside the border, and the neutral's, whose unit enters beside its city. It plays where the map draws that city's badge standing on its tile, the conditions a population killed plays under.
- **The dip**: a population killed's, as it is, with none of its flourish: no red on the badge, none on the building, no glyph rising behind a minus sign. The badge reads its new number from the dip's start; the bars stand at once on what the play leaves, as today.
- **The glyph**, the player's city only, started with the dip: population's glyph as one glyph of a yield's rise is drawn, its size, its colour and its outline, no sign. Over 300 ms it goes from the badge's middle to the middle of the unit's painting on the tile it enters on, its place along the straight line between the two eased as the map's motions are, lifted off that line by `max(9 units, 0.3 × the distance) × sin(π × the eased share)`. Its strength rises from nothing to whole over the flight's first 12 %, its size from 0.55 of a yield's glyph to the whole of it over the first 35 %, eased out. Landed, it stays on the unit's place 160 ms more, fading evenly to nothing and shrinking evenly to half. The flight lasts 300 ms whatever the distance: 33 pixels on the city's tile at the opening zoom, 150 for a raft two tiles away.
- **The unit** grows as any unit entering does, 250 ms from nothing; the player's starts as the glyph lands, 300 ms after the badge takes its number, the neutral's with the dip.
- **The glint**, started as the unit starts to grow, about the middle of the unit's painting, either city's: over 420 ms, six tenths of `FLOURISH.length`, with `flash` a bell over that span rising over its first 30 %, the first of `GLINT_FILES` (Kenney's `star_06`) `(0.5 + 0.7 × flash)` of a tile wide at `min(1, 1.2 × FLOURISH.strength × flash)`, turned from 0 to 0.8 radian over the span, and `FLARE_FILE` under it `0.9 × flash` of a tile wide at `0.5 × FLOURISH.strength × flash`, not turned; both tinted `LOOK.builtLight` and added. It stands with the flourishes in the map's order, so over the city's bars and its badge.
- **What the play-out waits for**: the player's, the flight's 300 ms then the growth's 250, 550 ms from the badge's number against 272 today (measured on real presses of a warrior, a worker and a raft: the badge swaps 272 ms after the press, the unit grows to 528, the hand is live at 544); the neutral's, the dip's 260, its growth playing over it, against 256. Never the glint, which ends 720 ms after the badge's number, over what plays next.
- **The frame**: where the map would move to hold the tile the unit enters on before the unit grows, as it does today for a unit entering out of the frame, it makes that same move before the dip starts, so the dip, the flight and the growth play in one piece. It holds the unit's tile alone and never moves for the badge.
- **How it lives**, as a city growing's flourish: off the screen it plays unseen; whatever the map draws again meanwhile the glyph and the glint play on; what takes the rises and the flourishes down takes the glyph and the glint down, the badge at rest on its number and the unit whole.

Corner cases decided here:

- **The map draws no badge on the city's tile** (city mode, the readings flying home, the neutral's city not drawn standing): none of it plays, no dip, no glyph, no glint, and the unit grows at once as today.
- **The badge stands and the unit enters out of sight**: the dip plays alone, nothing else having a unit to play on.
- **The badge out of the frame, the unit's tile in it** (a raft aimed with the city off the screen): the glyph comes in from outside the frame; no pan.
- **A unit card that costs a stock**: the bars and the resource bar's readings move with the play as today.
- **The badge losing a digit**: it dips as the shape its new number wears, as a population killed's.
- **The neutral's unit entering on its city's own tile or beside it**: the glint stands on the unit wherever it enters.
- **A unit entering by any other way** (a camp's enemies, a raid, the console): today's growth, no glint, no wait added.

Out: any red, the badge's shape or the building lit, a ring round the badge, the glyph rising behind a minus sign or flying straight, the unit coming out of the badge itself, the city's colour or population's rose on the glint, a blow's glint in the picked one's place (all on the page, none picked); a glyph for the neutral; a glint for units entering any other way, which is a line of its own if wanted; the log's lines, the card's flight to its pile, the resource bar's readings.

What the reconcile chose:

- **The dip** goes through a population killed's as it is, its flourish left out.
- **The glyph** is the one a yield's rise draws, on a way of its own: nothing in the game hops, so the flight is new.
- **The unit's growth** goes through any unit entering's as it is, started later for the player's.
- **The glint** stays apart from a blow's (`star_08`, 0.6 of a tile, 260 ms, no flare, not turning), which reads as a hit: it is made of two files the game already loads, on numbers of its own.
- **The wait** is the standing rule, the motion waited for and the flourish never; the flight is motion, the unit waiting for it.
- **The frame's move** is today's, made earlier.
- **No badge, nothing played**, and **a play-out let go of**, are a city growing's rules as they are.
- **Units entering any other way** stay apart: the glint marks a population becoming a unit.

**Traps:**

- **Today the unit card's population is told apart to play nothing**: `takenFrom` (`src/ui/grow-flourish.ts`) answers nothing for a `population` change whose next stage in its group is an `enter` change, so `populationMoved` (`src/ui/map-motion.ts`) answers nothing and the scene renders the swap; `src/ui/grow-flourish.test.ts` holds "the one a unit card turns into its unit is taken from none". That same test of the stage straight after is what names this line's case. The rules lay the two together: `enters` and the water kind's entry in `src/rules/cards.ts` follow `populationTaken` with the unit entering, for the player and, through `neutralEnteredAround`, for the neutral.
- **The play-out awaits each stage before the next** (`playStages`, `src/ui/chronicle-scene.ts`): the `population` stage is played, then the `enter` stage. The player's unit starting 300 ms after the badge's number, and the neutral's with the dip, are both what the `population` stage holds for.
- **A later motion stops the dip**: `swelled` draws the badge only while `flight` is still its own token and stops otherwise, and `arriving` takes off. The neutral's growth starts with the dip, so the dip must outlive that take-off, as must the player's where the lengths are ever changed; `touchDown` then renders the map, which draws the badge at rest.
- **The pan is the `enter` stage's today**: `staged` hands the unit's tiles to `heldThen`, which pans and then plays. Moved before the dip, it is made on the `population` stage, where the unit is not yet on the chronicle: the tile it enters on is read off the stage after it in the group (`heldBy`).
- **`arriving` grows every unit the map was not showing** on the chronicle handed, and `staged` plays it only where one of them is in sight; the glint stands where a unit of this play does grow.
- **The glyph is not a rise**: `rising` lifts a mark straight up over `YIELD_RISE.length` and fades it by `riseStrengthAt`, and `takeDownRisesAndFlourishes` stops what is in `yieldsRising` and completes what is in `flourishesPlaying`; a glyph in flight has to be among what that takes down. The glyph's texture carries its colour and its outline together (`src/ui/glyphs.ts`).
- **Pooled marks keep what the last play set**: a mark taken from the spares sets its own tint, blend, size, turn and strength each play, as `blowFlourishMark` and `growFlourishMark` do (`src/ui/map-flourish.ts`); `FLARE_FILE` is `src/ui/row-flourish.ts`'s and already drawn on the map by the growth's ring.
- **`e2e/map-order.spec.ts` lists the map's groups in order**: a group added to the map is added there.
- **Specs that play a unit card on the designed speed** now meet 278 ms more and a glint over the unit: the specs that call `onDesignedSpeed` are searched for a unit card played or a neutral's unit entering before the proof is written, `e2e/population-killed.spec.ts` and `e2e/population-badge.spec.ts` first.
- `docs/PHASER.md`, _Layers, Containers and Groups_: a Layer sorts by depth only when a sort is queued. _Time and tweens_: `killTweensOf` destroys a tween where it stands, announcing nothing, so a promise waiting on it waits for ever; `flourished` in `src/ui/map-motion.ts` says why a flourish's tween is not a waited one. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the dip, the flight and the glint standing, so it opens on the designed speed under an installed, held clock, as `e2e/population-killed.spec.ts` does. `.playwright/unit-flourish/zz-unit-shoot.spec.ts` shows one way to each chronicle: the builder's village on seed 5 at turn 28, one more population arrived since nobody is idle there, a warrior's card added to its hand and played at nothing; a Nomadic hearth of two on seed 5 at turn 7 holding a worker; a village on seed 2 at turn 30 with a water tile claimed two tiles from the city and a raft aimed at it; the neutral's own unit card played through the rules with a scout of the player's beside their city.

**Plan:**

1. The look's shape as pure functions beside the growth's, held by their unit tests: which population taken is a unit's, and whose; the glyph at a moment of its flight and of its landing, between two points; the glint at a share of its play; how long the population's stage holds, for the player's and for the neutral's.
2. The map's marks: the glyph in flight, standing where the rises stand in the map's order, and the glint, standing where the flourishes stand.
3. The map's motion: the frame's move ahead of the dip, the dip without a population killed's flourish, the glyph's flight for the player's, the unit's growth started as picked for each city, the glint with the growth, and the take-down with the others; a unit entering any other way untouched.
4. The pages' sentences, as the Spec writes them.
5. The proof spec.

Estimated at 300 to 400 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/unit-made.spec.ts -x`, a new spec of one test, on the designed speed under a held clock. A chronicle whose player's city holds an idle population and a unit card in its hand, the card played: until the play lands on the map, the badge at rest reading its old number and no unit on the city's tile; part way into the dip, the badge smaller than it stands and reading its new number, population's glyph standing between the badge and the unit's place, no unit drawn and no glint; once the flight has passed, the unit's marker between nothing and its size, the glint standing over it, the glyph fading or gone; once the growth has passed, the badge at rest, the unit whole, the hand live and the glint still standing; once the glint's length has passed, no glint and no glyph, and the chronicle the play's outcome.
- CI's on the push, never run locally: `population-killed`, `population-badge`, `grown`, `map-order`, `neutral`, `city-mode`, `city-mode-change`, `broken-motion`, `yield-rise`, `blow`, `killed`, `move`, `fog`, `map`, `archipelago`, `units-count`, and every spec that plays a unit card through the press.
