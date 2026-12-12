# The trophy's tutorial

**Line:** The trophy's tutorial — a tutorial standing over a capture's window, pointing at its rewards and then its first trophy; the mechanism the schedule's event tutorial reuses. Done when the chronicle screen raises the trophy's tutorial over the capture's window the first time a capture's window dealing a trophy stands whole, its first paragraph beside the row of rewards and its second beside the first trophy of the row, the window standing under it as it stood and hearing nothing until Got it, then live again; kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ and _What stands over what_, [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) a new section after _The others' tutorials_, [`docs/LOOK.md`](../../docs/LOOK.md) the tutorial's paragraph.

In `INTERFACE.md` _The tutorials_, after "one whose thing has gone by then is not raised, and waits for its thing to be met again.", the sentence:

> A tutorial whose thing stands in a window on the scrim is raised over that window as soon as the window stands whole, and lays no scrim of its own: the window stands under it as it stood, on its own scrim, and hears nothing — no press, no hover, no key — until the tutorial closes, when it stands live again as it stood.

In `INTERFACE.md` _What stands over what_, the scrim's list "a browse, the deal window, the capstone's window, a tutorial, …" reads "a tutorial, over the window it talks about where its thing stands in one,".

In `LOOK.md`, the tutorial's paragraph, after "Its scrim is a window's, with a hole about the thing, a little larger than it, its corners rounded and no edge round it.":

> Over a window it lays no scrim of its own, and its arrow ends where the hole's edge would stand.

In `CHRONICLE-SCREEN.md`, after _The others' tutorials_, a section **The trophy's tutorial ✅**:

> **The trophy's tutorial** is raised the first time a capture's window dealing a trophy stands whole, over that window ([`INTERFACE.md`](INTERFACE.md)). Its paragraphs talk about the row of rewards and about the first trophy of the row in the order dealt, each with the count its copies read, in that order, and its sign is the capture's flag.

The player-facing sentences, each its own entry (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_); the rewards paragraph drafted at the intake and taken as it stands, the trophy's the user's, corrected to the glossary at the intake:

| Entry | Text | Talks about |
| --- | --- | --- |
| Name | `Trophy` | — |
| Rewards | `A capture deals rewards, and you take one of them: its copies are added to your discard pile, for this chronicle only.` | the row of rewards, every card of it with its count |
| Trophy | `A trophy is banished once played. A later trophy can gain influence, and you only gain that influence if you choose not to play the trophy and keep it to the ending.` | the first trophy of the row in the order dealt, with its count |

