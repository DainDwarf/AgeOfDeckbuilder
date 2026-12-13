# The launch screen's tutorial

**Line:** The launch screen's tutorial — the launch screen's choices and Launch, the first tutorial a new campaign meets, bringing the tutorial to the meta screens, drawn and pressed as the chronicle screen's. Done when the launch screen raises its tutorial the first time it opens, however it opens, fading in out of the dark with it, named Chronicle and wearing the sign End turn wears on the settle phase, its paragraphs beside the time arrow, the regions' row, the civilizations' row and then Launch, the screen and its navbar standing under its scrim and hearing nothing until Got it; kept seen in the save; the launch panel's colony sentence standing as it is; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/META-SCREENS.md`](../../docs/META-SCREENS.md), a new section after _The launch screen_, before _The collection screen_:

> ## The launch screen's tutorial ✅
>
> **The launch screen's tutorial** is raised the first time the launch screen opens, however it opens, and fades in out of the dark with it ([`INTERFACE.md`](INTERFACE.md)); the navbar stands under its scrim with the rest of the screen. Its paragraphs talk about the time arrow, the regions' row, the civilizations' row and Launch, in that order, and its sign is the one End turn wears on the settle phase.

[`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ already holds a tutorial met as its screen opens, its panel, arrow and scrim, the back key stepping it, and the seen list kept in the save; _From one screen to the next_ already holds what a screen raises as it opens fading in with it. Neither changes. _The launch screen_'s panel sentence stays as it stands.

The player-facing entries (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_). Paragraphs 1 to 3 are the user's own; paragraph 4 is Claude's draft, taken, its second and third sentences the panel's colony sentence word for word:

