# The city grows

**Line:** **The city grows** — a population arriving in a city shows on the map: once the resource bar's readings have ticked, the food bar drains by what a growth spends, then the badge swells and settles reading its new number, and a flourish plays with the swell, the badge's own shape lit in the city's colour, a ring of light opening round it, the city's building lit and population's glyph rising over the tile; a population arriving by a card or an answer plays the same without the drain, several arriving together each their own; the neutral's city in sight plays it without the glyph; the play-out waits for the drain and each swell and never for the flourish; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a growth played through End turn show the badge at rest on its old number with the food bar full, then the bar part drained and the badge unmoved, then the badge larger than it stands and reading its new number with the flourish standing, then the badge at rest with the flourish still standing, then no flourish and the chronicle the turn's outcome.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph after **The city settled is stamped onto its tile**:

> **A city growing shows it on its badge**: as the player's city grows, once the resource bar's readings have ticked, the food bar on the map drains by what the growth spends, then the city's badge swells and settles, reading its new number from the start, and a flourish plays with the swell ([`LOOK.md`](LOOK.md)): the badge lit, a ring of light opening round it, the city's building lit, and population's glyph rising over the tile as a tile's yield rises. A population arriving by any other way plays the same but for the drain, no food being spent, and populations arriving together each play their own, one after another, a beat apart. The neutral's city in sight plays it on its badge and its building, no glyph rising. The play-out waits for the drain and for each swell, and never for the flourish, which keeps the rules of a tile entering a border's but holds no selection's rim. The map does not move for it; where the map draws no badge on the city's tile, in city mode as while the readings fly home, none of it plays; and a play-out let go of takes it down, the badge standing on its number. Only a population arriving plays it: a population taken swaps the number at once.

`docs/LOOK.md`, a new paragraph after **The city settled.**:

> **A city growing.** The badge swells about its own middle and settles, as a unit attacked swells, larger and slower. Its own shape is lit in the city's colour as a building built's shape is lit, its number staying in its ink over the light, and a ring of light opens round it with a flare under it, the ring war's glyph is stamped with on the map, in that colour: the civilization's for the player's city and, for the neutral's, the light tone of its colour a log line's ring wears, its border's own being too dark to light anything. The city's building is lit as a building built is, in that pale light and with no dust, and this light alone stands under the city's bars and its badge, which are what is being read. Population's glyph rises over the tile's middle as a yield's glyph does, alone. The food bar drains from its right end, eased, to what the growth leaves. The lights are added to what they pass over, last as long as a tile entering a border's and play as strong, and the glyph's rise lasts as a yield's.

`docs/LOOK.md`, **The map's order.**: after "the units, each with its faction's sign, its badge and its health bar;" comes "the light a city growing lays on its building;", and "the flourishes of a tile entering a border, of a building built, of an attack and of a unit killed" becomes "the flourishes of a tile entering a border, of a building built, of a city growing, of an attack and of a unit killed".

No new player-facing sentence, no log line: the growth's log line stays as it is.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_, the new paragraph), `docs/LOOK.md` (the new paragraph, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/HCrJ8yap8cD3AvZRRVuDcr; its source is `.playwright/grow-flourish/page.src.html`, which opens on the picked set, `STAR` in it; `node .playwright/grow-flourish/look.cjs <looks>.json` shoots it at any moment, `?tab=village|hearth|ten|two|neutral&t=<ms>&view=close`, and `frames.cjs` lays such shots out as one sheet cut about the city; its frames are the reference but for the three numbers the reconcile turned, named below). Every length is at the designed speed and follows the Animation speed set.

