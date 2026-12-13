# The ending's tutorial

**Line:** The ending's tutorial — what a chronicle's ending pays into the campaign, and that the next chronicle is a new colony. Done when the chronicle screen raises the ending's tutorial over the ending screen the first time it stands whole — its payout whole and End chronicle reacting — victory or defeat alike, wearing influence's sign, its paragraphs beside the payout and then End chronicle, the ending screen standing under it as it stood and hearing nothing until Got it; kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), a new section after _The schedule's tutorials_, before _The pinned achievements_:

> ## The ending's tutorial ✅
>
> **The ending's tutorial** is raised the first time the ending screen stands whole, its payout whole and End chronicle reacting, over that screen as over a window ([`INTERFACE.md`](INTERFACE.md)). Its paragraphs talk about the payout and End chronicle, in that order, and its sign is influence's.

[`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ already holds the raise over a window on the scrim and the back key stepping a tutorial; [`docs/LOOK.md`](../../docs/LOOK.md) _The cast_ already holds influence's star. Neither changes.

The player-facing entries (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_). Both paragraphs are the user's own; the second's "Collection menu" is written "collection screen", the glossary's term for that screen (`docs/GLOSSARY.md`), and the second sentence of it is otherwise as they wrote it:

| Entry | Text | Talks about |
| --- | --- | --- |
| Ending name | `Ending` | — |
| Ending payout | `Whether the chronicle ends in defeat or victory, each achievement reached learns its technology for the campaign and pays its influence.` | the payout: its rows and the influence paid in all under its rule |
| Ending End chronicle | `This chronicle is over. The next one is a new colony, where you can use what new technologies unlocked. New cards unlocked are not added to your deck, you need to edit it on the collection screen.` | the End chronicle button |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the tutorial, its name, its two paragraphs, its sign and its thing; the ending screen standing whole told as a window is; the save's list of tutorials grown by one.
- Out: the tutorials of the launch screen, the campaign screen and the collection screen (the next two lines); the launch panel's colony sentence stands as it is; no new glyph (influence's star is in the cast); the panel, its arrow, Skip tutorials and Reset tutorials stand as they are; the ending screen's own look, payout and motion unchanged.
- Corner cases decided:
  - Met the moment End chronicle comes to react: once the last payout row's influence has ticked in; as the screen has risen where the payout holds no row; at once where the play-out is let go of and the screen stood at its end.
  - Victory and defeat alike; an abandoned chronicle's ending meets it, its ending screen rising as any defeat's. Launch from the launch screen abandons with no ending screen and meets nothing.
  - A payout with no row: the first paragraph talks about the influence paid in all, which always stands, reading 0.
  - Under it the ending screen hears nothing: End chronicle takes no press, the pointer on it wears no look. A victory's glints and a defeat's edges go on under it as they stand.
  - The back key steps the tutorial and, on its last paragraph, closes it; once closed, the back key opens the menu over the ending screen again, as today.
  - The page left before Got it: the ending screen is seen once, so the tutorial waits for the next ending, the general rule.
  - Order: `ending` joins `TUTORIALS` last. Once the ending screen stands no other tutorial is raised (its things stand on the screen or in a deal window, gone), so no simultaneous raise is foreseen.
- Reconcile, all taken:
  1. The raise over the ending screen is the trophy's, the event's and the capstone's raise over their windows, unchanged: the screen under it as it stood, hearing no press, no hover, no key; live again after Got it. Its difference is meant: the ending screen counts as whole when End chronicle comes to react, not when its rise ends.
  2. The first paragraph's box is the payout block whole, its rows and the influence paid in all under its rule.
  3. The second paragraph's box is End chronicle's own, as the event's third paragraph's is its Minimize button's.
  4. The back key steps the tutorial while it stands, as any tutorial's.

**Traps:**

- The ending screen is `{ stands: 'ending' }` in the overlay's `Carried` (`src/ui/overlay.ts`); `wholeWindow` answers nothing for it today and `Tutored` holds the deal and the landing window alone. A window tutorial is raised through `risen()` → `windowRisen()` then `tutor()`, `showTutorialOver` taking the window under `browser.raiseOver()`.
- `standEnding` (`src/ui/ending-screen.ts`): `raise` resolves at the rise's end, before the payout comes, so its promise is not the moment. End chronicle turns reacting in three places — `payOut` when the payout holds no row, `payOut`'s counter's `onComplete`, and `stand()` — and those are the moment the screen stands whole.
- `ScreenStanding.windowWhole` and `TutoredWindow` (`src/ui/tutorials-met.ts`) name the window standing whole; `thingStands` reads it, `standsIn` answers `'window'` for a thing in one. The chronicle has ended by then: the ending's thing reads the screen, not the rules.
- The payout is drawn by `drawPayout` (`src/ui/payout.ts`), inside the ending's block in a container centred by `placedWhileUp`; boxes are read as shown, as `shownAbout` reads the deal window's (`src/ui/chronicle-scene.ts`).
- `TUTORIALS` (`src/rules/campaign.ts`) is the order of a simultaneous raise and Skip tutorials' list; the save reads it (`src/rules/save.ts`).
- `tutoredCampaign()` (`e2e/chronicle-screen.ts`) has seen every id of `TUTORIALS`, so `ending.spec.ts`, `victory.spec.ts`, `abandon.spec.ts` and every spec on it reach an ending meeting nothing new; a spec that plants `freshCampaign` and reaches an ending would meet the tutorial, and CI says. `e2e/ending.spec.ts`'s `playTheWin` over `landed()` is the precedent for playing a chronicle to its victory; `tutoredCampaign(['ending'])` plants the campaign that has it alone unseen.
- `docs/PHASER.md` for the overlay's strata and what a hidden or inactive object still hears.
- The glossary lint reads the new entries; the sentences pass as written.
- A proof run on a dev server left running from an earlier delivery has failed five times on stale modules: the proof runs on a freshly started server.

**Plan:**

1. `src/rules/campaign.ts`: `ending` joins `TUTORIALS` last; the campaign's and the save's tests read it. Leaves the save carrying it and Skip tutorials marking it.
2. `src/ui/tutorials-met.ts` and its test: the ending screen as a window standing whole, and the ending's thing standing there. Leaves it met by the rule, raised with nothing to say.
3. `src/ui/ending-screen.ts`, `src/ui/overlay.ts`: the ending screen told whole where End chronicle comes to react, a tutorial due over it raised then, the screen hearing nothing under it and reacting again after Got it. Leaves the raise standing.
4. `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/chronicle-scene.ts`: the name and the paragraphs, influence's sign, the payout's box and End chronicle's. Leaves the tutorial raised whole.
5. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): on a campaign that has seen every tutorial but the ending's, a chronicle played to its victory raises the ending's tutorial over the ending screen once the payout stands whole, not before, wearing influence's sign, beside the payout and then End chronicle, a press on End chronicle opening nothing; Got it leaves End chronicle live, its press opening the campaign screen; kept seen in the save.
6. `docs/CHRONICLE-SCREEN.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`, on a freshly started server. CI proves the whole suite on the push, `e2e/ending.spec.ts`, `e2e/victory.spec.ts` and `e2e/abandon.spec.ts` among it, on `tutoredCampaign()`.
