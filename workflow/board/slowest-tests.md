# The slowest tests back from CI's limit

**Line:** The slowest tests back from CI's limit — the held clock moves in strides, a frame at a time only where a test must land inside a motion: the capstone landing test on an End turn press (`e2e/capstone.spec.ts`, "a capstone landing on an End turn press raises a window…") moves the page's clock at most 30 times where it moved it 176, every spec that holds the clock passes as it asserts today, and the report gives that test's and the two Ambient-animation-off landing tests' local times before and after.

**Spec:** none of the design pages — the line is the suite's speed. The rule it keeps is `DOGMAS.md` _Testing_: a spec opens on the fastest speed, one that catches the screen inside a motion on the designed one; a spec asserts of a motion only what a player could state and never how long it took. No sentence is added or changed anywhere, and no player-facing text.

**Doc-impact:** none — the held clock's stride is the suite's mechanics, which no page holds.

**Scope:**

- In: the held-clock waits in `e2e/chronicle-screen.ts` (`framesUntil` and whatever leans on it, `landingWhole` among them) and the specs that call them. A wait for what only has to have happened (a window standing whole, the hand live, a fade or a flourish ended, a screen changed) moves the clock in long strides. A wait that a test then acts or reads inside of (a click while a window rises, a reading mid-fade, a press during a flourish) moves it in strides short enough to land inside that motion with room left for what the test then does in it.
- Out: the designed speed. Tests that catch a motion stay on it, as the dogma says; ×4 is not a lever. Out too: the per-test limit (60 s stays), retries, the long-walk tests (Credits' addresses, the map's drags, the controls' slots), splitting any test, and every test that never holds the clock. They wait for a reading after more CI runs; a line of their own comes only through `/todo`.
- Corner cases decided here: an assertion is never loosened or reordered to make a stride pass. A wait that fails on any stride longer than a frame keeps the frame step, and the report names it with what the motion was. The wait's give-up still counts game time and still names what never came.
- Reconcile: the frame-by-frame wait and `clockAhead`'s fixed span already stand side by side. The projected strided wait is the frame wait given a stride, through the one door. No second waiting helper is added beside them, and `clockAhead`'s step cap is the ceiling any stride respects.

**Traps:**

- The capstone's window, like every window rising out of nothing, rises at the wall clock's pace whatever the speed, in a third of a second (`OUT_OF_NOTHING`, `src/ui/animation-speed.ts`). `landingWhole` clicks during that rise and then spends two frames (`begun`) before it reads the window as not yet whole. A stride that lands late in the rise loses that reading. Each catch's stride is set by the motion it catches, read from the code, never guessed.
- The tween manager counts a gap over 500 ms as 33 ms (`docs/PHASER.md` _Time and tweens_). This is why `clockAhead` never moves the clock more than 250 ms at once. No stride passes that cap, or a tween stalls and the wait never comes.
- `fps.smoothStep` is off, so a frame's delta is its own length and what moves on the delta clamps to its reach (`docs/PHASER.md`). A long stride moves a delta-driven thing, such as a held key's pan or the scroll, in one frame. A held-clock test reading one of those mid-way keeps a short stride.
- A tween's first frame moves nothing (`begun`'s comment). A wait that ends on a motion's start and then reads its first movement needs two strides, not one.
- An end of turn's stages chain on each other's completion, a frame apart at least. A stride shortens each stage's wait but not the count of stages, so the play-out still costs one drawn frame per stage.
- Local timings swing with the user's machine load (memory: a game of ~21 GB stays running). Read free memory before timing, and time each test before and after in the same sitting.

**Plan:**

1. The strided wait in `e2e/chronicle-screen.ts`, the frame step kept where a caller asks for it. The suite then stands as today, every caller still stepping a frame.
2. The waits for an end state switched to long strides: `landingWhole`'s second wait, the hand live, the flourish or fade ended, the screen changed, and the like, across the specs that call them. Run the capstone spec, then the ambient-animation spec, after each change.
3. The waits that a test acts or reads inside, each given the stride its motion leaves room for, or the frame step where none fits.
4. Time the three named tests before and after locally, `--reporter=list`, and count the clock's moves in the capstone landing test as the Verify step says.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- Proof: `npx playwright test e2e/capstone.spec.ts -x`. For the count, set `DEBUG=pw:api` and run `npx playwright test e2e/capstone.spec.ts -g "on an End turn press raises" -x --reporter=line`, then count the lines reading `pw:api => clock.fastForward`: 176 before, at most 30 after.
- CI's, never run as proof (any may be run for a diagnosis): `ambient-animation`, `sway`, `claim`, `reached`, `war-declared`, `city-mode-change`, `population-killed`, `turn-banner`, `learned`, `settled`, `subgoals`, `built`, `killed`, `collection`, `fog`, `main-menu`, `screen-change`, `city-mode`.
