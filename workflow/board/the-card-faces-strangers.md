# The card face's strangers

**Line:** The card face's strangers — `src/ui/card-face.ts` houses two things that are not about a card, the general text layout the plates, the answer plates and the summary read, and the dashed-line drawer two panels read; each gets a home that says what it is, the dashed-line drawer's shared with the two line drawers `src/ui/design-space.ts` houses, the faint rule between rows and the line crossing a row out. Widened at intake, on the user's say: the two types of the small cards' chain move to `src/ui/small-card.ts`. Done when `src/ui/run-label.ts` holds the text layout and the names as listed under Scope, `src/ui/drawn-lines.ts` holds the faint rule, the crossing line and the dashed box, `src/ui/small-card.ts` holds `Raiser` and `SmallCards`, `src/ui/card-face.ts` and `src/ui/design-space.ts` hold none of them, `src/ui/plate.ts` places its run's glyphs and names through `run-label.ts`'s one placement, and `npm run check`, `npm test`, `npm run lint` and `e2e/reference.spec.ts` pass.

**Spec:** no design page changes; the line is code motion and two merges that move no pixel. `docs/LOOK.md` _The chrome_ stays the spec of the faint rule; no player-facing sentence.

**Doc-impact:** none — no `docs/` page cites where these live (read on 2026-12-01: `docs/PHASER.md` cites `whileUp` in `src/ui/design-space.ts`, which stays).

**Scope:**

- In — `src/ui/run-label.ts`, new, takes from `src/ui/card-face.ts` (about lines 157–314): `Name`, `Spot`, `namedAt`, `spotOn`, `GLYPH_SHARE`, `RunLabel`, `addRun`, `centredMarks`. Every importer reads them from there: `answer-plate.ts`, `plate.ts`, `summary.ts`, `pinned-achievement.ts`, `hand.ts`, `small-card.ts`, `stack.ts`, `infopanel.ts`, `overlay.ts`, `card-face.ts` itself, and `e2e/chronicle-screen.ts` (a type-only import of `Name`, kept `import type`).
- In — `src/ui/drawn-lines.ts`, new, takes `faintRule` and `crossingLine` from `src/ui/design-space.ts` and `dashAlong` from `src/ui/card-face.ts`; importers `collection-screen.ts`, `launch-screen.ts`, `menu.ts`, `payment-ledger.ts`, `pinned-achievement.ts`, `tree.ts`, `deck-panel.ts`, `panel.ts` read from there.
- In — `src/ui/small-card.ts` takes the types `Raiser` and `SmallCards` from `src/ui/card-face.ts`; `hand.ts`, `stack.ts`, `infopanel.ts`, `pinned-achievement.ts` read them from there.
- Reconcile, become one (1) — the dashed box. The two callers of `dashAlong` (`panel.ts`, the landing edge while a card is carried onto a panel, 2 thick in `LOOK.paleInk`, named `landing-edge`; `deck-panel.ts`, the empty deck's box, 1 thick in `LOOK.emptyEdge`) each build the same five-point rectangle inset by half the stroke. `drawn-lines.ts` offers one dashed box drawn inside a box, the thickness and the colour handed in; the dash pattern stays inside it, and `dashAlong` is no longer exported if the box is its only reader. Each colour keeps its own `LOOK` entry. The dashes land where they land today.
- Reconcile, become one (2) — where a run's glyphs and names stand about its label. `centredMarks` (card text, answer plates, the summary) and the inline arithmetic of `drawRun` in `src/ui/plate.ts` (the tree's goals, the pinned goal) compute the same thing; the meant difference is the alignment — every line centred on the label's middle, or every line starting at the label's left edge (`centreOf(line) = left + run.widths[line] / 2`). One placement in `run-label.ts` takes the alignment and the names' reading; `drawRun` reads through it and keeps drawing its glyphs with `glyphOf` as it does. Worked on 2026-12-01: with the plates' line spacing of 0, `centredMarks`' pitch `(own.height + lineSpacing) / lines` and `drawRun`'s `own.height / lines` agree, and so do the line middles, so no glyph or name moves.
- Stays: in `card-face.ts`, everything about a card (`measureOf`, `capitalsOf`, `inlineOf`, `cardGrown`, `createFootBubble`, `pressedOnFace`, the faces and backs); in `plate.ts`, `linesOf`, the plate's styles and measures; in `menu.ts`, the link's underline that thickens on hover — a link, not a rule, apart by meaning.
- Out: no rename of any moved identifier beyond what the two merges make, no object name changed, no spec changed beyond `e2e/chronicle-screen.ts`'s import path, no pixel moved.

**Traps:**

- `src/ui/text-run.ts` stays free of Phaser: `text-run.test.ts` runs it in Node, and `run-label.ts` imports Phaser through `design-space.ts`. That is why the layout gets a new file rather than joining `text-run.ts`.
- `run-label.ts` and `drawn-lines.ts` must not import `card-face.ts` (it imports them). `small-card.ts` already imports `card-face.ts`; `card-face.ts` reads neither `Raiser` nor `SmallCards`, so the move makes no cycle.
- `e2e/chronicle-screen.ts` keeps `import type { Name }`: a spec cannot load a module reaching `design-space.ts`, and only a type-only import is erased.
- `addRun`'s comment "Phaser runs the callback from inside updateText…" is a trap and moves with it unchanged; the comment hook flags moved blocks over three lines: each is an existing trap, said so in the report, never paraphrased afresh.
- Imports left unused in `card-face.ts` (`layOutRun`, `Reference`, `Run`, `referenceName`, `type SizedStyle`, `type AnswerReading` among the likely ones) and in `design-space.ts` (`LOOK`) go; `npm run lint` flags an unused one.

**Plan:**

1. `src/ui/run-label.ts` and `src/ui/drawn-lines.ts` made with what they take, the dashed box and the one placement among them; `Raiser` and `SmallCards` in `src/ui/small-card.ts`. They compile on their own.
2. `card-face.ts`, `design-space.ts` and `plate.ts` lose what moved, `plate.ts`'s `drawRun` and `card-face.ts`/`answer-plate.ts`/`summary.ts` reading the one placement, `panel.ts` and `deck-panel.ts` drawing the dashed box.
3. Every other importer, `e2e/chronicle-screen.ts` included, reads from the new homes.

**Verify:** `npm run check`, `npm test`, `npm run lint`. Proof: `npx playwright test e2e/reference.spec.ts -x` — it rests on names in card text, an answer's text and the pinned goal's plate, so both former placements. CI's on the push: `tree.spec.ts`, `pin.spec.ts`, `summary.spec.ts`, `deal.spec.ts`, `collection.spec.ts`, `deck-editing.spec.ts`, `landing.spec.ts`, `launch.spec.ts`, `menu.spec.ts` and the rest of the suite.
