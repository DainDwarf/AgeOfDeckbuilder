# The tree's and the collection's tutorials

**Line:** The tree's and the collection's tutorials — the campaign screen's technology tree, the collection and the deck, the last tutorials of the meta. Done when the campaign screen raises its tutorial the first time it stands whole, its learnings played, named Campaign and wearing the map marker path's sign, its paragraphs beside the tree, the first available technology the room shows with its reading standing, and that technology's round; the collection screen raises its tutorial the first time it opens, named Collection and wearing the unlocked card's sign, beside the collection, the first card's price and the civilizations; and raises the deck's the first time the deck editing mode opens, however it opens, named Deck and wearing the draw pile's sign, beside the civilization's panel and the collection; each screen and its navbar under the scrim hearing nothing until Got it; each kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/META-SCREENS.md`](../../docs/META-SCREENS.md), two new sections:

After _The campaign screen_, before _The launch screen_:

> ## The campaign screen's tutorial ✅
>
> **The campaign screen's tutorial** is raised the first time the campaign screen stands whole, once every learning it shows has played ([`INTERFACE.md`](INTERFACE.md)); the navbar stands under its scrim with the rest of the screen. Its paragraphs talk about the tree, the first available technology the room shows, in the tree's order, and that technology's round, in that order, and its sign is the map marker path. While the second paragraph stands, that technology's reading stands beside its round as the pointer raises it, and it goes down as the next paragraph is taken; the tree raises no other reading meanwhile. Where the room shows no available technology, the second and third paragraphs' panels stand on the screen's middle with no arrow.

After _The collection screen_'s last paragraph, at the page's end:

> ## The collection screen's tutorials ✅
>
> **The collection's tutorial** is raised the first time the collection screen opens, and fades in out of the dark with it. Its paragraphs talk about the collection, the price of the collection's first card and the civilizations' panel, in that order, and its sign is the one a medallion's line reads for a card unlocked.
>
> **The deck's tutorial** is raised the first time the deck editing mode opens, whichever way it opens. Its paragraphs talk about the civilization's panel and the collection beside it, in that order, and its sign is the draw pile's. Under either tutorial the screen and its navbar stand under its scrim with the rest of the screen and react to nothing.

[`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ already holds the raise, the panel, the arrow, the scrim, the back key, waiting for what plays out, and seen kept in the save; it does not change.

The player-facing entries (each sentence ends in a period, `DOGMAS.md` _Writing rules_); the paragraphs are the user's own, corrected at intake and taken:

| Entry | Text | Talks about |
| --- | --- | --- |
| Campaign name | `Campaign` (the navbar button's word) | — |
| Campaign 1 | `This is your campaign's technology tree, age by age. A technology is learned when a chronicle of its age reaches its achievement.` | the tree, as the room shows it |
| Campaign 2 | `An available technology can be learned now, by one of your chronicles reaching its achievement. Its reading tells that achievement, what it unlocks and the influence it pays.` | the first available technology the room shows, its medallion (round, name and line), its reading standing beside it |
| Campaign 3 | `You choose which technologies are pinned. A pinned technology's achievement is shown on the chronicle screen.` | that technology's round, where its pin's edge and badge stand, pinned or not |
| Collection name | `Collection` (the navbar button's word) | — |
| Collection 1 | `This is your collection: every card you own.` | the collection's panel |
| Collection 2 | `You can spend influence to buy more copies of a card.` | the price button of the collection's first card, greyed or not |
| Collection 3 | `New cards are not added to your decks by themselves. Each civilization's deck is edited here.` | the civilizations' panel |
| Deck name | `Deck` (the `collection.deck` word) | — |
| Deck 1 | `Here you edit the civilization's deck for your next chronicle. A chronicle in progress keeps the cards it was dealt.` | the civilization's panel |
| Deck 2 | `A card of the collection is added to the deck up to the copies you own. One copy can stand in several decks at once.` | the collection's panel beside it |

**Doc-impact:** `docs/META-SCREENS.md`; `public/assets/LICENSES.md` (the new glyph).

**Scope:**

- In: three tutorials, their names, paragraphs, signs and things; the campaign screen standing a tutorial on the meta's scrim; the tree's reading standing for a paragraph; the deck editing mode's first opening raising one; the save's list of tutorials grown by three; the map marker path glyph joining the cast.
- Out: the civilization mode gets no tutorial; the launch screen's, the ending's and the chronicle screen's tutorials stand as they are; no layout, press or selection of the three screens changes; the panel, arrow, Skip tutorials and Reset tutorials stand as they are.
- Corner cases decided:
  - The campaign screen's: met as the screen opens, raised once every learning it shows has played (the general rule's "nothing plays out"); with none to show, as the screen opens, fading in with it. Raised whichever way the screen opens (the main menu, the navbar, End chronicle). Leaving the screen while the learnings play leaves it unseen, raised on the next opening.
  - The first available technology is the first in the tree's order (column by column, the content's order within one) whose medallion the room shows; paragraphs 2 and 3 talk about the same one. Its pin taken off, paragraph 3 still talks about its round. None shown: both panels on the screen's middle with no arrow.
  - The reading standing for paragraph 2 is the tree's own reading of that technology, placed as the pointer's raise places it; it goes down at the next paragraph and at the close, and the pointer raises none while the tutorial stands.
  - The collection's: met as the collection screen opens, always on the collection mode, raised whichever way the screen opens. A new campaign's prices stand greyed; paragraph 2 talks about the button as it stands.
  - The deck's: met as the deck editing mode opens, from a pile in the collection mode or from the civilization mode's way back; raised over the mode as it stands. Not met as the screen opens, since the screen opens on the collection mode.
  - Under each: no add, no remove, no buy, no mode button, no pile, no medallion, no pin, no drag of the tree, no navbar button reacts; the Menu button stands dimmed. The back key steps the tutorial and closes it on its last paragraph; once closed, the back key leaves for the main menu as today.
  - The page left before Got it: raised again the next time its thing is met. Reset tutorials raises nothing at the press.
  - Order: `campaign`, `collection`, `deck` join `TUTORIALS` after `launch`, in that order; no two are met at one moment.
