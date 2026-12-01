# The Abandon press

**Line:** The Abandon press — the menu over a chronicle in progress lists **Abandon chronicle** under Main menu, its warning rises always and Launch's does too: `e2e/abandon.spec.ts` proves that the menu over the chronicle screen lists the button last and that the menu over the launch screen and over the ending screen lists none; that the press raises the warning reading its sentence and the ledger of what that defeat pays, and over a chronicle whose ledger holds no row its sentence alone; that Back, the back key and a press on the scrim each step back onto the menu, the save as it was; that the press gone through raises the defeat's ending screen reading that the city was abandoned on its turn, the save holding the campaign as a defeat pays it and no chronicle; that a chronicle abandoned on the settle phase reads so; and that one abandoned while a deal waits stands on its ending screen in the deal's place; `e2e/launch-warning.spec.ts` proves that Launch over a saved chronicle whose ledger holds no row raises the warning reading its sentence alone; `docs/GLOSSARY.md` holds **abandon**, and `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/META.md` and `docs/META-SCREENS.md` say so. Doc-impact: `docs/GLOSSARY.md`, `docs/INTERFACE.md`, `docs/CHRONICLE-SCREEN.md`, `docs/META.md`, `docs/META-SCREENS.md`, `docs/LOOK.md`.

The button, the warning and the ending were settled on a page, <https://claude.ai/artifact/4F9s3yk5sg7GTFxtUR3uRy>, shot from the game with all three built for real in a throwaway copy. The user took every starred pick: the button last, the warning reading the ledger, and the sentence alone where the ledger holds no row.

**Spec:**

`docs/GLOSSARY.md`, a new row, after **defeat**:

> | **abandon** | To end the chronicle in progress as a defeat, by the player's own press. | give up, surrender, forfeit, concede, quit, resign |

`docs/INTERFACE.md` → _The menu_, the first sentence. "The menu lists **Manage Save**, **Settings**, **Credits** and **Main menu**, which opens the main menu and leaves a chronicle as [`META.md`](META.md) says." becomes:

> The menu lists **Manage Save**, **Settings**, **Credits** and **Main menu**, which opens the main menu and leaves a chronicle as [`META.md`](META.md) says; over the chronicle screen, while its chronicle is in progress, it lists **Abandon chronicle** under Main menu too, which abandons the chronicle through a warning, as [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) says.

`docs/INTERFACE.md`, **`seed`**. "The launch ends the chronicle the save holds as a defeat, as Launch does, and raises no warning: the console is the developer's door." becomes:

> The launch abandons the chronicle the save holds, as Launch does, and raises no warning: the console is the developer's door.

`docs/CHRONICLE-SCREEN.md`, a new section between _The war warning_ and _The ending screen_:

> ## The abandon warning ✅
>
> **Abandon chronicle**, in the menu, raises a **warning** before it ends anything, always, a window of the menu on its scrim: under the title Chronicle, a sentence saying that abandoning ends the chronicle as a defeat and that this cannot be undone, then, where that defeat's ledger holds a row, a line over the ledger of what the defeat pays, as the launch warning reads it ([`META-SCREENS.md`](META-SCREENS.md)), then Abandon chronicle and Back. Back, the back key or a press on the scrim takes the warning down, one step, onto the menu, and nothing has ended. The press gone through takes the menu down and abandons the chronicle where it stood, whatever the screen was in the middle of — the settle phase, a deal waiting, a card being aimed, a motion in the air, which is cut to its end first: the chronicle ends as a defeat, as [`META.md`](META.md) says, and its ending screen rises as any defeat's does. The menu over a chronicle that has ended lists no Abandon chronicle.

`docs/CHRONICLE-SCREEN.md` → _The ending screen_, first paragraph. "it reads the outcome — victory, or defeat with what ended the chronicle and the turn it ended on —" becomes:

> it reads the outcome — victory, or defeat with what ended the chronicle and the turn it ended on, or that it ended on the settle phase —

