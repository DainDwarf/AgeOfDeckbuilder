# The chord spec's timeout

**Line:** The chord spec's timeout — the map's hold waits a span of the game's clock in one page question where it waited twelve rests, one hold in the shared screen module that `controls.spec` and `console.spec` both press through: `controls.spec`'s "a chord is the browser's, and binds nothing" asks the page at most 65 questions where it asked 107, every test of the two specs asserts what it asserts today, and the report gives that test's local time before and after in one sitting.

**Spec:** none of the design pages — the line is the suite's speed. The rules it keeps are `DOGMAS.md` _Testing_: a spec rests before it presses or measures what just changed, a spec never measures how long a motion took, and a timeout means a bug either way. No sentence is added or changed anywhere, and no player-facing text.

**Doc-impact:** none — how long a spec holds a press is the suite's mechanics, which no page holds.

**Scope:**

- In: the hold that presses, waits, lets go and reads how far the map moved down the screen. Today it is `heldThrough` in `e2e/controls.spec.ts` with its three callers (a key, alone or under a modifier; a key's place dispatched to the page; a mouse button, alone or under a modifier), and a second copy, `heldBy` in `e2e/console.spec.ts`. Both wait twelve rests, 24 frames and 12 page questions. The wait becomes a span of the game's clock, one question. Also in: the inline twelve rests of `controls.spec`'s "under a browse the map hears no pan, no zoom and no notch, and a pan key held as it rose pans no further", which waits the same span the same way.
- The span is the one the rows' hold already uses, a fifth of a second. A pan runs at `PAN_SPEED`, 1200 px a second on the frame's delta, so the span carries the map about 240 px against the 40 px the tests ask for. It is fixed, not tuned per test. If a hold proves short on that span, the implementer reports which and why instead of lengthening it silently.
- Out: every assertion, its threshold and its order. The two rests after the press is let go stay. The 60 s limit stays, and so does no retries. No test is split, and no hold is dropped, the plain ones that prove a bind took included. Out too: the four other tests within reach of a slow runner (`map.spec` "however far the map is dragged…", `menu.spec` "under the deal window, a browse and the defeat screen…", `controls.spec` "a press on a row of the wheel…", `graphics.spec` "the Graphics window lists…"). They are the user's to order as lines.
- Reconcile, three likenesses, each chosen by the user:
  - `heldFor` in `e2e/chronicle-screen.ts` holds a key for a span of the game's clock and reads a panel's scroll. The map's hold and it go through the one wait, `waitGameClock`, and stay two helpers: what each reads is meant to differ.
  - `console.spec`'s copy of the map's hold and `controls.spec`'s become one, in the shared screen module, in this line. `console.spec` keeps no hold of its own.
  - The browse test's inline wait goes on the same span and stays inline. Its key goes down before the browse rises and the map's place is read after, so it cannot press and read in one go as the hold does.
- Corner case decided here: a hold that must find nothing moved (under a chord, under a browse, under the console, a right button on its own) proves as much on the short span as on the long one, since a pan that were heard would show on its first frame.

**Traps:**

- The cause is the runner, not the test's logic and not the music. Over the last three runs shard 2 drew the slowest class of CI runner, 1.77× the fastest, and every one of its 44 tests slowed alike. The test takes 30–33 s on a fast runner, 34.8 s alone locally at edaaf874. Nothing in the game is to be made faster or looked into.
- Where the test's time goes locally, of 31.2 s of page calls: the opening 7.6 s, Controls and the binds 6.9 s, the click and the two notches 3.3 s, the four holds 13.4 s. A page question costs about 150 ms there, a frame of the software renderer waited out each time.
- `waitGameClock` waits on the first running scene's own clock. The animation speed scales tweens only, never a scene's clock (`src/ui/animation-speed.ts`), so the span is the same at the fastest speed a spec opens on.
- `fps.smoothStep` is off, so a frame's delta is its own length and a held pan covers the wall clock's span at any frame rate (`docs/PHASER.md` _Time and tweens_). One slow frame can carry the whole span.
- The chord test holds the button before the key on purpose: the button is held over the bare tile, which a pan may carry off the canvas. The order of its holds stays.
- The shared hold reads the travel of a tile the spec names. Each spec has its own bare tile, found on its own chronicle.
- The docstrings that say "a dozen frames" describe the old wait and go with it. No comment says what the wait used to be.
- Local timings swing with the user's machine load: a game of about 21 GB stays running and is never asked closed. Read free memory before timing, and time the test before and after in the same sitting.
- A local Playwright run names its spec, or the hook refuses it. The whole suite is CI's.

**Plan:**

1. The map's hold in `e2e/chronicle-screen.ts` beside the rows' hold, both waiting through the one game-clock wait. `controls.spec`'s holds press through it and its own twelve-rest hold is gone. The spec passes as it asserts today.
2. `console.spec`'s copy deleted, its three holds pressing through the shared one.
3. The browse test's inline wait on the same span.
4. The count and the two timings, as Verify says.

About 60–100 lines of spec code changed, no `src/` file touched.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- Proof: `npx playwright test e2e/controls.spec.ts -x`.
- The count: with `DEBUG=pw:api` set, run `npx playwright test e2e/controls.spec.ts -g "a chord is the browser" -x --reporter=list` with all output sent to a file, then count the lines reading `pw:api => page.evaluate started`: 107 before, at most 65 after. The list reporter's line gives the test's time; run it once before the change and once after, in one sitting.
- CI's, never run as proof (either may be run for a diagnosis): `console`.