- Reconcile, all taken:
  1. The campaign screen's tutorial stands on the same scrim the launch and collection screens' tutorials and browses stand on (`standBrowse`'s), not a scrim of its own.
  2. The reading standing is the tree's hover reading, as it is, not a copy.
  3. Paragraphs 2 and 3 share one technology.
  4. The campaign screen's tutorial waits for the learnings as every tutorial waits for what plays out.
  5. The deck's is raised on the deck editing mode's first opening, any way in.
  6. Seen in the same list in the save, after the launch screen's.

**Traps:**

- `standBrowse` (`src/ui/browse.ts`) is the meta's scrim and its `tutor` the door the launch screen raises through (`src/ui/launch-screen.ts`, end of `create`); the collection screen already stands one. The campaign screen stands only `standLarge` (`src/ui/campaign-screen.ts`), its cover feeding `tree.cover`; the tree must hear nothing while the scrim stands, and no reading may rise under it.
- The tree's readings are built per medallion, hidden, named `<id>-reading` (`src/ui/tree.ts`, `createReading`, the `tree-readings` container); the pointer's raise places them (`readingAt`). A medallion that is changing raises no reading until its part has played (`docs/META-SCREENS.md` _A learning is shown on the tree_); the learnings' play is `src/ui/learned-flourish.ts` / `learned-shape.ts`.
- The reading lives on the campaign scene, under the overlay's scrim: lit through the scrim's hole only if the paragraph's box covers it. The paragraph's box is the medallion and its reading together.
- `told` (`src/ui/tutorial.ts`), `standsIn` and `thingStands` (`src/ui/tutorials-met.ts`) are exhaustive switches over `Tutorial`; the chronicle screen's met-reading must never answer the three new ones, as it never answers `launch`.
- The tutorial's sign is a `CastSymbol` (`src/ui/cast.ts`) drawn by `glyphOf` at 22 units in `charcoalInk`. `map-marker-path` is not in the store: it comes from `@mdi/svg` 7.4.47 (Pictogrammers), its path filled white and the comment the other Material files carry; `public/assets/LICENSES.md` _Material Design Icons_ counts thirty glyphs and names its author. The collection's sign is `unlocked-card`, the deck's `draw-pile`.
- The names read `navbar.campaign`, `navbar.collection` and `collection.deck` (`src/ui/text.ts`).
- `TUTORIALS` (`src/rules/campaign.ts`) is the order of a simultaneous raise and Skip tutorials' list; the save reads it (`src/rules/save.ts`).
- A boot with no save, `freshCampaign`, or a campaign planted without the new ids meets the tutorials over the campaign and collection screens and presses nothing under them. Specs reaching those screens today: `archipelago`, `boot`, `campaign`, `civilization-mode`, `collection`, `console`, `deck-editing`, `ending`, `frame-press`, `inspect`, `learned`, `main-menu`, `manage-save`, `pin`, `resume`, `screen-change`, `tree`, `window`, and the helpers in `e2e/chronicle-screen.ts`. `tutoredCampaign()` and `tutoredAs()` have seen every id of `TUTORIALS`, the new ones with them once they join; a spec whose point is a fresh campaign keeps it and is read for what it presses after.
- `learned.spec.ts` and `ending.spec.ts` reach the campaign screen with learnings to play: the tutorial rises after them.
- The glossary lint reads the new entries; the sentences pass as written.
- A proof run on a dev server left running from an earlier delivery has failed on stale modules five times: the proof runs on a freshly started server.

**Plan:**

1. `src/rules/campaign.ts`: `campaign`, `collection`, `deck` join `TUTORIALS` after `launch`; the campaign's and the save's tests read them.
2. The glyph: `public/assets/material-design-icons/map-marker-path.svg`, the cast's entry, `public/assets/LICENSES.md`.
3. `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/tutorials-met.ts` and their tests: the three tutorials told, their things, never met on the chronicle screen. Leaves them told with nothing raising them.
4. `src/ui/campaign-screen.ts` and `src/ui/tree.ts`: the campaign screen on the meta's scrim, its tutorial raised once the learnings have played, the reading standing for paragraph 2, the tree deaf under the scrim. Leaves the campaign screen's raise standing.
5. `src/ui/collection-screen.ts`: the collection's tutorial raised as the screen opens, the deck's at the deck editing mode's first opening.
6. `e2e/chronicle-screen.ts` and the specs of the Traps that reach the two screens on an untutored campaign: planted on a campaign that has seen the tutorials, where their point is not the tutorial.
7. `e2e/tutorial.spec.ts`: on a campaign that has seen every tutorial but these three — the campaign screen raises Campaign with its sign, beside the tree, the first available technology with its reading standing, then its round, after the learnings where a chronicle's ending planted some; the collection screen raises Collection beside the collection, the first price and the civilizations; a pile press raises Deck beside the civilization's panel and the collection; under each a press on the screen and the navbar changes nothing; the back key steps it; Got it leaves the screen live; each kept seen in the save and not raised again.
8. `docs/META-SCREENS.md`: the two sections above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`, on a freshly started server. CI proves the whole suite on the push, the specs of step 6 among it.
