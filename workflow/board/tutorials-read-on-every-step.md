# The tutorials' read on every step

**Line:** The tutorials' read on every step — the chronicle screen reads which tutorials' things stand, a sight read and a fog read among them, at every step of a play-out and every change of the selection, every tutorial seen or not: its cost is measured, and cut if it weighs. Done when: whether the city may claim a tile it can pay for is answered off the claimable tiles read once and the claim's price read once; the chronicle screen's read reads the thing of no tutorial the campaign has seen, and nothing at all once every tutorial is seen; a Reset tutorials pressed mid-chronicle still raises nothing whose thing stands as the window closes; `npm test`, `npm run check` and `npm run lint` green.

**Spec:** nothing on the pages changes; the behaviour stands as written:

- `docs/INTERFACE.md`, the tutorials' paragraph: a thing is met the moment it comes to stand, whatever stands as a screen opens is met as it opens, a tutorial seen is not raised again until Reset tutorials forgets it.
- `docs/INTERFACE.md` _The menu_, Gameplay: "Neither raises a tutorial at the press: one whose thing stands as the window closes waits for its thing to be met again."
- `docs/CHRONICLE.md`: a claim asks twice the tiles the city holds, whichever tile it takes, which is what lets the claim's question read its price once.

No player-facing sentence.

**Doc-impact:** none — nothing the player sees changes; the cost is code's.

**Scope:**

- In: the claim's question (`claimWaiting`, read by the tutorials, the resource bar's culture reading and the city panel) answered in one pass, the same answer on every chronicle; the tutorials met on the chronicle screen reading the things of the tutorials the campaign still raises, and nothing once all are seen, on `read` and on `next` alike.
- Out: the sight and fog reads inside the read (0.13–0.15 ms each, measured), the other readers of `claimable` (`tileRefusal`'s own membership scan, the map's claim marks), the meta screens' tutorials.
- Measured at the intake (throwaway Vitest, the builder through seeds 1–5 to turn 40, every fifth turn's end of turn, Node): Stone temperate, one read 8.8 ms median, 31.6 max, the claim's question 7.6 of it; one end of turn's reads summed 171 ms median, 501 max; with the claim in one pass, 1.0 ms a read and 28 ms an end of turn; 791 stages checked, the one-pass answer equal to today's on every one. Nomadic temperate today: 41 ms an end of turn, 94 max. The user's call on the seen tutorials: play past the tutorials is nearly all of the game's time, so a seen tutorial must weigh nothing.
- Corner cases decided:
  - Reset tutorials mid-chronicle (the chronicle's menu): every thing standing as it closes is taken as standing, not met; it is met only once it has gone and come to stand again (the page's sentence above). The first read after the seen tutorials shrink reads what stands and meets nothing from the tutorials it newly raises.
  - Skip tutorials mid-chronicle, and a tutorial closed: what it marks seen drops out of the read from the next read on; anything waiting for it is already dropped by the campaign's raise check.
  - The first read of a screen opening, with every tutorial unseen, meets every thing standing, as today.
- Reconcile: the claim's question already has one door, shared by its three readers; the cut goes through it. Nothing else does the job.

**Traps:**

- The campaign's seen tutorials change under the chronicle screen without it hearing a press of its own: Got it, Skip tutorials and Reset tutorials, the last two from the chronicle's menu window. The read cannot keep its memory of what stood only for the tutorials raised, then take a newly raised one standing as met: that is the case the existing test "queue nothing met while the campaign raises no tutorial, and wait for the thing to come to stand again" (`src/ui/tutorials-met.test.ts`) pins, and it must stay green.
- `next` reads the standing things too, not only `read`; both are on the play-out's path (`stand` runs `paint`, `reckons` and `overlay.tutor` back to back).
- The claim in one pass leans on `claimable` never offering a tile the city holds (it filters held tiles out), so every claimable tile's price is the claim's threshold; `cityCommand` stays as it is for the single tile a press names.
- `tilesInFog` and `enemiesInSight` each read the sight afresh; leave them, they are not the cost.

**Plan:**

1. `src/rules/city.ts`: the claim's question answered off the claimable tiles and the claim's price, each read once. Leaves the rules tests in `src/rules/city.test.ts` (the penniless, paying and boxed-in cases) green, no test changed.
2. `src/ui/tutorials-met.ts` and its wiring in `src/ui/chronicle-scene.ts`: the read handed which tutorials the campaign raises and reading only those things, the memory of what stood kept so a tutorial newly raised meets nothing already standing. One test added in `src/ui/tutorials-met.test.ts`: a tutorial the campaign has seen has its thing never read. The existing tests stay as they are and green.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No spec proves the line locally: the unit tests do. CI proves `e2e/tutorial.spec.ts` and the rest on the push.