- **What plays it.** Every change that takes a city's population up by one, the player's city's or the neutral's, where the map draws that city's badge standing on its tile and the tile is in sight on the chronicle the change leaves. At a growth it is the arrival inside the growth; a card's or an answer's arrival plays it as it lands.
- **The order at a growth.** The resource bar's tick stays as it is, 400 ms for the whole growth phase, both cities' growths being one group. Then, for each city that grows, in the rules' order: its drain, then its swell. So the neutral's swell, in sight, comes after the player's.
- **The drain**, the player's city only, the neutral's wearing no bars: over 260 ms the food bar goes from what it held to what the spending leaves, its filled part shortening from its right end, eased as `EASE`. The culture bar holds. The bar then stands on what each change leaves, so it shifts by the new threshold as the population arrives, under a pixel. An arrival that spends no food plays no drain.
- **The swell**: the badge, its disc or pill and its number together, about the badge's own middle, to 2 times its size and back over 260 ms, 130 ms each way, eased as a unit attacked's swell is; it reads the new number from the start of the swell. The bars do not swell.
- **The flourish**, started with the swell, 700 ms (`FLOURISH`) at the flourish's strength:
  - **the badge lit**: the badge's own shape filled with the colour and added as light, at the strength `builtLightAt` answers, scaled with the badge as it swells; the number stays in its ink over the light.
  - **the ring**: the ring and the flare `stampAt` answers on `MAP_STAMP`'s sizes, as they are, centred on the badge's middle, in the colour, round whatever the badge's width; no glyph is stamped.
  - **the building lit**: a copy of each of the city's building's paintings in the build's pale light (`LOOK.builtLight`), as a building built is lit, `builtLightAt` as it is, with no dust; it stands just under the city's bars and badge in the map's order, over the units.
  - **the glyph**: population's glyph rising over the tile's middle exactly as one glyph of a yield's rise does, its size, its lift, its 1200 ms and its fade; the player's city only.
- **The colour**: `LOOK.civilization` for the player's city; `LOOK.logRing.neutral` for the neutral's. No colour is added to the look.
- **Several arriving in a row** to one city each play the whole of it, starts 400 ms apart: an arrival followed by another to that city holds 400 ms from its swell's start, the last its swell's 260. Their flourishes and glyphs overlap, each its own.
- **What the play-out waits for**: the tick as today, each drain and each swell, and the 400 ms between arrivals; never a light, the ring or the glyph, which finish over what plays next. On a turn the player's city grows that is 920 ms where it is 400 today.
- **How it lives**, as a tile entering a border's flourish: the map does not move for it and no pan holds it, off the screen it plays unseen, whatever the map draws again meanwhile the lights and the glyph play on, and what takes the flourishes down takes it down, the badge at rest on its number and the bar on its stock.

Corner cases decided here:

- **A two-digit badge** swells as a pill about its own middle; the ring stays round.
- **A unit on the city's tile**: the building's light passes over it, the bars and the badge stay over both.
- **City mode, and the readings flying home after it**: the map draws no badge on the tile, so none of it plays, the building's light and the glyph included; the panel's readings take their numbers as today.
- **The neutral's city charted and in fog, or uncharted**: nothing plays, the badge reading what was last seen, as today.
- **Both cities growing on one turn**: the player's drain and swell, then the neutral's swell where in sight.
- **A growth with the city's own tile's yield still rising** from that turn's income: the two rises are each their own.