`docs/META.md` → _The save_, first paragraph. "One chronicle is in progress at a time: launching a new one ends the one in progress as a defeat, where it stood, and that ending pays as any defeat does; the new chronicle is launched on the campaign so paid. Why a defeat: a chronicle given up that paid less than one lost would make playing it out to the city's fall the price of what it had reached." becomes:

> The player **abandons** the chronicle in progress by the menu's **Abandon chronicle**: it ends as a defeat, where it stood, and that ending pays as any defeat does. One chronicle is in progress at a time: launching a new one abandons the one in progress, and the new chronicle is launched on the campaign so paid. Why a defeat: a chronicle abandoned that paid less than one lost would make playing it out to the city's fall the price of what it had reached.

`docs/META-SCREENS.md` → _The launch screen_, the last paragraph, whole:

> **Continue** and **Launch** stand at the room's bottom right, Continue over Launch. Launch opens the chronicle on the choices, on a seed drawn fresh at every launch. While the save holds a chronicle, Continue reads where that chronicle stands — the settle phase, or its turn — and under that the achievements it has reached and the influence cards it holds that carry influence, each read as the ending screen's ledger reads it, without the influence and nothing struck, and opens it where it stood; Launch then abandons that chronicle, as [`META.md`](META.md) says, and opens the new one with no ending screen between the two. It raises a **warning** first, always, a window of the menu on its scrim: under the title Chronicle, a sentence saying that launching ends the chronicle in progress as a defeat and that this cannot be undone, then, where that defeat's ledger holds a row, a line over the ledger of what the defeat pays, then Launch and Back. The ledger is the ending screen's ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)), in the window's own type and its rows closer: a row per achievement reached and per influence card held that carries influence, each with its influence at its end, a challenge's row greyed and struck through, and under a rule the influence paid in all. Back, the back key or a press on the scrim takes the warning down onto the launch screen, the choices and the save as they were and nothing paid; Launch gone through abandons the chronicle, pays it and opens the new one on the choices as they stand. While the save holds none, Launch opens the chronicle at once, and Continue stands greyed, reads its word alone and reacts to no press. The screen hears no key but the back key.

`docs/LOOK.md` → _The chrome_, the paragraph opening "Words on the charcoal read in a pale ink": "the rule over the total of the ending screen's ledger and of the launch warning's" becomes "the rule over the total of the ending screen's ledger, of the abandon warning's and of the launch warning's".

`DOGMAS.md` → _No handholding_ and `CLAUDE.md`'s sixth non-negotiable stand as worded: "a press that discards what the player has earned" reads a chronicle in progress as earned, for both warnings, by the user's say. `docs/CHRONICLE.md` and the glossary's **defeat** row stand as worded.

**Player-facing text**, `src/ui/text.ts`:

- The menu's button, and the warning's own press: `Abandon chronicle`.
- The warning's sentence: `Abandoning ends the chronicle as a defeat. This cannot be undone.`
- The line over its ledger is the launch warning's, `What it pays:`, one entry for both; its key names the launch and may be renamed.
- The ending screen, a chronicle abandoned on a turn: `Your city was abandoned on turn {turn}.`
- The ending screen, a chronicle abandoned on the settle phase, a city standing or not: `The chronicle was abandoned in the settle phase.`
- The launch warning's sentence stands as it reads: `Launching ends the chronicle in progress as a defeat. This cannot be undone.`

**Doc-impact:** `docs/GLOSSARY.md` (one row), `docs/INTERFACE.md` (_The menu_, **`seed`**), `docs/CHRONICLE-SCREEN.md` (a new section, one clause of _The ending screen_), `docs/META.md` (_The save_), `docs/META-SCREENS.md` (_The launch screen_), `docs/LOOK.md` (one clause).

**Scope:**

In:

