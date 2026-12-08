# Victory and defeat

**Line:** **Victory and defeat** — the ending screen rises as it does today in one of two dresses: a victory's under war's ring of light opening behind its ribbon in influence's gold, glints sparking along the ribbon, a glow and glints staying for as long as it stands; a defeat's, an abandoned chronicle's among them, on a steel ribbon with the screen's edges glowing in the capstone's red; the payout's rows come one by one once the screen stands whole, an achievement's check mark landing, the influence paid in all counting up with them, and End chronicle takes no press until the payout stands whole; `e2e/ending.spec.ts` proves the order on a real victory and a real defeat. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Spec:** `docs/CHRONICLE-SCREEN.md`, _The ending screen_ and _Motion_; `docs/LOOK.md`, _A ribbon_ and a paragraph of its own after _The capstone landing_. The settled picture is https://claude.ai/artifact/TFoXGTEURJS2qFNpb8rvdX set to the picks under Scope, its source `.playwright/ending-dress/page.src.html` (its `paint` function), to be read for the eases and the shares the sentences below do not carry.

`docs/CHRONICLE-SCREEN.md`:

- In _The ending screen_, second paragraph, after "The outcome's word stands on the kit's ribbon, a larger one than a window's title stands on." add: "A victory's screen and a defeat's are dressed apart ([`LOOK.md`](LOOK.md))."
- In the same paragraph, "it rises with the screen and reacts to no press until the screen has risen" becomes "it rises with the screen and reacts to no press until the payout stands whole (_Motion_)".
- In _Motion_, a new paragraph after _The capstone lands into the ledger_:

  "**The ending screen rises in its dress and pays out row by row**: a victory's screen and a defeat's rise the same, each in its own dress ([`LOOK.md`](LOOK.md)). A defeat's comes in with the rise and stays. As a victory's screen comes to stand whole a flourish plays on its ribbon, and what stays of it marks the screen for as long as it stands. The outcome, its sentence, the influence paid in all under its rule and the button rise with the screen, the influence paid in all reading 0 where a row is to come; the payout's rows come once the screen stands whole, one after another from the first, a beat apart, each coming out of see-through as it rises into its place, an achievement's check mark landing as it lands on its row of the ledger. A long payout's rows come closer together, so the last starts no later than a set while after the first. Once a row that paid has come, the influence paid in all ticks up by what it paid, as a reading of the resource bar ticks; a row kept unpaid comes struck through and adds nothing. The payout stands whole once the last row's influence has ticked in, and where it holds no row as the screen has risen. It is a moment a chronicle meets once: End chronicle reacts to no press until the payout stands whole, at the speed set. A play-out let go of takes it down, the screen risen, every row standing, the influence paid in all on its number and the button reacting. An abandoned chronicle's ending rises as any defeat's. Only the ending screen plays its payout: a warning's payout stands at once."

- In _Motion_, in the paragraph opening "**Every motion on the chronicle screen plays at the speed set**", "The marks of the selection and the aim, and the folded tab's glow under a landed capstone, breathe at the pace they were drawn at whatever the speed" becomes "The marks of the selection and the aim, and the folded tab's glow under a landed capstone, breathe at the pace they were drawn at whatever the speed, and the glints that stay on a victory's ribbon spark at theirs".

`docs/LOOK.md`:

- In _A ribbon_, after "the ending screen's outcome and the main menu's name stand on a larger one, in a larger type." add: "A defeat's outcome stands on that ribbon drained of its gold to a steel and a little darkened, the game's doing, the kit painting the gold one alone; its word keeps the dark ink."
- A new paragraph after _The capstone landing_:

  "**A victory and a defeat.** As a victory's screen comes to stand whole, war's ring of light opens behind its ribbon over its flare, as large as on war's banner, about the ribbon's middle and under the ribbon, in influence's gold; nothing is stamped. With it glints spark along the ribbon's top and its foot as along an achievement's row, Kenney's stars, larger than the row's as the ribbon is larger. Two things stay for as long as the screen stands: a glow behind the ribbon, Kenney's burst, still, faint, far wider than the ribbon, risen with the screen; and glints that go on sparking along the ribbon's two edges, a few at a time, each at a new place, smaller and fainter than the first. A defeat's screen wears the steel ribbon, and its edges glow in the capstone's red: the glow a mode's frame wears, as strong and reaching as far, with no rim, falling inward from the screen's edges over the dark and under the outcome's block, coming in with the rise. Every light of the two is added to what it passes over. A row of the payout comes from a little under its place; its check mark lands as the ledger's does, from larger than it stands, with no ring of light and no flash."

No player-facing sentence is added or changed: no text table entry, no card's text.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:**

In, as picked on the page (2026-12-08) and at the reconcile, taken with "as recommended". Every length is at the designed speed.

