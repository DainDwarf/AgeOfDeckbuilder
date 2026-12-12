# A tutorial

**Line:** **A tutorial** — a chronicle opened on a new campaign raises the settle phase's tutorial once the capstone's window closes, one paragraph at a time beside its thing, the rest of the screen on a scrim with the thing lit through it; Got it keeps it seen in the save and it is never raised again; `e2e/tutorial.spec.ts` walks it. Doc-impact: `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/META.md`, `docs/LOOK.md`.

**Spec:**

`docs/INTERFACE.md` _The tutorials_ — the paragraph standing there is replaced by these (its "it refuses no press" yields: the tutorial stands on a scrim and waits for its own presses):

> A **tutorial** says what a thing of the game is, in a few sentences, the first time the player meets it. It says what the thing does, never what to do with it, and never waits for the player to do something with the thing.
>
> A tutorial is raised once whatever stood on a scrim when its thing was met has gone, one at a time, in the order their things were met, and it stands and goes at once. It reads one paragraph at a time, on a panel beside the thing that paragraph talks about, an arrow running from the panel to the thing; the rest of the screen stands on a scrim, the thing lit through it. The panel reads the tutorial's name after the sign of what it talks about, and at the other end of that line the paragraph's place among the tutorial's, `1/3`; under them the paragraph; and at its foot **Next**, or **Got it** on the last paragraph. Next and the back key take the next paragraph, the panel standing beside its thing at once; Got it, and the back key on the last paragraph, close the tutorial. A press anywhere else, on the scrim or on the thing lit through it, does nothing, and no other key is heard. A tutorial closed is seen, and one seen is never raised again; one the game left before it was closed is raised again the next time its thing is met. The tutorials seen are the campaign's, kept in the save ([`META.md`](META.md)), so a new campaign meets each of them again. A change of the window lays the panel out again beside its thing.

`docs/INTERFACE.md` _What stands over what_ — in the scrim's paragraph, the list of what the scrim carries takes "a tutorial" after "the capstone's window".

`docs/CHRONICLE-SCREEN.md` — a new section after _The settle phase's panel_:

> ## The settle phase's tutorial ✅
>
> The first time the chronicle screen stands on the settle phase, the settle phase's tutorial is raised ([`INTERFACE.md`](INTERFACE.md)), once the capstone's window the screen opens on has closed. Its paragraphs talk about the settle phase's panel, the hand and End settle phase, in that order, and its sign is the one End turn wears on the settle phase.

`docs/META.md` _The save_ — after the sentence on the technologies the campaign screen has not shown yet:

> The save keeps beside the campaign the tutorials the player has seen ([`INTERFACE.md`](INTERFACE.md)); a new campaign holds none.

`docs/LOOK.md` _The chrome_ — the list of what stands on a panel (its **A panel** paragraph) takes "a tutorial" after "the settle phase's panel"; the list of what wears the gold (its **A button** paragraph) takes "a tutorial's Next and Got it" after "city mode's Close"; and a new paragraph after **The settle phase's panel**:

> **A tutorial** is a panel as the summary's. On its first line its name stands bold, in the charcoal's ink and the type the city's name reads in, after the sign of what it talks about in the same ink, and the paragraph's place stands at the line's other end, smaller, in the paler ink; the paragraph reads under it, centred, in the charcoal's ink, broken as a window's line is; Next and Got it stand at its bottom right, as city mode's Close. The panel stands a little off the thing its paragraph talks about: over a thing in the screen's lower part, under one in its upper part, and on the side of the screen's middle otherwise, kept inside the screen. Its scrim is a window's, with a hole about the thing, a little larger than it, its corners rounded and no edge round it. The arrow is a line in the pale ink ending in a head, over a thin dark outline, from the panel's edge to the hole's; a panel touching its thing draws none.

