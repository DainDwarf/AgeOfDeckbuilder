# A capture

**Line:** **A capture** — a capture in sight is marked on its tile, whoever captures: as what is captured starts to leave, the capture's flag is stamped over the tile in the capturer's colour with a ring of light opening round it, a build's dust is thrown out from the foot of what is captured and glints rise off the tile; what is captured leaves as any building does today, the border that goes with it fading out as a border giving way does; the reward's window rises once the flourish has ended, and so does the ending where the player's city is captured, the flourish playing there on the city standing; a capture that opens nothing holds nothing; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a camp the player captures as the turn ends stand whole with no flourish, then smaller than it stands under the flag with no window, then gone with its border fading, the flag still standing and no window, then the reward's window standing and no flourish.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph after **A unit killed is marked where it stood**:

> **A capture is marked on its tile**: as a site, a camp or a city is captured in sight, whoever captures it, a flourish plays on the tile as what is captured starts to leave it ([`LOOK.md`](LOOK.md)): the capture's flag stamped over the tile, a ring of light opening round the flag, dust thrown out from the foot of what is captured, and glints rising off the tile. What is captured leaves as any building leaves its tile, a captured city's bars and its badge leaving with it as a tile's marks leave, and the border that goes with it fades out as a border giving way does, nothing waiting for it. The neutral's city captured by the enemies plays it as the city leaves, the camp built in its place stamped after as any building built is. The player's city captured plays it on the city standing, nothing leaving. What a capture opens waits for the flourish: the play-out holds until it has ended, and the reward's window rises then, or the ending. A capture that opens nothing holds nothing, its flourish finishing over what plays next as a unit killed's does. The map moves to hold the tile before any of it, as for any change of a tile; the flourish selects nothing, and a play-out let go of takes it down, what the capture opens standing at once. A capture out of sight plays nothing and holds nothing.

`docs/CHRONICLE-SCREEN.md`, _Motion_, **A flourish never slows the turn**: its last sentence, "A moment a chronicle meets once holds the play-out for its whole flourish, and the turn's banner holds it ahead of a window the turn opens.", becomes "A moment a chronicle meets once holds the play-out for its whole flourish, the turn's banner holds it ahead of a window the turn opens, and a capture's flourish holds it ahead of what the capture opens."

`docs/LOOK.md`, a new paragraph after **A unit killed.**:

> **A capture.** The flag a unit prepared to capture wears on its badge is stamped over the tile as war's glyph is stamped on a unit, its ring of light opening round it over its flare: narrower than war's glyph and standing higher over the tile's middle, so its foot clears the unit that captures; drawn in the capturer's colour over the glyphs' dark outline, as a unit killed's skull is drawn in white, landing from larger than it stands and fading as the flourish ends. The ring and the flare are light in that colour, added to what they pass over. The capturer's colour is a city growing's for the player and for the neutral, and for the enemies the light war declared stamps with. Under them a build's dust is thrown out from the foot of what is captured, in its puffs and its earth pale, spreading low as a build's does; and glints rise off the tile, the stars a claimed tile's edge glints with, smaller, scattered over the tile, each rising in its turn and going out, light in the capturer's colour. The flourish lasts as long as a tile entering a border's and plays as strong, stands where that one stands, the flag over the glints, the glints over the ring and the ring over the dust, and is gone once it has played.

`docs/LOOK.md`, **The map's order.**: "of a unit made of a population, of an attack and of a unit killed" becomes "of a unit made of a population, of an attack, of a unit killed and of a capture".