- The rise: today's, untouched — 1200 ms, the dark and the block together, the block coming up 12 units, the dark as strong as today for both outcomes.
- A victory's light: war's banner ring and flare on their own numbers and their own length, in `LOOK.influence`, about the ribbon's middle, under the ribbon, starting over the rise's last sixth (1000 ms in). Nothing is stamped and the ribbon does not move for it. It goes through the capstone landing's light, the colour and the start being what it is handed.
- A victory's glints: eight, starting with the light and lasting as long, four places along the ribbon on its top edge and its foot, each an achievement row's glint on the row's own rise and length, twice the row's size, the row's two stars two by two, over the ribbon. They play at the speed set.
- A victory's standing glints: from the end of the first ones and for as long as the screen stands, eight glints each on a cycle of 2600 ms, showing over the cycle's first 30 %, each at a new place along the ribbon on each cycle, top edge and foot by turns, 52 units wide and 65 % strong at the most. They keep the wall clock's pace as a breath does.
- A victory's standing glow: Kenney's `star_09` from the Particle Pack, 560 units wide about the ribbon's middle, under the ribbon, at 35 %, in `LOOK.influence`, added light, still; it rises with the block, its strength and its 12 units.
- A defeat's edges: the capstone landing's edges' glow as it is — the mode frame's glow at its own strength and reach, `LOOK.capstone`, no rim — over the ending's dark and under the block, its strength rising with the rise, standing for as long as the screen.
- A defeat's ribbon: the kit's gold ribbon drained and darkened, each pixel its luma times 0.97, 1 and 1.06 for red, green and blue, then all three times 0.85 (mean about 118, 122, 129 over the file's opaque pixels). The word's ink is unchanged. Every other ribbon in the game stays gold.
- The payout's rows: the block is laid out whole from the first frame, the rows' places empty. The first row starts as the screen stands whole; each next one 400 ms after the one before, or sooner where there are more than six: the last starts 2000 ms after the first at the latest, the gap shared evenly. A row comes over 200 ms, its strength rising evenly while it rises 6 units into its place, easing out. An achievement's check mark does not rise with its row: it lands in its place through the ledger's check mark's landing, its own scale and length, coming out of see-through over 60 ms, with no ring and no flare. A row kept unpaid comes greyed with its strike, as one thing.
- The influence paid in all: its glyph, its word, its rule and its number rise with the screen. Where the payout holds a row the number starts at 0, and as each row that paid has come, 200 ms after it started, it ticks up by that row's influence over a resource bar reading's tick; ticks overlap where rows come closer than a tick, the number going on to the newer sum. Where the payout holds no row it reads its number from the start.
- End chronicle: reacts to no press, and wears no hover and the arrow, until the last row's tick has ended: 1200 ms with no row, 1800 with one, 3800 with seven or more. Everything else of the screen keeps today's presses: the dark swallows them, the back key opens the menu over the screen at any moment, the payout coming on under it.
- An abandoned chronicle's ending is a defeat's whole: the steel ribbon, the red edges, its rows coming one by one.

Corner cases decided here:

- The speed set: the rise, the light, the first glints, the rows, the check marks and the ticks all play at it, as the rise does today; the standing glints alone keep the wall clock's pace. The standing glow plays nothing.
- A play-out let go of, which stands the screen up today: everything at its end in one frame — the dark and the block whole, every row standing, the number on its sum, End chronicle reacting; a defeat's edges at their strength; a victory's glow standing and its standing glints sparking from there, the light and the first glints not played. Standing a screen already at rest changes nothing and restarts nothing.
- A defeat that paid nothing and holds no row: the dress alone, the number reading 0, the button reacting as the screen has risen.
- The payout's check mark with no ring and no flare is a meant difference from the ledger's.
- The window's size changing while the rows come: the block stays centred as today, rows yet to come included.

Out: a sign over the ribbon (crown, trophy, skull), sparks rising behind the block, gold edges on a victory, a red light behind a defeat's ribbon, smoke, a darker dark on a defeat (on the page, not picked); any change to the rise's length or ease; the payout of the abandon warning and of the launch warning, which stand at once as today; the ending screen's layout, the longest payout's button standing over the hand included; sound; anything on the campaign screen after End chronicle.

Reconcile, each chosen: a victory's light goes through the capstone landing's, colour and start handed to it; its first glints go through an achievement row's, their size and their places their own; the standing glints stay apart from every flourish and keep a breath's rule on the speed; the standing glow stays apart from a landed capstone's glow, a picture and not a glow falling from an edge, and still; a defeat's edges go through the capstone landing's edges' glow as it is; the steel ribbon stays apart from End turn's steel button, darker and a little cooler, never standing in the same light; the payout's check mark goes through the ledger's landing and leaves its ring and its flare; the number's count goes through a resource bar reading's tick; the warnings' payouts stay standing at once, a warning being read before a decision.

Estimated size: about 400 lines changed, tests and the spec included.

**Traps:**

- `docs/PHASER.md` and the bundled pages in `node_modules/phaser/skills/` before the ribbon's steel is chosen: a tint multiplies a texture's colour and cannot drain it. The game already recolours kit files pixel by pixel as it loads them, for the cards' fronts (`src/ui/card-frames.ts`).
- The large ribbon is shared: the main menu's name and the turn's banner are drawn by the same door as the ending's outcome and stay gold.
- The payout's painter is shared with the abandon warning in the menu, which must go on standing at once; the rows' coming is the ending screen's own.
- The ending screen is stood up by every render of an ended chronicle once it has been raised (`standAs` in `src/ui/overlay.ts`), not only once: standing must be idle on a screen at rest, and must not stop the standing glints.
- The overlay scene's tweens follow the Animation speed through their time scale; what keeps the wall clock's pace goes through the standing doors in `src/ui/animation-speed.ts` and `src/ui/breath.ts`.
- The ending's dark is the browser's scrim, raised by its own fade; the capstone landing's edges' glow stands in another window's layer. The defeat's glow has to stand over that scrim and under the block, and rise with them.
- `star_09.png` is not in the repository: it sits in `Bought Assets\Kenney Animations\Particles\PNG (Transparent)\` and comes in beside the pack's other files with the pack's licence record, as each flourish line has brought its own.
- Specs read the ending straight after it is raised: `ending-total` is read in `e2e/abandon.spec.ts` and `e2e/ending.spec.ts` and now reads 0 until the rows have come; `end-chronicle` is clicked in `e2e/ending.spec.ts`, `fall.spec.ts`, `menu.spec.ts`, `monument.spec.ts`, `siege.spec.ts`, `victory.spec.ts`, `population-killed.spec.ts` and through `e2e/chronicle-screen.ts`, and a click before the payout stands whole is now dropped in silence. One wait for the payout standing whole, in the shared helpers, ahead of every such read and click.
- `e2e/ending.spec.ts` holds a test that End chronicle reacts to no press and reads an arrow while the screen rises and the pointing hand once it has risen: its boundary moves to the payout standing whole.
- A real victory with rows, for the spec, without waiting a chronicle out: the Stone Age capstone The long winter counts the Cold nights gone from the piles, so a town past its landing with every `cold-night` taken out of its hand, draw pile and discard pile wins on its next End turn; an abandon through the menu is a real defeat on any chronicle. Both were used to shoot the page (`.playwright/ending-dress/zz-ending-shoot.spec.ts`).

**Plan:**

1. The store and the looks: `star_09` in with its licence record; the numbers of the dresses and of the payout's coming named beside the flourishes' own (`src/ui/flourish.ts`, `src/ui/row-flourish.ts`, `src/ui/look.ts` as fits). Leaves the game unchanged.
2. The payout's coming, in `src/ui/ending-screen.ts` and `src/ui/payout.ts`: rows one by one after the rise, the check mark's landing, the number counting, End chronicle dead until the payout stands whole, standing taking all of it to its end; the pure part — when each row starts and when the payout stands whole, for a count of rows — tested in Vitest. Leaves both outcomes paying out row by row in today's look, the warning's payout as it was.
3. The helpers in `e2e/chronicle-screen.ts` and the specs that read or click the ending wait for the payout standing whole. Leaves the suite's ending specs true again.
4. A defeat's dress: the steel ribbon, the edges' glow through the capstone landing's (`src/ui/chrome-kit.ts`, `src/ui/overlay.ts`, `src/ui/chrome.ts`). Leaves a defeat and an abandon dressed, a victory as today.
5. A victory's dress: the light through the capstone landing's, the first glints, the standing glow and the standing glints at the wall clock's pace. Leaves both dressed.
6. `e2e/ending.spec.ts`: the proof below.
7. The two `docs/` pages as written under Spec; this line deleted from `workflow/BOARD.md` and this file with it.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The one spec that proves the line: `npx playwright test e2e/ending.spec.ts -x`. On a real victory holding several rows and a real defeat holding rows and an unpaid one: as the screen has risen no row stands and the influence paid in all reads 0; the rows come in their order, none before the one over it; End chronicle takes no press until the last row's influence has ticked in and takes one after, the number then reading what the chronicle paid; a victory wears its glow and no glow at the edges, a defeat the steel ribbon and the edges' glow; a payout with no row leaves the button reacting as the screen has risen.
- CI proves on the push: `e2e/abandon.spec.ts`, `fall.spec.ts`, `victory.spec.ts`, `menu.spec.ts`, `monument.spec.ts`, `siege.spec.ts`, `population-killed.spec.ts`, each through the ending.
