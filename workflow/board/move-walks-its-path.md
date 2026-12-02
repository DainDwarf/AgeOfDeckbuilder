# A move walks its path

**Line:** **A move walks its path** — a unit's move, any faction's, glides in one motion through the middle of each tile of the path the rules answer for its landing, 175 ms a tile and never under 350 ms at the designed speed, on today's curve, the frame holding the whole path first; a unit of another faction is drawn on the tiles in sight alone, fading across the step that crosses the edge of sight; an embark's or a disembark's own step, a move the rules answer no path for and a dropped unit's return to its tile play as today; `docs/CHRONICLE-SCREEN.md` _Motion_ and `docs/MAP-SCREEN.md` _A unit's step and its attack_ say what the player sees of it.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md` _Motion_ takes one paragraph, after the one opening "A change plays on the map as it stood":

> **A unit's move walks its path**: the unit crosses, one after another and without a stop, the tiles of the path the rules answer for its landing, the path the map draws for a unit being aimed, whoever the unit belongs to, and a longer path takes longer. A unit of another faction is drawn on the tiles in sight alone: it fades in over the step that brings it into sight and out over the one that takes it out. A move that neither starts nor lands in sight is not played. An embark's or a disembark's own step is one step, after the walk that brings the unit beside. The walk charts nothing: what the unit sees is charted where it lands.

`docs/MAP-SCREEN.md` _A unit's step and its attack_, the paragraph opening "A drag from the unit onto a lit tile or a marked unit is the same step or the same attack", takes one sentence at its end:

> A unit dropped on a lit tile or a marked unit goes back to its tile and walks from there.

No player-facing text entry changes. The numbers are the look's and stand on no page.

What the user watched and took, on the line's page (https://claude.ai/artifact/X9jrHyFmfw8yUb78KeFbCR, every starred pick, in one message):

| Question | Today | The line |
| --- | --- | --- |
| What the unit does | one straight slide from the tile it left to its landing, whatever its path | one glide through the middle of each tile of its path, straight from one middle to the next, no stop on a tile, the turns not rounded |
| The pace | 350 ms whatever the distance | 175 ms a tile, 350 ms at the least: one tile 350, two 350, three 525, four 700 |
| The curve | `Sine.easeInOut` over the slide | `Sine.easeInOut` over the whole glide, one start and one stop |
| An enemy leaving sight | slides fully drawn onto its fogged landing, then vanishes | fades out across the step that crosses the edge, unseen for the rest of its path |
| An enemy coming into sight | nothing plays; it appears on its landing | unseen on its fogged tiles, fades in across the step that crosses the edge |
| After a drag | the dropped unit jumps back to its tile and slides from there | the same, walking its path from there |

The glide, as the page plays it: one progress from 0 to 1 over the whole length, eased once; the eased progress times the count of steps says which step the unit is on and how far along it; its place is the straight line between that step's two tile middles. The length is the greater of 350 ms and 175 ms times the steps. The strength a unit of another faction is drawn at is 1 on a tile in sight and 0 on one out of it, running straight from one to the other along the step between two tiles that differ.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/MAP-SCREEN.md`.

**Scope:** In: the motion of every `move` change the map plays, the player's, the enemies' and the neutral's; the frame's hold ahead of it; the two docs paragraphs. Out, each exactly as today: the attack's lunge and its target's swell, a unit entering, a unit killed, the dropped unit's slide home when nothing was done, the path's chevrons and every reading of the pointer, the camera's hold itself, the log, the rules. No change to `src/rules/`: the `move` change keeps the two tiles it carries.

Decided here:

- **The path walked is the rules' own answer, asked by the screen**, the same question the chevrons ask (`pathTo`), on the chronicle the move was reckoned on. The rules do not name the path on the `move` change: a path worked out at every move costs the simulator a tenth of its time (six builder chronicles on the Stone Age, seeds 1 to 6, 157 s as the rules stand against 174 s with the path worked out at each crossing, the same endings on the same turns), for a thing only the screen draws.
- **A move that declares war walks the path drawn before the press.** The declaration stands ahead of the move, so the move's own `before` is already hostile, where the neutral's tiles no longer end a walk and the same landing may be reached another way. The path is read on the chronicle before the declaration, which is the `relations` change's own `before`, for a move that change stands directly ahead of. War is declared once a chronicle, so this is one move a chronicle at most.
- **An embark's or a disembark's own step is one straight step**, as today: its `move` change is the one whose unit stands embarked on one side of it and ashore on the other, and no path is asked for it. The walk that brings the unit beside is a `move` change of its own, ahead of it, and walks its path.
- **A move the rules answer no path for, or a path that does not run from the tile left to the landing, glides straight** from one to the other, as today. Nothing is thrown and nothing is logged for it.
- **The player's own unit is drawn at full strength along its whole walk**, whatever of its path lies out of sight before and after the move. The fade is for a unit of another faction, the enemies' and the neutral's alike.
- **Sight, for the fade, is what the motion's own gate reads today**: a tile drawn live on the map as it stands or on the chronicle the stage leaves.
- **A move that neither starts nor lands in sight plays nothing**, as today, a path crossing sight between two fogged ends included.
- **The frame comes to hold the whole path** before the walk, its fogged tiles included, through the hold a stage's tiles go through today.
- **The mark the fog keeps of a unit last seen is not the walk's**: it stays as the fog keeps it and changes as the map is drawn after the move, as today.
- **A step and its attack are two stages**, the walk then the lunge, each played as its own; nothing joins them.
- **The Animation speed scales the walk** as every motion: ×4 walks a tile in under 44 ms and four tiles in 175.
- An enemy phase of four raiders in sight, moving two, one, one and one tile, takes 1400 ms today and 1400 ms after the line; the user was shown it. A move of three tiles or more is the only one that takes longer than today.

