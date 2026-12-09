# The ending's risen frame on CI

**Line:** The ending's risen frame on CI — `ending.spec.ts`'s "a defeat that paid nothing holds no row, its total reading 0 and End chronicle reacting as the screen has risen" went red on CI (run 48379752460, shard 3), the frame it read as risen coming before the last of its 152 frames. Done-condition: the specs read a rise as ended once its tween no longer plays, never off the strength it has reached, through one reading the ending's payout frames, the chronicle screen's window whole and the capture's deal risen share; `docs/PHASER.md` carries the fact; `e2e/ending.spec.ts` passes.

**Spec:** No gameplay page changes: the game already makes End chronicle react as the rise ends (`docs/META-SCREENS.md` holds the ending screen), and the spec misread the frame. `docs/PHASER.md` → _Time and tweens_, one entry added after the one on the frame's delta, at the page's altitude:

> **A tween can write its end value a frame before it completes.** The tween manager's delta is the step's time less the last step's time read back through a division by 1000 (`src/tweens/TweenManager.js:660-667`), so it carries a float hair, and a tween's elapsed time can stop a hair short of its duration on the frame that should end it. The eased value is written before the end is checked (`src/tweens/tween/TweenData.js:289-324`), and an ease flat at its end rounds that hair to the end value exactly, so the target stands at its end while the tween is still active, and `TWEEN_COMPLETE` — with whatever waits on it — comes on the next frame. A spec that reads a motion as ended to the frame reads the tween's end, `isTweening` on the target (`TweenManager.js:999-1015`, through `isPlaying`, `src/tweens/tween/BaseTween.js:309-312`), never the value it carries.

No player-facing sentence.

**Doc-impact:** `docs/PHASER.md`.

**Scope:**

- In: one shared reading in the page, a rise ended: the object of that name stands at full strength and no tween plays on it. The three places that read "risen" off the strength alone go through it — the ending spec's payout frame (its `risen` field, which every test playing the payout out frame by frame reads), the chronicle screen's `windowWhole` (the scrim's stratum), and `capture.spec.ts`'s `dealRisen` (the scrim's stratum). Each keeps what else it checks (the window standing, the deal standing).
- The zero-row test keeps its assertions as they are: the risen frame is the last frame, End chronicle reacting on it. No assertion is loosened to a frame's slack.
- Out: every other `alpha === 1` in `e2e/` — they wait on a look settling, never compare its frame with a completion; the game's code, which is right.
- Reconcile: the three "risen" readings become one, in the projected form (the user's go, 2026-12-09).

**Traps:**

- Measured: modelling the manager's clock on a 1200 ms rise eased `Sine.easeInOut` at 16 ms frames, 2.1% of start times read full strength a frame before the rise completes; the start time is the run's, so the flake is rare and never reproduced on demand. A green local run proves nothing about the hair; the proof is that the reading no longer looks at the strength.
- `getTweensOf` keeps a tween that has completed or stopped until the manager removes it on a later step (`TweenManager.js:923-953` filters only destroyed ones); `isTweening` answers false from the update that completes or stops it (`BaseTween.js:507-517`, `:755-758`).
- End chronicle comes alive once both the scrim's and the screen's rise end (`src/ui/ending-screen.ts`, `raise`); both are added in one call with one length and end on the same update, so the screen's own tween is the one to read.
- `windowWhole` and `dealRisen` read the overlay's `scrim` stratum, a Layer that `riseWhole` (`src/ui/overlay.ts`) tweens; the `scrim` rectangle `browse.ts` tweens is another object. A window stood whole at once (the capstone's shape changed, `letGoByShape`) has its tween stopped, which the reading counts as ended.
- `windowWhole` also runs under `page.waitForFunction` on the real clock: the reading stays a plain in-page function.

**Plan:**

1. `e2e/chronicle-screen.ts`: the shared in-page reading of a rise ended; `windowWhole` goes through it.
2. `e2e/capture.spec.ts`: `dealRisen` goes through it.
3. `e2e/ending.spec.ts`: the payout frame's `risen` goes through it; the zero-row test unchanged otherwise.
4. `docs/PHASER.md`: the entry above.

**Verify:** `npm run check`, `npm run lint`. Proof: `npx playwright test e2e/ending.spec.ts -x`. CI's: `e2e/capstone.spec.ts`, `e2e/capture.spec.ts`, and every spec calling `windowWhole` through its waiter in `e2e/chronicle-screen.ts`.