- **The word.** **abandon** is the glossary's verb for ending the chronicle in progress as a defeat by the player's own press. The cause's name in the closed set of what ends a chronicle in defeat, the rules' door that pays it, their tests and every reader say abandon; "given up" goes from the code and from `docs/META.md`. The answer `Abandon a herd` is lore and stays; the code's "abandon" for a drag let go is another sense and stays.
- **The button.** The menu's first window lists **Abandon chronicle** last, under Main menu, drawn as its other buttons in the bright silver, on the chronicle screen while its chronicle is in progress, and nowhere else: not over a chronicle that has ended, not on the launch screen, the campaign screen or the collection screen, not on the main menu. It is absent there, never greyed. The window stands one button and one gap taller where it lists it.
- **The abandon warning.** A window of the menu as the launch warning is: the title Chronicle, the sentence, then, where the ledger of what that defeat pays holds a row, the launch warning's line over that ledger, then **Abandon chronicle** in the bright silver and **Back** in the gold, side by side. Where the ledger holds no row, no line and no ledger: the sentence over the two buttons. It rises always.
- **Back.** Back, the back key and a press on the scrim step back onto the menu's first window, one step, as Import's warning steps back onto Manage Save; nothing is ended and nothing paid.
- **The press gone through.** The menu comes down; a play-out in flight is cut to its end; the chronicle the save holds ends as a defeat on the turn it stood at, by the rule Launch pays through, and is paid in the one write that takes it out of the save; the ending screen rises as any defeat's does, its ledger and **End chronicle** as they stand today.
- **The ending screen's sentence** for this cause, the two above, the settle phase's wherever the chronicle is abandoned before its first turn.
- **Launch's warning rises always**, over any chronicle the save holds. Where that defeat's ledger holds no row it reads its sentence over Launch and Back, no line and no ledger. With no chronicle in the save Launch opens at once, as today.

Out:

- **The console's `seed <n>`** raises no warning, as today.
- **Main menu, Import and Clear**: untouched. Main menu still leaves the chronicle standing in the save; an import and a clear still drop it unpaid.
- **Continue's reading**, on the launch screen and on the main menu, stands as it is.
- **A chronicle Launch abandons** still stands on no ending screen.
- **The simulator.** Abandoning is the menu's press on the save, as Launch's is, and no command of play: `apply` and the personas do not know it.
- **Saves written before this line** need no care: an ended chronicle is never kept, so no save holds the cause under its old name.
- **A window past the screen**: no scroll, as the launch warning's.

Corner cases decided here:

- **In progress is what the rules say, not what the screen shows.** While a command that ended the chronicle is still playing out, the chronicle has left the save: the menu raised then lists no button.
- **Over the deal window**, where the back key raises the menu, the button is listed; gone through, the ending screen stands in the deal's place.
- **A ledger whose rows are all struck**, a chronicle holding challenges alone, is read, its total 0. An achievement that pays no influence keeps its row. "Holds no row" is the one case with no ledger.
- **On the settle phase with the city already standing**, the sentence is the settle phase's.
- **Abandoning reaches no achievement and moves no tally**, and the log reads no line for it, as for no ending.
- **After it**, the save holds no chronicle: Continue stands greyed and the game boots next on the main menu, as after any ending.
- **The menu over the ending screen** lists the four buttons it lists today; **Main menu** from there works as today.

What the reconcile chose:

- **One rule, two doors.** The abandon goes through the rule Launch and the console's `seed <n>` already pay through, as it is, renamed.
- **One warning window.** The abandon warning and the launch warning are the same window, differing by their sentence, their own press and where Back leads: onto the menu for one, onto the launch screen for the other. The line over the ledger, the ledger and the case of no row are shared.
- **The ending screen is the standing one**, with the two sentences added; the ledger is the one drawing the ending screen and the launch warning already share.
- **`DOGMAS.md` stands as worded.**

**Traps:**

