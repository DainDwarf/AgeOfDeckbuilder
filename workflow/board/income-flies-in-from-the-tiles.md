# Income flies in from the tiles

**Line:** **Income flies in from the tiles** — whenever a tile yields to the player's city's stock, at income or by a card, one glyph to each point it gives appears on the tile's middle, 14 units a side, rises 14 units over 1200 ms at the designed speed and fades over the last four tenths of it, the resource bar taking those points as the glyphs appear; at income the tiles yield 160 ms apart in the rules' order, the upkeep one such gap after the last, and the end of turn goes on as the last of them lands, waiting for no rise; a card's play waits for none either; the bar's 400 ms tick at income is gone and growth's stands; `docs/CHRONICLE-SCREEN.md` _Motion_ and `docs/LOOK.md` say what the player sees, and `e2e/yield-rise.spec.ts` catches a rise at an end of turn and at a card's play.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md` _Motion_ takes one paragraph, after the one opening "A unit's move walks its path":

> **A tile's yield rises over it**: whenever a tile yields to the player's city's stock, at income or by a card, one glyph to each point it gives appears on the tile's middle, rises a little and fades, and the resource bar takes those points as the glyphs appear. At income the tiles yield one after another, in the order the rules take them, and the upkeep is taken a beat after the last; the end of turn goes on once the last of them has landed, the glyphs finishing their rise over what plays next, and a card's play waits for no rise. Nothing rises for the upkeep, for what a card gives outright, or for another city's income. The map does not move for a rise: over a tile off the screen it plays unseen.

`docs/LOOK.md` _The yield glyphs_ takes two sentences at its end:

> A yield rising from a tile ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)) is those glyphs drawn larger, laid the same way on the tile's middle, on no patch and always in their colours. They stand over everything else the map draws on its tiles, and no fog darkens them.

`docs/LOOK.md` _The map's order_: in the sentence listing the order, "and over those the culture threshold and the plates of the yield an aimed card would give; and the infopanel" becomes

> and over those the culture threshold and the plates of the yield an aimed card would give; a yield rising from a tile; and the infopanel

No player-facing text entry changes. The numbers are the look's and stand on no page.

What the user watched and took, on the line's page (https://claude.ai/artifact/LLHNQ4gNH92p2W6WtJQDNx, source in `.playwright/income/`), over two pastes of the picks box and one "both as you recommend":

| Question | Today | The line |
| --- | --- | --- |
| What moves at income | nothing on the map; every reading of the bar ticks to where the income leaves it over 400 ms | the yield rises over its tile and fades; nothing crosses the screen |
| The glyphs | none | one to each point, the resource's own glyph in its colour and its outline, 14 map units a side, touching, four to a row, each row centred across on the tile's middle and the rows together on it, in the order the resource bar reads the resources |
| The rise | none | 14 map units up over 1200 ms on `Sine.easeInOut`, at full strength for the first six tenths of the length and fading evenly to nothing over the rest |
| One tile after another | all at once | 160 ms apart, in the order the rules take the tiles |
| The bar | one tick of 400 ms for the whole income, the upkeep inside it | each reading takes a tile's points at once as that tile's glyphs appear; the upkeep is taken at once, one gap of 160 ms after the last tile |
| What the turn waits for | the 400 ms tick | the last change of the income on the player's stock: the last tile's appearing, or the upkeep where there is one. No rise is waited on |
| A card that makes a tile yield | the bar changes at once, nothing on the map | the same rise over the tile; the bar changes at once and the play waits for nothing |

At the busiest income measured (builder persona, Stone Age, three seeds to turn 45: six tiles, ten points) the last tile appears at 800 ms and the last glyph is gone at 2000 ms; at five tiles, 640 and 1840. An income of one tile and no upkeep holds the turn for nothing.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:** In: the rise, on every change of the player's stock the rules put on a tile; the income's beats; the bar no longer ticking at income; the three docs edits; the map's order taking one place more. Out, each exactly as today: the rules (`src/rules/` is not touched: a tile's yield is already one `stock` change carrying its tile, the upkeep one carrying none); the log and its income line; the reckoning after each reading and when it is down; growth's tick; a strike; the yield overlay and city mode's glyphs; the camera.

Decided here:

- **What rises is read off the change itself**: a `stock` change that carries a tile and leaves the player's stock (`chronicle.resources`) higher than its `before` raises, for each resource in the bar's order, as many glyphs as it added. A change that carries no tile raises nothing (the upkeep, what a card gives outright), and so does one on a tile that leaves the player's stock as it was (the neutral's city's own income, which stands in the same `income` group).
- **Nothing is gated by sight and nothing holds the frame.** A rise plays over its tile wherever the camera stands, in fog or out of it, and the map does not pan for it.
- **A rise is waited on by nothing and outlives the play-out that started it.** A card's play ends with its glyphs still in the air and the hand live under them; an end of turn plays its strikes, its discard, growth and the enemy phase under them. The map being drawn again at a later change does not take a rise down, and nothing of a later play-out touches it. Two rises over one tile each play their own.
- **A play-out cut short takes every rise in the air down with it**, as it drops every other motion: the screen then stands on what the play-out leaves, with no glyph left over. So does the chronicle screen being taken down.
- **The income's beats, at the designed speed**: the first tile that yields to the player lands when the income opens; each later one 160 ms after the one before; the upkeep, where a tile yielded before it, 160 ms after the last tile; population paid for a stock taken past nothing lands with the upkeep that took it. The play-out goes on from the last of these with no wait after it. An income in which no tile yields to the player plays its upkeep at once, as any change.
- **The bar takes each change at once**, as it does a card's today: no reading ticks at income, the idle reading no exception. The bars under food and culture, and the player's city's bars on the map, step with it.
- **The Animation speed scales the rise and the gap** as every motion: at ×4 a rise lasts 300 ms and tiles follow 40 ms apart.
- **The glyphs are always in their colours**, city mode's grey being for a tile that gives nothing, which raises nothing.
- **A tile of more than four points** lays its glyphs in rows of four as the yield overlay does, the rows rising together.

Reconcile:

- **The yield overlay's glyphs**: the rise's glyphs are the same glyph, in its outline, laid by the same rule (one to a point, the bar's order, touching, four to a row, centred on the tile's middle). They stay apart in size, 14 units against 8, and the rise wears no patch. With the overlay on, the standing glyphs stay and the larger ones rise from over them. The layout is one rule read by both, not written twice.
- **The plate of the yield an aimed card would give** stays apart: a plus sign and glyphs on a pill, standing still, says what a play would give; bare glyphs rising say what was given.
- **The bar's tick** stays growth's alone. A stock changing at income goes through the door every other change of a stock goes through: the bar drawn on the chronicle the change leaves.
- **The end-turn button's number**, which rises out of its chip and fades as the turn ticks, stays apart: a number on the chrome, in units, its own length.

**Traps:**

- The play-out (`playStages`, `src/ui/chronicle-scene.ts`) hands each stage to every part: a part answering a promise is waited on, and a part answering nothing for a leaf is drawn on the chronicle that leaf leaves, at once. Today the bar answers the `income` group by claiming every stage under it and ticking to the group's end (`grouped`, `claimed`, `src/ui/resource-bar.ts`); `grow` shares that branch and keeps it. The map answers nothing for `stock` and for `income` (`src/ui/map-motion.ts`).
- The `income` group holds every city's income (`everyCity`, `src/rules/city.ts`), the neutral's tiles as `stock` changes carrying a tile among them: only a change of `chronicle.resources` is the player's.
- A tile's `stock` change holds everything that tile gave, several resources in one change (`yielded`, `src/rules/city.ts`); a card reaches the same function (`src/content/nomadic.ts`), and its change stands under a `played` group, not an `income` one. A card's outright gain is a `stock` change with no tile (`gained`, `src/rules/cards.ts`).
- A stage's own wait comes after the screen has been drawn on what it leaves: the loop sets the chronicle and draws the parts before it awaits the motions. A gap between two tiles is therefore held by the earlier one's stage, and only where another change of the player's stock follows in that income.
- A wait on the scene's clock is not scaled by the Animation speed, which is the tween manager's time scale on the `map`, `ui` and `overlay` scenes (`docs/PHASER.md` _Time and tweens_): the gap is a length a tween runs.
- A tween waited on through `ended` (`src/ui/card-motion.ts`) is what `dropWaitedMotion` destroys when a play-out is cut short (`jumpToEnd`); a motion nobody waits on runs on. The rise is of the second kind, so the cut has to take it down by name, and the play-out's ordinary end (`stand`) must not.
- A pool (`src/ui/pool.ts`) hands its objects out in order and takes them all back at once (`hide`), which stops their motions: it is a paint's pool. The map's render hides and takes again the pools of what it draws, the yield overlay's among them (`showTileYield`, `src/ui/map-own-marks.ts`). The glyphs of a rise are made once and reused (`DOGMAS.md` _Stack_), but they are given back one rise at a time, when that rise ends, and no render takes them.
- `asPainted` finds an object shown, whole and at full strength whatever a motion left; a glyph taken for a new rise starts from there.
- A container's alpha fades each child apart (`src/ui/look.ts`, the comment on fading a mark of several parts): a glyph is its outline under its fill, and a faded one must not show the outline through the fill.
- The map's order is asserted by `e2e/map-order.spec.ts` against `mapOrder` (`e2e/chronicle-screen.ts`): the rise's place, over `thresholds` and under `infopanel`, joins both.
- A spec that catches the screen inside a motion opens on the designed speed (`onDesignedSpeed`, `DOGMAS.md` _Testing_), and CI's runner draws about ten frames a second. The standing way to catch a motion is `fog.spec.ts`'s: the page holds the map's tweens the frame it sees the thing it waits for, and the spec reads after. No test asserts a frame count or a literal place on screen.
- A spec cannot import Phaser, and imports from `src/ui/` only a module that reaches no Phaser import (`docs/PHASER.md` _Under a Playwright spec_): what a test reads of the rise lives in such a module.
- Ending the turn leaves city mode before the play-out, and the reckoning is down through it (`docs/CHRONICLE-SCREEN.md` _The resource bar_): neither is this line's.

**Plan:**

1. A module of `src/ui/` reaching no Phaser import: what a stage raises (the tile and the glyphs, from a change's two chronicles), the place and the strength of a rise at a progress, and which stages of an income hold a gap after them. Its Vitest file beside it, each on a fixture of its own making: a tile's change raises one glyph to each point in the bar's order; a change with no tile and one that leaves the player's stock as it was raise nothing; the strength is whole to six tenths and nothing at the end; in an income of three tiles and an upkeep the three tiles hold a gap and the upkeep none, and with no upkeep the last tile holds none. The layout of glyphs about a tile's middle becomes one rule the yield overlay and the rise both read. Leaves: nothing on screen changed.
2. `src/ui/map-motion.ts`, with `src/ui/map.ts` and `src/ui/map-own-marks.ts` where the layer and the glyphs are made: every change that raises plays its rise, waited on by nothing, at its place in the map's order; the cut of a play-out and the screen's taking down take the rises down. Leaves: glyphs rising over the tiles at income, all at once, and over a card's tile, the bar still ticking at income.
3. `src/ui/resource-bar.ts` and the income's beats: the bar no longer claims the `income` group, each change landing on it at once; the tiles follow one another by the gap, the upkeep after the last. Leaves: the line as the table above reads.
4. `e2e/yield-rise.spec.ts`, two tests on the designed speed, each fixture built headlessly through the rules: at an end of turn in a town where two tiles yield, the first tile's glyphs are caught standing over it while the bar reads its stocks with that tile's points and without the second's; a card that makes a tile yield leaves its glyphs over the tile with the hand live under them. `e2e/map-order.spec.ts` and `mapOrder` take the rise's place.
5. `docs/CHRONICLE-SCREEN.md` _Motion_ and `docs/LOOK.md` _The yield glyphs_ and _The map's order_: the paragraph and the sentences of Spec.
6. `workflow/BOARD.md`: the line deleted, and this file with it; `workflow/LOOK.md` _Motion_ keeps its entry, which is the pool's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/yield-rise.spec.ts -x`. CI's on the push, listed at the hand-back: `map-order.spec.ts`, `yields.spec.ts`, `end-of-turn-reading.spec.ts`, `log.spec.ts`, `city-mode.spec.ts`, `aimed-yield.spec.ts`, `piles.spec.ts`, `fog.spec.ts`, `broken-motion.spec.ts`, `window.spec.ts`. The feel is the user's, on new content only: nothing in the hand-back sends them to try it.
