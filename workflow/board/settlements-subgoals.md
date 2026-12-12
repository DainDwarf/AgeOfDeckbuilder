# Settlement's subgoals

**Line:** Settlement's subgoals — Settlement's goal reads its subgoals on the pinned achievements' ledger, capture a site, claim a tile, stock the production and build the Shelter, each checked off as it is done. Done when Settlement's row on the ledger reads three subgoals under its goal, a site captured, a tile claimed and the Shelter's production stocked, each checked under an achievement reached's flourish as it comes to be met, the stock's unchecked as it falls back under; the rules' test on a fixture holds the mechanism, the catalogue's coherence test reads the subgoals, and `e2e/subgoals.spec.ts` passes.

**Spec:**

- [`docs/META.md`](../../docs/META.md), the achievement paragraph. Add, after the tally's sentences: "An achievement may declare **subgoals**, the steps its goal reads toward it, in an order of its own. A subgoal is read as an achievement is, a count toward a need, on the chronicle after every change, and one that asks what was done keeps a tally of its own, moved after every command as an achievement's is. A subgoal is met while its count meets its need and no longer met once it falls under it: it is read, never recorded. It pays nothing and earns nothing, and the achievement is reached by its own count whatever its subgoals read, so they are met in any order or not at all. A subgoal's tally changes nothing of when its achievement is recorded." Change "A tally is its achievement's alone and is shown nowhere: what a screen reads of an achievement is its count." to "A tally is its achievement's alone and is shown nowhere: what a screen reads of an achievement is its count and its subgoals'."
- [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) → _The pinned achievements_, the ledger paragraph. After "and under the name the goal as the technology's reading reads it, wrapped onto as many lines as it takes, the row as tall as they stand;" add: "where the achievement has subgoals, under the goal a line to each, in the order the achievement declares them, set in from the goal behind a bullet, the row as tall as they all stand, and at the right end of the name's line, in the count's place, the subgoals met over their number. A subgoal met reads a check mark in its bullet's place and its line in a reached row's fainter ink; one no longer met reads its bullet and the pale ink again." In "Once an achievement is reached its row reads the check mark and the name alone", the goal's lines include its subgoals': they fade with the goal as the row closes.
- [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) → _Motion_, a paragraph after "An achievement reached lights its row": "**A subgoal met lights its line**: as a subgoal of an achievement on the ledger comes to be met, an achievement reached's flourish plays on the subgoal's line ([`LOOK.md`](LOOK.md)): its check mark lands in the bullet's place, the count reads the subgoals met, and the line turns fainter once the flourish has ended; the line stays where it stands and the row keeps its height. A subgoal no longer met has its check mark fade back to the bullet and its line turn back to the pale ink, over as long as a reached name takes to turn fainter, with no flourish. Both keep the rules of an achievement reached's flourish: nothing waits for them, the ledger does not scroll for them, on a row scrolled out of the ledger they play unseen, each subgoal plays on its own line, and a play-out let go of leaves the line at rest. With the ledger folded nothing comes out for a subgoal: the ledger brought back reads its subgoals as they stand."
- [`docs/LOOK.md`](../../docs/LOOK.md), the "An achievement reached" paragraph. Add at its end: "A subgoal met takes the same flourish on its own line, as long and as strong: the line of light runs along the line's top and its foot from the screen's edge and closes on its far end, the line glows and fades under it, glints spark along its two edges, and the check mark is stamped in the bullet's place, as large as the line's words." In the inks paragraph, "A reached row of the pinned achievements' ledger reads in a fainter ink" becomes "A reached row of the pinned achievements' ledger, and the line of a subgoal met, read in a fainter ink".
- [`docs/ages/NOMADIC.md`](../../docs/ages/NOMADIC.md) → _The achievement_. Add: "Its goal, building the Shelter, reads three subgoals, the capstone's checklist as the ledger shows it: a site captured, a tile claimed, and the production the Shelter costs stocked. The capture and the claim are things done, and stay met; the stock is read as it stands, so a Hunger, a firebreak or the Shelter's own cost takes it back under."
- [`docs/GLOSSARY.md`](../../docs/GLOSSARY.md), a row after **achievement**: `| **subgoal** | One step an achievement's goal reads toward it, checked while it is met; it pays and earns nothing. | step, task, objective, milestone |`
- Player-facing text, in `src/ui/text.ts`, keyed as the implementer likes:
  - `Capture a site`
  - `Claim a tile`
  - `Have {need}[production]` (as `goal.bartering`'s `Have {need}[money]`)
  - The count reuses `achievement.count`; the check mark is the one `achievementReached` returns.

**Doc-impact:** `docs/META.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`, `docs/ages/NOMADIC.md`, `docs/GLOSSARY.md`.

**Scope:**

- **In.** Subgoals as a rules mechanism on an achievement: count and need, a tally where the subgoal counts deeds, read live. Settlement's three subgoals in the Nomadic content. The ledger's row reading them, with their count, their flourish and their uncheck. The save carrying the subgoals' tallies. The five docs pages.
- **Out.**
  - The simulator and its personas ignore subgoals; going for them is an idea in `workflow/IDEAS.md`.
  - The log reads no line for a subgoal.
  - The folded tab's tally still counts achievements only.
  - The summary and the ending screen show no subgoal.
  - No other achievement gets subgoals.
- **Settlement's subgoals, in order.** The goal line `Build [card:shelter]` stays first, then:
  1. **A site captured** by the player: a deed, counted off the commands' stages. A site left the map, so nothing in the state remembers a capture. A camp, a city, or another faction's capture does not count.
  2. **A tile claimed** by the player's city: a deed, counted off the claim. The tiles the city settles on are held but not claimed and do not count, and nor does another faction's claim.
  3. **The production stock at the Shelter's cost or over**: read live off the stock. The need is read off the Shelter card's cost, so the two cannot drift apart.
- **Live reading (the user's pick).** The two deeds stay met once done, since nothing in the Nomadic Age undoes them. The stock subgoal unchecks whenever the stock falls under the need: a Hunger, a firebreak, any cost paid. That includes the play that builds the Shelter: its cost is paid before the Shelter stands, so the stock line unchecks just before the row is reached. This follows from the user's live reading and is decided here.
- **Corner cases.**
  - A subgoal met and unmet within one play-out plays each change in turn.
  - A chronicle opened from a save reads its subgoals at rest, with no flourish.
  - An achievement reached reads its subgoals no more: the lines fade with the goal as the row closes.
  - On the settle phase the row reads its subgoals as on any turn.
  - An achievement with subgoals and a need over one would read the subgoals' count in the count's place. None exists; it is a content rule, not a branch to code.
  - A save from before this line, with no subgoal tallies, reads them as empty. Saves need no compat care until the Bronze Age.
- **The look (the user's picks, from the pitch).**
  - The goal line comes first, the subgoals under it, one per text line at the goal's line pitch and in its type.
  - The bullet `•` stands 10 px in from the goal's left edge, and the subgoal's text starts 10 px after the bullet's left edge.
  - A subgoal met reads `✓` at the text's size, centred on the bullet's centre, and its line turns to `LOOK.reachedAchievementInk`.
  - The count `n/3` stands at the right end of the name's line.
- **The reconcile.**
  1. **The flourish.** The subgoal's flourish is the reached row's own (`row-flourish.ts`, `ledger-flourish.ts`, `flourish.ts`): the same lengths, strength, stamp, glints and check-mark landing, played on the subgoal line's box instead of the row's. The line does not close, and its ink turns after the flourish as a reached name's does. Only the box differs.
  2. **The count.** The count is the achievement's count, in the same place, through `achievement.count`, with the same ending as the row closes. A row with subgoals reads the subgoals met over their number there.
  3. **The counting.**
     - A subgoal has the shape of an achievement: a count, a need, and a tally where it counts deeds.
     - The stock subgoal reads as Bartering's count does.
     - The deed subgoals move their tallies as `playsOn`/`turnsPlaying` do, carried in the chronicle's achievement record beside the achievement's own, so the save keeps them.
     - Being met is never recorded.
  4. **The folded peek.** A reached row comes out of a folded ledger; a subgoal stays apart on purpose and brings nothing out.

**Traps:**

- **Reach timing.** `reachedOn`'s `keepsTally` reads an achievement that keeps a tally only at a command's end, and a command the chronicle ends on moves no tally. Settlement's achievement is the victory, recorded after the ending. If its subgoals' tallies made it count as an achievement that keeps a tally, its reach would move or vanish. Its reach must be read exactly as today.
- **Capture and claim stages.** The site leaves the map on its capture, so the deed must be counted off the command's stages: the player's `'capture'` group with a site, and the player's `'claim'` group. Read `src/rules/stages.ts`, plus `src/ui/capture-flourish.ts` for how the UI already tells a site's capture apart.
- **When the ledger can show a change.** The deed subgoals' tallies move at the command's end, in a `'tallied'` change (`src/rules/chronicle.ts`, near the tally pass). The stock moves on the stage that pays or gains. The ledger must read subgoals on each stage's chronicle, as it reads `'reached'` changes today in `pinned-achievement.ts`, so both kinds show on the stage that changes them.
- **The row's closing.** The row's `reaching` path fades the goal run as the row closes. The subgoal lines must fade with it, and the row's open height must count them; the ledger's scroll reads that height.
- **Check width.** The check is wider than the bullet, and the 10 px gap leaves it close to the text. Centre it on the bullet's centre, as the pitch drew it, and measure in the shipped font, never a guessed width.
- **Phaser text and blend modes.** Read `docs/PHASER.md` before touching them.
- **Catalogue coherence.** The test at `src/content/catalogue.test.ts:691` walks each achievement's tally. The subgoals' counts and tallies must answer integers the same way.

**Plan:**

1. **Rules.** An achievement may declare subgoals: count, need, optional tallies. Their tallies are moved after every command beside the achievement's own and carried in the chronicle's achievement record. A pure read gives each subgoal's count on a chronicle, so a screen can tell met from unmet. The save writes and reads the subgoals' tallies, with a missing one read as empty. One test on a fixture holds the mechanism:
   - a live subgoal met, unmet, then met again;
   - a deed subgoal's tally moving on its command;
   - the achievement's reach unchanged by its subgoals, including a victory achievement's.
2. **Content.** Settlement's three subgoals on `first-shelter` in `src/content/nomadic.ts`, in order: the site capture, the claim, and the production stock with its need read off the Shelter's cost. The catalogue's coherence test reads the subgoals.
3. **Text.** The three entries in `src/ui/text.ts`.
4. **Ledger.** `src/ui/pinned-achievement.ts` and the flourish modules:
   - the subgoal lines under the goal, with bullet or check and ink;
   - the count in the count's place;
   - the reached row's flourish played on a subgoal line as it comes to be met, on the line's box;
   - the uncheck fade;
   - the lines fading with the goal on the reach.
   - Nothing changes for a folded ledger.
5. **Docs.** The five pages as the Spec writes them.
6. **Spec.** `e2e/subgoals.spec.ts`, built on `e2e/chronicle-screen.ts` and the way `e2e/reached.spec.ts` drives a reach. A Nomadic chronicle with Settlement pinned checks that:
   - the row reads the three lines unchecked with `0/3`;
   - a claim checks the claim line, its flourish plays and the count reads `1/3`;
   - the stock brought to the Shelter's cost checks the stock line;
   - the stock taken back under unchecks it;
   - a chronicle opened from a save reads its checks at rest.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof spec: `npx playwright test e2e/subgoals.spec.ts -x`.
- `npx playwright test e2e/reached.spec.ts -x`, since the reached row's flourish code is shared.
- CI proves the whole suite on the push, `e2e/reached.spec.ts` and `e2e/pin.spec.ts` among it.
