# The kept motion specs trimmed

**Line:** **The kept motion specs trimmed** — each test the dossier lists asserts what its entry says and nothing of what its entry takes away, its title saying so; no spec reads how long a wait on the held clock took; `sway.spec.ts`'s carried-unit test is folded into its states test; `e2e/reached.spec.ts` proves it. Doc-impact: none.

**Spec:**

- `DOGMAS.md` _Testing_, the line the line before this one put there: "**A spec asserts of a motion only what a player could state:** what a press does while it plays, what the play-out waits for, and what stands once it is over. … a spec never measures how long a motion took." It is the spec; no sentence of it changes.
- No `docs/` page changes, and no player-facing sentence.

**Doc-impact:** none — the rule stands in `DOGMAS.md` already, and no standing page cites a spec.

**Scope:**

- In: the tests below, each rewritten to its entry. **Keeps** is everything the test asserts once this line lands; **loses** is what it asserts today and no longer will, a decision the user took at the intake, test by test. A test is named by its file and the first words of its title; the line numbers are HEAD's at the intake (3da4a1bb) and have moved with the line before this one.
  - `reached.spec.ts`
    - "a claim reaching a pinned achievement plays the row's flourish in influence's gold…" (:178). Keeps: a press on a tile while the row's flourish plays acts at once, the flourish going on; once it has ended the ledger reads as it reads on that chronicle opened again. Loses: the flourish's colour, the row's readings while it closes.
    - "with the ledger folded, a claim reaching a pinned achievement brings its row out of the edge…" (:270). Keeps: the row stands out with the ledger still folded, a press over it lands on the map under it and opens no panel, and once the row has gone back the folded tab reads the tally the rules give and the chronicle is the one the claim leaves. Loses: nothing it says.
  - `built.spec.ts` — "a building played through a worker lands larger than it stands with the hand dead…" (:39). Keeps: the hand is dead while the building stamps and live once it has landed. Loses: its size as it lands, the dust, its shape lit, the flourish gone once its length has passed.
  - `killed.spec.ts` — "an attack that kills shows the unit attacked whole with its bar empty and no skull…" (:102). Keeps: the hand is dead while the unit dies and live once it is gone, the unit gone from the map. Loses: the empty bar, the skull and its sizes, the unit partly faded.
  - `grown.spec.ts` — "a city growing as its turn ends drains its food bar once the tick has ended…" (:116). Keeps: once the end of turn has played out the badge reads the population the rules give, and the hand is live. Loses: the bar draining before the badge swells, and what the play-out waits for, which Vitest holds.
  - `settled.spec.ts` — "the settle card played stamps the city's building, larger than at rest with the hand dead…" (:39). Keeps: the hand is dead until the settle's flourishes are gone and live after, the border, the bars and the badge whole. Loses: the building's size as it lands, the tile lit in the border's colour.
  - `capstone.spec.ts`
    - "a capstone landing on an End turn press keeps its row on its first reading under the turn's banner…" (:128). Keeps: the window the landing raises takes no press until it stands whole; closed, the row reads its landing and the hand takes a press once the row stands open. Loses: the row's reading under the banner, the glow, the panel's flight.
    - "an end of turn landing the capstone let go of under the turn's banner by a change of the window's shape…" (:212). Keeps: after the change of the window's shape the capstone's window stands whole and the row has landed; closed, the window is gone. Loses: "at once", the edges' glow, "no flash", "no flight".
  - `turn-banner.spec.ts` — "a turn ended onto a turn that opens on no window lands the banner reading that turn…" (:68). Keeps: the banner reads the turn and the hand is live under it. Loses: the banner gone once its length has passed.
  - `screen-change.spec.ts` — "a press on the navbar sinks its button and lifts the one standing at once…" (:188). Keeps: a second press on the navbar and the back key change nothing while the change plays, and the screen pressed for stands once it has. Loses: the buttons' looks, the room alone fading.
  - `learned.spec.ts` — its one test (:64). Keeps: a technology made available takes no press until its part has played; the tree then stands as the campaign stands, the save holding nothing the screen did not show; opened again, and after a reload, it stands whole from the first. Loses: the tree standing as it stood before them, and the order the technologies come out of the dark in, which Vitest holds.
  - `sway.spec.ts`
    - "a dimmed unit of the player's and an enemy never bob…" (:147). Keeps: a dimmed unit of the player's and an enemy do not bob; the unit selected, each unit a card being aimed admits, and a unit a held press carries stand still; a unit still to act that is none of those bobs. Loses: "within the coming to rest", "again from rest on its beat".
    - "a unit of the player's a held press carries comes to rest…" (:235). Goes, its statement folded into the test above.
    - "every unit of the player's comes to rest as city mode comes in…" (:270). Keeps: every unit of the player's stands still while city mode is on, and the units still to act bob once it has gone. Loses: the same two phrases.
    - "every unit of the player's comes to rest as End turn is pressed…" (:300). Keeps: every unit of the player's stands still while the end of turn plays out, and the units still to act bob once it has ended. Loses: the same two phrases.
  - `city-mode-change.spec.ts` — "midway in, the frame stands partly faded…" (:174). Keeps: a second press midway turns city mode back, the mode off and the badge on the city's tile. Loses: the frame partly faded, the rings' order, where the counts stand midway.
  - `claim.spec.ts`
    - "a claim in city mode lands at once, the tile held, selected and read, while the border gives way…" (:132). Keeps: the claim lands at once, the tile held, selected and read, and the border ends as the rules draw it. Loses: the stretches partly faded while it gives way.
    - "a card that takes a tile into the border plays it with city mode off…" (:377). Keeps: nothing is selected and the border ends as the rules draw it. Loses: the tile lit in the border's colour.
  - `graphics.spec.ts` — "the Graphics window lists Fullscreen, Interface size, Animation speed and Ambient animation, and on a 1920 by 1080 window…" (:109). Keeps: the window lists its four rows; one press on Interface size draws the chronicle screen under the menu at the next size at once, and a reload opens on it. Loses: the walk through every size, and which size 200% and Largest draw at, which `src/ui/interface-size.test.ts` holds.
