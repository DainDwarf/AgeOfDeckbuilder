# A window of the menu that scrolls

**Line:** A window of the menu that scrolls — a window of the menu never stands taller than the screen less a margin over and under: past that, Credits' list and Controls' rows scroll inside their window by the wheel, the two keys that pan up and down and a drag, cut under the dark line at the gold band's foot and over a faint rule standing over the buttons, a browse's scrollbar inside the rim, the title, the two buttons and the version holding still; a window the screen holds whole stands as it did; `e2e/credits.spec.ts` proves it.

**Spec:**

`docs/INTERFACE.md`, _The menu_, a new paragraph after the one on the version, the section's last:

> **A window never stands taller than the screen holds**, a margin kept clear over it and under it. Where Credits' list or Controls' rows ask for more than that, they scroll inside their window as a browse scrolls: the title over them, the window's two buttons and the version under them hold still, and a window the screen holds whole stands as it always does. While such a window stands the wheel scrolls it wherever the pointer is, and so do the two keys that pan the map up and down. A press held on the rows that drags scrolls them and presses nothing, wherever it landed, and let go of it runs them on; a press let go of where it landed reacts as on any row. In Controls a slot listening takes its key first, and that key scrolls nothing while it is held. A window opens on its first row and stays scrolled where it is for as long as it stands, and a change of the window lays it out again for the screen as it then is.

`docs/LOOK.md`, _The chrome_, the paragraph **A window**, two sentences added at its end:

> Where a window's rows scroll, they are cut a little under the dark line at the gold band's foot and over a faint rule standing a little over the window's buttons, the rule that stands over the menu's links, and a browse's scrollbar stands inside the window's rim, from the one cut to the other. A window whose rows stand whole wears neither the rule nor the scrollbar.

No player-facing sentence is added or changed: no entry of `src/ui/text.ts` moves.

**Doc-impact:** `docs/INTERFACE.md`, `docs/LOOK.md`.

**Scope:**

In, the user's picks off the mockup (https://claude.ai/artifact/EjpEyPg82sTfkAC2prLqTq, source in `.playwright/menu-scroll/`), in units:

- **The tallest height** is the screen's height as it stands, less 32 over and 32 under. Every window of the menu is held to it; a window asking less stands as tall as it asks, centred, exactly as today.
- **What scrolls** is Credits' list and Controls' rows (the keys, the rule over the wheel's two rows, and those two rows). The gold band and the title, the window's two buttons side by side, and Credits' version hold still.
- **The cut over the rows** stands 4 clear under the dark line at the band's foot: the band's foot is 54 under the window's top, the dark line 4 more, and the user's margin 4 more, so the rows are cut 62 under the window's top. The mockup cut them at 50 and let rows and the scrollbar run over the line and the gold; the user saw it and asked for the line's foot and 4 of margin. The first row at rest stands where it does today, 80 under the window's top, so the rows begin 18 under their cut.
- **The cut under the rows** stands 16 over the window's two buttons, and the faint rule stands on it, across the window's room as the rule over the menu's links does, while the rows scroll and never otherwise. The last row, scrolled to, stands 30 over the buttons as today: 14 over the rule.
- **The scrollbar** is a browse's, unchanged in width, colours and inset, inside the window's rim on its right, from the cut over the rows to the cut under them; shown while the rows scroll and never otherwise.
- **What that gives on the least screen**, 720 tall, where the tallest height is 656: Credits asks 794, stands 656 and scrolls 138, 481 of its rows' 619 showing; Controls asks 701, stands 656 and scrolls 45, 508 of its 553 showing. Controls scrolling there today is the picked margin's consequence and is wanted: the user picked 32 with the page's table showing it. On a screen 752 tall Credits scrolls 106 and Controls 13; from 858 tall up both stand whole.
- **The gestures.** The wheel scrolls the window wherever the pointer stands while it stands, turned the way Wheel scroll is set; the two keys that pan the map up and down scroll it at the pace they scroll a browse; a press held on the rows that drags scrolls them, with a browse's fling when let go, and presses nothing wherever it landed, an address and a slot included; a press let go of where it landed presses the address or the slot as today, and the pointer wears over them what it wears today.
- **Controls' listening slot.** A slot listening takes its key first, as today, and a key bound that way scrolls nothing for as long as it stays held. The wheel is no press: it scrolls the window while a slot listens and the slot goes on listening.
- **What is kept.** A window opens on its first row. It stays scrolled where it is through Licences, an address opened, Default and a rebind. A change of the window's size lays the window out again for the screen as it then is, where it stands, a slot listening still listening.

The reconcile, each taken by the user as served:

- The rows' scroll goes through the standing panel as it is, the one the collection screen's panels, the ledger, the log and a browse scroll by: its scrollbar, its drag, its fling, its wheel and its held keys. Nothing of it is reshaped and no second scroll is written.
- The rule is the standing faint rule, as over the menu's links and over the wheel's two rows. No new mark, no new colour, no new entry of the look.
- The wheel and the two keys reach the window wherever the pointer stands, as they reach a browse on its scrim, and not under the pointer alone as on the collection screen, which holds several panels: a window holds one thing that scrolls.

Out:

- A warning's payout, the launch warning's and the abandon warning's: it does not scroll, and a warning is held to the tallest height like any window with nothing in it scrolling. A payout that outgrows it is reported, not handled here.
- The menu's first window, Settings, Graphics and Manage Save hold no rows: the tallest of them asks 461 and nothing is built for them to scroll.
- No fade at a cut, and no scrolling of the buttons: both were on the mockup and not picked.
- No new key, no new setting, no change to what Controls or Credits list.

**Traps:**

- The panel (`src/ui/panel.ts`) reacts for what it holds through its own frame: a thing inside it is handed as a `Held`, with its box and its reactions, and reacts to nothing through an interactive object of its own. Credits' addresses (their zone, their underline thicker under the pointer) and Controls' wells (lighter under the pointer, pressed to listen or to turn) react through their own objects today.
- The panel stands on a `Stratum`, a layer and its camera, and cuts by a mask whose source is drawn without its camera's place (`docs/PHASER.md`, the Mask filter's entry; `heldByCamera` in `src/ui/design-space.ts` keeps the cameras a panel stands on cut at the canvas's corner). A window of the menu is a container on the scene, laid about the middle of 1280 by 720 and moved by `offMiddle` on every resize.
- The menu's scene orders by depth: the tooltip's layer over a window, the refused-save scrim and window over both (`src/ui/menu-scene.ts`). What the rows stand on and the scrollbar keep under the tooltip a link raises and under the refused-save window.
- The menu's scene never shuts down, and a window goes by its root's `destroy`: what the panel hears on the scene's input and on its update goes with the window, as `fullscreenRow`'s listeners do.
- The menu's scene stops every turn of the wheel before it reaches the scene under it, and the overlay's held scroll keys stand down while the menu covers it (`src/ui/overlay-scene.ts`); `onWheel` and `onScrollKeys` (`src/ui/keys.ts`) are how a scene hears them, the wheel's turn way included.
- `screenSize()` answers 1280 by 720 on every screen of the meta, the main menu among them, whatever the window: there the tallest height is always the least screen's, and that is the rule as it stands, not a case to handle.
- The dark line's height is a constant `src/ui/chrome-kit.ts` does not export; `READ_FROM` in `src/ui/menu.ts` stands 4 over the band's foot and is where today's first padding starts, not where the rows are cut, which is 12 under it.
- A change of the window's size lays the window out again through its objects' setters (`DOGMAS.md` _Stack_, a game object is made once and changed in place): a window destroyed and raised again would lose a listening slot and where it is scrolled.
- The specs run on a window 1280 by 720, where both windows now scroll. At rest Controls' Wheel scroll row stands under the cut, and so do Credits' rows from the typeface's maker down, Kenney's address among them. `e2e/controls.spec.ts` presses and measures the wheel's two rows and `e2e/credits.spec.ts` presses every address and reads every row: a spec reaches a row under the cut by scrolling the window as a player does, never by growing the window to hold it whole.
- No spec asserts a fling: the scroll reads the scene's clock, which CI's frames starve (`docs/PHASER.md`, the scene's clock entry).
- `docs/PHASER.md` for anything else the scene, the mask or the input asks.

**Plan:**

1. `src/ui/menu.ts`: every window is held to the tallest height the screen gives, and Credits' list and Controls' rows are laid in a panel between the two cuts, the buttons and the version under it; a window that fits stands pixel for pixel where it stood. `src/ui/panel.ts` and `src/ui/scroll.ts` are used as they are.
2. `src/ui/menu.ts`, `src/ui/menu-scene.ts`: the rows' things react through the panel; the wheel and the two held keys reach the window standing; a listening slot's key scrolls nothing.
3. The rule and the scrollbar shown while the rows scroll; the window laid again in place on a change of the window's size.
4. `e2e/`: a test added to `e2e/credits.spec.ts` for the done-condition, and the tests of `e2e/credits.spec.ts` and `e2e/controls.spec.ts` that reach a row under the cut scroll to it first.
5. `docs/INTERFACE.md` and `docs/LOOK.md` take the Spec's sentences; the board line and this file are deleted.

Estimated size: 350 to 500 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof: `npx playwright test e2e/credits.spec.ts -x`. Its added test, on the least screen: Credits stands inside the screen, the margin clear over and under; its last row stands under the cut and Back stands where it did before and after a scroll; the wheel brings the last row over the rule; an address under the cut at rest opens its site once scrolled to; a press that drags the rows opens nothing; on a taller screen that holds it, the window stands whole with no scrollbar. Every measure is read from the page, none a literal.
- CI's on the push: `e2e/controls.spec.ts`, `e2e/next-unit.spec.ts`, `e2e/menu.spec.ts`, `e2e/main-menu.spec.ts`, `e2e/graphics.spec.ts`, `e2e/manage-save.spec.ts`, `e2e/abandon.spec.ts`, `e2e/launch-warning.spec.ts`.
- The visual check after: Credits and Controls on the least screen at rest, scrolled half way and to the end, over the chronicle screen and over the main menu; Credits on a screen that holds it.