- `docs/PHASER.md` before anything in `src/ui/` or `e2e/`: _Under a Playwright spec_ for the proof.
- **The rule exists**: a chronicle in progress ended as a defeat outside any command and paid, in `src/rules/campaign.ts`, its cause in the closed set in `src/rules/state.ts`, read by `src/rules/save.ts`, tested in `src/rules/campaign.test.ts`, called by `src/ui/save-entry.ts` and `src/ui/launch-screen.ts` and by `e2e/launch-warning.spec.ts`. The ending screen's sentence refuses this cause today with a throw, since no ending screen stood on such a chronicle: that refusal is what this line replaces.
- **What is ended is the chronicle the save holds.** The chronicle screen may be showing a play-out of a chronicle the rules have left, and the save is written after every command; the abandon lands on what the rules have left, the play-out cut to its end first.
- **The ending screen throws where no payment is held.** Every ending today reaches the chronicle screen as the stages of a command played out: that is where the screen keeps the chronicle, learns the payment, and where the overlay raises the ending. The abandon's ending is made outside any command and must reach the screen the same way, paid once.
- **The menu's scene outlives every chronicle** and lists its first window at each raise; today all it knows of the screen under it is whether the chronicle scene is active.
- **Specs that press Launch over a held chronicle now meet the warning.** `launchedFromScreen` in `e2e/chronicle-screen.ts` presses Launch and waits for the chronicle; `e2e/boot.spec.ts`, `e2e/continue.spec.ts`, `e2e/menu.spec.ts`, `e2e/launch.spec.ts` and `e2e/archipelago.spec.ts` call it, some of them after **Main menu** has left a chronicle in the save. Each call is read for whether the save holds a chronicle at that press.
- **`e2e/launch-warning.spec.ts`'s second test proves the opposite today**: that Launch over a chronicle with nothing to read opens the new one at once.
- **`e2e/credits.spec.ts` reads the order of the menu's buttons** by their names, and several specs press `menu-main-menu`; the four standing buttons keep their names and their order.
- **The struck row's glyph is not greyed**, on the ending screen and in both warnings. Settled; not to be raised again.
- **The pitch's source is parked** at `.playwright/abandon-press/page-source/`: the throwaway edits as one script and the spec that shot them. It shows the shape held in the three chronicles shot, none with a deal waiting; it reads window globals and is no implementation.
- The user's browser window is wider than 16 by 9: the windows are looked at in one such window too.
- The implementer's cost grows with the specs it runs: one spec at a time with `-x`, `e2e/abandon.spec.ts` first.

**Plan:**

1. `src/rules/` and every reader of the cause and its door: the name becomes abandon. Nothing else changes; `npm run check` and `npm test` pass.
2. Launch's warning rises always: `src/ui/launch-screen.ts` and `src/ui/menu-scene.ts`, the warning with no row reading its sentence alone. `e2e/launch-warning.spec.ts`'s second test rewritten on the done-condition; `launchedFromScreen` and the specs that call it over a held chronicle follow.
3. The button and its warning: `src/ui/menu.ts`, `src/ui/menu-scene.ts`, `src/ui/text.ts`, and what `src/ui/chronicle-scene.ts` tells the menu of its chronicle. The press gone through does nothing yet beyond taking the menu down, or steps 3 and 4 land as one.
4. The abandon and its ending: `src/ui/chronicle-scene.ts` ends, keeps and plays the chronicle's ending; `src/ui/ending-screen.ts` reads the two sentences.
5. `e2e/abandon.spec.ts`, on the done-condition.
6. The six `docs/` pages and the board line.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof: `npx playwright test e2e/abandon.spec.ts -x`.
- Each of these alone with `-x` as it is touched: `e2e/launch-warning.spec.ts`, `e2e/menu.spec.ts`, `e2e/boot.spec.ts`, `e2e/continue.spec.ts`, `e2e/ending.spec.ts`, `e2e/credits.spec.ts`.
- CI proves on the push, for the hand-back: `e2e/launch.spec.ts`, `e2e/archipelago.spec.ts`, `e2e/console.spec.ts`, `e2e/main-menu.spec.ts` and every other spec, the whole suite.
- The `visual-check` skill, at 1280 by 720 and at 1920 by 940: the menu over a chronicle in progress and over its ending screen; the abandon warning over a chronicle holding an achievement, a trophy and two challenges, and over one that has reached nothing; the ending screen of a chronicle abandoned on a turn and of one abandoned on the settle phase; the launch warning over a chronicle that has reached nothing.