Reconcile:

- The slide and the walk are one motion: a path of one step is today's slide exactly, 350 ms on the same curve between the same two places. The slide goes, the walk standing in its place for every `move`; the straight glide of the three cases above is the walk on the two tiles the change carries.
- The path is asked of the rules through the door the chevrons use; no second way to a path stands on the screen.
- The frame's hold takes the path's tiles through the door it takes a stage's two tiles through today.
- The fade across the edge of sight is tied to the unit's place on its path, not to a clock: it stays apart from the standing fades (a tile newly drawn, a badge, a health bar), which run their own lengths, and from a unit entering, which grows.
- The drop keeps its two motions: the slide home of a unit let go with nothing done, and the jump home ahead of a move's motion.

**Traps:**

- `pathTo` answers nothing for a landing a unit stands on (`src/rules/units.ts`), which an embark's is: the carrier is there on the move's `before`.
- The move's `before` is the chronicle after the declaration of war (`crossed` in `src/rules/chronicle.ts` follows `declaredByLanding`); `passageFor` reads `relations` (`src/rules/units.ts`), an `end` at peace and an `open` once hostile for the player's units on the neutral's tiles. The play-out hands the map each stage in order, the `relations` change the stage ahead of that move; an embark that declares war has its `action-spent` between the two, and asks no path.
- Today a marker not shown on the tile left plays nothing (a unit standing in fog has its marker hidden), and that is the whole of "nothing plays out of the fog". A unit of another faction leaving a fogged tile for one in sight has to be given its marker for the walk, painted as the map draws that unit, the way a unit entering is given one.
- A paint finds an object whole whatever a motion left (`asPainted`, `src/ui/pool.ts`): shown, full strength, full size. The render that settles the walk is what takes a faded marker back; a walk taken down midway is painted by the render that took it down.
- A unit's marker has parts a motion moves beside it (`unitMotionTargets`, `src/ui/map-own-marks.ts`), and a render stops the motions on all of them. A strength written on the marker fades it whole; city mode's own fade of the units is the layer's and is untouched.
- The walk is one tween waited on through `ended`, as the slide is: a tween destroyed in silence leaves its waiter waiting for ever, and a scene's shutdown destroys them that way (`docs/PHASER.md` _Time and tweens_). The Animation speed is the tween manager's time scale, reset at every scene start (same section): a length written in the tween is scaled with no more said, and a wait on the scene's clock is not.
- A spec cannot import Phaser, and imports from `src/ui/` only a module that reaches no Phaser import (`docs/PHASER.md` _Under a Playwright spec_): what a spec or a Vitest file reads of the walk, its place and its strength along a path, lives in such a module.
- A place read through a world matrix is single precision (same section): a spec compares a marker's place to a tile's within a tolerance.
- A spec that catches the screen inside a motion opens on the designed speed (`DOGMAS.md` _Testing_), and CI's runner draws about ten frames a second: a walk of four tiles is seven frames there and one step is under two. The standing way to catch a motion is `fog.spec.ts`'s: the page holds the map's tweens the frame it sees the thing it waits for, and the spec reads after. No test asserts a frame count or a literal place on screen: the tiles are read from the rules and their places from the page.
- `e2e/map.spec.ts`'s two frame tests (`a stage on tiles the frame already holds pans nothing`, `a stage on tiles the frame does not show is brought into it`) play a raider's move through the hold; the hold now takes the path's tiles, the two ends among them.

**Plan:**

1. A module of `src/ui/` reaching no Phaser import: the walk's length for a count of steps, the place along a path of points at a progress, and the strength along it from which of its tiles are in sight. Its Vitest file beside it, each on a path of its own making: a path of one step is the straight line, a bent path passes through each middle in turn, the length holds its floor and grows by the step, the strength is whole on a path all in sight and runs across the one step between a tile in sight and one out of it. Leaves: nothing on screen changed.
2. `src/ui/map-motion.ts`, and `src/ui/map.ts` where the motion needs a reading it is not handed: every `move` plays the walk on the path the rules answer, the three straight cases of Scope falling back to the two tiles the change carries; the frame holds the path. Leaves: the player's units, the enemies' and the neutral's walking their paths at full strength, a unit out of the fog still appearing on its landing as today.
3. The same files: a unit of another faction drawn by the sight of the tiles it crosses, its marker given where the tile it leaves shows none. Leaves: the fade both ways.
4. `e2e/move.spec.ts`: two tests on the designed speed. A unit of the player's sent along a path of three tiles or more that bends is caught over a tile of its path the straight line between its ends does not cross. A unit of another faction walking out of the fog into sight is caught drawn at part strength before it lands. Each fixture is built headlessly and searched through the rules, as `raiderThreeOff` in `e2e/map.spec.ts` searches its own.
5. `docs/CHRONICLE-SCREEN.md` _Motion_ and `docs/MAP-SCREEN.md` _A unit's step and its attack_: the paragraph and the sentence of Spec.
6. `workflow/BOARD.md`: the line deleted, and this file with it; `workflow/LOOK.md` _Motion_ keeps its entry, which is the pool's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/move.spec.ts -x`. CI's on the push, listed at the hand-back: `map.spec.ts`, `fog.spec.ts`, `attack.spec.ts`, `embark.spec.ts`, `neutral.spec.ts`, `path.spec.ts`, `summary.spec.ts`, `end-of-turn-reading.spec.ts`, `broken-motion.spec.ts`. The feel is the user's, on new content only: nothing in the hand-back sends them to try it.
