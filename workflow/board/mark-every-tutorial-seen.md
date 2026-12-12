# Mark every tutorial seen

**Line:** Mark every tutorial seen — the Gameplay window's Tutorials On/Off row gives way to a button marking every tutorial seen, the opposite of Reset tutorials, standing on its row. Done when Gameplay lists Skip tutorials over Reset tutorials and Back, Skip tutorials marks every tutorial the game holds seen in the save and stands greyed while every one is seen, the campaign keeps no more whether tutorials are raised, and `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The menu_ (the Gameplay paragraph) and _The tutorials_; [`docs/META.md`](../../docs/META.md), the save's paragraph.

In `INTERFACE.md` _The menu_, the Gameplay paragraph becomes:

> **Gameplay** lists **Skip tutorials** and **Reset tutorials**. Skip tutorials marks every tutorial the game holds seen, so none is raised until Reset tutorials forgets them; it stands greyed and reacts to no press while every tutorial is seen. Reset tutorials forgets every tutorial seen, so each is raised again the next time its thing is met; it stands greyed and reacts to no press while no tutorial is seen. Neither raises a tutorial at the press: one whose thing stands as the window closes waits for its thing to be met again. The tutorials seen are the campaign's and kept in the save ([`META.md`](META.md)): a new campaign has seen none, so Clear save and Import save carry them with the rest. **Back** closes the window as it does Controls.

In `INTERFACE.md` _The tutorials_, the second paragraph's sentence "A tutorial closed is seen, and one seen is not raised again until Gameplay's Reset tutorials forgets it; one the game left before it was closed is raised again the next time its thing is met; and none is raised while Gameplay's Tutorials row reads Off (_The menu_)." becomes:

> A tutorial closed is seen, and so is every tutorial once Gameplay's Skip tutorials is pressed (_The menu_); one seen is not raised again until Gameplay's Reset tutorials forgets it; and one the game left before it was closed is raised again the next time its thing is met.

In `META.md`, the save's sentence "The save keeps beside the campaign the tutorials the player has seen and whether tutorials are raised ([`INTERFACE.md`](INTERFACE.md)); a new campaign has seen none and raises them." becomes:

> The save keeps beside the campaign the tutorials the player has seen ([`INTERFACE.md`](INTERFACE.md)); a new campaign has seen none.

The player-facing sentence: the button's label, `Skip tutorials` (a new text entry; the Tutorials row's entry goes).

**Doc-impact:** `docs/INTERFACE.md`, `docs/META.md`.

**Scope:**

- In: the Tutorials row taken out of Gameplay, Skip tutorials standing where it stood, over Reset tutorials and Back, drawn as Reset tutorials is (the kit's silver, greyed as the kit's steel); the rule marking every tutorial the game holds seen; the campaign's whether-tutorials-are-raised taken out of the rules, the save, the raise and the tests.
- Out: no warning on either button (`DOGMAS.md`: neither discards what the player has earned); no change to how a tutorial is met, raised or closed.
- Corner cases decided:
  - Skip tutorials marks seen the tutorials the game holds at the press; a tutorial a later version adds is unseen for that campaign and raised the first time its thing is met. The user accepted this at the intake.
  - The tutorials Skip tutorials marks are added after those already seen, in the order the game holds them; the list keeps each once.
  - A tutorial met before the press and still waiting its turn is not raised once the press has made it seen: the queue already asks whether a tutorial is seen when its turn comes (`src/ui/tutorials-met.ts`, `next`).
  - Neither press raises or takes down a tutorial at the press, as today.
  - A save written with the old whether-tutorials-are-raised field reads as if the field were not there: it is no longer read, and nothing is said of it. A save written with it Off now raises the tutorials it has not seen. Save compatibility needs no more care until the end of the Bronze Age.
- Reconcile: Skip tutorials goes through Reset tutorials' door as it stands: a button of the window with a live condition, greyed as Reset tutorials is. The specs' campaign that has seen every tutorial (`tutoredCampaign` in `e2e/chronicle-screen.ts`) is built through the new rule where it marks every tutorial seen, so the two never disagree.

**Traps:**

- `TUTORIALS` (`src/rules/campaign.ts`) is the list of every tutorial the game holds, in raise order; "every tutorial the game holds" is that list, and its length is what "every tutorial is seen" is checked against.
- The Gameplay window today lays one turned row over its buttons (`turnedRows`); with none left, the window's layout must lay its buttons under its title as Settings' do. A window's height is recomputed from what it holds, so check Gameplay still stands whole on the smallest screen.
- `liveOf` in `src/ui/menu.ts` answers a live condition for Reset tutorials alone today: Skip tutorials joins it. A greyed button is laid again after each press, so pressing one button re-greys the other.
- The glossary lint: `skip` is no glossary term and needs no exception; `Reset tutorials` keeps its `reset` exception comment.
- The specs' helpers that plant a campaign spread a fresh campaign; once the field is gone, a helper or fixture writing `tutorialsRaised` fails the type check — remove each.

**Plan:**

1. `src/rules/campaign.ts`, `src/rules/save.ts` and their tests: the campaign loses whether tutorials are raised and its turning; the rule marking every tutorial seen joins forgetting them, tested beside it (marks the unseen after the seen, each once; a campaign that has seen every one stands unchanged); the save stops reading and writing the field. Leaves the rules and the save without the setting.
2. `src/ui/chronicle-scene.ts`: the raise asks only whether a tutorial is seen. Leaves every tutorial raised by the seen list alone.
3. `src/ui/menu.ts`, `src/ui/menu-scene.ts`, `src/ui/text.ts`: the row gone, Skip tutorials standing over Reset tutorials and Back, greyed while every tutorial is seen, its press marking every tutorial seen and keeping the campaign. Leaves Gameplay as the page says.
4. `e2e/tutorial.spec.ts`, `e2e/chronicle-screen.ts`: the Gameplay test rewritten — Settings lists Gameplay third; Gameplay lists Skip tutorials, Reset tutorials and Back top down, both silver and live on a campaign that has seen one tutorial; Skip tutorials marks every tutorial seen in the save and stands greyed, reacting to no press, Reset tutorials live; Continue then raises no settle phase's tutorial past the capstone's window; Reset tutorials forgets them all and stands greyed, Skip tutorials live again; the next opening raises the settle phase's tutorial. `tutoredCampaign` built through the new rule where it can be.
5. `docs/INTERFACE.md`, `docs/META.md`: the sentences above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, every spec planting `tutoredCampaign()` among it. The visual check looks at the Gameplay window at 1280 by 720 and at 1920, both buttons live and each greyed.
