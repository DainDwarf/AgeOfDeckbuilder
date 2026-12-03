# From one screen to the next

**Line:** every change of screen, into a chronicle, out of it and between the meta screens, passes through a transition in place of an instant swap. Done when every press that opens one screen from another, and the boot's first screen, fade through the page's own dark as the Spec says, the proof spec passing.

**Spec:** [`docs/INTERFACE.md`](../../docs/INTERFACE.md) gains a section, after _The window_, and the blurb at its head names it among what the page covers ("…the window, a change of screen, the three presses…"):

> ## From one screen to the next ✅
>
> **Every change of screen fades through the dark.** The screen standing fades out to the page's own dark, the one the page stands on before the game draws, in a fifth of a second; the screen it opens is laid out while the dark stands whole, however long that takes; and it fades in out of the dark in a third of a second, as the deal window rises, on the ease the game's motions play on. A change is every press that opens one screen from another: a screen of the meta from the main menu, from another of the navbar's or from the back key, a chronicle from Continue, from Launch and from the debug console's `seed`, the main menu from the menu's Main menu and after Manage Save's import or clear, and the campaign screen from the ending screen's End chronicle. The boot's first screen fades in out of the dark as a change's second half does. Both halves keep their pace whatever the Animation speed: a change of screen is no motion of the chronicle's.
>
> **Between the navbar's three screens the navbar stands still.** The press sinks the pressed button in its well and lifts the one that stood, at once, and the room under the navbar alone fades out and in, the navbar standing whole over it, its reading and its Menu button among it.
>
> **From the press on, the screen being left reacts to nothing**, a key no more than a press, the navbar standing still among it, and the pointer wears the arrow over it; the screen opened reacts from the first frame it is drawn, while it fades in, and what it raises as it opens fades in with it. A window standing over the screen as its press goes through — the menu's, the launch warning — goes down at the press, and the screen fades out without it. A press that changes screen again while the screen opened fades in fades it out from where the dark then stands. The debug console stands over the dark.

In the same page, _The menu_'s Graphics paragraph: "…and keeps its pace, as does a mark of the selection breathing" becomes "…and keeps its pace, as do a mark of the selection breathing and a change of screen (_From one screen to the next_)".

[`docs/META-SCREENS.md`](../../docs/META-SCREENS.md) → _The navbar_: after "…the others stand as buttons, and a press opens their screen." add "The press sinks its button in the well at once and lifts the one that stood, and the room alone changes under the navbar, which stands still ([`INTERFACE.md`](INTERFACE.md))."

