# The collection screen made once

**Line:** The collection screen made once — no press on the collection screen and no mode change destroys a game object to draw it again: a press changes what stands through its setters, a mode's things are made the first time the mode opens and kept, hidden, while the screen stands, and a row or a stack is made as its card first enters. Done when that holds in `src/ui/collection-screen.ts` and the pieces it lays, `e2e/deck-editing.spec.ts` passes on it, the frame at a press and at a mode change is measured again and reported, and `npm run check`, `npm test` and `npm run lint` pass.

**Spec:** `DOGMAS.md` _Stack_, "A game object is made once and changed in place", is the rule this line applies to one screen. `docs/META-SCREENS.md` _The collection screen_ is the screen as it stands and as it stays: every sentence of it holds before and after, and none is added or changed. No player-facing sentence is new.

What the rule means on this screen:

- A thing is made the first time it is shown, and no sooner. At the screen's opening: the collection mode's papers, heads and words, the collection's stacks, the civilizations' piles. At the deck editing mode's first opening: its head, its buttons, the civilization's paper, the section words and counts, the rows, the empty deck's box. At the civilization mode's first opening: its head, its paper, its section words and counts, its stacks, the city section's card. A row or a stack of a card the deck comes to hold after that is made as the card enters.
- Once made, nothing is destroyed before the screen is left. What no longer stands is hidden; what stands again is shown where it now belongs, reading what it now reads. A row whose last copy leaves is hidden and the rows under it move up; the same card added back shows that row again.
- A press changes what it changes and nothing else, each thing through its setters, and a setter runs only where its value moved.
- A mode change moves and shows what the modes share (the collection's panel, its stacks from seven to a line to five and back, their readings and their dim) and hides what the mode left.
- The dragged copy keeps its short life: made as it is lifted, destroyed as it lands or comes home, as shipped. A card shown large and a small card are not this screen's and stay as they are.

**Doc-impact:** none — the screen reads and reacts as `docs/META-SCREENS.md` says, and `DOGMAS.md` already holds the rule.

**Scope:**

- In: the three modes of the collection screen made once and changed in place, as written above; the pieces they are laid from (`src/ui/collection-stack.ts`, `src/ui/deck-panel.ts`, `src/ui/civilization-pile.ts`, the small drawn button of `src/ui/chrome.ts`) taught to read again and to move.
- In: the frame at a press and at a mode change measured again by the parked probe, and reported at the hand-back beside the numbers below.
- Out: anything the player sees or presses. Every look, every place, every press, drag, scroll and key stays as shipped, the two differences below excepted.
- Out: the launch screen, which makes its content again the same way; its own line holds that. The pile selected and unselected changing in place is that line's: here a pile only reads its counts again.
- Out: the browse, which is made as it opens and destroyed as it closes, and the cards shown large (`src/ui/stack.ts`), which are made again at each change. Both stand as they are.
- Out: a new spec. Nothing a player could state changes, and `DOGMAS.md` _Testing_ refuses a test on how a screen is built and an object named or shaped for a spec.
- Decided, a difference from today the page already words: a panel running on after a fling keeps running when a press changes the other panel. Today any edit stops both, since both are made again; the page says "a key, the wheel or a press landing on the panel stops it".
- Decided, a difference from today: a dragged card sliding home finishes its slide when an edit lands meanwhile. Today the edit takes it down at once. A mode change still takes down a card sliding home and a card carried.
- Decided: a press and a mode change still take down the small cards a name raised, as today, and the navbar's influence is read again at each edit, as today.
- Decided: a mode opens with every panel at its top, and an edit leaves each panel where it stood, a panel that shrank standing no further than its new last line: the page's sentences, as shipped.
- Decided: the civilization mode keeps the rows that stood as it opened until it is left, a card taken down to no copy standing dimmed where it stood; the next opening stands the deck's rows of that moment. The stacks kept hidden from an earlier opening are shown again for the cards that stand, in the places of this opening.
- Decided: the modes keep opening on whichever civilization is handed, as the code does today, the campaign holding one. What a row or a stack reads, its civilization's city among it, is read when it is shown.
- Decided: the cards under a stack's face come and go with its copies, hidden and shown, never destroyed.
- Reconcile, what was chosen for each likeness:
  - A panel whose content changes in place exists: the chronicle's log (`src/ui/log.ts`) and the pinned achievements (`src/ui/pinned-achievement.ts`) lay their panel once and hand it its new frame, its new last line and its new reacting things. The collection screen's panels go through that same door as it stands.
  - The kit button that takes the pointer (`createChromeButton`) switches between live and dead in place; the small button under a stack (`createDrawnButton`) is made live or greyed for good. They become one in this: the small button learns to switch in place, its look in each state as shipped.
  - The pile is shared with the launch screen. It learns to read its counts again and nothing more; its three standings stay fixed at its making, the launch screen's line owning that change.
  - What comes and goes in numbers and has no identity goes through `src/ui/pool.ts` as it stands.

**Traps:**

- Where the freeze is. Measured before this line on the user's graphics card (headless Chromium through ANGLE, the deck editing mode, a quiet frame 16.7 ms): the frame at a press is 33–83 ms on a new campaign (8 stacks) and 150–200 ms with the Stone Age learned (24 stacks); a mode change is 50–67 ms on a new campaign, and with the Stone Age learned 67–83 ms into the civilization mode and 167 ms into the two others. Under the profiler nearly all of it is texts drawn again and uploaded (`texImage2D`, `updateText`, `syncFont`); the save's write is 0.5 ms. So a text set again, and above all a card face read again, is the cost this line removes: a setter that runs on every stack at every press, or a face read again where its tone did not move, brings the freeze back. A mode change dims and undims only the stacks whose dim moves.
- Everything a thing hands the panel is read when it is used. Today each lay closes over that moment's campaign, deck and mode: whether a stack has a copy free, what a press adds to, the rows that stood, where a dragged copy starts from (`carry.copy` reads the stack's laid box). Made once, a closure kept from the first lay answers for that first moment.
- A stack's place is baked into its parts as they are made, and its box and its hit test (`liesUnder`, the `Held` boxes) with it; the collection's stacks stand seven to a line in one mode and five in another, and the reacting things the panel is handed follow them.
- A price's button is as wide as its number, its glyph and their margins. A copy bought changes the number, so the button is fitted again, the reacting box moves with it, and in the civilization mode the reading stays centred between its two buttons. There the right button is + while a copy owned is free and the price once none is: two different things at one place, swapping at a press.
- The greyed state is more than the button's face: the price's number and the sign are drawn in the greyed ink, and the price's glyph in the greyed ink where it is drawn in influence's colours otherwise (`chipAt` in `src/ui/resource-bar.ts` takes its colour as it is made).
- A stack's dim is a tone its face and the cards under it take as they are made; `CardFace.read` takes a tone, a card back has `wear`. The stack's container carries `dimmed` as data and a row `card`, which the specs read.
- `Panel` (`src/ui/panel.ts`) has `place`, which takes a new frame, how far across what it holds stands, a new last line and new reacting things, and `show`; it has a way to its foot and none to its top. `src/ui/panel.ts`, `src/ui/scroll.ts` and `src/ui/collection-layout.ts` were being changed by another line as this dossier was written, the collection screen's cards cut in half: they are read as they stand at the delivery. `place` asks for the thing under a still pointer to be read again, which is what puts the hover look and the cursor right after a press under a pointer holding still (`docs/PHASER.md` _What the pointer is over_, _Press, drag and release_); `e2e/deck-editing.spec.ts` holds the cursor there.
- A panel's content is cut by a filter (`docs/PHASER.md` _Filters and masks_); what joins a panel after it is made joins its root, inside the cut.
- `collection-stack.ts`'s lines and stacked cards and `deck-panel.ts`'s pale edge are also the browse's (`src/ui/browse.ts`), and `createPile` the launch screen's: both keep standing exactly as they do.
- The three files derive constants from `ROOM` (`src/ui/navbar.ts`) when their modules load.
- The specs read a thing as standing where it is shown, up through its parents, and count the shown ones: a hidden row reads as no row. The heads are read by name (`collection-mode`, `deck-editing-mode`, `civilization-mode`) to tell the mode standing. A spec's reading moves only where it rested on a thing being destroyed; no assertion on what the player sees is changed or loosened.
- Where keeping today's behaviour and making once pull apart on something this dossier does not name, it is a deviation to report, not to settle.
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. `src/ui/chrome.ts`: the small drawn button switching between live and greyed in place. Leaves every screen as it stands.
2. `src/ui/collection-stack.ts`, `src/ui/deck-panel.ts`, `src/ui/civilization-pile.ts`: each piece able to read again and to stand somewhere else — a stack with its reading line and its buttons, a row, a section's word and count, the empty deck's box, a pile's counts. Leaves the collection screen still making everything again, and the browse and the launch screen as they stand.
3. `src/ui/panel.ts`, where the screen needs it: a panel stood at its top on demand.
4. `src/ui/collection-screen.ts`: the screen made once, a press changing what stands and a mode change moving, showing and hiding it. Leaves the line's rule holding.
5. `e2e/`: the readings that rested on a thing being destroyed, moved; nothing else.
6. The probe run, its numbers into the hand-back.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `e2e/deck-editing.spec.ts` (`npx playwright test e2e/deck-editing.spec.ts -x`), the one that walks a press most directly. The measure: `.playwright/made-once/probe.spec.ts`, parked outside the tree and git-ignored, copied into `e2e/`, run alone with `MADE_ONCE_RUN=after` set and one worker, its copy deleted after; it writes `.playwright/made-once/after-*.json` beside the `before-*.json` of this intake. Expected, not measured: the frame at a press within two quiet frames (33 ms) on both campaigns, and a mode change after its mode's first opening likewise; a longer one is reported with what it went to, never tuned around. The machine may be busy with a game: a number far off is run again before it is believed. Then the `visual-check` skill on the three modes at 1280 by 720, after presses and after going round the modes twice: no thing left showing from a mode that was left, no row or stack out of its line, a dimmed stack and a greyed button reading as before, a button under a pointer holding still wearing its hover look. CI proves on the push the other specs that walk the screen or its shared pieces: `collection`, `civilization-mode`, `frame-press`, `browse`, `launch`.
