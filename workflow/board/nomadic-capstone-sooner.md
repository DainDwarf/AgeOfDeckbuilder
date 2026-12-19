# Nomadic capstone sooner

**Line:** Nomadic capstone sooner? — done-condition: the Nomadic schedule's capstone window is turns 10 to 13, both ends included, and `npm test` passes.

**Spec:** [`docs/SCHEDULE.md`](../../docs/SCHEDULE.md) _The capstone_: the capstone's turn is drawn from the window the region's schedule names, the window being the lever behind "shorter in the earlier ages". No sentence changes: the pages hold no number of the content. [`docs/ages/NOMADIC.md`](../../docs/ages/NOMADIC.md) _The age_ calls the Nomadic chronicle the shortest, which stays true (the Stone Age's windows start at 26).

**Doc-impact:** none — the window is a number of the content, which no page states.

**Scope:** In: the Nomadic schedule's window, from 12–18 to 10–13. Out: the spacing between events, the Stone Age's windows, the Shelter's cost.

- Settled with the user: the floor, 10, stays above the latest turn the first event can be due on (the spacing from turn 0 runs 6 to 9), so every chronicle deals at least one event before the capstone. A player ready at turn 12 waits one turn at most.
- A capstone landing before the stock covers the Shelter is meant: the card cycles until it can be paid for.
- Reconcile: nothing in the tree does the job but the window itself.

**Traps:**

- The window is read with both ends included (the span roll in `src/rules/schedule.ts`).
- Every seed's capstone turn moves, so a test or a spec that pins a seed's capstone turn or plays to a fixed turn expecting no landing breaks. The searched ones read the turn off the chronicle's own timeline (`e2e/chronicle-screen.ts`, `e2e/refused-save.spec.ts`); any other test that fails on the change is read for that before anything else is touched.
- The main menu's picture plays Stone seed 37 and is untouched.

**Plan:** One step: the window in `src/content/nomadic.ts`'s schedule, then `npm test`; a test that pinned the old turns is brought to the new ones where it pins a seed's roll, and reported as a deviation where it pins anything else.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: the line changes one number of the content, which no spec holds. CI proves the whole e2e suite on the push, the Nomadic chronicles' specs among them landing the capstone on the new turns.
