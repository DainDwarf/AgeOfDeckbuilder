# The units' tutorials

**Line:** The units' tutorials — a unit with its move and its action, a unit card, a worker action card. Done when the chronicle screen raises the unit's tutorial the first time a unit of the player's is selected on a turn, beside the unit and then move's and action's readings on the summary; the unit card's the first time a unit card stands in the hand, beside that card lifted and then idle's reading on the resource bar; and the worker action's the first time a worker action stands in the hand, beside that card lifted and then a worker of the player's on the screen; each kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), a new section after _The city's tutorials_. [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ stands as written: the rule that meets, queues and raises is the one the city's tutorials use.

In `CHRONICLE-SCREEN.md`, after _The city's tutorials_, a section **The units' tutorials ✅**:

> **The unit's tutorial** is raised the first time a unit of the player's is selected on a turn, by whatever press selects it; a unit selected on the settle phase, where it lights nothing, meets nothing. Its paragraphs talk about the unit selected, move's reading on the summary and action's reading on the summary, in that order, and its sign is the units' shield, the one the count of units to act wears. The unit stays selected under it, and being aimed where it was.
>
> **The unit card's tutorial** is raised the first time a unit card stands in the hand. Its paragraphs talk about that card, the first unit card in the hand's order, and about idle's reading on the resource bar, in that order, and its sign is the units' shield.
>
> **The worker action's tutorial** is raised the first time an action card played through a worker stands in the hand. Its paragraphs talk about that card, the first such card in the hand's order, and about the first of the player's workers the screen shows, in the order they entered the map, in that order, and its sign is action's. Where the screen shows no worker of the player's, the second paragraph's panel stands on the screen's middle with no arrow.
>
> While a paragraph talks about a card of the hand, that card stands lifted out of the lane as a selected card stands, so its text reads whole, and nothing is selected by it; it goes back to the lane as the next paragraph is taken or the tutorial closes. The unit card's and the worker action's met at the same moment, the unit card's is raised first.

The player-facing sentences, each its own entry (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_); the paragraphs are the user's, corrected to the glossary at the intake:

| Tutorial | Name | Paragraph | Talks about |
| --- | --- | --- | --- |
| Unit | `Unit` | `The lit tiles are where the unit can go this turn. A click on one moves the unit there.` | the unit selected |
|  |  | `Each tile has its own movement cost. A unit's move points are refreshed at the start of each turn.` | move's reading on the summary |
|  |  | `A military unit can spend its action on an attack. Attacking also spends the move points it has left.` | action's reading on the summary |
| Unit card | `Unit card` | `A unit card turns one idle population of your city into a unit. The unit enters the map on your city's tile.` | the first unit card in the hand, lifted |
|  |  | `A unit card is refused when your city has no idle population.` | idle's reading on the resource bar |
| Worker action | `Worker action` | `A worker action is played through a worker, and spends the worker's action.` | the first worker action in the hand, lifted |
|  |  | `A worker cannot attack: its action goes only to the cards played through it.` | the first of the player's workers the screen shows |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the three tutorials, their names, sentences, signs and things; the save's list of tutorials grown by three; the meet read on a change of the map's selection as well as where it is read today; a card of the hand lifted while a paragraph talks about it.
- Out: the general raise, the panel, the scrim, Skip tutorials and Reset tutorials stand as they are; the settle phase's tutorial keeps pointing at the hand whole, no card lifted; no pan of the map to bring a worker into view.
- Corner cases decided:
  - The unit's thing is a unit of the player's being the map's selection on a turn: selected by a left click, by the count of units to act or by the next-unit key alike. A tile selected under a unit, a unit of another faction, and any selection on the settle phase meet nothing. A selection dropped before the raise drops the tutorial unseen, as the general rule says.
  - The cards' things are read off the chronicle's hand: a unit card, and an action card the card names a worker for. Turn 1's hand meets both nearly every time (measured at the intake on the Nomadic deck: a worker action in 99.7% of first hands, a unit card in 87%); they are raised one after the other, the unit card's first, after a deal's window has gone where one stands.
  - The card lifted is the one the paragraph talks about, at the hand's lifted height, and stays lifted whatever the pointer does under the scrim; the hand's own lift (hover, held, selected) is untouched otherwise. Where a card is selected already, as no card is at a turn's opening, the selected card stays lifted beside it.
  - The worker's paragraph with no worker of the player's on the screen (none on the map, or all panned out of view) stands on the screen's middle with no arrow, as the claim's tiles paragraph does.
  - A campaign that pressed Skip tutorials before this line meets the three new ones, and Skip tutorials stands live again until they are seen: the save needs no care before the Bronze Age.
- Reconcile, all taken as recommended:
  1. The unit card's and the worker action's kind tooltips (`One idle population becomes the unit`, `Played through a worker, spending its action`) stay as they are beside the tutorials: the tooltip is the short reading on the label, the tutorial the long one.
  2. Idle's reading is pointed at through the bar's reading box, as the stock's tutorial's second paragraph points at it.
  3. The unit's thing reads the selection the summary reads, so the tutorial and the summary never disagree.
  4. The worker's order is the order of the count of units to act and the next-unit key, the order the units entered the map.

**Traps:**

- A selection is a press, not a change that lands: today the meets are read on the render after a change lands, on a change of city mode and on the reckoning's switch (`tutorialsMet.read` in `src/ui/chronicle-scene.ts`), and the overlay raises what is due on its render (`tutorialDue`). A change of the map's selection must read the meets and get the overlay to raise what is due, or the unit's tutorial waits for the next command.
- The hand lifts a card for three reasons today (`raised` in `src/ui/hand.ts`: hovered, held, selected), settling over a short motion. The paragraph's box is the card where it stands lifted, not mid-rise and not the hand's whole (`restingBox`): read the lifted place, or the hole and the arrow land on the lane.
- The hand stands under the tutorial's scrim; a hover lift under the scrim must not drop the card the tutorial lifted.
- The summary's readings are named `summary-<stat>` (`src/ui/summary.ts`), in the UI's units; the unit's tile is in the map camera's space and is carried onto the UI as the city's tile is (`onUi` beside `tutorialThings`, `docs/PHASER.md` _Cameras_).
- The units' shield and action's sign are `CastSymbol`s already (`units`, `action` in `src/ui/cast.ts`).
- The glossary lint reads every new entry: "range" and "movement points" are off-limits for the reach and for move points; the sentences above pass as written.
- `tutoredCampaign()` (`e2e/chronicle-screen.ts`) has seen every id of `TUTORIALS`, so the specs opening chronicles past the settle phase raise none of the new ones; a spec planting its own campaign is checked for a tutorial standing on its scrim, every spec that selects a unit or draws a hand among them.

**Plan:**

1. `src/rules/campaign.ts`: the three tutorials join `TUTORIALS`, after the stock's, the unit card's before the worker action's; the campaign's and the save's tests read them. Leaves the save carrying any of them and Skip tutorials marking them.
2. `src/ui/tutorials-met.ts` and its test: each tutorial's thing read — the unit off the map's selection on a turn, the two cards off the chronicle's hand. Leaves the meets answerable, read by nothing new yet.
3. `src/ui/text.ts`, `src/ui/tutorial.ts`: the three tutorials as the screen shows them, each paragraph's thing read off the screen as it stands, a paragraph about a card of the hand lifting it while it stands. Leaves them showable.
4. `src/ui/hand.ts`, `src/ui/chronicle-scene.ts` (and the map's selection, the summary, the count's order where the things are read): the card lifted for a tutorial and let down after; the meets read on a change of the map's selection and the overlay asked to raise. Leaves every tutorial raised by the rule.
5. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): the unit's tutorial on the first unit selected on turn 1, beside the unit, move's and action's readings, the unit still selected after Got it, seen in the save, and none on a unit selected on the settle phase; the unit card's and the worker action's raised one after the other on a chronicle opened on turn 1 with both in hand, each card lifted while its paragraph stands and back in the lane after, idle's reading and the worker in turn; the worker paragraph with no worker on the screen standing on the middle with no arrow.
6. `docs/CHRONICLE-SCREEN.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, the specs that select a unit or open on a drawn hand among it, on `tutoredCampaign()`.
