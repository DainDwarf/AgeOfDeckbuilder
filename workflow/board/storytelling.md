# Storytelling

**Line:** Storytelling — Storytelling stands in the Stone Age's catalogue, a second card the Fire technology unlocks: an instant costing science that carries exhaust, deals the cards of the exhaust pile and puts the one chosen on top of the draw pile, refused while the exhaust pile is empty; the mechanism is held by one test on the fixture, and the glossary holds **put**; `npm run check`, `npm test` and `npm run lint` pass, and `e2e/storytelling.spec.ts` passes. Doc-impact: `docs/ages/STONE.md`, `docs/GLOSSARY.md`, `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md`.

**Spec:**

`docs/ages/STONE.md`, _The technologies_, the Fire entry's last sentence: "It unlocks the card **Fire** and pays influence." becomes "It unlocks the cards **Fire** and **Storytelling** and pays influence."

`docs/ages/STONE.md`, _The cards_, a new entry straight after Fire's:

- "**Storytelling**, an instant costing science, aimed at nothing and carrying exhaust: it deals the cards of the exhaust pile and the one chosen is put on top of the draw pile, the others staying exhausted; it is refused while the exhaust pile is empty. So a building, an improvement or a unit a deck holds is had once more in a chronicle, paid in science."

`docs/GLOSSARY.md`, a new row straight after **add**'s:

- `| **put** | To move a card the chronicle already holds onto a pile. | move (for a card), return (for a card), send back |`

and in **add**'s row the forbidden word "put (for a card on a pile)" becomes "put (for a new card)"; the rest of the row stands.

`docs/LOOK.md`, _The cards_, the paragraph of **The text**: after "A card that does several things reads a line to each, with no period between them." add "A keyword a card carries reads as the first word of its text, a period after it, the card's sentence following on the same line."

`docs/CHRONICLE-SCREEN.md`, _The deal window_, first paragraph. Two sentences change:

- "and what is dealt stands under the lore in one row, centred, in the order dealt: an event's answers as text, a capture's rewards as cards." becomes "and what is dealt stands under the lore in one row, centred, in the order dealt: an event's answers as text, a capture's rewards as cards. A card's deal of more cards than a row holds stands in as many rows, each centred, and one taller than the window's frame scrolls as a browse does."
- "A row under a short lore so starts higher than one under a long lore, and each stands clear of the hand." becomes "A row under a short lore so starts higher than one under a long lore, and a deal of one row stands clear of the hand."

Player-facing sentences, written out:

- The card's name: `Storytelling`
- The card's text: `Exhaust. Put 1 exhausted card on the draw pile`
- The refusal over the card while the exhaust pile is empty: `No exhausted card`

**Doc-impact:** `docs/ages/STONE.md`, `docs/GLOSSARY.md`, `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md`. `docs/CHRONICLE.md` changes nothing: its _Cards_ already says a card may deal cards off a pile, that what becomes of the chosen card and of the others is the card's to say, and that a card of the kinds that carry one carries exhaust as a keyword.

**Scope:**

In:

