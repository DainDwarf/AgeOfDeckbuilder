# The slow runner's other timeouts

**Line:** The slow runner's other timeouts — every spec's limit is 90 s where it was 60 s, one number in `playwright.config.ts`, and each of the ten passes of `map.spec`'s "however far the map is dragged, it cannot leave the frame" carries the map in two mouse moves after the press where it took ten, through the suite's one drag gesture, which every other drag asks as it asks today: every test asserts what it asserts today, `npm run check`, `npm test` and `npm run lint` pass, `e2e/map.spec.ts` proves it, and the report gives that test's local time before and after in one sitting.

**Spec:** none of the design pages — the line is the suite's speed and its limit. The rules it keeps are `DOGMAS.md` _Testing_: a spec rests before it presses or measures what just changed, a test is never weakened to make it pass, and a timeout means a bug either way. No sentence is added or changed anywhere, and no player-facing text.

**Doc-impact:** none — how many mouse moves a spec's drag takes and how long a test may run are the suite's mechanics, which no page holds.

**Scope:**

- In: the limit, 60 s to 90 s, the user's call on 2026-12-16. It is the one number in `playwright.config.ts`; no spec carries a limit of its own and none gains one.
- In: the ten passes of the map test, eight to push the map against its bounds and two to find it already there. Each pass presses, moves to the midway point, moves to the end, lets go and rests. Today each of the two moves goes in five steps; on the line each goes in one. The passes, their distances, their order, the rest after each and every assertion stay.
- Out: every other drag in the suite, and the one other caller of `map.spec`'s own drag, "a stage on tiles the frame already holds pans nothing". They drag in the steps they drag in today.
- Out: the three other tests the line was put down for — `menu.spec` "under the deal window, a browse and the defeat screen…", `controls.spec` "a press on a row of the wheel…", `graphics.spec` "the Graphics window lists…". Each holds two boots and little else; the user took the limit for them, and no test is split and no assertion dropped. Out too: the four others in the same band (`credits.spec` "an address on the Credits list…", `cursor.spec` "the pointer takes the 64 pixel picture…", `deck-editing.spec` "a stack with a copy free dragged…", `console.spec` "unit on the chronicle screen…"), which the limit covers as well. No retries; the boot is the Deliverable rung's.
- Reconcile, one likeness, chosen at the intake: the suite's drag gesture in `e2e/chronicle-screen.ts` and the passes' short drag are one gesture that differs in how many steps each move takes. The short drag goes through the standing gesture, which takes that as a parameter and steps as it does today when not told; `map.spec` writes no mouse sequence of its own.
- Corner case decided here: the intake probed the short drag on this test, both moves in one step, and it was green with every assertion as written. If a pass on the short drag stops reaching the bound at the delivery, the implementer reports it; no pass is added and no threshold moved.

**Traps:**

- The cause is the runner, not the test and not the game. Over eight CI runs a shard's slow draw reached twice its fast one, and every test of the shard slowed alike; this test took 33.0 s on a fast runner and timed out at 60 s on a slow one. Nothing in `src/` is to be made faster or looked into.
- Where the test's time goes locally, of 38.3 s: the opening 11.4 s, the ten passes 24.7 s, the reads and the teardown the rest. A mouse step waits out a frame of the software renderer (`docs/PHASER.md` _Under a Playwright spec_), and a pass sends ten. On the intake's probe the test took 20.3 s.
- The standing gesture is reached by about twenty call sites across the specs, through three helpers of the shared screen module. Only CI proves them, so what they send when not told otherwise must be exactly what they send today.
- The docstring of `map.spec`'s drag says it goes well past the slack that tells a drag from a click. It stays true: the midway move alone is hundreds of pixels. No comment says what the drag used to be.
- Local timings swing with the user's machine load: a game of about 21 GB stays running and is never asked closed. Read free memory before timing, and time the test before and after in the same sitting.
- A local Playwright run names its spec, or the hook refuses it. The whole suite is CI's.

**Plan:**

1. The limit in `playwright.config.ts`.
2. The drag gesture in `e2e/chronicle-screen.ts` taking how many steps each of its moves goes in, every standing caller unchanged.
3. `e2e/map.spec.ts`: the ten passes of the test on the short drag, its other drag as it is. The spec passes as it asserts today.
4. The two timings, as Verify says.

About 20–40 lines of spec code changed, no `src/` file touched.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- Proof: `npx playwright test e2e/map.spec.ts -x`.
- The timings: `npx playwright test e2e/map.spec.ts -g "however far the map is dragged" -x --reporter=list`, once before the change and once after, in one sitting; the list reporter's line gives the test's time.
- CI's, never run as proof (any may be run for a diagnosis): every spec that drags through the shared gesture, `controls`, `menu` and `graphics` among the rest.
