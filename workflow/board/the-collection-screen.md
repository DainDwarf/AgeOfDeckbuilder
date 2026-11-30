# The collection screen

**Line:** The collection screen — the collection screen laid out again on the kit: a panel's paper under each of its panels, each panel's head on its paper over a faint rule, seven, five and eight stacks to a line, the civilizations' panel wide enough for its scrollbar, the kit's buttons and plates in place of its flat grey pieces, and the issues found at the intake fixed. Done when the three modes stand as `docs/META-SCREENS.md` and `docs/LOOK.md` say below, `e2e/collection.spec.ts` passes on it, and `npm run check`, `npm test` and `npm run lint` pass.

**Spec:** the sentences below, written out. The look the user picked is on https://claude.ai/artifact/2uxdeQtpRGvYZmE9ntZyRA, under "Your picks, the civilizations' panel widened". The page is a picture of the pick, drawn by a page from the kit's files over cards cut out of the game's shots; the game's own kit calls are the look. The issues read off today's screen are on https://claude.ai/artifact/ULpoPqrBXwCDu8N5zNAu4m, under "The issues".

`docs/META-SCREENS.md`, _The collection screen_:

- Second paragraph: "A panel holding more than its room shows scrolls, its word standing still over it and its cards cut at the panel's edges." becomes "A panel holding more than its room shows scrolls, its head standing still over its cards, and its cards cut where its head ends and at its foot."
- The collection mode: "five stacks to a line" becomes "seven stacks to a line". "On the line of the count, at the stack's right edge, the card's price stands as a button on the panel's paper, influence's glyph and the number in ink," becomes "The line of the count is as wide as the card, and at its right end the card's price stands as a button, influence's glyph and the number in ink,". "The right panel is as wide as a pile and its margins, under its word, centred, and holds the civilizations the campaign owns top down, each a pile as on the launch screen, and a press on a pile" becomes "The right panel is as wide as a pile, its margins and the room of its scrollbar, under its word, centred, and holds the civilizations the campaign owns top down, each a pile as on the launch screen, at rest: not raised, not ringed and not dimmed. A pile stands in the middle of the room the scrollbar leaves, whether the scrollbar shows or not, and a press on a pile".
- The deck editing mode: "and a button stands on each side of the line between them, at the height of the panels' words: on the collection's side the way back to the collection mode, on the civilization's side the way into the civilization mode." becomes "and a button stands at each panel's head, at its end nearest the other panel: at the collection's the way back to the collection mode, at the civilization's the way into the civilization mode." "The collection stands four stacks to a line" becomes "The collection stands five stacks to a line". "The civilization's panel stands under the civilization's name, at the panel's right end, and holds" becomes "The civilization's panel reads the civilization's name at its head's right end, and holds". "Each card is a row in a card's colours, reading" becomes "Each card is a row on a plate of its own, reading". "a pale edge around its row, fixed there and never removed" becomes "a pale edge around its plate, which is as wide as the others, fixed there and never removed". "Let go anywhere in the room on the other side of the line between the panels, the card is added or removed as a press does it, and while the dragged card is over that side, a pale dashed edge stands inside it." becomes "Let go anywhere in the room on the other panel's side, the card is added or removed as a press does it, and while the dragged card is over that side, a pale dashed edge stands inside that panel's cards, clear of its scrollbar."
- The civilization mode: "The civilization's name and the word Civilization stand over the room, centred," becomes "The civilization's name and the word Civilization stand at the panel's head, centred,". "six stacks to a line" becomes "eight stacks to a line". "between two buttons on the panel's paper;" becomes "between two buttons, on a line as wide as the card;".

`docs/LOOK.md`, _The chrome_:

