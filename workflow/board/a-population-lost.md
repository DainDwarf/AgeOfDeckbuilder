# A population lost

**Line:** **A population lost** — a population taken from a city shows on the map, whatever takes it but a unit card: the badge dips to half its size and comes back reading its new number, and a flourish plays with the dip, the badge's own shape and the city's building turned red, the red the resource bar's reading stands on for a population about to be taken, and population's glyph leaving the tile in that red behind a minus sign; several taken together each play their own; the neutral's city in sight plays it without the glyph; the play-out waits for each dip and never for the flourish, but for a city's last population, whose flourish holds the ending or the neutral's city leaving; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a hazard striking as the turn ends show the badge at rest on its old number, then smaller than it stands and reading its new number with the flourish standing, then at rest with the flourish still standing, then no flourish and the chronicle the turn's outcome, and sees a city's last population taken leave no ending raised while the red plays and the ending raised once it has.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, **A city growing shows it on its badge**: its last sentence, "Only a population arriving plays it: a population taken swaps the number at once.", becomes "Only a population arriving plays it."

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph after it:

> **A city losing a population shows it on its badge**: as a population is taken from the player's city, whatever takes it, the city's badge dips and comes back, reading its new number from the start, and a flourish plays with the dip ([`LOOK.md`](LOOK.md)): the badge turned red, the city's building turned red, and population's glyph leaving the tile behind a minus sign, rising as a tile's yield rises. Populations taken together each play their own, one after another, a beat apart, whatever the rules do between two of them. The neutral's city in sight plays it on its badge and its building, no glyph leaving. The play-out waits for each dip, and never for the flourish, which keeps the rules of a city growing's. A city's last population taken is a moment a chronicle meets once: the play-out holds for the flourish's red, so the ending rises, or the neutral's city leaves its tile, only once the red has played, the glyph finishing its rise over what comes. The map does not move for it; where the map draws no badge on the city's tile none of it plays and nothing is held; and a play-out let go of takes it down, the badge standing on its number. One population taken plays none of it: the one a unit card turns into its unit, which swaps the number at once.

`docs/LOOK.md`, a new paragraph after **A city growing.**:

> **A city losing a population.** The badge dips about its own middle and comes back, a city growing's swell turned over: as much smaller as that one is larger, and as long. Its own shape is turned red as a growth lights it, its number staying in its ink over the red, and the city's building is turned red as a growth lights it, under the city's bars and its badge. The red is the one the resource bar's reading stands on for a population about to be taken, whoever's city it is, and it is drawn over what it covers, where added as light it would turn orange on the badge. No ring opens. Population's glyph leaves over the tile's middle as a yield's glyph rises, in that red, a minus sign before it in the same red over the glyphs' dark outline, the two centred together on the tile's middle. The red lasts as long as a growth's lights and plays as strong, and the glyph's rise lasts as a yield's.

`docs/LOOK.md`, **The map's order.**: "the light a city growing lays on its building;" becomes "the light a city growing lays on its building and the red a city losing a population lays on it;", and "of a city growing, of an attack and of a unit killed" becomes "of a city growing, of a city losing a population, of an attack and of a unit killed".

One new player-facing string, a text-table entry beside `aim.yield`'s plus sign: the minus sign the glyph leaves behind, `−` (U+2212). No log line changes: a strike's, an answer's and the income's lines stay as they are.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_: the new paragraph, the growth's last sentence), `docs/LOOK.md` (the new paragraph, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/4mL3e456aCpp5TcceBkPPh; its source is `.playwright/lost-flourish/page.src.html`, which opens on the picked set, `STAR` in it; `node .playwright/lost-flourish/look.cjs <looks>.json` shoots it at any moment, `?tab=strike|answer|four|last|unit|neutral&t=<ms>&view=close`, and `frames.cjs` lays such shots out as one sheet cut about the city; its frames are the reference but for what the reconcile turned, named below). Every length is at the designed speed and follows the Animation speed set.

- **What plays it.** Every change that takes a city's population down by one, the player's city's or the neutral's, where the map draws that city's badge standing on its tile and the tile is in sight on the chronicle the change leaves, but a unit card's: a strike's, an answer's, and a cost the stock cannot cover, at a strike as at the income.
- **The dip**: the badge, its disc or pill and its number together, about the badge's own middle, to one in `GROW_SWELL.to` of its size and back over the swell's length, 130 ms each way, eased as the swell is; it reads the new number from the start of the dip. The bars do not dip: they stand at once on what the change leaves, as today.
- **The flourish**, started with the dip, 700 ms (`FLOURISH`) at the flourish's strength:
  - **the badge turned red**: the badge's own shape filled with the red and drawn over the badge, not added, at the strength `builtLightAt` answers, scaled with the badge as it dips; the number stays in its ink over the red.
  - **the building turned red**: a copy of each of the city's building's paintings filled whole with the red and drawn over it, not added, `builtLightAt` as it is; it stands where the growth's light on the building stands, just under the city's bars and badge, over the units.
  - **the glyph**: population's glyph over the tile's middle rising exactly as one glyph of a yield's rise does, its size, its lift, its 1200 ms and its fade, the glyph filled with the red over its dark outline, a minus sign before it in the game's bold, in the red over the same dark outline, the pair centred on the tile's middle; the player's city only.
  - no ring and no flare.
