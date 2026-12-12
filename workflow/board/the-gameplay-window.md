# The Gameplay window

**Line:** **The Gameplay window** — Settings lists Controls, Graphics and Gameplay; Gameplay holds a Tutorials row reading On or Off and Reset tutorials, both the campaign's and kept in the save, Reset tutorials greyed while no tutorial is seen; a new test in `e2e/tutorial.spec.ts` turns the row and resets the tutorials through the window and meets the settle phase's tutorial raised or not accordingly.

**Spec:** `docs/INTERFACE.md` _The menu_ and _The tutorials_, `docs/META.md` (the save's paragraph), `docs/LOOK.md` (_A window_ of the menu's paragraph). The sentences, at the pages' altitude:

- `docs/INTERFACE.md` _The menu_, first paragraph: "**Settings** is where everything the player sets lives, and lists **Controls** and **Graphics**." becomes "**Settings** is where everything the player sets lives, and lists **Controls**, **Graphics** and **Gameplay**."
- `docs/INTERFACE.md` _The menu_, a new paragraph after Graphics' and before Manage Save's: "**Gameplay** lists **Tutorials** and **Reset tutorials**. Tutorials is a row reading whether tutorials are raised, On or Off, a press turning it: Off, no tutorial is raised, and one whose thing is met meanwhile is not seen, so it is raised the next time its thing is met once the row reads On again. Reset tutorials forgets every tutorial seen, so each is raised again the next time its thing is met, and leaves the row as it reads; it stands greyed and reacts to no press while no tutorial is seen. Neither raises a tutorial at the press: one whose thing stands as the window closes waits for its thing to be met again. Both are the campaign's and kept in the save ([`META.md`](META.md)): a new campaign reads On and has seen none, so Clear save and Import save carry them with the rest. **Back** closes the window as it does Controls."
- `docs/INTERFACE.md` _The tutorials_, second paragraph: "A tutorial closed is seen, and one seen is never raised again; one the game left before it was closed is raised again the next time its thing is met." becomes "A tutorial closed is seen, and one seen is not raised again until Gameplay's Reset tutorials forgets it; one the game left before it was closed is raised again the next time its thing is met; and none is raised while Gameplay's Tutorials row reads Off (_The menu_)."
- `docs/META.md`, the save's paragraph: "The save keeps beside the campaign the tutorials the player has seen ([`INTERFACE.md`](INTERFACE.md)); a new campaign holds none." becomes "The save keeps beside the campaign the tutorials the player has seen and whether tutorials are raised ([`INTERFACE.md`](INTERFACE.md)); a new campaign has seen none and raises them."
- `docs/LOOK.md`, _A window_ of the menu's paragraph, after "…as Controls' Default and Back stand.": "A window's button that can do nothing wears the kit's disabled button darkened as the main menu's greyed Continue does, its word in that faint ink."

Player-facing text entries:

- the Settings button and the window's title: `Gameplay`
- the row's label: `Tutorials`
- the row's well: `On` / `Off`, the same entries the Graphics rows read
- the button: `Reset tutorials`

**Doc-impact:** `docs/INTERFACE.md`, `docs/META.md`, `docs/LOOK.md`.

**Scope:**

