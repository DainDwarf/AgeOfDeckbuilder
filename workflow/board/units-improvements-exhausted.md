# Units and improvements exhausted

**Line:** Units and improvements exhausted — a unit card and an improvement card played go to the exhaust pile as a building card does, the exhausting each kind's own and neither kind carrying a keyword; the two kinds' tooltips say once, and the unit card's tutorial gains a third paragraph beside the exhaust pile; `npm run check`, `npm test` and `npm run lint` pass, and `e2e/tutorial.spec.ts` passes. Doc-impact: `docs/CHRONICLE.md`, `docs/GLOSSARY.md`, `docs/CHRONICLE-SCREEN.md`.

**Spec:**

`docs/CHRONICLE.md`, _Cards_, the opening paragraph. Two sentences change:

- "Which way a card takes is its own: a building card played is exhausted, a settle card played, a trophy played and a hazard paid are banished, as their entries say, and a card of any other kind carries **exhaust** or **banish** as a keyword, or neither; a card carrying either and discarded unplayed comes around like any other." becomes "Which way a card takes is its own: a building card, an improvement card and a unit card played are exhausted, a settle card played, a trophy played and a hazard paid are banished, as their entries say, and a card of any other kind carries **exhaust** or **banish** as a keyword, or neither; a card carrying either and discarded unplayed comes around like any other."
- "A card no deck may hold carries no exhaust as a keyword, so the exhaust pile holds what a deck could have dealt and the building cards the chronicle itself added, once played." becomes "A card no deck may hold carries no exhaust as a keyword, so the exhaust pile holds what a deck could have dealt and the cards the chronicle itself added whose kind exhausts them, once played."

`docs/CHRONICLE.md`, _Cards_, the kinds' entries:

- **Improvement** — the sentence "It is not exhausted as a building card is: it comes around, and places its improvement on another tile." is replaced by "An improvement card places once: played, it is exhausted as a building card is, so the copies a deck holds are how many of that improvement the player's city places; it carries no keyword for it, exhausting being the kind's own."
- **Unit** — the entry gains, after its first sentence: "A unit card enters one unit: played, it is exhausted as a building card is, so the copies a deck holds are how many of that unit the player's city puts on the map, and a unit killed is brought back by none of them; it carries no keyword for it, exhausting being the kind's own."
- **Building** and **Trophy** stand as written.

`docs/GLOSSARY.md`, the **exhaust** row's meaning becomes: "A keyword on a card, and a building card's, an improvement card's and a unit card's own once played: played, it goes to the exhaust pile instead of the discard pile." Its forbidden words stand.

`docs/CHRONICLE-SCREEN.md`, _The units' tutorials_, the unit card's sentence becomes: "Its paragraphs talk about that card, the first unit card in the hand's order, about idle's reading on the resource bar and about the exhaust pile, in that order, and its sign is the units' shield."

Player-facing sentences, written out:

- The improvement kind's tooltip: `Placed once by a worker, spending its action`
- The unit kind's tooltip: `Played once: one idle population becomes the unit`
- The unit card's tutorial, third paragraph, beside the exhaust pile: `A card that places something on the map, a unit, a building or an improvement, is exhausted once played. It goes to the exhaust pile instead of the discard pile.`
- The tutorial's first two paragraphs stand as written.

**Doc-impact:** `docs/CHRONICLE.md`, `docs/GLOSSARY.md`, `docs/CHRONICLE-SCREEN.md`. The age pages change nothing: neither says a unit card or an improvement card comes around.

**Scope:**

In:

- The rule: a unit card and an improvement card played are exhausted, each kind's own, exactly as a building card's is. Every unit card, the one whose unit stands on the water alone among them, and every improvement card; no exception and no way for a card to state one. A later card that cycles brings its own mechanism when it lands.
- Unit and improvement cards carry no keyword any more, neither exhaust nor banish, as a building card carries none; action and instant cards carry either as before.
- The two kind tooltips and the tutorial's third paragraph.
- The tests that asserted the old lifetime are rewritten to the new one: the user changed the rule at this intake, so that behaviour is no longer promised.

Out:

