# The main menu

**Line:** The main menu — a new screen on the kit that the game opens on: the game's name, Continue, an entry for each of the three meta screens, and the menu's Manage Save, Settings and Credits with its links and its version. Done when any address but `continue` boots on the main menu; it holds the game's name on the kit's ribbon across the top of a panel listing Continue, Campaign, Chronicle and Collection, then Manage Save, Settings and Credits side by side, the links and the version; Continue opens the chronicle the save holds and stands greyed while it holds none; the back key leaves each of the three meta screens for it; the menu lists **Main menu** in **Campaign**'s place on every screen that wears the Menu button, and it opens the main menu; an import or a clear gone through lands on it; `npm run check` passes and `e2e/main-menu.spec.ts` is green.

**Spec:** the sentences below, written out. The pressable picture the user settled the look on is https://claude.ai/artifact/BNm1B58KDmeyzvMXfWGQA3 (its "Your picks" state, without the map behind: the map is the next line's).

`docs/GLOSSARY.md`, the screens' rows:

- New row, before **campaign screen**: `| **main menu** | The screen the game boots on, which every screen of the meta is opened from and left for. | title screen, home, start screen |`
- The **campaign screen** row becomes: `| **campaign screen** | The screen showing the campaign, which a chronicle's ending returns to. | home, hub, lobby |`

`docs/META-SCREENS.md`:

- The page's opening line reads "the main menu, the navbar and the bar the three others wear, the campaign screen, the launch screen, the collection screen".
- A new section, first on the page, `## The main menu ✅`, two paragraphs:
  - "The game boots on the **main menu**, and every other screen of the meta is opened from it and left for it. It holds one block, centred on the screen: the game's name, and under it a panel listing **Continue**, **Campaign**, **Chronicle**, which opens the launch screen, and **Collection**, one under the other; then, set apart by a rule, **Manage Save**, **Settings** and **Credits** side by side, the menu's three links under them and the version at the panel's foot. It wears no navbar, no bar and no Menu button."
  - "While the save holds a chronicle, Continue reads where that chronicle stands under its word, the settle phase or its turn, and opens it where it stood. While the save holds none, Continue stands greyed, as tall as it stands otherwise, reads its word alone and reacts to no press. Manage Save, Settings and Credits open the menu's windows of those names over the main menu, on the menu's scrim, and each closes back onto the main menu; the links and the version are the menu's own ([`INTERFACE.md`](INTERFACE.md)). The main menu hears no key: the back key does nothing on it."
- _The navbar and the bar_: "Every screen of the meta wears the same two things, and the chronicle screen wears neither." becomes "The campaign screen, the launch screen and the collection screen wear the same two things, and the main menu and the chronicle screen wear neither." At the section's end: "The back key leaves each of the three for the main menu, once nothing is left on the screen to back out of."
- _The collection screen_, the deck editing mode: "The back key raises the menu in every mode: the modes are ways of showing the one screen, and none stands over another." becomes "The back key leaves for the main menu in every mode: the modes are ways of showing the one screen, and none stands over another."

`docs/INTERFACE.md`:

- _The menu_, first paragraph: "The menu lists **Manage Save**, **Settings**, **Credits** and **Main menu**, which opens the main menu and leaves a chronicle as [`META.md`](META.md) says." The Menu button "stands in the top right corner of every screen but the main menu". The clause "**Campaign** is listed over a chronicle and its ending screen, and nowhere else" goes, and in its place: "the main menu lists Manage Save, Settings and Credits itself ([`META-SCREENS.md`](META-SCREENS.md)), and a window opened from there closes back onto it."
- _The menu_, second paragraph: "and raises the menu only where nothing is left to back out of" becomes "one step per press; where nothing is left to back out of, it raises the menu on the chronicle screen, leaves a screen of the meta for the main menu, and does nothing on the main menu."
- _The menu_, Manage Save: "The press gone through, the campaign screen stands on the save as it now is, whatever screen the menu stood over and whatever the address names." becomes "The press gone through, the main menu stands on the save as it now is, whatever screen the window stood over and whatever the address names."
- _The menu_, the version: "The **version** stands at the foot of the menu's first window, of Credits and of the main menu's panel".
- _The address_: "any other address boots on the main menu, whatever else it names".
- _The debug console_, `seed`: "The main menu, the campaign screen and the collection screen hold no entry."
- _What stands over what_: "The Menu button stands under every scrim, on every screen that wears it".

