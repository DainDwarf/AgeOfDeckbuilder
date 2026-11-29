# The meta screens' navbar

**Line:** The meta screens' navbar — the navbar moves from the left edge to a bar across the top, on the kit: the three screens' buttons in its middle, the influence as its glyph and its number with no word and the Menu button at its right end, each screen's room 240 units wider. Done when the campaign, launch and collection screens wear one navbar along the top and nothing down the left edge, as `docs/META-SCREENS.md` and `docs/LOOK.md` say below, `e2e/campaign.spec.ts` passes on it, and `npm run check`, `npm test` and `npm run lint` pass.

**Spec:** the sentences below, written out. The look the user picked is on https://claude.ai/artifact/6UzC6LVL23ajwniPZqj1hu, under "A bar that navigates the three screens", with these picks: on the kit's panel; silver buttons, the standing one in its well; in the bar's middle; the influence left of Menu; no Main menu button. The page is a picture of the pick, drawn by a page from the kit's files; the game's own kit calls are the look.

`docs/META-SCREENS.md`:

- The page's opening line: "the main menu, the navbar and the bar the three others wear" becomes "the main menu, the navbar the three others wear".
- _The main menu_: "It wears no navbar, no bar and no Menu button." becomes "It wears no navbar and no Menu button."
- _The navbar and the bar_ becomes _The navbar_, its paragraph: "The campaign screen, the launch screen and the collection screen wear the same navbar, and the main menu and the chronicle screen wear none. The **navbar** is a panel along the top edge, the whole width of the screen. In its middle stands one button per screen of the meta but the main menu, side by side: **Campaign**, **Chronicle**, which opens the launch screen, and **Collection**. The button of the screen standing is sunk in a well, as a latched button is, and reacts to no press; the others stand as buttons, and a press opens their screen. At the navbar's right end the influence reads as influence's glyph and the number, and the Menu button stands right of it. The pointer resting on the reading raises its tooltip under it, the reading's name over its sentence; the reading reacts to no press. The back key leaves each of the three for the main menu, once nothing is left on the screen to back out of."
- _The campaign screen_: "The room the navbar and the bar leave the campaign screen" becomes "The room the navbar leaves the campaign screen"; "on a scrim over the whole screen, the navbar and the bar among it" becomes "on a scrim over the whole screen, the navbar among it".
- _The launch screen_: "which wears the navbar and the bar. The room they leave holds" becomes "which wears the navbar. The room it leaves holds"; "the navbar and the bar among it" becomes "the navbar among it", in the paragraph of the selected pile and in the browse's.
- _The collection screen_: "The room the navbar and the bar leave the collection screen" becomes "The room the navbar leaves the collection screen"; "the navbar and the bar among it" becomes "the navbar among it"; "over the panels, the navbar and the bar" becomes "over the panels and the navbar".

`docs/LOOK.md`, _The chrome_:

- A new paragraph after **The main menu**: "**The navbar** is a panel run across the screen's top and on past it and past both sides, so it shows its rim along its foot alone. Its three buttons are a window's, narrower, side by side in its middle, in the bright silver; the button of the screen standing sits in a well, its word in the pale ink. The influence reads at its right end as a stock reads on the resource bar, its glyph as large and its number in the charcoal's ink, and the Menu button stands right of it."
- **A button**: "its bright silver for a window's other buttons, the Menu button," becomes "its bright silver for a window's other buttons, the navbar's buttons, the Menu button,".
- **A well**: after "A latched button's sign stands in the pale ink." comes "The navbar's button of the screen standing sits in one, and reacts to nothing."
- The section's last paragraph: "The main menu, the Menu button and the menu's windows wear the chrome." becomes "The main menu, the navbar, the Menu button and the menu's windows wear the chrome." The sentence after it stands as it is.

`docs/INTERFACE.md`, _A card's names and its label_, the influence disc: "as the bar's reading does" becomes "as the navbar's reading does".

Player-facing text: no entry is new. The reading's tooltip reads the entry `label.influence` as its name over the entry `tooltip.influence`, both as they stand. The entry `navbar.title` goes with its last reader.

The look's measures; they stand in the code and on no page:

- The navbar is 48 tall, the strip's height, across the design's 1280.
- A screen's button is 164 by 40, its word bold at 18, the three 8 apart, the group's middle on the design's middle.
- The influence's glyph is the resource bar's, 22 a side, its number at 18 starting 6 past the glyph; the reading's right end stands 20 left of the Menu button.
- The Menu button stands where it stands today.
- The room a screen is laid out in starts at the left edge and 48 under the top: 1280 by 672.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`.

**Scope:**

- In: the navbar as written above, on the campaign, launch and collection screens; the left panel, the game's name on it and today's flat bar go.
- In: the room 240 wider. Each screen follows its own layout in it, as it does today from the room's measures: the tree shows more of itself, the launch screen's arrow runs the wider room, the collection keeps its stacks to a line in each mode with wider margins. Nothing of a screen's content is laid out again here; the three screens' own lines do that.
- In: the specs and the `e2e/` helpers that read the navbar, the bar or the room's left edge, moved to what stands.
- Out: the paper, the buttons, the wells and the plates of the three screens under the navbar. The tree's learned plates keep their flat grey well.
- Out: a Back button, a Main menu button on the navbar, the screen's name, the game's name. The user took none.
- Out: the Menu button, its menu and what it lists; the back key. All as shipped.
- Out: the meta screens' one design of 1280 by 720. On a window of another shape the navbar ends with the design, as today's bar does.
- Corner, decided: the collection screen's three modes are one screen, so Collection stands sunk in all three and a press on it does nothing in any, as today.
- Corner, decided: the influence disc at a card's foot raises the same tooltip as the navbar's reading, as `docs/INTERFACE.md` says it does: the name over the sentence there too.
- Corner, decided: the buying of a copy on the collection screen moves the navbar's number at once, as it moves the bar's today.
- Reconcile, what the user chose for each likeness:
  - The three buttons go through the main menu's silver button as it stands: the kit's bright silver, the word bold at 18, 40 tall, the kit's hover and pressed looks. The width differs, 164 against 320.
  - The standing screen's button is a latched button: the kit's well, its word in the pale ink, as the latched Icons button wears its sign. The one difference meant, kept from today's navbar: it is dead, with no press, no lighter look under the pointer, and the arrow over it.
  - The influence goes through the resource bar's wordless reading: its glyph at the resource bar's size, its number in the charcoal's ink, its tooltip the name over the sentence. The user set the glyph at 24 on the page and then took the resource bar's 22, one size for one kind of reading.
  - The navbar's paper is the kit's panel as the resource bar's and the band's, at a strip's rim, run past the edges it stands against.
  - The Menu button is the one every screen wears, as shipped.
  - The name: the merged thing is the navbar; "the bar" as a second thing of the meta screens leaves the pages and the code's words.

**Traps:**

- The three screens read their room from `ROOM` in `src/ui/navbar.ts` when their modules load, and `src/ui/tree.ts`, `src/ui/launch-screen.ts` and `src/ui/collection-screen.ts` derive constants from it at the top of the file. The intake shot all three screens, the collection in its three modes, with the room at 0 across and 48 down and nothing else changed: each lays out right, with nothing off the screen and nothing overlapping.
- A meta screen's camera is cut to the design (`holdDesignSpace`, `src/ui/design-space.ts`), so a panel run past the design's edges is cut there, and so is the tree where it slides past the left edge, which the left panel covered until now.
- A reading's number is made in the old paper's dark ink (`createReading`, `src/ui/resource-bar.ts`); the resource bar inks its numbers by what they stand on. On the kit's charcoal the navbar's number takes the charcoal's ink.
- The well the navbar wore is the flat grey one `src/ui/navbar.ts` exports, and `src/ui/tree.ts` reads it for a learned plate. It stays for the tree; the navbar's button takes the kit's well.
- `src/ui/main-menu.ts` reads the list of the three screens and their words from `src/ui/navbar.ts`, and `src/ui/menu.ts` reads `navbar.chronicle` for the launch warning's title. Both stand.
- `e2e/chronicle-screen.ts` waits for a meta screen on the navbar's names (`campaignShown`, the screen an entry of the main menu opens), `e2e/campaign.spec.ts` reads how a navbar button stands by a well of its own name, and `e2e/tree.spec.ts` reads the room's left edge off the object named `navbar`. The kit's well is read by `pieceWornOf`.
- The card's influence disc raises its tooltip in `src/ui/card-face.ts`, and `e2e/hover.spec.ts` reads it.
- `docs/PHASER.md`: _Across a restart_ for a screen opened from another's button, _What the pointer is over_ and _Press, drag and release_ for a button that comes live under a pointer holding still, _Textures_ for the kit's sheet.
- A game object is made once and changed in place (`DOGMAS.md` _Stack_): the navbar's parts are made once a scene, and the number is set, never made again.
- A look's measures stand in the code: the pages take the sentences above and no number.
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. `src/ui/navbar.ts`: the navbar along the top from the kit's pieces, the room's measures, the influence's reading without its word and with its name in the tooltip. Leaves the three screens wearing the navbar in the wider room.
2. `src/ui/card-face.ts`: the influence disc's tooltip, the name over the sentence. `src/ui/text.ts`: `navbar.title` gone.
3. `e2e/`: the helpers and the specs that read the navbar, the bar, the room's edge and the two tooltips, moved to what stands; `e2e/campaign.spec.ts` holding the line's sentences: the three buttons, the standing one in its well and dead, a press on another opening its screen, the influence read without a word, its tooltip naming it.
4. `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`, as written out above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `e2e/campaign.spec.ts` (`npx playwright test e2e/campaign.spec.ts -x`). Then the `visual-check` skill on the three screens, the collection in its three modes, at 1280 by 720 and at 1720 by 720: the navbar across the design, nothing down the left edge, nothing of a screen under the navbar, the influence's tooltip clear of the Menu button. CI proves on the push the other specs that walk a meta screen: `archipelago`, `boot`, `browse`, `civilization-mode`, `collection`, `console`, `continue`, `cursor`, `deck-editing`, `ending`, `frame-press`, `hover`, `inspect`, `launch`, `launch-warning`, `main-menu`, `manage-save`, `pin`, `reference`, `resume`, `tree`, `window`.
