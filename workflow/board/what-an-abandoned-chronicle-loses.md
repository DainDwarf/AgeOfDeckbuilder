# What an abandoned chronicle loses

**Line:** What an abandoned chronicle loses — a chronicle launched over ends as a defeat and pays as one: `e2e/launch-warning.spec.ts` proves that Launch over a saved chronicle that has reached an achievement and holds a trophy and a challenge raises the warning reading the ledger of what that defeat pays, each row's influence, the challenge's row struck and the influence paid in all, that Back, the back key and a press on the scrim leave the save as it was, that Launch gone through opens the new chronicle on the campaign so paid, and that the console's `seed <n>` pays the same with no warning; a rules test proves that a chronicle in progress ended so pays what a defeat pays; `docs/META.md` → _The save_ and `docs/META-SCREENS.md` → _The launch screen_ say so. Doc-impact: `docs/META.md`, `docs/META-SCREENS.md`, `docs/INTERFACE.md`, `docs/LOOK.md`.

The warning was settled on a page, <https://claude.ai/artifact/An1UddhPwFkdFnotYHrk8W>, shot from the game with the window built for real in a throwaway copy; its source and its shots are not in the repository. The user's picks: the ending screen's ledger, its text at 18, its rows tight at 24 a row, 340 wide. Every measure below is in design units and is the page's.

**Spec:**

`docs/META.md` → _The save_, first paragraph. "One chronicle is in progress at a time: launching a new one ends the one in progress, which pays nothing." becomes:

> One chronicle is in progress at a time: launching a new one ends the one in progress as a defeat, where it stood, and that ending pays as any defeat does; the new chronicle is launched on the campaign so paid. Why a defeat: a chronicle given up that paid less than one lost would make playing it out to the city's fall the price of what it had reached.

`docs/META.md` → _The save_, second paragraph. "either ends the chronicle in progress, which pays nothing" becomes "either drops the chronicle in progress, unpaid": an import and a clear pay nothing as today, and "ends" now says a payment.

`docs/META.md`, **The ending pays into the campaign**: stands as worded, "a chronicle that never ends pays nothing" among it. A chronicle launched over ends.

`docs/META-SCREENS.md` → _The launch screen_, the last paragraph, whole:

> **Continue** and **Launch** stand at the room's bottom right, Continue over Launch. Launch opens the chronicle on the choices, on a seed drawn fresh at every launch. While the save holds a chronicle, Continue reads where that chronicle stands — the settle phase, or its turn — and under that the achievements it has reached and the influence cards it holds that carry influence, each read as the ending screen's ledger reads it, without the influence and nothing struck, and opens it where it stood; Launch then ends that chronicle as a defeat, which pays as [`META.md`](META.md) says, and opens the new one with no ending screen between the two. Where Continue reads anything under where the chronicle stands, Launch raises a **warning** first, a window of the menu on its scrim: under the title Chronicle, a sentence saying that launching ends the chronicle in progress as a defeat and that this cannot be undone, then a line over the ledger of what that defeat pays, then Launch and Back. The ledger is the ending screen's ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)), in the window's own type and its rows closer: a row per achievement reached and per influence card held that carries influence, each with its influence at its end, a challenge's row greyed and struck through, and under a rule the influence paid in all. Back, the back key or a press on the scrim takes the warning down onto the launch screen, the choices and the save as they were and nothing paid; Launch gone through ends the chronicle, pays it and opens the new one on the choices as they stand. While the save holds none, Continue stands greyed, reads its word alone and reacts to no press. The screen hears no key but the back key.

`docs/INTERFACE.md`, **`seed`**. "The launch ends the chronicle the save holds, which pays nothing, and raises no warning: the console is the developer's door." becomes:

> The launch ends the chronicle the save holds as a defeat, as Launch does, and raises no warning: the console is the developer's door.

`docs/LOOK.md` → _The chrome_, the paragraph opening "Words on the charcoal read in a pale ink": "the rule over the ending screen's total" becomes "the rule over the total of the ending screen's ledger and of the launch warning's".

`docs/CHRONICLE-SCREEN.md`, `docs/CHRONICLE.md` and `docs/GLOSSARY.md` stand as worded. The glossary's **defeat** row, "The end of a chronicle by the player's city's fall", is kept by the user's say: a city given up is told as its fall.

**Player-facing text**, `src/ui/text.ts`:

