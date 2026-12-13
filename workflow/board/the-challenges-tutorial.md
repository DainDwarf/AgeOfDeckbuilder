# The challenge's tutorial

**Line:** The challenge's tutorial — a challenge, the kind an event's answer may deal, first met in the Stone Age. Done when the chronicle screen raises the challenge's tutorial over an event's deal window the first time one stands whole holding an answer whose text names a challenge, wearing influence's sign, its one paragraph beside the first such answer in the order dealt, the window standing under it as it stood and hearing nothing until Got it; raised after the event's where both are met at once; kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md) _The schedule's tutorials_, a paragraph after the event's:

> **The challenge's tutorial** is raised the first time an event's deal window stands whole holding an answer whose text names a challenge, over that window ([`INTERFACE.md`](INTERFACE.md)). Its one paragraph talks about that answer, the first such in the order dealt, and its sign is influence's. Met at the same moment as the event's, it is raised after it.

[`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ already holds the raise over a window on the scrim; [`docs/LOOK.md`](../../docs/LOOK.md) _The cast_ already holds influence's star. Neither changes.

The player-facing entries (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_); the paragraph is Claude's draft, taken as written by the user:

| Entry | Text | Talks about |
| --- | --- | --- |
| Challenge name | `Challenge` | — |
| Challenge answer | `A challenge cannot be played, and nothing banishes it: it strikes at the end of every turn it is in your hand. You gain its influence only if the chronicle ends in victory.` | the first answer of the row whose text names a challenge |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the tutorial, its name, its sentence, its sign and its thing; the save's list of tutorials grown by one.
- Out: the challenge in the hand, in a pile or on the ending screen meets nothing; a capture's window and a card's deal window meet nothing here; no new glyph (influence's star is in the cast); the panel, its arrow, Skip tutorials and Reset tutorials stand as they are.
- Corner cases decided:
  - Met the moment an event's deal window stands whole, its rise ended, holding an answer whose text as the window shows it names a challenge. An answer naming a hazard (Lean season's Share food, naming the Hunger) or anything else meets nothing.
  - An answer the player's city cannot pay for, or one refused, darkened, still names its challenge: it is met there.
  - Two answers of one row naming a challenge: the paragraph talks about the first in the order dealt (no content does so today).
  - The event's tutorial unseen as well (a Stone Age campaign after Reset tutorials): both are met at once; the event's is raised first and the challenge's after its Got it, over the same window, as window tutorials already chain.
  - A chronicle opened on such a deal meets it once the window stands whole, after the capstone's window the screen opens on has closed: the general rule.
  - The window is never minimized under it, and its answers, their names and Minimize hear nothing while it stands, as under the event's and the trophy's.
- Reconcile, all taken:
  1. The raise over the deal window is the trophy's and the event's, unchanged: the window under it as it stood, hearing no press, no hover, no key; live again after Got it. Its difference is meant: only a deal holding an answer that names a challenge meets it.
  2. The answer talked about is found by the trophy's rule for its trophy: the first entry of the row holding the thing, in the order dealt, lit whole.
  3. The answer's box is the deal window's entry's box, as the event's second paragraph lights the row of them, one entry of it.

**Traps:**

- The challenge's thing stands in a window: `standsIn` answers `'window'`, and `thingStands` reads `screen.windowWhole === 'deal'` and the deal's kind (`chronicle.deals[0].of === 'event'`), as the event's does (`src/ui/tutorials-met.ts`). `firstTrophyDealt` there is the trophy's precedent for "the first entry of the row holding the thing".
- What an answer's text names is the UI's, not the rules': the answer's text as shown is `answerShown` in `src/ui/event-text.ts`, read on its case (`answerCase`) and its numbers, its names written `[card:<id>]` and read back by `src/ui/text-run.ts` (`MARK`, `Reference`). A name of a line its numbers leave out is not shown. A challenge is a card whose kind is `challenge` in the catalogue (`cardOf`). The answers dealt, in order, are `offered(catalogue, chronicle, deal)`.
- The things: the deal window's entries' boxes are `overlay.dealShown().entries`, read as shown through `shownAbout` (`chronicle-scene.ts`, `dealtRow` and `firstTrophy` beside it). Influence's sign is the cast symbol `influence`.
- `TUTORIALS`' order (`src/rules/campaign.ts`) is the order of a simultaneous raise: `challenge` joins after `event`, wherever after it, so the event's is raised first.
- `tutoredCampaign()` (`e2e/chronicle-screen.ts`) has seen every id of `TUTORIALS`, so the specs on it raise nothing new. `e2e/strangers.spec.ts` opens a Stone Age chronicle on the Strangers' deal through `firstDealtAlone(STRANGERS, wonCampaign())`; `wonCampaign()` is built on `tutoredCampaign()`, so the proof's campaign has `challenge` alone left unseen (and a second test or step, `event` too, for the chain). Take them in is the answer naming Misunderstandings; Refuse them names nothing.
- `docs/PHASER.md` for the overlay's strata and what a hidden or inactive object still hears.
- The glossary lint reads the new entries; the sentence passes as written.
- A proof run on a dev server left running from an earlier delivery has failed five times on stale modules: the proof runs on a freshly started server.

**Plan:**

1. `src/rules/campaign.ts`: `challenge` joins `TUTORIALS` after `event`; the campaign's and the save's tests read it. Leaves the save carrying it and Skip tutorials marking it.
2. `src/ui/tutorials-met.ts` and its test: the challenge's thing standing over an event's deal window whole that holds an answer naming a challenge, and the place of the first such answer in the order dealt. Leaves it met by the rule, raised with nothing to say.
3. `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/chronicle-scene.ts`: the name and the paragraph, influence's sign, the answer's box. Leaves the tutorial raised whole.
4. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): on a campaign that has seen every tutorial but the challenge's, a Stone Age chronicle opened on the Strangers' deal raises the challenge's tutorial over the window once it stands whole, wearing influence's sign, beside Take them in, a press on an answer taking nothing; Got it leaves the window live, the choice landing; kept seen in the save. With the event's unseen too, the event's is raised first and the challenge's after its Got it.
5. `docs/CHRONICLE-SCREEN.md`: the paragraph above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`, on a freshly started server. CI proves the whole suite on the push, `e2e/strangers.spec.ts`, `e2e/deal.spec.ts` and `e2e/minimize.spec.ts` among it, on `tutoredCampaign()`.
