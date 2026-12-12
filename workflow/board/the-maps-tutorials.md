# The map's tutorials

**Line:** The map's tutorials — a tile and what it yields, fog and sight. Done when the chronicle screen raises the tile's tutorial the first time a tile is selected, on the settle phase as on any turn, beside the tile and then the summary and then the bar's five core readings; and fog's the first time a tile in fog stands, beside the player's city and then the tile in fog nearest it on the screen, ahead of the cards' tutorials met with it; each kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), a new section after _The units' tutorials_. [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ stands as written: the rule that meets, queues and raises is the one every tutorial uses.

In `CHRONICLE-SCREEN.md`, after _The units' tutorials_, a section **The map's tutorials ✅**:

> **The tile's tutorial** is raised the first time a tile is selected, by whatever press selects it, on the settle phase and in city mode as on any turn, a tile selected under a unit among them; a unit selected meets nothing here. Its paragraphs talk about the tile selected, the summary and the resource bar's five core readings, in that order, and its sign is the Hex grid button's. The tile stays selected under it.
>
> **Fog's tutorial** is raised the first time a tile in fog stands. Its paragraphs talk about the player's city's own tile and about the tile in fog nearest it that the screen shows, in that order, and its sign is sight's. Where the screen shows no such tile, or not the city's tile, that paragraph's panel stands on the screen's middle with no arrow. Met at the same moment as the unit card's or the worker action's, fog's is raised first.

The player-facing sentences, each its own entry (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_); the paragraphs are the user's, corrected to the glossary and the rules at the intake:

| Tutorial | Name | Paragraph | Talks about |
| --- | --- | --- | --- |
| Tile | `Tile` | `A tile is of one terrain, and may carry a feature, improvements and a single building.` | the tile selected |
|  |  | `The summary reads what the tile yields at income. Only a tile your city holds, with a population assigned to it, yields resources.` | the summary |
|  |  | `A press on a resource shows what every tile yields of it, across the map.` | the resource bar's five core readings, one box round them |
| Fog | `Fog` | `Your city and your units see the tiles within their sight. Forests, hills and mountains hide what lies behind them, except from higher ground.` | the player's city's own tile |
|  |  | `A tile out of sight is in fog: it shows what stood there when last seen.` | the tile in fog nearest the player's city that the screen shows |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the two tutorials, their names, sentences, signs and things; the save's list of tutorials grown by two; the summary's box and the bar's five core readings' box read for a tutorial.
- Out: the general raise, the panel, the scrim, Skip tutorials and Reset tutorials stand as they are; no pan of the map to bring a tile into view; uncharted tiles are no thing of either tutorial, the map drawing none.
- Corner cases decided:
  - The tile's thing is a tile being the map's selection, whatever stands on it, on the settle phase, on a turn and in city mode alike; a unit selected, the claim selected and nothing selected meet nothing. On the settle phase it waits behind the settle phase's tutorial as the general rule queues it. A selection dropped before the raise drops the tutorial unseen, as the general rule says.
  - Fog's thing is read off the rules: any charted tile of the chronicle out of sight, wherever the screen stands. On turn 1 the centre part falls into fog wherever the player's city and its units do not see (`CHRONICLE.md`), so it is met as turn 1 opens in practice, with the unit card's and the worker action's; it is raised first of the three.
  - The tile in fog pointed at is the one nearest the player's city's own tile among those the screen shows; a tie between two at one distance is the implementer's to break, the player cannot tell it apart.
  - The city's tile is pointed at as far as the screen shows it, as the claim's tiles are: off the screen, the panel stands on the middle with no arrow.
  - A campaign that pressed Skip tutorials before this line meets the two new ones, and Skip tutorials stands live again until they are seen: the save needs no care before the Bronze Age.
- Reconcile, all taken as recommended:
  1. The tile's meet is read where the unit's is, on a change of the map's selection, one reading of the selection telling a unit from a tile.
  2. The tile selected is carried onto the UI as the unit's tile and the city's tile are.
  3. The summary's paragraph points at the summary's panel whole, as city mode's tutorial points at its panel whole, not at the yield glyphs alone.
  4. The bar's paragraph cuts one hole round the five core readings, as the claim's tutorial takes one box round its tiles.
  5. Fog's meet is the rules' and its paragraph points at what the screen shows, the middle with no arrow where it shows none, as the claim's tutorial does.
  6. Fog's id stands before the unit card's in `TUTORIALS`, the order those met at one moment are raised in.

**Traps:**

- The meets on a change of selection are read in `markSelection` (`src/ui/chronicle-scene.ts`), which also asks the overlay to raise what is due; `unitOfSelection` tells a unit selected from a tile. The claim is a selection too, and selects no tile.
- `TUTORIALS`' order (`src/rules/campaign.ts`) is the order of a simultaneous raise; the tile's id may stand anywhere, fog's must stand before `unit-card`.
- `e2e/tutorial.spec.ts` opens turn 1 with `tutoredCampaign([...])` naming the tutorials left unseen, so its unit card's and worker action's test does not meet fog; a spec opening a campaign with nothing seen (the settle phase's test) meets the tile's tutorial on any tile it selects and fog's on turn 1, and is checked for a tutorial standing on its scrim.
- The summary's panel is `summary-panel`, a child of the `summary` container in the UI's units; it exposes stat boxes (`readingBox`) but no box of its own yet. The bar's readings are boxed one by one (`bar.readingBox`); `shownAbout` (`src/ui/tutorial-layout.ts`) takes the box round several and cuts them to the screen.
- What is in sight is the rules' (`src/rules/`), never the map's drawing: the fog veil switched off by the debug console changes what is drawn, not what is in fog.
- The glossary lint reads every new entry; the sentences above pass as written.

**Plan:**

1. `src/rules/campaign.ts`: the two tutorials join `TUTORIALS`, fog's before the unit card's; the campaign's and the save's tests read them. Leaves the save carrying them and Skip tutorials marking them.
2. `src/ui/tutorials-met.ts` and its test: the tile's thing read off the map's selection, fog's off the chronicle. Leaves the meets answerable.
3. `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/summary.ts`, `src/ui/chronicle-scene.ts`: the two tutorials as the screen shows them, each paragraph's thing read off the screen as it stands — the tile selected, the summary's panel, the five core readings, the city's tile and the nearest tile in fog shown. Leaves both raised by the rule.
4. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): the tile's tutorial on a tile selected on the settle phase once the settle phase's tutorial is closed, beside the tile, the summary and the five readings, the tile still selected after Got it, seen in the save, and none on a unit selected; fog's raised as turn 1 opens, ahead of the unit card's, beside the city's tile and then a tile in fog, seen in the save.
5. `docs/CHRONICLE-SCREEN.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, the specs that select a tile or open turn 1 among it, on `tutoredCampaign()`.