- `launch.warning` reads `Launching ends the chronicle in progress as a defeat. This cannot be undone.`
- `launch.unpaid` reads `What it pays:`. Its key names what it no longer says and may be renamed.
- The total's word is `label.influence`, `Influence`, as on the ending screen. No other entry is new: no sentence is authored for an ending no screen shows.

**Doc-impact:** `docs/META.md` (_The save_), `docs/META-SCREENS.md` (_The launch screen_), `docs/INTERFACE.md` (**`seed`**), `docs/LOOK.md` (one clause).

**Scope:**

In:

- **The rule.** A chronicle in progress that a launch replaces ends as a defeat on the turn it stood at, and is paid as any ended chronicle is, in the one write that takes it out of the save: the technologies of its achievements reached are learned, a trophy's influence is paid, a challenge's is not. The rule lives once, in `src/rules/`, and the chronicle is given a real ending, so `paidInto` keeps refusing a chronicle that has not ended and the save keeps its rule as worded.
- **The closed set of what ends a chronicle in defeat gains one cause**, a launch over the chronicle. Every switch on the set names it: the save's reader holds it among the causes it reads, and the ending screen's sentence refuses it, since no ending screen stands on such a chronicle in this line. The cause's identifier is the implementer's; no player-facing text says "abandon", which is not a glossary term.
- **Every launch pays.** Launch on the launch screen and the console's `seed <n>`, on the launch screen and on the chronicle screen, end and pay the chronicle the save holds before the new one is launched, and the new one is launched on the campaign as paid. The console raises no warning.
- **The warning's condition is today's**: it rises where Continue reads anything under where the chronicle stands, an achievement reached or an influence card that carries influence; otherwise Launch goes straight through, and the chronicle is ended and paid all the same, which pays nothing.
- **The warning's ledger**, in place of the centred list:
  - 340 wide, centred in the window, its first row's band 4 under the heading.
  - A row is 24 tall, its words at 18 in the ink the window's lines read in, from the ledger's left edge, read as Continue reads them: the check mark and the technology's name, a card's name and its copies. The influence stands at the row's right end, the number right-aligned and influence's glyph before it as the ending screen places it; a row whose influence is 0 reads none.
  - A challenge's row reads in the unpaid ink, its number too, and is crossed out across the whole 340 by the ending screen's line. Its glyph keeps its colour, as on the ending screen.
  - Under the last row the ending screen's faint rule, then the total: the glyph, `Influence` bold, the number bold at the right end. The rule and the total stand where the ending screen's do for a row of 24: the rule 4 under the last row's band, the total's middle 1.4 rows under the last row's middle, half a row of room under it.
  - What it reads is the payment that defeat would make, read from the rules as the ending screen reads the payment made, and never summed on the screen.
  - The window is as tall as its lines, as today: it stands 339 on one row and 411 on four, each row adding 24.

Out:

- **The Abandon press** in the chronicle's own menu, the ending screen it leads to, the sentence that screen reads for this cause and its form in the settle phase: the next line's.
- **Import, Clear and the boot's drop** pay nothing, as today.
- **Continue's reading**, on the launch screen and on the main menu, stands as it is.
- **A window past the screen.** The window holds 16 rows before it passes the screen's 720, where today's holds 18; the made-up chronicle holding everything the Stone Age deals reads 20 and passes it in today's window too. Nothing is sized on that reading and the window gets no scroll.
- **Saves written before this line** need no care: a save's shape does not change, and an ended chronicle is never kept.

Corner cases decided here:

- A chronicle holding challenges alone raises the warning, every row struck and the total reading 0.
- An achievement that pays no influence keeps its row and reads no number; its technology is learned by the payment all the same, and the ledger does not read what a technology unlocks, as on the ending screen.
- A chronicle launched over in the settle phase ends as a defeat where it stood, with no city; nothing reads that ending.
- The launch over a chronicle reaches no achievement and moves no tally: the victory stays the one record that follows an ending.
- The new chronicle is launched on the campaign as paid, so it carries no achievement the payment has just learned and stands on a city's building the payment has just unlocked. The choices stand as they were selected: an age, a region or a civilization the payment unlocks is on offer at the next launch, not this one. The user took that cost knowingly.
- The console's `seed <n>` typed over an ending screen pays nothing more: that chronicle has left the save already.
- Back, the back key and a press on the scrim pay nothing and end nothing.
- **The warning rises where nothing earned is lost**, over a chronicle holding achievements and trophies alone. `DOGMAS.md` → _No handholding_ warns "only against a press that discards what the player has earned"; the warning is kept there all the same, since the press ends the chronicle itself and the window is the one place its payment is read. The dogma stands as worded. This was put to the user, who did not strike it.