No player-facing string is added or changed: the log's lines, the reward's window and the ending read as they do.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_: the new paragraph, the rule's last sentence), `docs/LOOK.md` (the new paragraph, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/84gPn8j76wWdqpSs6UA2w9; its source is `.playwright/capture-flourish/page.src.html`, which opens on the picked set, `PICKED` in it; `node .playwright/capture-flourish/frames.cjs <name> "<query>" "<t,t,...>" wide` lays frozen frames of it out as `look-<name>.jpg`, the query `tab=site|camp|city|neutral|enemies|defeat&view=close`, each `t` in ms from the moment the thing starts to leave; `look-picked-site.jpg`, `look-picked-camp.jpg`, `look-picked-city.jpg`, `look-picked-enemies.jpg` and `look-picked-defeat.jpg` beside it are the reference frames). Every length is at the designed speed and follows the Animation speed set.

- **What plays it.** Every capture on a tile in sight: the player's of a site, a camp or the neutral's city; the neutral's of a site or a camp; the enemies' of the neutral's city; the enemies' of the player's city, which is the defeat.
- **When it starts**: with the motion that takes the building off its tile, after the pan that holds the tile. For the player's city, nothing leaving, as the capture lands.
- **The flag**: the glyph `capture`, 0.50 of a tile wide once landed, its middle 0.20 of a tile above the tile's middle, the capturer's colour over the glyphs' dark outline, drawn over what it passes over. Stamped as a unit killed's skull is: `stampedGlyphAt` on `MAP_STAMP`, over `FLOURISH.length`.
- **The ring and its flare**: a city growing's as they are, `stampAt` on `MAP_STAMP.sizes`, about the flag's middle, in the capturer's colour, added.
- **The capturer's colour**: `LOOK.civilization` for the player, `LOOK.logRing.neutral` for the neutral, `LOOK.warLight` for the enemies.
- **The dust**: a build's as it is, its puffs, its earth pale, its spread and its strength, thrown out from the foot of the building captured as a build's is from the foot of what it stamps, started with the flourish and not late as a build's is. No shape is lit.
- **The glints**: nine, each one of `GLINT_FILES`, the second for every third and the first for the others, tinted the capturer's colour and added. With `t` the flourish's share and `i` the glint's number from 0, `local = (t − 0.3 × scatter(i + 50)) / 0.7`; the glint stands `(scatter(i + 11) − 0.5) × 0.8` of a tile across from the tile's middle and `(scatter(i + 23) − 0.5) × 0.6` of a tile down from it, lifted by `0.55 × easedOut(local)` of a tile; it is `0.2 + 0.22 × scatter(i + 5)` of a tile wide, at `FLOURISH.strength × bell(local, 0.2)`, turned `0.4 × scatter(i + 3)`. `PLAY.sparks` in the page's source is the reference.
- **Their order**, from under: the dust, the ring with its flare, the glints, the flag. All of it stands with the flourishes in the map's order, over the units and a city's bars and badge.
- **What is captured leaves as today**: its marks shrinking over 250 ms, the painting changing over 400 where the ground under it changes. A captured city's bars and badge shrink with its building as marks leaving do, where today they stand until the building has gone and vanish.
- **The border that goes with it** (a camp's, the neutral's city's whole border): fades out from the start of the leaving as a border giving way fades, nothing fading in, nothing waiting for it. A border a capture brings, the camp's the enemies build, comes as today.
- **The enemies' capture of the neutral's city**: the flourish as the city starts to leave, in the enemies' colour; the camp is then stamped as today, under its own dust and light.
- **The player's city captured**: the flourish on the city's tile in the enemies' colour, its dust from the foot of the city's building, nothing leaving; the map moves to hold the city's tile first, as for any capture.
- **The hold**: the reward's window rises once the flourish has ended, 700 ms after it started, and stands 333 ms later: 1033 ms against 583 today for a camp (measured on a real End turn: 240 ms to leave, the window standing 336 later), against 733 for a site whose forest closes over its clearing (measured 384 and 336). The ending starts to rise 700 ms later than today, which starts as the enemy phase ends and stands 1170 ms later. A capture that opens nothing, the neutral's and the enemies' of the neutral's city, holds nothing beyond the leaving, as today.
- **How it lives**, as a unit killed's flourish: whatever the map draws again meanwhile it plays on, a unit coming onto the tile among it; what takes the rises and the flourishes down takes it down, and what the capture opens then stands at once.

Corner cases decided here:

- **Two captures as one turn ends**: each plays its own flourish as its stage comes; a window about to rise waits for every capture's flourish started before it; a capture played once a window stands plays under the window, as its leaving does today.
- **A capture out of sight** (the neutral's, far off): nothing plays; the map keeps what it last saw, as today.
- **A capture in sight, off the screen**: the map moves to hold the tile, as today for the tile's change.
- **The tile captured stays selected or not as today**: the flourish holds no selection's rim.
- **A chronicle opened on a deal waiting or ended**: nothing plays.
- **A building leaving any other way** (one built over, the neutral's city after its last population is killed) plays none of it.

Out: the thing fading where it stands, sinking to its foot or growing as it fades, its own shape lit, the tile lit as a tile entering a border, the capturing unit swelling, the build's pale light or white on the flag, the flourish starting once the thing has gone, the window rising over the flourish (all on the page, none picked); a banner for the neutral's city captured; how the ending itself rises, which is Victory and defeat's; the reward's window, the log's lines; a pillage, which captures nothing.

What the reconcile chose:

- **The flag with its ring** and war's stamp on the map become one stamp, told its glyph, its colour, its width, how high it stands and whether it is light or drawn over; war's keeps its own numbers (0.60 wide, 0.04 above, red light added).
- **The capturer's colour** goes through a city growing's, which gains the enemies': war's light, the red their log line's ring wears.
- **The dust** goes through a build's as it is.
- **The glints** stay apart from a claimed tile's: the same stars, about half as large, scattered and rising where those spark in place along the edge.
- **The leaving** is any building's, as it is: the user struck the fade picked on the page, "Use the same way any building leaves, disregard my pick".
- **The border fading out** goes through a border giving way's rule: as long, eased the same, waited on by nothing.
- **The hold** is the one the turn's banner puts ahead of a window, a third case of the rule.
- **The frame's move** and **the take-down** are today's.

**Traps:**

- **Today the `capture` group plays nothing of its own** (`grouped`, `src/ui/map-motion.ts`): its `retiled` change plays as any tile's (`tileChanged`, then `between`: the marks going shrink over 250 ms, the painting crossfades, then `touchDown` renders the map), and `dealt`, `neutral-fallen` and `camp-joined` play nothing. The group carries its tile and no capturer: the capturer is the unit standing on that tile.
- **Three shapes of capture in the rules** (`src/rules/chronicle.ts`): the player's is a `capture` group of the `retiled` and a `dealt`; the neutral's a `capture` group of the `retiled` alone; the enemies' of the neutral's city (`capturedByTheEnemies`) a `capture` group whose `retiled` is the camp built over the city, one change of the tile that takes the city off and stamps the camp, then `camp-joined` and the prepare. The player's city captured is no group: it is the `ended` change `fall(…, 'capture')` raises in `preparesLanded`, read by `ending.cause`.
- **The window's hold already exists**: `playStages` (`src/ui/chronicle-scene.ts`) awaits every promise its `holding` starters answered before a stage `raisesWindow` answers for, which the overlay does for the change that first leaves a deal waiting (`src/ui/overlay.ts`); the deal's window is raised by the render of that leaf, in the middle of the play-out. A second `dealt` with a deal already waiting raises nothing.
- **The ending has no such hold**: the overlay raises the ending in its `play` of the `ended` stage, in the same pass the map plays that stage in. The flourish and its hold have to stand ahead of that, or the ending rises under the flag. A city's last population holds the ending from the map's own `population` stage, a stage earlier (`takenHold`, `src/ui/grow-flourish.ts`); the capture has no stage of its own before `ended`.
- **A flourish's tween is never a waited one** (`flourished`, `src/ui/map-motion.ts`, says why): the hold waits on the flourish's end as `enteringLit` hands a border flourish's end out, and a play-out let go of must leave no promise waiting.
- **The dust's foot is a build's reading** (`Built.foot`, handed to `showBuiltFlourish` in `src/ui/map-flourish.ts`) of what a change brings; here it is read of the building the change takes away, before its marks go, and of the city's own building where nothing leaves.
- **`warStampMark` (`src/ui/war-stamps.ts`) is made with the Hostile glyph and `LOOK.warLight`**; `drawStampLight` already takes its colour, and `growColourOf` (`src/ui/map-flourish.ts`) answers for a city's two factions only. The glyph `capture` is in `src/ui/glyphs.ts`, the one a prepared unit's badge wears.
- **A captured city's bars and badge are not among the marks `between` shrinks today**: they stand until `touchDown` renders the map without them.
- **The border is painted whole by the render** and gives way only through `view.borderTakes` (`takenIntoBorder`): a border fading out with nothing taken is new to it, and the render `touchDown` makes must not snap it away.
- **Pooled marks keep what the last play set**: a mark taken from the spares sets its own tint, blend, size, turn and strength each play. `takeDownRisesAndFlourishes` completes what is in `flourishesPlaying`.
- **`e2e/map-order.spec.ts` lists the map's groups in order**: a group added to the map is added there.
- **Specs that capture on the designed speed** now meet the hold before the window or the ending: the specs that call `onDesignedSpeed` are searched for a capture before the proof is written, `e2e/ending.spec.ts` first.
- `docs/PHASER.md`, _Layers, Containers and Groups_: a Layer sorts by depth only when a sort is queued. _Time and tweens_: `killTweensOf` destroys a tween where it stands, announcing nothing. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the leaving and the flourish standing, so it opens on the designed speed under an installed, held clock, as `e2e/killed.spec.ts` does. `.playwright/capture-flourish/zz-capture-shoot.spec.ts` shows one way to each chronicle through the rules: the builder's Stone Age town on seed 5 at turn 38 with a camp built three tiles off and a warrior entered on it; a Nomadic chronicle on seed 5 at turn 14 with a scout entered on the map's own site; a warrior entered on the neutral's city with relations hostile; the neutral's warrior on a camp with a scout of the player's beside; an enemy prepared on the neutral's city; an enemy prepared on the player's city.

**Plan:**

1. The look's shape as pure functions beside the other flourishes', held by their unit tests: the capturer's colour for each faction, the flag at a moment of its stamp, the glints at a share of the flourish, and what names a capture and its capturer on a stage.
2. The stamp made one: war's stamp on the map and the capture's flag through the same mark and the same drawing, war's unchanged on the screen.
3. The map's marks for the capture's flourish, standing where the flourishes stand.
4. The map's motion: the flourish started with the leaving, the captured city's bars and badge shrinking with its building, the border that goes fading out, the player's city playing it with nothing leaving.
5. The hold: the reward's window and the ending rising once the flourish has ended, a play-out let go of leaving them standing at once.
6. The pages' sentences, as the Spec writes them.
7. The proof spec.

Estimated at 500 to 650 lines changed, one delivery of about 35 minutes.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/capture.spec.ts -x`, a new spec of one test, on the designed speed under a held clock. A chronicle whose player's unit stands on a camp in the frame, End turn pressed: until the capture lands on the map, the camp standing at its size, no flourish and no deal window; part way into the leaving, the camp's marks smaller than they stand, the capture's flourish standing with its flag, no deal window; once the leaving has passed, no camp on the tile, its border fading or gone, the flourish still standing, no deal window and the hand dead; once the flourish's length has passed, the deal window standing, no flourish, and the chronicle the capture's outcome with its deal waiting.
- CI's on the push, never run locally: `sites`, `camps`, `deal`, `neutral`, `fall`, `ending`, `war-declared`, `grown`, `built`, `killed`, `claim`, `map-order`, `broken-motion`, `site-pointer`, `turn-banner`, `fog`, `map`, and every spec that ends a turn on a capture.