**Doc-impact:** `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:**

- In: the trophy's tutorial, its name, sentences, sign and things; the save's list of tutorials grown by one; the general raise of a tutorial over the window its thing stands in, which the schedule's event tutorial reuses as it stands.
- Out: the event's tutorial (the next line); a card's deal window and an event's deal meet nothing here; the panel, its arrow, Skip tutorials and Reset tutorials stand as they are.
- Corner cases decided:
  - Met the moment a capture's window dealing at least one trophy stands whole, its rise ended; a capture's window dealing no trophy meets nothing. Every capture of the content deals a trophy today, a Stone Age site's beside an instant.
  - Several captures in one end of turn: the first window dealing a trophy meets it; seen, it is not raised again.
  - A Nomadic site deals one reward: both paragraphs talk about the same card, each at its own place on the same box. Kept as the line says.
  - Tutorials met during the same end of turn (an enemy walking into sight, a prepare) wait behind the window as the general rule has them; the trophy's, whose thing is the window, is raised over it.
  - The window can be minimized only once it stands whole, and the tutorial is raised at that moment: the window is never minimized under it, and its Minimize button hears nothing while the tutorial stands.
  - A chronicle resumed on a capture's window meets the tutorial again once the window stands whole, where it was never closed: the general rule for a tutorial the game left.
  - A campaign that pressed Skip tutorials before this line meets the trophy's, and Skip tutorials stands live again until it is seen: the save needs no care before the Bronze Age.
- Reconcile, all taken:
  1. The window under the tutorial stands as it stood, its scrim whole, nothing dimmed and no hole; it hears no press (Minimize included), no hover (no kind tooltip, no small card off a name), no right click; the back key is the tutorial's. After Got it it stands live as it stood.
  2. Nothing is lifted: the hand's tutorials lift their card out of the lane, a card of the window stands whole already and stays where it stands.
  3. The arrow ends where every tutorial's does, a little outside the edge a hole about the thing would have, though no hole is drawn.
  4. Each paragraph's thing takes its copies' count in: the first paragraph's the whole row, the second's the first trophy's stack and its count.
  5. The raise over a window is the general rule's, written once in `INTERFACE.md`, so the schedule's event tutorial takes it unchanged.
  6. A tutorial left before it closed is met again as its thing is met again: the general rule, nothing new.

**Traps:**

- The overlay carries one thing on the scrim at a time (`carried` in `src/ui/overlay.ts`): `tutor()` raises only where nothing is carried, and `showTutorial` raises a tutorial "in the place of what stands". The tutorial over the window keeps the deal standing under it; the window's own close, take and Minimize paths (`standingDeal`, `dealing.whole`, `setAside`) must not run while the tutorial stands, and `back()` on a tutorial answers the tutorial's step.
- `raiseTutorial` (`src/ui/tutorial.ts`) cuts the browser's scrim about the hole (`browser.cutAbout`) and draws the arrow to the hole's box: over a window the scrim stays whole, and the arrow still ends on `holeAbout`'s box.
- `tutorialDue` in `src/ui/chronicle-scene.ts` answers nothing while `this.playing`, a city mode change plays or the view centres: the capture's window rises inside the end of turn's play-out, before the turn ticks, so what holds then is read in the code before the raise is wired.
- `thingStands` (`src/ui/tutorials-met.ts`) reads the rules and `ScreenStanding`; a window standing whole is the overlay's, not the rules' (`dealing.whole`, set as `riseWhole` ends). The meets are read on every leaf of a play-out (`tutorialsMet.read`).
- A card of the window is named `deal-card-<n>`, in the order dealt; a reward of several copies is a stack with its chip `deal-card-<n>-copies`. Its face box is the card's width and height standing on its root's foot (`unlaidOf` in `src/ui/overlay.ts`); the container's own bounds run wider than the face. A trophy is a card whose kind is `trophy` in the catalogue.
- `TUTORIALS`' order (`src/rules/campaign.ts`) is the order of a simultaneous raise: `trophy` joins after `prepare`.
- `tutoredCampaign()` (`e2e/chronicle-screen.ts`) has seen every id of `TUTORIALS`, so the capture specs on it raise nothing new; a spec planting a campaign of its own and capturing is checked for a tutorial standing over its window. A capture's window is planted by opening the chronicle `apply(…, { type: 'end-turn' })` left on its deal (`e2e/hover.spec.ts`, `e2e/neutral.spec.ts`), then `restedOnDeal`.
- `docs/PHASER.md` for the overlay's strata and what a hidden or inactive object still hears.
- The glossary lint reads every new entry; the sentences above pass as written.

**Plan:**

1. `src/rules/campaign.ts`: `trophy` joins `TUTORIALS` after `prepare`; the campaign's and the save's tests read it. Leaves the save carrying it and Skip tutorials marking it.
2. `src/ui/overlay.ts`, `src/ui/tutorial.ts` and their tests: a tutorial raised over the window standing on the scrim, the window kept under it as it stood and hearing nothing, no scrim cut, live again once the tutorial closes. Leaves the general raise over a window, unused.
3. `src/ui/tutorials-met.ts` and its test, `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/chronicle-scene.ts`: the trophy's tutorial met as a capture's window dealing a trophy stands whole, its two paragraphs talking about the row and the first trophy of the row, each read off the window as it stands. Leaves it raised by the rule.
4. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): a chronicle planted on a capture dealing several rewards, on a campaign that has seen every tutorial but the trophy's, raises it over the window as it stands whole, the first paragraph beside the row and the second beside the first trophy, a press on a card under it taking nothing; Got it leaves the window live and the take landing; the tutorial kept seen in the save.
5. `docs/INTERFACE.md`, `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md`: the sentences above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, the capture specs (`e2e/neutral.spec.ts`, `e2e/hover.spec.ts`, `e2e/inspect.spec.ts`) among it, on `tutoredCampaign()`.