What the reconcile chose:

- **The warning's ledger and the ending screen's become one drawing.** What differs is handed in: the type's size and ink, 18 in the window's line ink against 22 in the ending screen's, the row, 24 against 34, and where the ledger stands. The width, the glyph's place, the struck row, the rule and the bold total are the drawing's own. The ending screen looks as it does today.
- **The warning's old centred list has no reader left and goes**, the window's listed lines with it.
- **Launch and the console's launch pay through one door.**
- **Continue's reading stays apart**, meant: it reads what the chronicle holds, the warning what launching pays.

**Traps:**

- `docs/PHASER.md` before anything in `src/ui/` or `e2e/`: _Text_ for a line's measure, _Under a Playwright spec_ for the proof.
- **The payment comes before the launch.** A new chronicle is dealt its achievements from the campaign it is launched on, and `paidInto` refuses an achievement whose technology is already learned: a chronicle launched on the campaign as it stood before the payment could reach again what was just paid, and its own ending would be refused.
- **What is ended is the chronicle the save holds**, not the one a screen is showing: on the chronicle screen a play-out may still be showing a chronicle the rules have left, and the save is written after every command.
- **A chronicle's ending is otherwise only ever made inside a command**, with its stages played out. This one is made outside any command and plays nothing out.
- **`e2e/ending.spec.ts` reads the ending screen's ledger by its objects' names** and its inks; the shared drawing keeps them on the ending screen. `e2e/continue.spec.ts` reads Continue's lines, which do not change.
- **`e2e/launch-warning.spec.ts` today proves the opposite**: that the save is as it was is still asserted after Back, the back key and the scrim, and the launch gone through is now compared with a chronicle launched on the paid campaign, the save's campaign with what a defeat of the saved chronicle pays.
- **Specs that launch over a held chronicle** through the console or a helper, `e2e/console.spec.ts` and `e2e/boot.spec.ts` among them, now pay it. One that has reached nothing pays nothing and leaves the campaign as it was.
- **The struck row's glyph is not greyed.** The user settled that on the ending screen and it is not to be raised again.
- **`Said.listed` and the `-listed-` names are the launch warning's alone**; no other window reads them.
- The implementer's cost grows with the specs it runs: one spec at a time with `-x`, `e2e/launch-warning.spec.ts` first.

**Plan:**

1. `src/rules/`: a chronicle in progress ended as a defeat by a launch over it, the cause in the closed set and every switch on the set naming it, the ending screen's refusing it. A rules test proves that a chronicle so ended pays what a defeat pays, its achievements and its trophies paid and its challenges not, and that one that has reached nothing leaves the campaign as it was. Nothing calls it yet; `npm run check` and `npm test` pass.
2. The launch's doors, `src/ui/save-entry.ts`, `src/ui/chronicle-scene.ts` and what the console and the launch screen hand them: a launch over a held chronicle ends it, pays it, then launches on the paid campaign. Where this step cannot stand without the warning's new words, steps 2 and 3 land as one.
3. The warning: the ledger's drawing shared between `src/ui/ending-screen.ts` and the launch warning in `src/ui/menu.ts`, `src/ui/menu-scene.ts` and `src/ui/launch-screen.ts` handing it the payment, the two entries of `src/ui/text.ts`, the old list gone.
4. The specs: `e2e/launch-warning.spec.ts` rewritten on the done-condition, its test of a chronicle with nothing to read kept, one test more for the console's `seed <n>`; then each spec the Traps name, alone, where it is touched.
5. The four `docs/` pages and the board line.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof: `npx playwright test e2e/launch-warning.spec.ts -x`.
- Each of these alone with `-x` as it is touched: `e2e/ending.spec.ts`, `e2e/console.spec.ts`, `e2e/continue.spec.ts`, `e2e/boot.spec.ts`.
- CI proves on the push, for the hand-back: `e2e/launch.spec.ts`, `e2e/main-menu.spec.ts` and every other spec, the whole suite.
- The `visual-check` skill on the launch warning, at 1280 by 720 and in one window wider than the design, over a chronicle with one achievement reached and over one with an achievement, a trophy and two challenges, one of them held twice; and on a defeat's ending screen, which must stand as it did.
