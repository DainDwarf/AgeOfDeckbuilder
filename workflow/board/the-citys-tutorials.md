# The city's tutorials

**Line:** The city's tutorials — population and city mode, culture and the claim, a stock left short taking one population. Done when the chronicle screen raises City mode's tutorial the first time city mode is entered, Claim's the first time culture's reading on the resource bar comes onto the gold, and Stock's the first time a reading of the bar comes onto its pill, each a paragraph at a time beside the thing it talks about and kept seen in the save; the settle phase's tutorial is raised by the same rule as it is today; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ and [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), a new section after _The settle phase's tutorial_.

In `INTERFACE.md` _The tutorials_, the second paragraph's first sentence becomes, and the sentence after it is added:

> A tutorial's thing is **met** the moment it comes to stand, and whatever stands as a screen opens is met as it opens. A tutorial is raised once whatever stood on a scrim when its thing was met has gone and nothing plays out, one at a time, in the order their things were met, and it stands and goes at once; one whose thing has gone by then is not raised, and waits for its thing to be met again.

(The rest of the paragraph — the panel, Next and Got it, seen once closed, the Tutorials row — stands as written; the Gameplay paragraph's "one whose thing stands as the window closes waits for its thing to be met again" already says what the row turned On does.)

In `CHRONICLE-SCREEN.md`, after _The settle phase's tutorial_, a section **The city's tutorials ✅**:

> **City mode's tutorial** is raised the first time city mode is entered, by whatever way in, once its coming in has played out. Its paragraphs talk about city mode's panel, the player's city's own tile and food's reading on the panel, in that order, and its sign is the one the panel's disc wears, the player's. A deal's window standing minimized stays minimized under it, and a claim being aimed stays aimed.
>
> **The claim's tutorial** is raised the first time culture's reading on the resource bar comes onto the gold. Its paragraphs talk about that reading and about the tiles the player's city may claim, those the screen shows, in that order, and its sign is culture's. Where the screen shows none of them, the second paragraph's panel stands on the screen's middle with no arrow.
>
> **The stock's tutorial** is raised the first time a reading of the resource bar comes onto its pill. Its paragraphs talk about the reading on its pill, the first in the bar's order where several stand on one, and about idle's reading, in that order, and its sign is population's.

The player-facing sentences, each its own entry (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_):

| Tutorial | Name | Paragraph | Talks about |
| --- | --- | --- | --- |
| City mode | `City mode` | `In city mode you act on your city. The panel reads its food, its culture and its population.` | city mode's panel |
|  |  | `Each population is assigned to one tile inside the border, and only an assigned tile yields at income. A click on a tile assigns an idle population to it, or unassigns the one standing there.` | the player's city's own tile |
|  |  | `When the food stock reaches the growth threshold, your city grows one population. Each population and unit raises the threshold.` | food's reading on the panel |
| Claim | `Claim` | `Culture claims tiles. The culture threshold is what the next claim costs, and each tile your city holds raises it.` | culture's reading on the resource bar |
|  |  | `A claim takes a tile beside your border, spending culture for it.` | the tiles the player's city may claim, those on the screen |
| Stock | `Stock` | `This stock would end the turn below nothing: the upkeep and the hand's strikes ask more of it than it holds.` | the reading on its pill |
|  |  | `A stock never stands below nothing. Your city pays one population instead, for each stock left below nothing.` | idle's reading |

**Doc-impact:** `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the general raise (met as the thing comes to stand, waiting for the scrim to fall and the play-out to end, one at a time in the order met, dropped unseen where its thing has gone); the three tutorials, their sentences, signs and things; the save's list of tutorials grown by three; the settle phase's tutorial moved onto the general raise.
- Out: the Tutorials row and Reset tutorials stand as they are (the next line, _Mark every tutorial seen_, reworks the row); no tutorial on a meta screen; no pan of the map to bring a tutorial's thing into view.
- Corner cases decided:
  - Met is a change, never a state: each condition is read before and after every change that lands and every change of city mode; standing as the chronicle screen opens counts as coming to stand. Met while the Tutorials row reads Off, the tutorial is not queued and waits for its thing to come to stand again (the row's paragraph says so already).
  - Things met by one play-out are raised in the order met; things met at the same moment (the claim's and the stock's on one income) in the order this page lists them: city mode, the claim, the stock.
  - The ending screen and the deal window come before any tutorial: `standAs`'s order stands, and the tutorials follow once they have gone. The ending screen never goes, so a tutorial met on the play-out that ends the chronicle is never raised, and stays unseen.
  - A tutorial whose thing has gone when its turn comes (the pill gone after a deal's answer, city mode left during its coming in) is not raised and not seen.
  - Under a minimized deal window no scrim stands: entering city mode raises City mode's tutorial over it, and the window stays minimized after Got it.
  - The claim's second paragraph's box is the tiles the player's city may claim that the screen shows; with none on the screen, the panel stands on the screen's middle with no arrow, as `panelBeside` already lays a thing that stands nowhere.
  - The stock's second paragraph points at idle's reading whatever it reads: growth on the same end of turn can leave it reading nothing.
- Reconcile, all taken as recommended:
  1. The settle phase's tutorial, today raised by a hook asked only as the opening capstone's window closes, goes through the general raise: its thing, the chronicle screen standing on the settle phase, is met as the screen opens. Nothing the player sees changes.
  2. The claim's moment asks the question culture's gold asks (`claimWaiting`), so the two never disagree.
  3. The stock's moment asks the reckoning the bar's pills read (`reckoned`'s `pastNothing`).
  4. The claim's lit tiles are the tiles the claim's aim marks (`claimable`).

**Traps:**

- City mode's coming in is a motion: the map pans the border into view and the panel's pieces fly (`createCityModeChange` in `src/ui/chronicle-scene.ts`). The tutorial waits for it, so the panel, the city's tile and food's reading are read where they rest. Specs on a held clock wait for it with `cityModeChanged`, which can answer false on a settled mode.
- A tile's box is in the map camera's space; the tutorial's panel, hole and arrow are in the UI's units (`docs/PHASER.md` _Cameras_).
- `reach` sets off the glossary lint: the growth sentence carries the exception comment `tooltip.food` carries.
- The bar's reckoning is down on the settle phase, while a deal stands and through the end of turn's play-out; `reckoned` answers nothing where the end of turn would not run. The stock's moment is read off `reckoned`, not off the bar's drawn pill, so it holds whether the bar is drawn or not.
- `overlay.render` raises the opening capstone's window on the first render and `standAs` after that; the tutorial queue is the overlay's to drain once nothing is carried, and `showTutorial` already stands the scrim on between two things carried.
- A save naming a tutorial id the game does not hold is read with that part dropped (`src/rules/save.ts`): the three new ids join `TUTORIALS` and old saves read as they did.

**Plan:**

1. `src/rules/campaign.ts`: the three tutorials join `TUTORIALS`; the save's tests read them. Leaves the save carrying any of the four.
2. `src/ui/text.ts`, `src/ui/tutorial.ts`: the three tutorials as the screen shows them, each paragraph's thing read off the screen as it stands. Leaves them showable, raised by nothing yet.
3. `src/ui/overlay.ts`, `src/ui/chronicle-scene.ts` and the parts whose boxes the tutorials read (city mode's panel, the resource bar, the map's tiles): met read as a change at every change landed and every change of city mode, queued in the order met, raised one at a time once nothing is carried and nothing plays out, dropped where its thing has gone; the settle phase's tutorial moved onto it. Leaves every tutorial raised by the rule.
4. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): City mode's tutorial on entering city mode, its three paragraphs beside their things, seen in the save; the claim's raised on a chronicle opened with the claim waiting, beside culture's reading and then the tiles; the stock's raised on a chronicle opened with a stock on its pill, beside the pill and then idle's reading; the claim's and the stock's met at once raised one after the other; the settle phase's test standing unchanged.
5. `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`: the sentences above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, `e2e/city-mode.spec.ts` and the specs opening chronicles past the settle phase among it: they open on `tutoredCampaign()` (`e2e/chronicle-screen.ts`), which has seen every id of `TUTORIALS`, so the new ones raise nothing there; a spec planting its own campaign is checked for a tutorial standing on its scrim.