- The card: an instant, cost science 3 (a start number, the balance pass's to move), aimed at nothing, carrying the exhaust keyword; the Fire technology unlocks one copy of it beside its one copy of Fire.
- The mechanism, new to the game: a card that deals every card the exhaust pile holds, in the pile's order, and puts the one chosen on top of the draw pile, the others staying in the exhaust pile. It is blocked in the hand while the exhaust pile holds no card. It gets its one test on the fixture, on a fixture card of its own.
- The card's picture: the crafting pack's `incense.png`, the smoking bowl, on a plain ground, laid as any icon is. The file is in the store already.
- The glossary's new term, and `LOOK.md`'s sentence on where a keyword reads.
- `e2e/storytelling.spec.ts`.

Out:

- No deck in `workflow/decks/` gains the card, and no persona gains a gambit for it. A persona holding it in a deck answers its deal through the gambit that answers any deal.
- No other card's text changes: the standing "Add … to the top of the draw pile" texts are for a new card and stay.
- No keyword mark on the face: no disc, nothing on the kind's line. The word in the text is the whole of it.
- No tutorial, no log line, no new motion.
- Saves: a chronicle saved before the change needs no care.

Corner cases decided here:

- A Storytelling may choose another Storytelling lying in the exhaust pile. Two copies so chain for the rest of a chronicle, each link paid in science; nothing refuses it.
- The card played is held in the hand, paid, while its deal stands, so it is never among what it deals; it goes to the exhaust pile once the choice is made.
- Every card the pile holds is dealt, a card the chronicle itself added among them, the monument's building cards included. A monument's building card put back and played again builds again and adds its next card again; nothing refuses it, and the age page's capstone paragraph stands as written.
- The chosen card is the next card drawn, by the next turn's draw or by a card that deals off the draw pile; such a deal shuffles it back with the others when another is taken, as it does any card.
- A card put back and discarded unplayed comes around like any other; played, it goes where its kind or its keyword sends it.
- A deal standing when the chronicle is saved and opened again stands again, as Calendar's does.

Reconcile, each chosen with the user:

- The choice goes through the deal window as Calendar's does, as it is: under the card's name, `Choose one` where the lore stands, every card on its own as the card of the pile it is, in the order dealt. It is not the exhaust pile's browse: no stack of copies, no collection order.
- The chosen card lands as a card added to the draw pile does today: nothing flies, the exhaust pile's count and the draw pile's change as the landing is drawn.
- The refusal goes through the note a refused card raises, as Calendar's `No card to draw` does, with a sentence of its own.
- The keyword is written in the card's own text entry, as every card's text is; nothing reads it off the content onto the face.

**Traps:**

- A face's text room holds three lines. `Exhaust. Put 1 exhausted card on the draw pile` takes exactly three in the shipped font at the card's width (measured on the real face); a word more is a fourth line over the name's plate. The text is not reworded at delivery.
- The glossary lint reads the forbidden column alone and matches each entry whole, parenthesis included: the new row flags no plain "put" anywhere, and nothing in the pages or the code is reworded for it. The sense is the reviewer's: a card the chronicle already holds, moved onto a pile, is put; a new card is added.
- The check that refuses exhaust as a keyword on a card no deck may hold reads the keyword: Storytelling is a card a deck holds, and passes it.
- The stage names are a closed set every screen's play-out switches over. Whether the landing is told by a standing stage or one of its own is the implementer's; either way the play-out draws no flight for it and the two piles' counts read right once the landing has played.
- The blocked reasons are a closed set too, each with its sentence in the text table; the new one is not Calendar's, whose sentence says there is no card to draw.
- The art sheet is baked at boot from the pictures the catalogue's cards name, on one sheet of a fixed side: the new picture is one more on it. A sheet that overflows is reported, not worked around.
- The deal window lays what it deals in centred rows of eight cards and hands them to the same panel a browse stands in. No deal has passed one row before this card: a chronicle late in the age exhausts about fifteen cards. The spec deals more than a row; the visual check looks at two rows against the hand and at a deal taller than the frame, and reports what it sees. Nothing is fitted here: a finding is a line of its own.
- Fire now unlocks two cards. Whatever counts or lists a technology's cards moves with it: the tree's node, the collection, the forge and the sim's launches on every technology learned, where a persona's deck gains the card. A persona test's number that moves is read again off the run and the report names each one moved; a spec that counted Fire's cards is CI's to prove and is reported, never loosened.
- The fixture's cards are named `PH_…`, and the mechanism's test builds its piles through the fixture's standing doors (`DOGMAS.md` _Testing_).
- A card's own text ends in no period; the period inside it closes the keyword, and is the page's rule.
- `docs/PHASER.md` for anything touched under `src/ui/` or `e2e/`.

**Plan:**

1. `src/rules/` — the mechanism: a card's way to deal the exhaust pile and put the chosen card on top of the draw pile, blocked on an empty exhaust pile with a reason of its own; a fixture card carrying it and exhaust, and one test on it. Leaves standing: the mechanism, proven, with no content using it.
2. `src/content/stone.ts` — the card, and Fire unlocking it. `src/ui/text.ts` — its name, its text and the refusal's sentence. `src/ui/art-box.ts` — its picture. The catalogue's coherence test passes; the tools' tests pass again, each moved number named. Leaves standing: the card playable in a chronicle.
3. `e2e/storytelling.spec.ts` — the proof, built as `e2e/calendar.spec.ts` is: the card played over an exhaust pile holding more cards than one row raises the deal window under its name, dealing the cards the rules deal, every one standing, and a left click on one leaves the chronicle the take leaves; played over an empty exhaust pile it is refused over the card with its sentence.
4. `docs/ages/STONE.md`, `docs/GLOSSARY.md`, `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md` — the sentences above; the board line and this file deleted.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/storytelling.spec.ts -x`. CI proves on the push `e2e/calendar.spec.ts`, `e2e/deal.spec.ts`, `e2e/piles.spec.ts`, `e2e/tree.spec.ts`, `e2e/collection.spec.ts`, `e2e/learned.spec.ts` and `e2e/card-reads.spec.ts` among the rest of the suite.