- **A panel**: "an answer, the capstone with what its text names, a tooltip and a refusal's note each stand on one." becomes "an answer, the capstone with what its text names, a tooltip, a refusal's note, each panel of the collection screen and each row of a civilization's deck there each stand on one."
- A new paragraph after **The navbar**: "**The collection screen's panels** are panels a little inside their share of the room, so the page shows between two of them and round them. A panel's word, its civilization's name and its mode buttons stand at its head, on the charcoal, in the charcoal's ink, over a faint rule run from one side of the panel to the other, the rule that stands over the wheel's two rows in Controls. Its cards are cut at that rule and at the inside of the rim's foot, and its scrollbar stands inside the rim. A mode button is city mode's Close in the bright silver. Under a stack the price, − and + are small buttons in the bright silver, the price's glyph in influence's colour and in its outline; one that can do nothing wears the disabled button darkened as the main menu's greyed Continue does, its glyph and its word in that faint ink. A row of a civilization's deck is a panel as an answer's, its name in the charcoal's ink and its kind fainter, lighter under the pointer as an answer is; the city section's row wears a pale edge round its panel and is not lighter. The counts under a stack, beside a section's word and under a pile read as words in a fainter ink, on no chip. A pile stands at rest: not raised, not ringed and not dimmed."
- **A button**: "its bright silver for a window's other buttons, the navbar's buttons, the Menu button," becomes "its bright silver for a window's other buttons, the navbar's buttons, the collection screen's mode buttons, its prices and its − and +, the Menu button,".
- The paragraph of the inks: "as are the rule over the wheel's two rows in Controls and the rule over the ending screen's total." becomes "as are the rule over the wheel's two rows in Controls, the rule over the ending screen's total and the rule under a head of the collection screen's panels." In the same paragraph, "Under the pointer an answer a left click would take, the capstone's panel, the capstone's row of the ledger and a line of the log that reads a tile are lighter, as a pile's round is." becomes "Under the pointer an answer a left click would take, the capstone's panel, the capstone's row of the ledger, a line of the log that reads a tile and a row of a civilization's deck are lighter, as a pile's round is."
- The section's last paragraph: "The main menu, the navbar, the Menu button and the menu's windows wear the chrome. The campaign, launch and collection screens otherwise keep a flat grey paper of their own, their buttons, wells and plates drawn on it." becomes "The main menu, the navbar, the Menu button, the menu's windows and the collection screen wear the chrome. The campaign and launch screens otherwise keep a flat grey paper of their own, their buttons, wells and plates drawn on it." The sentence after it stands as it is.

Player-facing text: no entry is new and none changes. The counts read `Copies {copies}`, `In deck {held}/{copies}` and `{held}/{copies}` as they stand, the mode buttons `Collection »` and `« Civilization`.

The look's measures; they stand in the code and on no page:

- A panel's paper stands 4 inside its share of the room on each side and at the foot, and starts 6 under the navbar's foot; its rim is the navbar's.
- A head is 49 tall from the paper's top. The rule stands at the head's foot, 1 thick, from 5 inside the paper on each side. The cards' room starts 2 under the rule, ends 6 over the paper's foot and stands 6 inside the paper on each side: 605 tall, where today's is 585.
- A head's word is bold at 18, as today, a centred one on the middle of its panel's share, one at an end 24 from the share's edge. A mode button is 26 tall, its word bold at 14, 11 off each end, 24 from the share's edge.
- The civilizations' panel's share is 188 wide (today 160); the deck's panel's stays 400. A pile stands 7.5 clear of the scrollbar's room and of the cards' room's left edge.
- Stacks to a line: 7 in the collection mode, 5 beside the deck, 8 in the civilization mode; a stack as far from the next as today, a full line centred in the cards' room, a line of stacks 240 under the one over it, as today.
- The line under a stack is 124 wide, the card's width, 22 tall as today; the price ends at its right end, − starts at its left end.
- A row of the deck is 30 tall and 4 from the next, as today, 14 inside the cards' room on each side; the city section's row is as wide as the others, its pale edge 2 outside it.
- The scrollbar is 8 wide as today, 2 inside the cards' room's right edge.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`.

**Scope:**

- In: the three modes laid out and dressed as written above; the line between the two panels goes, and so do the outlined mode buttons, the flat grey price, − and + and the flat grey rows.
- In: the issues read at the intake. The pile no longer dimmed. The cards cut at a drawn edge, top and foot. The line under a stack as wide as its card, in every mode. The city section's row as wide as the others. The thin speckled lines round a row gone with the flat rows, the city's pale edge drawn clean. The dashed landing edge clear of the scrollbar. The scrollbar inside the paper's rim.
- In: a live button a press makes again under a pointer holding still wears its hover look at once.
- In: the specs and the `e2e/` helpers that read the stacks to a line, the pieces worn and the places moved.
- Out: the screen's content made once and changed in place. The screen keeps making its panels again at each edit and each mode change; that is the line **The collection screen made once**, the next on the board.
- Out: every press, every drag, every scroll and every key of the screen, and what a card shown large does. All as shipped.
- Out: anything of v0.0.7. Several civilizations take a pile each down the right panel, which this line widens for its scrollbar; the starting city's points would stand at the right of the settle section's cards in the civilization mode; a sticker is the card's everywhere and is put on from a tray v0.0.7 designs. Nothing is drawn or kept for the last two.
- Out: the pile's look beyond its rest state: whether it keeps its card face up is the launch screen's line.
- Out: the words. `Collection »` stays on both buttons that wear it and "Collection" reads under the navbar's own; the user looked and kept them.
- Out: the meta screens' one design of 1280 by 720.
- Corner, decided: the empty deck's dashed box, the section words and their counts, the dimming of a stack whose copies the deck all holds and of a card taken down to no copy stand as they are.
- Corner, decided: a dragged row is carried as its plate, a dragged stack's card as a card face, as today.
- Corner, decided: the price under a dimmed stack is not dimmed, as today.
- Corner, the fit accepted: with the line as wide as the card, the count and the price stand clear of each other up to ten copies (1.6 to spare at `In deck 10/10` beside a price of 512, measured in the shipped font); at eleven copies and a four-digit price the count runs 5.2 under the price.
- Reconcile, what the user chose for each likeness:
  - A panel's paper is the kit's panel at the rim the navbar and the resource bar wear.
  - The line under a head goes through the game's faint rule as it stands. A groove, dark over light, was served first as a new mark and taken; told the rule existed, the user took the rule: "use the same faint rule the game already uses".
  - The words at a head take the charcoal's ink, as every word on a panel does; their size stays.
  - A mode button becomes city mode's Close exactly, in the bright silver where Close is gold: 26 tall, its word at 14.
  - The price, − and + are the kit's bright silver button at their own small size, a difference meant: they stand on the line under a card.
  - A greyed price or − goes through the main menu's greyed Continue: the disabled button darkened, the faint ink.
  - A row of the deck goes through an answer's plate: the panel at an answer's rim, lighter under the pointer through its veil, never darkened here. The city section's row wears no veil.
  - The counts stay words in the fainter ink, apart from the counter chip a chronicle pile's count and a browse's stack wear: a difference meant, fifteen chips under fifteen stacks being heavy.
  - The pile gets a third state beside the launch screen's two: at rest. The launch screen's selected pile and its others stand as they are.
  - The scrollbar stays the one every panel and a browse wear.
  - The dashed landing edge stays the dashed line it is.

**Traps:**

- The screen makes everything again at each edit and each mode change (`screen.lay` and `modeLaid` in `src/ui/collection-screen.ts`), against the make-once line of `DOGMAS.md` _Stack_. This line leaves that standing. A kit button made again under a pointer that has not moved wears no hover look until the pointer moves unless it is dressed for where the pointer is: `docs/PHASER.md` _What the pointer is over_ and _Press, drag and release_; `e2e/deck-editing.spec.ts` already holds the cursor under a pointer holding still after an add.
- The three files derive constants from `ROOM` (`src/ui/navbar.ts`) when their modules load.
- A panel's content is cut by a filter and its scrollbar and its dashed landing edge are drawn by `createPanel` in `src/ui/panel.ts`, the edge inside the box a card lands in: `docs/PHASER.md` _Filters and masks_. The scrim over a card shown large covers the navbar too.
- `createPile` (`src/ui/civilization-pile.ts`) knows selected and not; the launch screen is its other reader and keeps both. `PILE_SPAN` is the pile's width, its backs' steps among it.
- A row's words are made in the dark ink of the flat grey row (`LOOK.affordableCard.ink`) and its kind in `LOOK.faintInk`, a dark grey that does not read on the charcoal. On the page the name and the cost read in the charcoal's ink and the kind and the copies' sign in that ink at 62 in a hundred; the cost's glyphs keep their colours.
- An answer's plate and its veil are `createLitPanel` in `src/ui/answer-plate.ts`. The main menu's greyed Continue is the kit's steel tinted by `darkeningOf(LOOK.greyedContinue)`, its word in `LOOK.greyedContinueInk` (`src/ui/main-menu.ts`). Close's measures stand in `src/ui/city-panel-layout.ts` and its word's style in `src/ui/city-panel.ts`. The faint rule is `faintRule` in `src/ui/design-space.ts`.
- The kit paints a shaded strip across a button's foot and the game lifts it (`src/ui/chrome-kit.ts`): a 22-tall button is drawn through the same calls as any other, never from the file.
- The count's and the price's widths are read through `ownBoxOf`, as every text's is.
- `e2e/collection.spec.ts` reads five stacks to a line and the two panels' scrollbar thumbs, `e2e/deck-editing.spec.ts` four stacks to a line and the object named `landing-edge`, `e2e/civilization-mode.spec.ts` six to a line and the reading centred between its two buttons. A kit piece worn is read by `pieceWornOf`.
- The entries of `src/ui/look.ts` that only the flat pieces read go with their last reader (`panelDivide`, `modeButtonEdge` and their like); `panelFill` and `greyedFill` are checked for other readers before they go.
- A look's measures stand in the code: the pages take the sentences above and no number but the stacks to a line, which they already count.
- The intake judged everything on shots of a 1920-wide window. Nothing was looked at on a 1280-wide one, where a unit is one pixel: the rule, the plates' rims and the 22-tall buttons are the things to look at there.
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. `src/ui/collection-layout.ts`, `src/ui/collection-screen.ts`, `src/ui/panel.ts`: the shares, the papers, the heads on them, the rule, the cards' rooms, the stacks to a line, the civilizations' panel widened, the scrollbar and the landing edge inside. Leaves the three modes laid out on the kit's paper, their buttons and rows still flat.
2. `src/ui/collection-stack.ts`: the line under a stack as wide as the card, the price, − and + as kit buttons, greyed as written. `src/ui/collection-screen.ts`: the mode buttons as Close's.
3. `src/ui/deck-panel.ts`: the rows on plates, the city section's row among them.
4. `src/ui/civilization-pile.ts`: the pile at rest, read by the collection screen.
5. `src/ui/look.ts`: the entries nothing reads any more.
6. `e2e/`: the specs moved to what stands; `e2e/collection.spec.ts` holding the line's sentences: seven stacks to a line, each panel on a kit panel, the price a kit button and greyed where unaffordable, the pile not dimmed and clear of its panel's scrollbar room.
7. `docs/META-SCREENS.md`, `docs/LOOK.md`, as written out above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `e2e/collection.spec.ts` (`npx playwright test e2e/collection.spec.ts -x`). Then the `visual-check` skill on the three modes at 1280 by 720 and on a 1920-wide window, scrolled and not, a card being dragged in the deck editing mode: every card cut at a drawn edge, nothing under a scrollbar, the line under each stack inside its card's width, the rule and the plates' rims reading at 1280, a button under a pointer holding still wearing its hover look after a press. CI proves on the push the other specs that walk the screen: `boot`, `browse`, `campaign`, `capstone`, `civilization-mode`, `deck-editing`, `ending`, `frame-press`, `launch`, `main-menu`, `neutral`.