`docs/META.md`, _The save_: "A chronicle left by the menu's **Main menu** is left standing in the save, and an ended one has left it already."

`docs/CHRONICLE-SCREEN.md`, _The ending screen_: "The scrim swallows every other press, the back key opens the menu over the screen, which closes back onto it, and the way out is the button, onto the campaign screen, or the menu's **Main menu**, onto the main menu. The ending screen is seen once: the chronicle has left the save, and the game boots next on the main menu." The button's own sentence stands: it opens the campaign screen.

`docs/LOOK.md`:

- **A ribbon**: "the ending screen's outcome and the main menu's name stand on a larger one, in a larger type. What a ribbon heads stands on the scrim itself, on no panel, the main menu's name excepted: its ribbon stands across the top edge of its panel, half over it, and reaches past it on both sides."
- **A button**: the gold's list gains "and the main menu's Continue".
- A new paragraph after **A window**: "**The main menu** is a panel as wide as a window of the menu, with no gold band: the game's name stands on a ribbon across its top edge. Its buttons are a window's, Continue in the kit's gold and every other in its bright silver. Continue is taller than the others, where its chronicle stands set smaller under its word, in the dark ink. Greyed, Continue wears the kit's disabled button darkened, its word in an ink as faint as the version's. A faint rule, as a window's, stands between Collection and Manage Save, Settings and Credits, which span the panel's room side by side as a window's two buttons do. The links stand under them with no rule, and the version under the links as at a window's foot."
- The page's last paragraph: "The main menu, the Menu button and the menu's windows wear the chrome. The campaign, launch and collection screens otherwise keep a flat grey paper of their own".

Player-facing entries, in `src/ui/text.ts`:

- `Main menu`: the menu's button, in the place of `Campaign` (today `menu.campaign`).
- `Age of Deckbuilder`: the name on the ribbon, on one line (the navbar's own reads on two).
- Nothing else is new. Continue reads `Continue` over `Turn {turn}` or `Settle phase`, the launch screen's three entries; the three screens read the navbar's `Campaign`, `Chronicle`, `Collection`; the row reads the menu's `Manage Save`, `Settings`, `Credits`; a link's tooltip reads as it does on the menu.

The look's measures, in units, read off the page; they stand in the code and on no page:

- The screen is the meta screens' one design of 1280 by 720. The block is 507 tall from the ribbon's top to the panel's foot and stands centred both ways.
- The ribbon is the ending screen's outcome ribbon as it is made today: 76 tall, type 44. Its middle stands on the panel's top edge.
- The panel is a window's 480 across, the kit's panel at a window's rim, with no gold band. Its foot stands 22 under the version.
- 32 under the ribbon's foot, Continue: 320 across, a button's 40 plus the height of its second line, about 61 in all. Its word is a button's (type 18, bold, the dark ink); its second line is type 16, bold, the dark ink. Greyed it is as tall, its word alone in its middle.
- 14 under it Campaign, then Chronicle, then Collection: a window's buttons, 320 by 40, 14 apart.
- A rule as the menu's over its links: 28 of room, the faint rule in its middle, 420 across.
- Manage Save, Settings, Credits side by side across the same 420: each a third of it less the two gaps of 14, 40 tall, a button's type 18.
- 18 under them the three links, as the menu lays them: wells 40 square, 14 apart, centred, each raising its name under it.
- 12 under the links the version, as at a window's foot.
- Greyed, Continue wears the kit's disabled gold button (the steel End turn wears) darkened by 45 in a hundred, and its word reads in the value the version's ink has.

**Doc-impact:** `docs/GLOSSARY.md`, `docs/META-SCREENS.md`, `docs/INTERFACE.md`, `docs/META.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:**

- In: the main menu as a screen of its own, started at the boot in the meta screens' shape, made once at its start and started anew each time it is opened, as the campaign screen is.
- In: Continue opens the chronicle the save holds as the launch screen's Continue does. Campaign, Chronicle and Collection open their screens as the navbar's buttons do.
- In: Manage Save, Settings and Credits open over the main menu as the menu's own windows, unchanged, with one difference: opened from the main menu, the first of them closes onto the main menu, by Back, the back key and a press on the scrim alike. The steps inside stay as they are: Controls and Graphics close back to Settings, a warning back to Manage Save.
- In: the menu's first window lists Manage Save, Settings, Credits and Main menu on every screen that raises it: the chronicle screen, the ending screen, and the three meta screens until the next line takes their Menu button's place. Main menu opens the main menu; over a chronicle it leaves the chronicle standing in the save.
- In: an import or a clear gone through starts the main menu on the save as it now is, from whatever screen, the main menu itself included, so Continue reads the new save.
- In: the back key, and a mouse button bound to it, leaves the campaign screen, the launch screen and the collection screen for the main menu once the screen's own steps back are done (a card shown large, a browse); on the collection screen in every mode. No meta screen raises the menu by the back key any more; the Menu button still does.
- In: the specs that open at the bare address or through a meta screen's helper follow the boot: each still opens the way it tests, and a helper that opens a meta screen presses the main menu's entry for it.
- Out: the map behind the main menu. The user's picks hold a played map, darkened; it is the next board line, **The main menu's picture**. Here the main menu stands on the page's ground.
- Out: the navbar, the bar and the meta screens' Menu button, which the line after that takes away. Until then a meta screen is left for the main menu by the back key and by the menu's Main menu.
- Out: the launch screen's own Continue, which stands as it is; whether it stays is the launch screen's line's.
- Out: the ending screen's **End chronicle**, which goes on opening the campaign screen.
- Out: a Quit entry, and any key on the main menu.
- Corner, decided: the main menu wears no Menu button, so the menu's first window never stands over it and Main menu is never listed there.
- Corner, decided: the window a refused save raises may stand over the main menu at the boot, and comes down onto it.
- Corner, decided: the debug console stands over the main menu as over any screen, and the main menu holds no entry.
- Corner, decided: under a scrim of the menu the main menu's buttons react to nothing and wear no hover, as any screen's.
- Corner, decided: Continue's second line reads the settle phase or the turn alone. What the chronicle would pay stays the launch screen's, where Launch discards it.
- Reconcile, the seven likenesses:
  - The greyed Continue and End turn's steel: stay apart. The user saw the kit's disabled gold and its disabled silver in the column of silver buttons, found the difference "almost inexistant", and took the disabled gold darkened with a pale word. End turn keeps its steel as it is.
  - The panel and a window of the menu: the panel goes through a window's measures (480 across, buttons of 320, two side by side spanning 420), with no gold band.
  - Continue's second line and the launch screen's reading: one type, the launch screen's 16.
  - What Continue reads: stay apart, the difference meant (see the corner above).
  - The name's ribbon and the ending screen's outcome: through the standing one as it is.
  - The links and the version: through the menu's own; the menu's window keeps its rule over the links, the main menu has none there.
  - Manage Save, Settings, Credits: through the menu's own windows, where they close back to being the one parameter.

**Traps:**

- `docs/PHASER.md` holds the Phaser facts this line rests on: scenes are added bottom up and started top down, a screen reaches into the menu's scene as it is created, and a hidden object is no hit. Read it before the code.
- The boot: `firstScreen` and `startFirst` in `src/main.ts` start `campaign` in the `design` shape (`overlayAhead`). The main menu's scene is added where the meta screens' are, under `map`, so the menu and the console stand over it.
- Three things start the campaign screen today, and only one keeps doing it: the ending screen's button, through the chronicle scene's `leave()` (`src/ui/chronicle-scene.ts`), which the menu's press over a chronicle also calls. The menu's press and `campaignStands` (`src/ui/menu-scene.ts`, also run by an import and a clear) now open the main menu; `leave()` must serve both ways out.
- `META_SCREENS` (`src/ui/navbar.ts`) is the navbar's list of buttons and what `campaignStands` loops over to find the screen standing. The main menu is no button of the navbar.
- `listed` in `src/ui/menu.ts` hides Campaign wherever the chronicle's `ui` scene is not active; that filter goes with the rename. `WINDOWS` gives each window the one it closes back to (`from`); Manage Save, Settings and Credits name `menu` there, which is wrong when they were opened from the main menu.
- `backRaisesMenu` (`src/ui/menu-scene.ts`) is what the three meta screens call today and nothing else calls it; it reads the keyboard and the mouse keys both. Each screen takes its own steps back first, in its own readers.
- `resetMenu` is what a screen calls as it rises to take the menu down and hear its scrims; the main menu calls it too.
- A window's layout lives in `src/ui/menu.ts` behind `createWindow`, laid from `WIDTH`, `PADDING`, `BUTTON_WIDTH`, `BUTTON_GAP`, `LINKS_RULE_ROOM`, `LINK_GAP`, `VERSION_GAP`; `layLinks` lays the rule and the links together, and `pairOn` lays two buttons across the room. The main menu's panel has no band, a ribbon in its title's place, a row of three and no rule over the links: read these before deciding what is shared.
- The steel is drawn through `createChromeButton`'s `steel` and `STEEL` (`src/ui/chrome-kit.ts`); the darkened one is a second look, and End turn's must not change. A colour is named for what it means (`DOGMAS.md` _Code_): the darkening and the greyed word's ink are new entries of the look, the ink holding the version ink's value today.
- The launch screen's Continue (`buttonsOf`, `src/ui/launch-screen.ts`) is a flat rectangle that grows by its lines and stands shorter greyed; the main menu's is a kit button, as tall greyed as live. The launch screen's line reworks its own later: do not reshape it here.
- Texts take their boxes through `ownBoxOf`, and the ribbon is `createRibbon` (`src/ui/chrome.ts`), placed by its middle.
- In `e2e/`, `openCollection`, `launchScreenOver`, `openLaunch` and `openCampaign` (`e2e/chronicle-screen.ts`) open at the bare address and expect the campaign screen; `campaignThenChronicle` presses the menu's Campaign over a chronicle and then the navbar; ten specs open at the bare address themselves. A spec rests a drawn frame after a scene starts before it presses (`DOGMAS.md` _Testing_).
- The comment hook and the trap-only rule hold: no comment restates this dossier.

**Plan:**

1. The main menu's screen: its scene, laid as the Spec's measures say, its entries opening their screens and Continue the chronicle, the row of three not yet opening anything. Leaves the screen reachable by nothing.
2. The menu: `Main menu` in `Campaign`'s place, listed wherever the first window is raised, opening the main menu; an import and a clear landing on it; the three windows opened from the main menu closing onto it. Leaves every way to the main menu but the boot and the back key working.
3. The boot and the back key: any address but `continue` starts the main menu; the three meta screens leave for it on the back key. Leaves the game as the Spec says.
4. The six `docs/` pages and the glossary rows, as written out above.
5. The specs: `e2e/main-menu.spec.ts` added, the four helpers and the specs opening at the bare address following the boot. Leaves `npm run check` green.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is the one the line adds, `npx playwright test e2e/main-menu.spec.ts -x`: the bare address boots on the main menu; Continue stands greyed on a save holding no chronicle and, on one holding a chronicle, reads its turn from the rules and opens it; each of the three entries opens its screen and the back key returns; Manage Save opened from the main menu closes back onto it; the menu's Main menu over a chronicle opens the main menu with the chronicle still in the save. Then the `visual-check` skill on the main menu, with a chronicle in the save and without. CI proves on the push the specs that open at the bare address, through a meta screen's helper or through the menu's press out of a chronicle: `archipelago`, `boot`, `campaign`, `civilization-mode`, `collection`, `console`, `continue`, `credits`, `deck-editing`, `ending`, `faction-signs`, `failed-boot`, `frame-press`, `hex-grid`, `icons`, `inspect`, `launch`, `launch-warning`, `manage-save`, `menu`, `pin`, `reference`, `refused-save`, `resume`, `tree`, `window`.