- No deck, no civilization and no technology's unlock changes its copies; `workflow/decks/` stands as it is.
- No persona changes a gambit.
- The neutral: it holds no pile, its script names the card it enters a unit by and its workers the cards they play, and nothing of it is capped.
- The settle cards, banished already.
- The building's tooltip and every other tutorial.
- Saves: a chronicle saved before the change needs no care, and nothing migrates.

Corner cases decided here:

- A band whose unit cards are all exhausted and whose workers are all killed plays no worker action and builds nothing, so its capstone may be beyond it. That is a lost chronicle the player learns from, not a state to guard: no warning, no refusal, no card handed back.
- An improvement removed, by whatever removes it, is placed again only by another copy still in the cycle, as a building is today.
- A unit card or an improvement card refused or discarded unplayed comes around as before.
- A card that becomes another goes to its pile as the card it becomes, read on that card's kind, as today.

Reconcile: a unit card or an improvement card exhausted goes through the building card's way as it is — the same pile, the same flight to it, the same count on its round, the same browse, no line in the log. Nothing new is drawn or timed. The tutorial's third paragraph goes through the form of the standing paragraphs that talk about a thing on the screen.

**Traps:**

- The check that refuses exhaust as a keyword on a card no deck may hold reads the keyword alone; the kinds whose exhausting is their own are outside it, as the building is, so a unit or an improvement card the chronicle adds is exhausted once played and refused by nothing.
- The fixture's unit and improvement cards are played across the rules tests and the tools' persona tests, and some of those lean on a card coming around after it was played. A test whose rule was the old lifetime is rewritten; one that only leaned on the replay gives its fixture the copies it plays, through the standing fixture doors, never a helper moving a card back between piles (`DOGMAS.md` _Testing_, the fixture's transform).
- A persona test's number that moves because a unit card or an improvement card no longer comes around is read again off the run, and the report names each one moved.
- The neutral enters a unit and its worker plays a card by name, moving no pile: neither goes through the door a played card leaves the hand by, and neither starts to.
- The specs build their chronicles headlessly through the rules, and a seed search may count on what the piles hold after a play; `e2e/piles.spec.ts` searches a first turn ending with none exhausted. CI proves them; a search that finds no seed is reported, never loosened.
- The unit card's tutorial is asserted paragraph by paragraph in `e2e/tutorial.spec.ts`, its place reading two of two today and its second paragraph wearing Got it; fog's test there opens on a unit card in hand too, the unit card's tutorial waiting behind fog's.
- On the smallest window End turn stands over the exhaust pile. The paragraph's panel is placed by the tutorial's standing rule and is not fitted here: a panel over the thing it talks about at that size stays as built, and the visual check reports what it sees.
- A tutorial's own sentences end in a period; a tooltip's entry ends in none (`DOGMAS.md` _Writing rules_).
- `docs/PHASER.md` for anything touched under `src/ui/` or `e2e/`.
- The pages are edited as what is: no sentence says what the kinds did before (`DOGMAS.md` _Docs_, pivots are edits).

**Plan:**

1. `src/rules/` — the unit and the improvement kinds exhaust their card once played and carry no keyword, with one test on the fixture for the mechanism: a unit card and an improvement card played lie in the exhaust pile and come around no more, and one discarded unplayed comes around. The rules tests and the tools' tests pass again on the new lifetime. Leaves standing: the rule, proven, with the screen unchanged but for where the card flies.
2. `src/ui/text.ts` — the two kind tooltips reworded. Leaves standing: the kinds' labels saying once.
3. `src/ui/` — the unit card's tutorial told in three paragraphs, the third beside the exhaust pile's round, with its text entry; `e2e/tutorial.spec.ts` reading the three. Leaves standing: the tutorial as specified.
4. `docs/CHRONICLE.md`, `docs/GLOSSARY.md`, `docs/CHRONICLE-SCREEN.md` — the sentences above; the board line and this file deleted.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/tutorial.spec.ts -x`. CI proves on the push the specs that play a unit card or an improvement card or read the piles, `e2e/trapping.spec.ts`, `e2e/irrigation.spec.ts`, `e2e/raft.spec.ts`, `e2e/piles.spec.ts` and `e2e/farm.spec.ts` among them, with the rest of the suite.