[`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) → _Motion_, last paragraph, after "…a breath plays no change, it marks what stands." add "The change of screen into the chronicle screen and out of it keeps its pace too ([`INTERFACE.md`](INTERFACE.md))."

No player-facing text: the change reads no word.

**Doc-impact:** `docs/INTERFACE.md`, `docs/META-SCREENS.md`, `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: every call into a screen today — `openMetaScreen` and `openChronicle` and their callers (the main menu's entries and Manage Save's reset onto it, the navbar, the back key out of a meta screen, the menu's Main menu, Launch through its warning or straight, the console's `seed` from the launch screen and from the chronicle screen, the ending's End chronicle) — and the boot's `startFirst`, the address's `continue` among it.
- Out: city mode's entry and exit, which is the next line, _Into city mode and out of it_. The ending screen's own rise, its scrim climbing over 1.2 s, stays as it is: it is no change of screen; End chronicle fades it out as any screen.
- The values, the user's picks off the measured mockup: out 200 ms, in 333 ms (the deal window's rise, `1000 / 3`, chosen at the reconcile in place of the mockup's 300), the dark the page's own (`LOOK.page`, which `index.html`'s background and the game's `backgroundColor` already are), the ease the game's `EASE`. The 200 ms out stands whatever the new screen's build takes; the build happens in the dark, never during either half.
- What a press does to the save and the chronicle — the abandon and its payment, `letGo`, the launch's write, the import, the clear — happens at the press as today; only the opening of the next screen waits for the dark to stand whole.
- Corner cases decided here: a press or a key on the screen being left during its fade out does nothing (a second navbar button, the back key, the Menu button); a second change pressed during a fade in fades out from the dark's strength as it stands, over the share of 200 ms left; a resize during a change keeps the dark over the whole window (or the room alone, between the navbar's screens) as the window then stands; a change from a screen to itself — the main menu after an import pressed on the main menu, `seed` from a chronicle — fades out and in as any; the capstone's window a chronicle opens on, the refused-save window at the boot and a deal's rise are what the screen opened raises, fading in with it; the main menu's greyed Continue presses nothing and starts no change.
- Reconcile: the screen's fade in goes through the deal window's length and its wall-clock pacing (`atWallClock`, as the breath, the deal's rise and the camera's centring do), one length for "rising out of nothing"; the navbar's sink goes through the latched look the standing screen's button already wears; the ending's scrim climb stays apart (a reveal inside the chronicle, not a change).

**Traps:**

- `docs/PHASER.md` → _Time and tweens_: the tween manager runs on `Date.now()` and counts a gap over 500 ms as 33 ms, any shorter gap whole. The new screen's build is one long frame (measured below), so a fade in started at the new scene's `create` loses most of its length in that first frame. The fade in starts from the first frame drawn after the build.
- `docs/PHASER.md` → _Time and tweens_: the tween manager's time scale goes back to 1 at every scene start, and `overlayAhead` restarts the overlay at every change. The dark cannot live in the overlay or in any scene a change restarts or stops: it stands across the change.
- `docs/PHASER.md` → _Scenes: order and start_ and _Cameras_: render order is add order; scenes today are added main-menu, campaign, launch, collection, map, ui, overlay, menu, console. The dark stands over the menu and under the console, and its camera is laid out on the window as the meta screens' are, or it draws in a corner.
- `docs/PHASER.md` → _Layers, Containers and Groups_ and _The pointer across scenes_: an object at alpha 0 is pressed as ever, and the pointer walks every scene until one stops it. What keeps the screen being left from reacting is a stop of its own during the fade out and the dark, taken off at the fade in's first frame; keys are heard per scene in start order (_Keys_), so the back key needs the same stop.
- `docs/INTERFACE.md` → _The presses_: a press reacts as it is let go; a key as it goes down. The change starts there, as the screen's own reaction does today.
- Measured on this machine's RTX 3080 Ti (frame 17 ms), the freeze each change shows today at its press, which the dark is to hold: main menu → Campaign 183 ms, Campaign → Chronicle 317 ms (first visit; 17 ms once the paintings are cached), Chronicle → Collection 183 ms, Collection → main menu 17 ms, main menu → Continue 700 ms, chronicle → main menu 67 ms, Launch through the warning → new chronicle 500 ms, ending → Campaign 150 ms.
- The e2e helpers that wait for a screen (`mainMenuShown` and the navbar's, the chronicle openers in `e2e/chronicle-screen.ts`) read a screen standing while it is still fading in: a spec that reads pixels or shoots right after a change waits for the change to end first.

**Plan:**

1. `src/ui/overlay-scene.ts`, `src/ui/chronicle-scene.ts`, `src/main.ts` and a new scene file for the dark: one door every change goes through — the fade out, the stop on the screen being left, the build in the dark, the fade in from the first frame after it, at the wall clock — the two ways into a screen today going through it so every caller does, and the boot's first screen taking its second half. Leaves every change fading.
2. `src/ui/navbar.ts`: between its three screens the press sinks the pressed button and lifts the standing one, and the dark covers the room alone. Leaves the navbar still.
3. `e2e/chronicle-screen.ts`'s helpers wait for a change's end; the proof spec `e2e/screen-change.spec.ts`.
4. The three pages as the Spec writes them.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/screen-change.spec.ts -x`, which proves: the dark stands whole before the new screen's scene starts and fades to nothing after; a second navbar press and the back key during the fade out change nothing; between the navbar's screens the dark leaves the navbar uncovered and the pressed button sunk from the press; a change takes as long at ×4 as at ×1; the boot's first screen fades in. CI proves the rest on the push, among it `main-menu`, `campaign`, `launch`, `launch-warning`, `collection`, `deck-editing`, `civilization-mode`, `ending`, `abandon`, `menu`, `manage-save`, `console`, `continue`, `resume`, `boot`, `window`, `graphics` and `chrome`.
