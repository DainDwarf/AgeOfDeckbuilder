# The specs shaved

**Line:** **The specs shaved** — `DOGMAS.md` _Testing_ holds the rule of what a spec asserts of a motion, and the 38 tests listed in the dossier are gone from `e2e/`, with the five spec files they empty and every helper they leave without a caller; `npm run check` and `npm run lint` pass. Doc-impact: none.

**Spec:**

- `DOGMAS.md` _Testing_, a new line after "**A spec reads what stands together in one question to the page**…":

  "- **A spec asserts of a motion only what a player could state:** what a press does while it plays, what the play-out waits for, and what stands once it is over. That nothing plays for what did not just happen, a thing built out of sight or a chronicle opened again, is such a statement. Its lengths, sizes, colours and the order of its parts are the shape module's, in Vitest, or the visual check's; a spec never measures how long a motion took. Why: a motion read frame by frame costs a page question a frame, and its lengths change at every look pass."

- No `docs/` page changes, and no player-facing sentence.

**Doc-impact:** none — no standing page cites a spec, and the rule is `DOGMAS.md`'s.

**Scope:**

- In: the `DOGMAS.md` line, and the deletion of the tests below, whole. Each deletion is a decision the user took at the intake, test by test: this list is the whole of it. A test is named by its file and the first words of its title; the line numbers are HEAD's at the intake (3da4a1bb) and may have moved.
  - `reached.spec.ts` — the loop "at ×${speed}, a folded ledger's row comes out and goes back at the wall clock's pace…" (:307, two tests).
  - `built.spec.ts` — "an improvement played through a worker shows what it lays on the ground larger than at rest…" (:68).
  - `killed.spec.ts` — "an attack that kills a unit at its full health shows it wearing an empty bar at once…" (:137).
  - `population-killed.spec.ts` — "a hazard striking as the turn ends dips the badge reading its new number…" (:115).
  - `blow.spec.ts` — both tests; the file goes.
  - `unit-made.spec.ts` — its one test; the file goes.
  - `capture.spec.ts` — its one test; the file goes.
  - `ending.spec.ts` — "a victory rises on its gold ribbon…" (:313), "a defeat rises on the steel ribbon…" (:340), "a defeat that paid nothing holds no row…" (:372).
  - `capstone.spec.ts` — "with the ledger folded, the glow round its tab comes in only as the panel…" (:160), "the window the capstone's landing raises, let go of standing whole by a change of the window's shape…" (:228).
  - `war-declared.spec.ts` — "a step onto the neutral's land gone through at the warning…" (:145).
  - `turn-banner.spec.ts` — "the settle phase ended lands the banner reading the first turn" (:120).
  - `screen-change.spec.ts` — "the boot's first screen is drawn under the whole dark…" (:136), and the loop "at ×${speed}, Main menu over the chronicle screen and Continue on the main menu each fade…" (:153, two tests).
  - `yield-rise.spec.ts` — "at an end of turn the first tile's yield rises over it, the bar reading that tile's points…" (:138).
  - `sway.spec.ts` — "a unit of the player's still to act, embarked and hurt, bobs from rest its share of one bob…" (:85), "a unit of the player's that bobbed, spent by its step, stands still dimmed…" (:196).
  - `breath.spec.ts` — its five tests; the file goes.
  - `city-mode-change.spec.ts` — the loop "at ×${speed}, city mode comes in over six tenths of a second and goes over four" (:213, two tests).
  - `settle.spec.ts` — "city mode entered once the city stands takes the settle phase's frame and panel down…" (:172): `city-mode-change.spec.ts` holds the same statement on a chronicle built headlessly, and keeps it.
  - `claim.spec.ts` — the loop "at ×${speed}, the border gives way over a tile's painting change…" (:277, two tests), "a claim in city mode lights the tile claimed in the player's border's colour over the yield glyphs…" (:178), "the neutral's city taking a tile in sight makes its border give way…" (:447).
  - `marble.spec.ts` — both tests; the file goes.
  - `graphics.spec.ts` — "on a 1280 by 720 window every interface size draws the chronicle screen alike" (:152).
  - `fog.spec.ts` — "every painting and mark a tile in fog carries is darkened by the fog's tint…" (:320).
- In, with them: what a deleted test alone used. A constant, a fixture or a helper of its spec file; an import; and an export of `e2e/chronicle-screen.ts` that nothing calls any more.
- Out: every other test, untouched, the ones the next line trims among them. No test is edited, renamed or loosened here. No file under `src/` changes: a name a deleted test alone read stays where the screen sets it. No Vitest test is added: the user let go, by name, of the wall clock's pace of the folded row, the screen change's lengths, and the shapes of the bob and the breath, which no Vitest file holds.
- Decided here:
  - **A test this list does not name and that looks alike stays.** It is reported, never deleted.
  - **Kept against the rule's first reading, by the user:** `built.spec.ts`'s "a building the map comes to draw on a tile charted, built there out of sight…", `war-declared.spec.ts`'s "a chronicle opened on a hostile neutral lands no banner", `claim.spec.ts`'s "the neutral's city taking a tile out of sight…", `cursor.spec.ts`'s two-device-pixel test, the whole of `window.spec.ts`, `map-order.spec.ts`, `chrome.spec.ts` and `ambient-animation.spec.ts`.
  - **`sway.spec.ts`'s carried-unit test stays here**: the next line folds its statement into another test before it goes.
- **Reconcile** (taken with the picks): the rule stands beside _Testing_'s "never a Phaser detail — a pixel, a frame count, a coordinate on screen", which it sharpens for motions and does not replace.

**Traps:**

- `DOGMAS.md` _Testing_: "A test is never weakened to make it pass. Deleting a test says that behaviour is no longer promised, which is a design change made with the user." The list above is that change, made; nothing beyond it is.
- Three of the deletions are `for (const speed of …)` loops that make two tests each: the loop goes, not one turn of it.
- `tools/menu-picture-body.ts` imports `e2e/chronicle-screen.ts`: an export it reads is not without a caller.
- The typecheck covers `e2e/` and names an unused import; an export of `e2e/chronicle-screen.ts` left with no caller is named by nothing and is found by a search of `e2e/` and `tools/`.
- Until the next line lands, `reached.spec.ts`'s two tests left and `graphics.spec.ts`'s first test still run 40 to 60 s on CI and can pass the 60 s limit on a slow runner: a red from one of them is the next line's, not a fold of this one. The limit in `playwright.config.ts` is not raised.
- The suite is CI's: no local run names more than one spec, and none is needed to prove a deletion.

**Plan:**

1. `DOGMAS.md` takes its line.
2. The tests listed go, spec file by spec file, each file left compiling with what its remaining tests use; the five emptied files are deleted.
3. `e2e/chronicle-screen.ts` loses the exports nothing calls any more.
4. The board line and this dossier are deleted.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- The proof spec: none — the line takes tests away and changes no path a remaining test walks.
- CI proves on the push every spec file the deletions touched and left standing: `reached`, `built`, `killed`, `population-killed`, `ending`, `capstone`, `war-declared`, `turn-banner`, `screen-change`, `yield-rise`, `sway`, `city-mode-change`, `settle`, `claim`, `graphics`, `fog`.