Out: a population taken, by a strike, an answer, a cost the stock cannot cover or a unit card, which swaps the number at once as today and is two lines of its own on the board (the page's two last tabs are theirs, nothing of them settled); the resource bar's tick and the log's line; the culture bar; the bars swelling; the number rolling, the badge stamped, glints round the badge, sparks rising, the pale light or population's pink for the badge's light (all on the page, none picked); any pan.

What the reconcile chose:

- **The swell** and a unit attacked's are one motion, each on its own numbers: how large, how long.
- **The building's light** goes through a building built's as it is, without its dust, and differs by its place alone: under the city's bars and badge, where the page's first serve had it over them.
- **The badge's light** goes through that same light's strength and curve, in the city's colour; the page plays it a fifth stronger, a number of the page's, not a pick.
- **The ring** goes through the map's stamp as it is; the page's opens a little less far, with a smaller flare, and widens with a two-digit badge, none of which is kept.
- **The glyph's rise** goes through a yield's rise as it is, with population's glyph.
- **The drain** is new: no bar on the map moves over time today.
- **The 400 ms between arrivals** stays apart from the income's gap between two tiles' yields, a pick.
- **The neutral's colour** is the light tone a log line's ring wears and not its border's, in which the ring is lost on sand (shot both ways, `?tab=neutral&nl=2b4f7a`).

**Traps:**

- **The map plays nothing for these changes today**: `'population'` and the `grow` group fall through in `src/ui/map-motion.ts`, and a `stock` change with no tile raises no yield. The resource bar claims every stage of a `grow` group and ticks at the group (`src/ui/resource-bar.ts`), answering its inner stages with a settled promise; the map's motions on those inner stages therefore come after the tick with no wiring between the two parts, and `playStages` (`src/ui/chronicle-scene.ts`) awaits them.
- **The spending is told from any other stock change by its place**: a `stock` change inside a `grow` group, of a city whose bars the map draws. Outside a `grow` group a stock change drains nothing.
- **`changed` is handed the stage ahead** (`ahead`), which is how an arrival knows another follows it to the same city.
- **A render meanwhile takes pooled marks back** (`stamp` in `map-motion.ts` guards its counter with `flight`); the badge mid-swell and the bar mid-drain meet the same, and each must end at rest whatever interrupts it.
- **`view.cityScaled`** scales the player's city's badge and bars together, for the settle; the swell is the badge alone, and the neutral's badge has no such door today.
- **The bars' faded part**, what ending the turn would add, is drawn by the reckoning (`reckons` in `chronicle-scene.ts`, `cityBarOf` in `src/ui/city-bar.ts`, `asThresholdBar` in `src/ui/map-marks.ts`): the drain moves the stock's part and shows no faded part the play-out does not show today. `CITY_BAR` in `src/ui/map-own-marks.ts` is not exported.
- **`showBuiltFlourish` throws the dust with the light** and stands in the flourishes' group, over the bars; the growth's building light is the light alone at another place in the map's order, which `docs/LOOK.md`'s order is changed to say.
- **A yield's rise is made of resources** (`YieldRise.owed`, `showYieldRise`); population is none; its glyph is the `population` glyph of `src/ui/glyphs.ts`, in `LOOK.population`.
- **The badge's objects**: `population-<key>` (the disc or pill, a Graphics), `population-<key>-number` (the Text), `city-bar-food-<key>`, in the `city-badges` group (`showCityBadge`, `showCityBar` in `map-own-marks.ts`, `paintCityBadges` in `src/ui/map.ts`).
- **`staged` and `heldThen` pan to their tiles**; this plays with no pan.
- **`e2e/population-badge.spec.ts`, `strangers.spec.ts` and `end-of-turn-reading.spec.ts`** read the badge or the bars; one that reads them inside a play-out would now catch them moving, and is read before the proof is written.
- `docs/PHASER.md`, _Layers, Containers and Groups_: a Layer sorts by depth only when a sort is queued. _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the drain, the swell and the flourish standing, so it opens on the designed speed under an installed, held clock, as `e2e/killed.spec.ts` does. `.playwright/grow-flourish/zz-grow-shoot.spec.ts` shows one way to a chronicle about to grow and what a real End turn press measures on it: the growth's tick starting 976 ms after the press on the builder's village, seed 5, turn 30.

**Plan:**

1. The growth's shape as pure functions beside the other flourishes', held by their unit tests: the swell at a moment, the drain at a moment, the ring through the map's stamp, the lights through a building built's, and which arrival holds for the next.
2. The map's doors: the badge of either city scaled about its middle and repainted on a number, the player's food bar drawn at a share between two stocks, the growth's marks made where they stand in the map's order, the building's light under the bars and the rest with the flourishes.
3. The map's motion: the spending's drain, the arrival's swell with its flourish and its glyph, arrivals in a row, both cities, and the take-down with the other flourishes.
4. The pages' sentences, as the Spec writes them.
5. The proof spec.

Estimated at 400 to 550 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/grown.spec.ts -x`, a new spec. On the designed speed, under a held clock, a chronicle whose player's city grows as its turn ends, End turn pressed: until the resource bar's tick has ended, the badge at rest reading its old number, the food bar as it stood and no growth flourish standing; part way into the drain, the food bar's filled part shorter than it stood and longer than the growth leaves it, the badge still at rest on its old number; part way into the swell, the badge larger than it stands and reading its new number, the food bar on what the growth leaves, and the growth's flourish standing on the city's tile, its ring, the badge's light, the building's light and population's glyph showing; once the swell's length has passed, the badge at rest and the flourish still standing; once the glyph's rise has passed, no flourish standing, and the chronicle the turn's outcome.
- CI's on the push, never run locally: `population-badge`, `strangers`, `end-of-turn-reading`, `settled`, `yield-rise`, `killed`, `blow`, `map-order`, `city-mode`, `city-mode-change`, `broken-motion`, `turn-banner`, `neutral`, `log`, `fog`, `map`, and every spec that ends a turn through the press.
