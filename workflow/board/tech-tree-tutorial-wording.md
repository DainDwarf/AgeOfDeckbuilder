# Tech tree tutorial wording

**Line:** Tech tree tutorial wording — done-condition: the text table's `tutorial.campaign.available` entry reads the sentence below, and `npm test` passes.

**Spec:** No design page holds the sentence. The entry's player-facing text, written out:

> An available technology can be learned by one of your chronicles reaching its achievement. Its reading tells that achievement, what it unlocks and the influence it pays.

**Doc-impact:** none — the pages quote no tutorial text.

**Scope:** In: the one entry in `src/ui/text.ts`, losing "now,". Out: every other tutorial entry, the bubble's place and look.

- Settled with the user: "chronicles" stays plural (the line's singular was a slip).
- Reconcile: nothing to fold; the entry is the only place the sentence stands.

**Traps:** `e2e/tutorial.spec.ts` reads the entry through `text()`, never its words, so it follows the change untouched. The sentence only gets shorter, so the bubble's fit is not at stake.

**Plan:** One step: the entry in `src/ui/text.ts`.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: the words are not asserted anywhere. CI proves the whole e2e suite on the push, `e2e/tutorial.spec.ts` among them.