- **The colour**: `LOOK.takenPastNothing`, for either city. No colour is added to the look; the name's own sentence in `src/ui/look.ts` comes to say what it now colours.
- **Several taken in a row** from one city in one group each play the whole of it, starts 400 ms apart (`ARRIVALS_APART`): a loss followed in its group by another of that city, whatever stands between the two, holds 400 ms from its dip's start, the last its dip's 260. Their flourishes and glyphs overlap, each its own.
- **A city's last population**: the play-out holds for the flourish's length, 700 ms, from the dip's start, in place of the dip's 260; the glyph's last 500 ms finish over what comes. So the player's ending rises once the red has played, and the neutral's city leaves its tile then, as today from there on.
- **What the play-out waits for**: each dip, the 400 ms between losses and the last population's 700; never the red or the glyph otherwise. A strike that takes one adds 260 ms to today's end of turn; Bad air's four at turn 31 add 1460 ms.
- **How it lives**, as a city growing's flourish: the map does not move for it and no pan holds it, off the screen it plays unseen, whatever the map draws again meanwhile the red and the glyph play on, the number's copy over the red goes for good once the badge leaves its tile or reads another number, and what takes the flourishes down takes it down, the badge at rest on its number.

Corner cases decided here:

- **A population coming off its tile first**, nobody being idle: drawn at once, as today.
- **The badge losing a digit**, ten to nine: it dips as the shape its new number wears.
- **The player's last**: the badge reads 0 under the red.
- **A unit on the city's tile**: the building's red passes over it, the bars and the badge stay over both.
- **City mode, and the readings flying home after it**: the map draws no badge on the tile, so none of it plays and nothing is held, the last population's hold included; the ending rises as today.
- **The neutral's city charted and in fog, or uncharted**: nothing plays and nothing is held, the last population's included.
- **Two strikes in a row each taking one**: two groups, so each its own, the second starting once the first's dip has come back.
- **A loss and a growth on one turn**, the income's cost then the growth: each plays its own, the growth's order as it stands.
- **A cost not covered that takes several**: as several taken in a row.

Out: the population a unit card turns into its unit, the player's or the neutral's, which swaps the number at once as today and is the next line on the board; the log's lines and the resource bar's reading; any motion of the bars; a ring, bits thrown out, smoke, the badge swelling, the glyph falling or thrown out, a count in the minus sign's place, the heart's red and the enemies' red, the red added as light, one flourish for several, the ending rising over the flourish (all on the page, none picked); any pan.

What the reconcile chose:

- **The dip** and the growth's swell are one motion played two ways, the direction what differs.
- **The badge's red** goes through the growth's light on the badge, its shape, its curve and its strength (the page laid it a fifth stronger, a number of the page's, not a pick); it differs by being drawn over where the light is added, and by its colour, the same whoever's city, where the growth's follows the city.
- **The building's red** goes through the growth's light on the building as it is, its place under the bars and the badge included, drawn over where the light is added.
- **The glyph leaving** goes through a yield's rise as the growth's glyph does, and differs by its red and its minus sign; the sign is set as the plus sign of an aimed card's plate is, in the game's bold, where the page drew a bar (4.4 units wide by 2 tall against the glyph's 14, 0.6 of a unit between the two).
- **The red** is the resource bar's pill's, one colour for a population about to be taken and a population taken.
- **The 400 ms between losses** is the arrivals' rule, read as the next loss of that city in the same group whatever stands between.
- **The last population's hold** is the rule of a moment a chronicle meets once, as the settle and war declared hold, held for the red and not for the glyph.
- **The neutral's last population** holds its city as the player's holds the ending.

**Traps:**

- **A population fewer plays nothing today**: `case 'population'` in `src/ui/map-motion.ts` hands every such change to `cityGrown`, and `arrivedIn` (`src/ui/grow-flourish.ts`) answers for one more alone, so the scene renders a loss at once. `src/ui/grow-flourish.test.ts` holds "a population taken is no arrival".
- **A unit card's population is the same change.** `populationTaken` (`src/rules/city.ts`) is called by the strikes and the answers of `src/content/stone.ts`, by `shocked` for each stock not covered (the change then carries `uncovered`), and by both unit plays of `src/rules/cards.ts`, where the unit's entering follows it in the same play, the neutral's unit card among them. What tells the unit card's apart is that entering, straight after in its group; the map's motion is handed the stage ahead.
- **With nobody idle a tile is unassigned first**: `populationTaken` lays an `assigned` change before the `population` one, so in an answer that takes several the losses are every other stage, and `arrivalHold`, which reads the stage straight after, would hold 260 ms where 400 is picked.
- **The last population.** The player's `population` change is followed by `fall`'s `ended` change, on which `src/ui/overlay.ts` raises the ending (`play`, the first stage whose chronicle holds an ending); the neutral's by a `retiled` change taking its building off, then `neutral-fallen`. `playStages` (`src/ui/chronicle-scene.ts`) awaits each stage's parts before the next, so the hold is the map's on the `population` stage.
- **The growth's marks are pooled and added**: `growFlourishMark` sets `ADD` on its flare, its ring and its pill, and `builtLightsIn` on the building's copies (`src/ui/map-flourish.ts`); a mark played red and drawn over must not hand its blend, its colour or its fill on to the growth's next play, nor take the growth's.
- **A fill is not a tint**: a tint multiplies a painting's own colours, and the red is the building's shape filled whole; `docs/PHASER.md` is read for it.
- **A yield's rise draws each glyph in its own colour** through `showYieldRise`, on glyph textures that carry colour and outline together (`src/ui/glyphs.ts`); the leaving glyph is another colour over the same outline, with a text before it.
- **The fold after the growth** (`be1f35d6`): `e2e/map-order.spec.ts` lists the map's groups in order, so a group added to the map is added there; and a flourish's copy of the number hides for good the moment the badge leaves its tile, city mode's flight included.
- **Specs that take a population**: `bad-air`, `fall`, `ending`, `population-badge`, `end-of-turn-reading`, `predators`, `strangers`, `neutral`; one that reads the badge or waits for the ending inside a play-out would now meet the dip or the hold, and is read before the proof is written.
- `docs/PHASER.md`, _Layers, Containers and Groups_: a Layer sorts by depth only when a sort is queued. _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the dip and the flourish standing, so it opens on the designed speed under an installed, held clock, as `e2e/grown.spec.ts` does. `.playwright/lost-flourish/zz-lost-shoot.spec.ts` shows one way to each chronicle (the builder's village on seed 5, turn 31, a Cold night added to its hand; a Nomadic hearth of one population on turn 2 holding a Hunger it cannot feed; Departure and Bad air dealt) and what a real press measures on them: the strike's swap 704 ms after End turn, an answer's in the frame of the press, the ending starting to rise with the last population's swap.

**Plan:**

1. The loss's shape as pure functions beside the growth's, held by their unit tests: which change is a loss that plays, the unit card's not; the dip at a moment as the swell turned over; how long a loss holds, for the next of its city in its group, for its dip, for a last population.
2. The map's marks: the badge's shape and the building's copies drawn over in a colour as well as added, the leaving glyph in the red behind its sign, each where the growth's stands in the map's order.
3. The map's motion: a loss's dip with its flourish and its glyph, losses in a row, either city, the last population's hold, and the take-down with the other flourishes.
4. The text table's minus sign and the look's sentence for the red.
5. The pages' sentences, as the Spec writes them.
6. The proof spec.

Estimated at 250 to 350 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/lost.spec.ts -x`, a new spec of two tests, on the designed speed under a held clock. A chronicle whose player's city holds a hazard it cannot pay as its turn ends, End turn pressed: until the strike, the badge at rest reading its old number and no loss flourish standing; part way into the dip, the badge smaller than it stands and reading its new number, and the loss's flourish standing on the city's tile, the badge's red, the building's red and the leaving glyph with its minus sign showing; once the dip's length has passed, the badge at rest and the flourish still standing; once the glyph's rise has passed, no flourish standing, and the chronicle the turn's outcome. A chronicle whose player's city of one population is struck the same: part way into the flourish, the badge reading 0 and no ending raised; once the flourish's length has passed, the ending raised.
- CI's on the push, never run locally: `grown`, `map-order`, `bad-air`, `fall`, `ending`, `population-badge`, `end-of-turn-reading`, `predators`, `strangers`, `neutral`, `city-mode`, `city-mode-change`, `broken-motion`, `yield-rise`, `settled`, `killed`, `log`, `fog`, `map`, and every spec that ends a turn through the press.
