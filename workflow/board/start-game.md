# Start game

**Line:** **Start game** — on a new campaign (the save holds no chronicle and the campaign has learned no technology) the main menu's top button reads Start game, in the gold, and one press launches a chronicle on the launch screen's opening choices; anywhere else Continue stands as it does today, gold or greyed. Doc-impact: `docs/META-SCREENS.md`.

**Spec:** `docs/META-SCREENS.md` → _The main menu_, second paragraph. Today it reads "While the save holds none, Continue stands greyed, …". It becomes, at the page's altitude:

> While the save holds none and the campaign has learned no technology — a new campaign — **Start game** stands in Continue's place: in the gold, as tall as Continue stands, its word alone in its middle. A press launches a chronicle as the launch screen's Launch does, on the choices that screen opens on and a seed drawn fresh, with no warning, since there is no chronicle to abandon. While the save holds none and the campaign has learned a technology, Continue stands greyed, as tall as it stands otherwise, reads its word alone and reacts to no press. Why only on a new campaign: the player's first press should start a chronicle, and once the campaign has learned something, the launch screen is where a chronicle's choices are made.

The first paragraph's listing ("a panel listing **Continue**, **Campaign**, …") stays as it is: Start game is a state of Continue's place, not an entry of its own.

Player-facing text, one new text-table entry: **Start game**.

**Doc-impact:** `docs/META-SCREENS.md` (_The main menu_).

**Scope:**

- In: the main menu's top button in the new-campaign state: its word, gold and live, the press launching the chronicle; the docs paragraph; the specs that read the main menu on a new campaign.
- Out: the launch screen (unchanged; its Launch and its warning stay the only other launch); the `?continue` address (unchanged: it still names the chronicle the save holds and fails on none); any new save field. The test is read off the campaign as it stands (`technologies` empty). Nothing is written to mark "a chronicle was ever played".
- Corner cases decided:
  - A first chronicle that ends having reached nothing leaves a campaign with no technology learned, so Start game shows again. Meant: nothing has changed for the player.
  - A clear (Manage Save → Clear save) returns to a new campaign, so Start game shows. An import shows whatever the imported campaign is.
  - The launch screen's tutorial isn't raised by Start game, since the launch screen never opens. It's raised the first time the player opens that screen, as its page already says.
  - The chronicle's own tutorials and the dark transition and music into the chronicle are exactly what Launch gives, since the press goes through the same opening.
- Reconcile, one likeness: the launch screen's Launch, when no chronicle is in progress, opens the chronicle at once on the choices it holds. Start game goes through that same opening as it is: the opening choices the launch screen computes for the campaign (`openingChoices`), opened through `openChronicle` with no seed, which draws one fresh. No second launch path.

**Traps:**

- `e2e/main-menu.spec.ts`'s first test boots a fresh page, which is a new campaign. It asserts the greyed Continue today (steel piece, greyed ink, darkening tint) and clicks it expecting nothing to happen. Under this line that state is Start game. The greyed case needs a campaign with a technology learned and no chronicle. The spec helpers already plant saves (`plantSaved` in `e2e/continue.spec.ts`; see how the specs plant a campaign). `npm run forge` writes such a campaign as a save file if a fixture is easier.
- `e2e/ending.spec.ts:100` and `e2e/manage-save.spec.ts:199` assert `main-menu-continue-line` is not standing after an ending and after a clear. Those still hold as long as the line object keeps its name and stays hidden in the Start game state. A rename of the button's objects reaches those specs, plus `e2e/chronicle-screen.ts:1506`, `e2e/sound.spec.ts:435` and `e2e/continue.spec.ts`. Grep `main-menu-continue` before renaming anything.
- The greyed Continue's empty line keeps the button's height (the comment in `continueOf` cites Phaser's `GetTextSize`). Start game must stand at that same height, its word centred as the greyed one's is.
- The main menu hears no key. Start game adds no key.

**Plan:**

1. `src/ui/text.ts`: the text entry for Start game.
2. `src/ui/main-menu.ts`: Continue's place reads the campaign beside the save. Three states: chronicle held (today's gold Continue with its line), new campaign (gold, live, the Start game word alone, centred, the press opening the launch screen's opening choices through the chronicle's opening), otherwise (today's greyed Continue). What stands: the main menu on a fresh boot shows a live gold Start game that launches into the Nomadic Age's settle phase.
3. `docs/META-SCREENS.md`: the paragraph above.
4. `e2e/main-menu.spec.ts`: the fresh-boot test asserts Start game (gold, normal look, metal ink, no line standing, same column and height as before) and that its press opens the chronicle screen on the settle phase. The greyed Continue is asserted on a planted campaign with a technology learned and no chronicle.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof spec: `npx playwright test e2e/main-menu.spec.ts -x`.
- CI proves the rest on the push, among them `e2e/continue.spec.ts`, `e2e/ending.spec.ts`, `e2e/manage-save.spec.ts` and `e2e/sound.spec.ts`.
- Visual check: the main menu on a fresh save (Start game) and on a campaign with a technology learned and no chronicle (greyed Continue), side by side with the live Continue.