- In, with them: any other test left in the files the line before this one touched that still reads how long a wait took, made not to; and what the rewrites leave without a caller, in the spec files and in `e2e/chronicle-screen.ts`.
- Out: every test not listed, as it stands: among them `built.spec.ts`'s built out of sight, `population-killed.spec.ts`'s last population, `ending.spec.ts`'s three, `capstone.spec.ts`'s landing that holds the end of turn and its row's clicks, `war-declared.spec.ts`'s three, `turn-banner.spec.ts`'s deal, `yield-rise.spec.ts`'s card, `city-mode-change.spec.ts`'s other three, `claim.spec.ts`'s other three, `landing.spec.ts`, `broken-motion.spec.ts`, `ambient-animation.spec.ts`. No file under `src/` changes. No Vitest test is added. The page each spec opens on, one boot a test, is the next line's.
- Decided here:
  - **A test stands inside a motion only to press there.** Where its entry keeps "while it plays", it reaches a moment inside the motion on the held clock, the moment worked out from the shape module's own lengths and never a literal, presses, and reads. Where its entry keeps only what stands once the motion is over, it opens on the fastest speed, off the held clock, and waits for that state.
  - **"Stands still" and "bobs" are read as states.** Two readings a stretch of the clock apart that agree, or differ; never the height at a given moment.
  - **A title says what the test keeps**, in `GLOSSARY.md`'s words, and nothing its entry loses.
  - **A statement found asserted that neither column names** stays asserted, and is reported.
- **Reconcile** (taken with the picks): a wait on the held clock is still made through `e2e/chronicle-screen.ts`'s one door for it; what goes is every reading of its answer, the door answering nothing once no spec reads it.

**Traps:**

- `DOGMAS.md` _Testing_: "A test is never weakened to make it pass." Every **loses** above is the user's decision; an assertion dropped beyond them, to get a rewrite green, is a weakening and is reported instead.
- `docs/PHASER.md` holds the clock's facts. Beyond it: the page's clock is installed before the page opens; on a held clock every wait is a move of the clock and every check a question to the page, and `rested`, `playedOut` and `inCityMode` hang there; a tween counts a gap longer than a quarter of a second as one frame's, which is why the clock moves in steps of that at most.
- The walk a frame at a time is what makes these tests 30 to 60 s on CI: each 16 ms of the game's time is two round trips to the page, and a round trip waits out a frame drawn in software. A wait that only has to reach a state can take the longest step the clock allows; one that has to stop inside a motion cannot overshoot it.
- A spec on the designed speed plays four times slower than one on the fastest: `onDesignedSpeed` is kept only where a test stands inside a motion.
- `ambient-animation.spec.ts` and `fog.spec.ts` call the same wait and are out of the list: they change only if they read its answer.
- The suite is CI's. A local run names one spec and stops at its first failure; each rewritten file is a diagnosis run of its own, named in the report with the question it answered.
- A machine under load times a long spec out locally: free memory is read before a stall is taken for a defect, and the limit in `playwright.config.ts` is not raised.

**Plan:**

1. `reached.spec.ts` first, its two tests rewritten and proven: it sets the two shapes every other rewrite takes, the press inside a motion and the state once it is over.
2. The map's flourishes: `built`, `killed`, `grown`, `settled`.
3. The screen's motions: `capstone`, `turn-banner`, `screen-change`, `learned`.
4. The idle motions and the claim: `sway` with its fold, `city-mode-change`, `claim`.
5. `graphics.spec.ts`'s first test.
6. The wait's answer taken away once nothing reads it, and what is left without a caller.
7. The board line and this dossier are deleted.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- The proof spec: `npx playwright test e2e/reached.spec.ts -x`.
- CI proves on the push: `built`, `killed`, `grown`, `settled`, `capstone`, `turn-banner`, `screen-change`, `learned`, `sway`, `city-mode-change`, `claim`, `graphics`, and every other spec that calls the held clock's wait.