- In: the Gameplay window, third and last in Settings, from every screen the menu is raised on, the main menu included; its Tutorials row and Reset tutorials, then Back, laid as Graphics lays its rows over its buttons; the campaign holding whether tutorials are raised beside the tutorials seen, written and read by the save, a save written before this line reading On; the settle phase's tutorial not raised while the row reads Off.
- Out: any other Gameplay row; a tutorial on a meta screen (the meta's tutorials' line).
- Decided corner cases:
  - Off: no tutorial is raised, and one met meanwhile is not marked seen.
  - Reset tutorials while the row reads Off forgets the tutorials seen and leaves the row Off (the user's pick).
  - Neither press raises a tutorial when the menu closes. Over a chronicle standing on the settle phase, the settle phase's tutorial waits for the chronicle screen's next opening on the settle phase, Continue included. That is today's raising moment, the capstone's opening window closing; nothing new is wired.
  - Reset tutorials raises no warning: the tutorials seen are nothing the player earned (`DOGMAS.md`, warnings are only against discarding what is earned and against declaring war). It greys at once after the press, which is its only answer.
  - Reset tutorials stands greyed while the campaign holds no tutorial seen, whatever the row reads.
  - Clear save takes both back to a new campaign's, On and none seen; Import save takes the file's; Export save carries them. That follows from them being the campaign's (the user's call, over the line's "kept in the browser").
- Reconcile, all four taken by the user:
  1. The row looks and presses like a Graphics row (the same well, label, reading and press) and reads On and Off in the same entries. It is kept in the save, not the browser.
  2. The greyed Reset tutorials goes through the main menu's greyed Continue's look: the kit's disabled button darkened, its word in the greyed button ink, reacting to no press.
  3. Reset tutorials and Clear save stay apart, on purpose: Clear save discards the whole campaign behind a warning, while Reset tutorials forgets the tutorials seen alone, with no warning.
  4. The window's layout goes through Graphics' rows-over-buttons layout, with one row and two buttons.

**Traps:**

- The settle phase's tutorial is asked for in one place, `tutorialDue` in `src/ui/chronicle-scene.ts` (asked by `closeCapstone` in `src/ui/overlay.ts` as the opening window closes). The row's Off is read there and nowhere else.
- The menu scene reaches the save through `src/ui/save-entry.ts` (`campaignHeld`, `keepCampaign`). `keepCampaign` keeps the chronicle in progress beside the campaign, so a press over the chronicle screen leaves the chronicle standing.
- `src/ui/menu.ts` keys the rows-over-buttons room on `'graphics'` (`rowsAbove`, and `layGraphics` called on `which === 'graphics'`). A window's buttons are drawn by `buttonOn`/`createChromeButton` with no `live`/`steel`. The greyed look is how `continueOf` in `src/ui/main-menu.ts` draws it: `live`, `steel`, `darkeningOf(LOOK.greyedButton)`, `LOOK.greyedButtonInk`. After the press the button must stand greyed at once, so the window is laid again or the button repainted.
- The glossary forbids "reset" only in **refresh**'s sense (a unit's stat). The button's word `Reset tutorials` stands; the pages' verb for what it does is "forgets".
- The e2e helpers' default campaigns have the settle phase's tutorial seen through `tutorialSeen` (`e2e/chronicle-screen.ts`); they read On from `freshCampaign` and need nothing. Being in the save, the row needs no line in `setBack`'s settings.
- `e2e/tutorial.spec.ts` shares one page across its tests (`e2e/shared-page.ts`); a second test there opens through the helpers as the first does.
- The save's own tests are `src/rules/save.test.ts` (round trip, a missing field, a misfit dropped with a reason as `tutorialsSeen` does); the save file goes through `writeSave`/`readSave`, so Export and Import need no change of their own.
- `docs/PHASER.md` for anything drawn.

**Plan:**

1. The rules: the campaign holds whether tutorials are raised, On in `freshCampaign`, with what turns it and what forgets every tutorial seen, in `src/rules/campaign.ts`. `src/rules/save.ts` writes it and reads it, a missing field reading On, a misfit dropped with a reason. Tests in `src/rules/campaign.test.ts` and `src/rules/save.test.ts`. Leaves the save carrying the row, nothing drawn.
2. The chronicle screen: `tutorialDue` answers nothing while the campaign reads Off. Leaves Off working through a planted save.
3. The menu: `src/ui/menu.ts` gains the Gameplay window (Settings' third button, its row through the Graphics rows' door reading and turning the campaign through `save-entry`, Reset tutorials greyed as Continue is, Back), `src/ui/menu-scene.ts` the presses, `src/ui/text.ts` the entries. Leaves the window standing on every screen.
4. The pages: the sentences above into `docs/INTERFACE.md`, `docs/META.md`, `docs/LOOK.md`.
5. The proof: a new test in `e2e/tutorial.spec.ts`. From the main menu on a campaign that has seen the settle phase's tutorial, Settings lists Gameplay. Gameplay reads Tutorials On, with Reset tutorials live. A press on Reset tutorials leaves the save's campaign with none seen and the button greyed, a press on it then changing nothing. A press on the row reads Off and the save holds it. A chronicle opened on the settle phase closes its capstone's window onto no tutorial. Turned On again, the next opening raises the settle phase's tutorial.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the rest on the push, `e2e/menu.spec.ts`, `e2e/main-menu.spec.ts`, `e2e/graphics.spec.ts` and `e2e/controls.spec.ts` among them (they press Settings' buttons by name).
