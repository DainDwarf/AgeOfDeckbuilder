# One ledger

**Line:** One ledger — "ledger" names the pinned achievements' ledger alone: the ending screen's list of what a chronicle pays is its **payout**, on the pages and in the code, and "payout" names nothing else; `npm run check`, `npm test` and `npm run lint` pass, and no `docs/` page, `src/` file or `e2e/` file uses "ledger" for the ending screen's list.

**Spec:** the word is a page word and a code word only: no player-facing text changes (the pinned ledger's tooltip stays `Goals`, no text-table entry reads either word).

- `docs/CHRONICLE-SCREEN.md`
  - _Abandon chronicle_ paragraph: "then, where that defeat's ledger holds a row, a line over the ledger of what the defeat pays, as the launch warning reads it" becomes "then, where that defeat's payout holds a row, a line over that payout, as the launch warning reads it".
  - _Ending screen_ paragraph: "and under it a ledger of what the chronicle paid, as [`META.md`](META.md) says:" becomes "and under it the chronicle's **payout**, what it paid, as [`META.md`](META.md) says:".
  - The next paragraph: "The outcome, the ledger and the **End chronicle** button" becomes "The outcome, the payout and the **End chronicle** button".
  - Every other "ledger" on the page is the pinned achievements' and stays.
- `docs/META-SCREENS.md`, the launch warning: "where that defeat's ledger holds a row, a line over the ledger of what the defeat pays, then Launch and Back. The ledger is the ending screen's" becomes "where that defeat's payout holds a row, a line over that payout, then Launch and Back. The payout is the ending screen's".
- `docs/LOOK.md`
  - "crossed out by the line a row the ending screen's ledger kept unpaid wears" becomes "crossed out by the line a row the ending screen's payout kept unpaid wears".
  - "the rule over the total of the ending screen's ledger, of the abandon warning's and of the launch warning's" becomes "the rule over the total of the ending screen's payout, of the abandon warning's and of the launch warning's".
  - Every other "ledger" on the page is the pinned achievements' and stays.
- `docs/META.md`, _technology tree_: "and the payout, what the technology unlocks and the influence the achievement pays" becomes "and what reaching it pays, what the technology unlocks and the influence the achievement pays", so "payout" is the ending's alone.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/META.md`.

**Scope:**

- In: the four pages above; in `src/ui/`, every identifier, file name and comment that means the ending screen's list (the payment-ledger module and its types and functions, its importers' names and comments: the ending screen, the menu's windows and warnings, the chronicle and launch scenes, `look.ts`'s unpaid-ink comment); in `e2e/`, the spec titles, helper names and comments that mean it (abandon, launch warning, ending, the chronicle-screen helpers). `workflow/LOOK.md`'s two mentions of "the ending ledger" (its 2026-11-23 reconcile entry) take "the ending payout".
- Out: every name and sentence meaning the pinned achievements' ledger (`LEDGER` in `pinned-layout.ts`, `pinned-achievement.ts`, `fold-tab.ts`, `log.ts`, `pin.spec.ts`, `log.spec.ts`, the chronicle-screen helpers about the left panel); `CHANGELOG.md`, release notes of a version out; the glossary, which holds gameplay terms and neither word is one; the double use of "tally" (the achievement's hidden numbers and the folded tab's `1/5`), left as it stands by the user's call.
- No game object's name holds "ledger", so no selector and no named-object lookup changes.
- The rules' own `payment` (what a chronicle pays, `paid…` functions) keeps its name: the payout is how the screens read a payment, so a type reading "the payout of a payment" is right where the code needs both.
- Reconcile: nothing in the tree already names the list another way; nothing to fold.

**Traps:**

- "ledger" stands in the same files for both things: `src/ui/menu-scene.ts`, `src/ui/chronicle-scene.ts` (`ledger` there at the scrolling panels is the pinned one) and `e2e/chronicle-screen.ts` (its line about the ledger's top down the left side is the pinned one). Rename by meaning, never by a blanket replace.
- A spec title is the test's identity in CI's history only; renaming it is free.

**Plan:**

1. The four `docs/` pages, sentences as in the Spec, and `workflow/LOOK.md`'s two mentions. Leaves the pages naming the payout.
2. `src/ui/`: the module renamed to the new word and its importers updated, identifiers and comments meaning the ending's list renamed. Leaves `npm run check` and `npm test` green.
3. `e2e/`: titles, helper names and comments meaning it. Leaves `npm run check` and `npm run lint` green.
4. A grep for `ledger` (case ignored) across `docs/`, `src/` and `e2e/` reads the pinned achievements' ledger alone; one for `payout` reads the ending's list alone.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the two greps of step 4. No spec proves the line (nothing on screen changes); CI's `npm run e2e` on the push proves the renamed specs, `ending.spec.ts`, `abandon.spec.ts` and `launch-warning.spec.ts` among them.