| Entry | Text | Talks about |
| --- | --- | --- |
| Name | `Chronicle` (the navbar button's word) | — |
| Age | `Each chronicle is played in one age. Later ages have more advanced enemies and events.` | the time arrow, every segment of it, an age not reached among them |
| Region | `Each region determines the composition of the land of your next chronicle.` | the regions' row: every round standing with its name, a region not reached among them |
| Civilization | `A civilization is the city you settle and the deck you draw from.` | the civilizations' row: every pile with its name and its counts |
| Launch | `Launch opens a new chronicle on these choices. Each chronicle is a new colony. Whether it stands or falls, the campaign keeps what it reaches.` | the Launch button |

**Doc-impact:** `docs/META-SCREENS.md`.

**Scope:**

- In: the tutorial, its name, its four paragraphs, its sign and its things; the tutorial raised on a screen of the meta, on the scrim the screen already raises for a civilization's browse; the save's list of tutorials grown by one.
- Out: the campaign screen's and the collection screen's tutorials (the next line); the launch panel, its colony sentence and its rule stand as they are; no new glyph (the village is in the cast); the panel, its arrow, Skip tutorials and Reset tutorials stand as they are; the launch screen's own layout, selection and presses unchanged.
- Corner cases decided:
  - Raised whichever way the launch screen opens, the main menu's Chronicle or the navbar's, and whatever the save holds, a chronicle in progress or none.
  - Raised as the screen opens, with nothing before it: it fades in out of the dark with the screen, as the capstone's window does as a chronicle opens.
  - Under it the screen hears nothing: no choice is selected, no pile's browse opens, Launch opens nothing, the navbar's buttons open nothing, the Menu button stands dimmed under the scrim and a press on it is a press on the scrim, which does nothing. No key is heard but the back key, and the debug console's own as ever.
  - The back key steps the tutorial and, on its last paragraph, closes it; once closed, the back key leaves for the main menu, as today.
  - The page left before Got it, or a chronicle launched by the debug console's `seed` under it: raised again the next time the launch screen opens, the general rule.
  - Reset tutorials pressed from the menu over the launch screen raises nothing at the press; the tutorial is raised the next time the screen opens.
  - On a new campaign every choice holds one live option; the paragraphs' boxes take the rows as they stand, what is not reached among them.
  - Order: `launch` joins `TUTORIALS` last, after `ending`. It is the one tutorial a screen of the meta raises, so no simultaneous raise is foreseen; the chronicle screen never meets it.
- Reconcile, all taken:
  1. The panel, the arrow, the lit hole and the keys are the chronicle screen's tutorial's, unchanged.
  2. The scrim it stands on is the one the launch screen raises for a civilization's browse, covering the navbar and dimming the Menu button; the back key steps the tutorial on it as it closes the browse today.
  3. The fade: the screen change's dark stands over everything, the overlay among it, so the tutorial fades in with the screen with nothing added.
  4. Seen: the same list in the save, after the ending's; Skip tutorials and Reset tutorials reach it as every other.
  5. Paragraph 4 reads the panel's colony sentence word for word after its first sentence, so the player meets one wording twice.

**Traps:**

- The launch screen's scrim is the browser `standBrowse` stands on the overlay (`src/ui/browse.ts`), built in `LaunchScreen.create` (`src/ui/launch-screen.ts`); its `takes` closes the browse on the back key and its `back` closes it on a press on the scrim. `raiseTutorial(browser, shown, 'screen', closed)` (`src/ui/tutorial.ts`) cuts that browser's scrim about the thing; while the tutorial stands the back key steps it and a press on the scrim does nothing.
- The overlay scene is started anew at every change of screen (`screenAhead`, `src/ui/overlay-scene.ts`), and a restart keeps the scene's fields (`docs/PHASER.md`). The dark of a change stands on a scene of its own over the menu and the overlay (`src/ui/screen-change.ts`).
- `told` (`src/ui/tutorial.ts`), `standsIn` and `thingStands` (`src/ui/tutorials-met.ts`) are exhaustive switches over `Tutorial`; `TutorialThings` is the chronicle screen's. The chronicle screen's met-reading must never answer `launch`.
- The time arrow's selected segment grows above and below (`ARROW.growth`) and the selected region's round by `ROUND_GROWTH` (`src/ui/launch-layout.ts`); boxes are read as shown, as `shownAbout` reads the deal window's.
- The sign is `endTurnSign('settle-phase')` (`src/ui/end-turn-button.ts`); the name is the `navbar.chronicle` entry's word.
- `TUTORIALS` (`src/rules/campaign.ts`) is the order of a simultaneous raise and Skip tutorials' list; the save reads it (`src/rules/save.ts`).
- A boot with no save stands on a new campaign, which has seen no tutorial: every spec reaching the launch screen through `openLaunch(page)` with no campaign handed, through `mainMenuOn` with none (a shared page keeps `freshCampaign` through Import), or on a planted `freshCampaign` (`e2e/launch.spec.ts`'s `CAMPAIGN`) meets the tutorial over the screen and presses nothing under it. Specs reaching it today: `archipelago`, `boot`, `campaign`, `console`, `continue`, `launch-warning`, `launch`, `learned`, `main-menu`, `manage-save`, `menu`, `screen-change`, `window`. `tutoredCampaign()` and `tutoredAs()` (`e2e/chronicle-screen.ts`) have seen every id of `TUTORIALS`, `launch` with it once it joins; a spec whose point is the no-save boot keeps it and is read for what it presses after.
- The glossary lint reads the new entries; the sentences pass as written.
- A proof run on a dev server left running from an earlier delivery has failed five times on stale modules: the proof runs on a freshly started server.

**Plan:**

1. `src/rules/campaign.ts`: `launch` joins `TUTORIALS` last; the campaign's and the save's tests read it. Leaves the save carrying it and Skip tutorials marking it.
2. `src/ui/tutorials-met.ts`, `src/ui/tutorial.ts` and their tests: the launch screen's tutorial told — its name, sign and paragraphs with their things — and never met on the chronicle screen. Leaves it told with nothing raising it.
3. `src/ui/text.ts`: the four paragraphs.
4. `src/ui/launch-screen.ts` (and `src/ui/browse.ts` where the meta's browser needs it): the tutorial raised as the screen opens where the campaign has not seen it, on the screen's scrim, the back key stepping it, seen in the save once closed, the screen live again after Got it. Leaves the raise standing.
5. `e2e/chronicle-screen.ts` and the specs that reach the launch screen on a new campaign: each planted on a campaign that has seen the tutorial, where its point is not the tutorial.
6. `e2e/tutorial.spec.ts`: on a campaign that has seen every tutorial but the launch screen's, Chronicle on the main menu raises it over the launch screen, named Chronicle, wearing the settle phase's sign, beside the time arrow, the regions' row, the civilizations' row and Launch in turn; a press on Launch and on a navbar button opens nothing; the back key steps it; Got it leaves Launch live; kept seen in the save, and the launch screen opened again raises nothing.
7. `docs/META-SCREENS.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`, on a freshly started server. CI proves the whole suite on the push, the specs of step 5 among it.