Player-facing text, each a keyed entry (the sentences end in a full stop, as `DOGMAS.md` _Writing rules_ now says of a tutorial's own sentences):

- The settle phase's tutorial's name: `Settle phase`
- Its first paragraph: `A chronicle opens on the settle phase, before its first turn.`
- Its second: `The hand holds settle cards, including one to settle your city. Those cards are played on this phase alone.`
- Its third: `You can only end the phase once the city is settled. Any card left in hand is banished.`
- The buttons: `Next`, `Got it`
- The paragraph's place: `{at}/{of}`

**Doc-impact:** `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/META.md`, `docs/LOOK.md`.

**Scope:**

In: the tutorial as a mechanism on the chronicle screen (raised, its paragraphs stepped, closed, seen); the seen tutorials in the save; the settle phase's tutorial, the one tutorial this line writes; the four pages.

Out, each a line of its own: the Tutorials window (Settings' third entry, its On/Off row and Show tutorials again) is the next line, so this line has no way to switch tutorials off or forget them; the tutorial on the meta screens rides the meta's tutorials line; every other tutorial is its group's line.

The measures, from the user's picks on the page (`.playwright/tutorial/index.html` holds them as drawn): the panel 300 units wide, 16 in from its rim to its words; the name at 20 bold, the sign a 22-unit square 2 under the line's top with the name 30 after the sign's left edge, the line 26 tall, the paragraph 8 under it; the place at 14 in the paler ink; the paragraph at 16, its lines 20 apart (16 × 23/18 rounded), centred and balanced; the button 96 by 30, 16 in from the panel's right and foot, 12 under the paragraph, its word at city mode's Close's type (`CLOSE_STYLE`). The panel stands 36 units off its thing; "lower part" is a thing whose middle stands below 62% of the screen's height, "upper part" one above 38%, otherwise the panel stands on the side of the screen's middle; it is held 12 units inside the screen. The hole is the thing's box grown by 3 on every side, its corners rounded at 8 (or half the shorter side where smaller). The scrim's colour and strength are `LOOK.scrim`'s. The arrow runs from the panel's edge, on the line from the panel's middle to the hole's, to 3 units outside the hole's edge on the same line; its line is 3 thick in `LOOK.paleInk` over a 5.5-thick line of `LOOK.metalInk`, its head a triangle 3.2 × the line's thickness to each side and 1.6 × that long, pale, outlined 1.5 in the metal ink; no arrow where the panel's edge and the hole's touch or overlap.

The things the settle phase's paragraphs point at: the settle phase's panel (`settle-phase`), the hand as its resting cards stand, cut at the screen's foot, and End turn. Their boxes are read from the screen as it stands when the paragraph is shown, never stored.

Corner cases decided here:

- A press on the thing lit through the hole does nothing, as on the scrim: the hole is light, not a door.
- The right click, the wheel and every key but the back key do nothing under the tutorial; the debug console stands over it and keeps its own keys. The Menu button stands under its scrim, dimmed and dead, as under every scrim; so the menu cannot be opened while a tutorial stands.
- The scrim rising is the pointer leaving the game, as for every scrim (`INTERFACE.md`): hovers and tooltips end.
- The tutorial stands and goes at once, as the capstone's opening window does, at every Animation speed; Next moves the panel at once.
- A chronicle opened again on the settle phase with the tutorial unseen raises it again after the capstone's window; one opened on a turn raises nothing (the settle phase is its thing). A new chronicle launched by the debug console's `seed` while it stands takes it down unseen, and the new chronicle's settle phase raises it.
- The save's tutorials are written the moment Got it (or the back key on the last paragraph) closes it, through the save write that already runs.
- An older save holding no tutorials field: no care for saves until the Bronze Age (user's standing call); reading it as none seen is enough, refusing it is not acceptable since it would drop the campaign.
- Several tutorials due at once is written into the page's rule; this line has only one, so no queue is built beyond what that one needs, and the next line that adds a second tutorial raised in the same moment builds it.

Reconcile, each taken by the user ("Go" on all):

1. The scrim: the tutorial's dark **becomes one** with the overlay's scrim (`createScrim`, `LOOK.scrim`, strength 82): one colour, one strength; the hole is the only difference, taken as what the shared door differs by. A press on it calls nothing for the tutorial.
2. The button: **goes through** city mode's Close as it is — the gold `createChromeButton` piece with `CLOSE_STYLE` — reading Next and Got it.
3. The panel: **goes through** the kit panel the summary and city mode's panel stand on.
4. The seen tutorials: **goes through** the save's precedent for something shown once, the campaign's `unshown`: a list on the campaign, cleared by Clear save and absent from a new campaign.
5. The sign: End turn's settle-phase sign (game-icons' Village), the file the game already loads.

**Traps:**

- Every e2e spec that opens a chronicle on its settle phase on a new campaign (`launchedAs`, `openedOnCapstone`, `openSaved` and their callers: settle, settled, capstone, frame-press, resume, continue, launch, screen-change and others) will meet the tutorial over the screen after the capstone's window and fail. The specs' campaigns are built through the rules (`DOGMAS.md` _Testing_, "A spec opens on the save it wrote"): the rules' own helper that marks a tutorial seen is what the shared helpers use for their default campaign, and the proof spec alone opens on a campaign that has not seen it. Nothing in `e2e/` writes the seen list by hand. Check every helper that defaults to `freshCampaign(CATALOGUE)` in `e2e/chronicle-screen.ts` and `e2e/shared-page.ts`.
- The rules keep the list (the campaign is rules state and the save is `writeSave`/`readSave` in `src/rules/save.ts`), but the tutorials and their sentences are the UI's: the catalogue does not hold them. Where the closed set of tutorial ids lives, and where an id the game no longer holds is dropped on reading (as the campaign's reader drops a card it cannot resolve), is the implementer's to decide; `DOGMAS.md` _Code_ "Data coherence is never deferred" holds either way.
- `npm run forge` and `npm run menu-picture` build campaigns through `freshCampaign`; a forged save will meet the tutorial, which is right, but `menu-picture` shoots the map from the running game and must not shoot a tutorial over it — check it.
- The dark with a hole: the overlay's scrim is one `Rectangle` today (`src/ui/pointer.ts` `createScrim`). A hole is not a property Phaser rectangles have; how to cut it (a mask, which is a filter in Phaser 4, a render texture erased, or pieces round the hole) is read in `node_modules/phaser/skills/` and `docs/PHASER.md` before choosing. A Phaser Layer takes no filter. The scrim must stay one interactive object over the whole screen so a press through the hole lands on it and does nothing.
- The back key: under a scrim the back key is the overlay's (`docs/INTERFACE.md`, the menu's and the chronicle screen's back walk). Under the tutorial it steps the tutorial and nothing else; it must not reach the menu.
- The capstone's opening window and the tutorial both stand on the overlay's scrim; the tutorial is raised as the opening window closes, not after a fade, so the scrim does not drop and rise between them.
- A spec rests before it presses what just changed (`DOGMAS.md` _Testing_; `docs/PHASER.md` on the first frame a new object takes clicks): the panel moves on Next, so the next press waits a frame.
- The hand rests sunk under the screen's foot: its lit box is what shows on screen, cut at the screen's edge, so the panel is placed over what is seen.

**Plan:**

1. The rules: the campaign keeps the tutorials seen, a new campaign none; a helper marks one seen; the save writes and reads them. A Vitest test on the fixture: a tutorial marked seen is still seen after the save is written and read back, and a new campaign has seen none. Leaves the game unchanged on screen.
2. The text entries and the tutorial on the chronicle screen: the panel, its paragraphs stepped by Next and the back key, closed by Got it, the scrim with its hole, the arrow, the placement; raised on the settle phase once the capstone's opening window closes, where the campaign has not seen it; Got it marks it seen and the save is written. The placement and the arrow's ends are pure layout and may carry a Vitest test beside the module (`DOGMAS.md` _Testing_ on the UI's pure functions).
3. The specs: the shared helpers' default campaigns have the tutorial seen through the rules' helper; `e2e/tutorial.spec.ts` opens a launched chronicle on a new campaign and walks it.
4. The four pages, as written in Spec.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof: `npx playwright test e2e/tutorial.spec.ts -x` — on a new campaign the capstone's window closes onto the tutorial's first paragraph beside the settle phase's panel, every word read from the text entries; a press on the scrim leaves it on that paragraph; the back key takes the second, beside the hand; Next takes the third, beside End settle phase; Got it takes it down, the hand presses again, and the save's campaign holds it seen; the chronicle opened again on its settle phase raises no tutorial.
- CI's, on the push: the whole suite; the specs most exposed to the default campaign's change are `settle`, `settled`, `capstone`, `frame-press`, `resume`, `continue`, `launch`, `screen-change`.
- The visual check through the `visual-check` skill: the panel at each paragraph on 1280 by 720 at density 1.5 and 1920 by 940, against `.playwright/tutorial/shots/` and the page.
