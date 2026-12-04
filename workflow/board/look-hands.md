# The look's hands

**Line:** The look's hands — `docs/LOOK.md` gives each painted hand its job, Baumgart's the world and what is taken from it, the ages' landscapes an age's ground, a job painted by its one hand and two hands never sharing a picture; the link marks wear the pale ink on the page as in the game; `docs/index.md`'s entry says the same; lint passes.

**Spec:** `docs/LOOK.md`, its head, _Two families_ and _The packs_; `docs/index.md`, the `LOOK.md` entry. The sentences, at the pages' altitude (the implementer may smooth the wording, never the meaning):

- `LOOK.md`'s head, its first clause becomes: "The game's look: the hands its pictures are painted in and the job each paints, how the map, the pieces on it and the cards wear them, and the terms of the packs they come from." The rest of the head stays.
- `index.md`'s `LOOK.md` entry becomes: "the look: the hands its pictures are painted in and each one's job, how the map, the pieces and the cards wear them, and the packs' terms."
- _Two families_, the **Pictures** bullet is rewritten whole: "**Pictures** are paintings of things: a terrain, a river, a building, a feature, a unit's kind, a card's subject, an age's ground. Each job a picture does is painted by one hand, and no hand paints another's job. **David Baumgart's hand** paints the world and whatever is taken from it: his painted hex terrain, his painted locations, his painted objects, his painted resource icons, his painted arms and armour icons, his painted crafting and foraging icons; the map, the pieces on it, a card's art box, a medallion's round and a region's picture are his. **The ages' landscapes**, paintings in the public domain, paint an age's ground (_An age's painting_, below). Code draws geometry, recolours and composes a hand's pieces; it paints no picture, and a picture its job needs that its hand has not painted is composed from that hand's pieces or waits. A picture is composed from one hand's pieces, so two hands never share one; where pictures of two hands stand together, one is the ground the other stands on, as a medallion's round and a region's round stand on an age's landscape."
- _Two families_, the closing sentence becomes: "A painted world under flat symbols is the convention of the genre, and neither the two families nor the hands read as several styles, because none of them does another's job."
- _Two families_, **A card's frame** and **The chrome** stay as they are.
- _The packs_ gains, after the Baumgart bullet: "**The ages' landscapes**, paintings in the public domain, one to an age (_An age's painting_): they ask nothing, and the painters are credited on the Credits window."
- _The packs_, the **Simple Icons** bullet's last sentence becomes: "A mark stays its brand's: it is drawn unaltered, in one flat ink, with no outline and no effect, that ink the pale one a well's mark wears, the nearest of the game's inks to the white its brand's rules ask."

No player-facing text.

**Doc-impact:** `docs/LOOK.md`, `docs/index.md`.

**Scope:** In: the sentences above. Out: any code, any asset, the licence record (`public/assets/LICENSES.md` already holds the ages' paintings), _An age's painting_ and every other section of `LOOK.md`. Decided here: the region pictures are Baumgart's (each a shot of the game's map, his tiles), so they are named among his job, not as a hand of their own; the link marks keep the game's near-white ink and the page admits it, rather than the code turning them pure white; the frame, the chrome and the pointer stay interface pieces from other hands, untouched. Reconcile: docs only, nothing in the tree does the job twice.

**Traps:** `DOGMAS.md` _Docs_: no history on the page — the rewrite reads as what is, never "no longer" or "now"; a person is named in the sentence that leans on their work. `docs/LOOK.md` lines are long single paragraphs: `npm run fmt` unwraps markdown, run it before lint. Do not stage the unrelated working-tree changes under `tools/` or the tool-vite-cache board edit if they still stand.

**Plan:** 1. `docs/LOOK.md`: the head, _Two families_, _The packs_, per the Spec. 2. `docs/index.md`: the entry. 3. Line deleted from `workflow/BOARD.md`, this file with it.

**Verify:** `npm run lint`. No spec proves the line; CI runs the whole suite on the push, nothing in it touched.
