# The herds wander

**Line:** The herds wander — each animal of a herd drifts inside its tile while nothing happens to it. Done when each animal of a herd in sight walks and grazes about its own spot on its tile as `docs/CHRONICLE-SCREEN.md` _The herds wander_ and `docs/LOOK.md` _A herd at rest_ say, holds still where it was last seen once its tile is in fog, and walks back to its spot with Ambient animation off; `e2e/sway.spec.ts` proves it; CI is green.

**Spec:** two new paragraphs, written out here, nothing else on the pages changing. No player-facing text: the line adds no word to the screen.

In `docs/CHRONICLE-SCREEN.md`, right after the paragraph **Your units still to act bob**:

> **The herds wander**: each animal of a herd in sight walks a little now and then, as life at rest, and rests longer than it walks. It walks a short step to another spot near its own on its tile, never leaving the tile, and rests there grazing before its next step ([`LOOK.md`](LOOK.md)); each animal walks and rests on a beat of its own, so no two of a herd set off together. A herd wanders whatever else plays: through an end of turn, in city mode, on a selected tile and under whatever stands on its tile. A herd whose tile leaves sight holds still where each animal stood, as last seen, and walks on from there once its tile is in sight again; a chronicle opened again finds every animal at its own spot. A herd coming to a tile comes as any mark does, still, and wanders once it has come; a herd leaving its tile leaves from where each animal stands. With Ambient animation off each animal walks back to its own spot over the moment a unit's bob takes to come to rest, and stands there, and it wanders again from there once Ambient animation is on. A herd on a card's face and on the infopanel stands still.

In `docs/LOOK.md` _The pieces on the map_, right after the paragraph **A unit at rest.**:

> **A herd at rest.** An animal of a herd walks as Baumgart painted it, sliding along the ground, easing into its step and out of it, turned to face the way it goes the moment it sets off: his painting where it walks the way he painted it facing, mirrored where it walks the other way. While it rests it grazes, dipping its head forward a little about its feet and raising it again before it walks on. The three animals of a herd are drawn back to front by where each stands, so the nearer covers the farther as they pass.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:**

- In: every herd the map draws on a tile in sight, deer and cattle alike, whether the tile is empty, under a building (the Tannery), under a unit, inside or outside the border, in city mode's dark or not, selected or not.
- The motion, as picked on the pitch page (https://claude.ai/artifact/YK7xoi36yhaVjodv2rE3ng, source in `.playwright/herds/page/index.html`; every star taken). In the map's units and the wall clock's seconds:
  - **Rest, then step, for ever.** Each animal rests a time drawn between 4 and 10 s, then walks one step, then rests again. Its first rest on the screen's opening is drawn between 0 and 10 s, so the herd starts on scattered beats.
  - **A step** goes to a point drawn round the animal's own spot (the one the map lays today, `herdOn`): within an ellipse 6 units across its radius and 0.45 of that down, the point then held inside the herd's patch, 18 units either side of the tile's middle across and 7 up or down. A point less than 3 or more than 8 units from where the animal stands is drawn again; after a couple of dozen draws with none, the animal rests again instead.
  - **The walk** goes at 2.5 units a second, eased at both ends (half a cosine over the step's length), so a step of 5.5 units takes about 2.2 s and an animal walks about a quarter of the time.
  - **Facing**: at the step's start the animal faces the way it goes, at once: Baumgart's painting faces left as he painted it, so a step rightward mirrors it. No turn motion.
  - **Grazing**: on a rest longer than 1.6 s, the animal turns about the middle of its feet's line (the painting's foot, a little above its lowest edge, on its middle across) by 8° toward its head, in its own mirrored frame so the head goes down whichever way it faces: easing in over 0.45 s starting 0.5 s into the rest, held, easing out over 0.45 s ending 0.5 s before the rest ends (a smoothstep).
  - **No hop**: the stride's hop was served and not taken.
  - **Back to front**: the three animals of a herd are drawn in order of where each stands down the screen, the lowest in front; today they stand in the copies' order.
- Each animal is its own: its own draws, never the same across the herd or across herds. The draws are the screen's; nothing here touches `src/rules/`.
- Its pace is the wall clock's whatever the speed set, as the bob's is.
- **What stills it:** only its tile out of sight, and Ambient animation off. An end of turn, city mode, a selection, an aim, a carry, a card's or an answer's play-out never still it.
- **Fog:** a herd whose tile leaves sight stops where each animal stands and stays so, drawn darkened as the fog darkens it today; once its tile is in sight again, each animal goes on from there with a fresh rest. Its spot where it stood is the screen's memory alone: the save holds nothing, so a chronicle opened again (a reload, Continue, Import) lays every animal at its own spot.
- **Ambient animation turned off:** each animal walks from where it stands back to its own spot over `BOB_TO_REST` (the bob's coming to rest), eased, its graze dip coming out with it, its facing back to the one the map lays (`herdOn`'s), and stands there; a screen opened with Ambient animation off lays them at their spots. Turned on again, each starts with a fresh rest from its spot.
- **A redraw** of the tile or of the map (every state change repaints the lying marks) leaves each animal where its wander has it, mid-step or mid-graze, never back at its spot.
- **Coming and leaving** play as today: a herd dealt (Follow it), removed (Hunt, Abandon a herd) or taken by a Pasture or a Trapping. The wander starts once a herd's coming has ended, and a leaving starts from where each animal stands; nothing the wander does fights a tile's change motion.
- **Out:** a card's face and the infopanel's terrain face (`src/ui/art-sheet.ts`'s use of `herdOn`), which stand still; the herds in the main menu's picture; any other thing lying on the ground (an improvement's painting, a pond); any change to what a herd is drawn with or where its spots are.
- **Reconcile, as chosen:** the wall clock and the Ambient animation switch go through the standing machinery the bob uses (`src/ui/breath.ts`, `src/ui/ambient-animation.ts`, `src/ui/animation-speed.ts`'s `atWallClock`), not a second copy; the coming back to rest borrows the bob's `BOB_TO_REST`, one length for life at rest coming to rest; the fog's hold is "as last seen", where each animal stood; a herd's coming and leaving stay as they are, the wander yielding to them.

**Traps:**

- A herd is three images from `lyingPool` (`src/ui/map.ts`, `faceMarksOf`'s `feature-lying` mark, painted by `lyingOf` in `src/ui/map-own-marks.ts`), named `herd-<key>-<copy>`. The pool's images are taken anew and set to `herdOn`'s spot on every paint (`lyingPool.hide()` on a full paint), so an image is not an animal: whatever holds an animal's wander is kept by the animal (its tile and copy), and the image painted for it is set to the wander's pose after each paint, as `bobs.get(unit.id)?.again()` sets a unit after `asUnit` (`src/ui/map.ts`, `paintUnit`).
- The lying group also holds improvements' paintings: the back-to-front order is among a herd's own three, never across the group.
- A tile's change tweens its marks (`stopMotion(scene, ...)` before a repaint, the `growing` part of a build in `inBuild`); the wander must neither run during a herd's coming nor stop a leaving's tween.
- The bob's loop is driven from `whileUp(scene, scene.events, Phaser.Scenes.Events.PRE_UPDATE, bobUnits)`; the comment there says why it runs before the frame's motions (`docs/PHASER.md`).
- Whether a tile is in sight is the map's own reading (`seen.live`, the tile's `TileDark`): city mode's dark on a held tile is not fog, and a herd there wanders. Uncharted tiles draw no herd.
- `DOGMAS.md` _Code_ "Game logic is deterministic" binds `src/rules/` only; the wander's draws are the screen's. A pure piece of the walk (the next step, the pose at a time) may sit in its own module beside the bob's with a Vitest test on a rule a player could state (an animal never leaves its patch; it faces the way it walks), never on a number.
- The frame was measured on the pitch's town under the software renderer: 183 ms still and 183 ms with 21 animals moving (`.playwright/herds/zz-herd-shoot.spec.ts`); the cost is nothing to budget.
- Specs run with Ambient animation on (`playwright.config.ts` `reducedMotion: 'no-preference'`): every herd in every spec will wander. Today's specs read a herd's `standing` and count only (`e2e/map.spec.ts`, `e2e/icons.spec.ts`), never its place; a spec that reads a herd's place must set Ambient animation off or hold the clock.
- `docs/LOOK.md` _Features_ says a feature's decor lies "under whatever stands on the tile": a wandering herd stays there, under buildings and units.
- **place** is a glossary verb (to put a thing onto a tile), and **lay** is one of its banned synonyms in player-facing text: the pages say an animal's "spot", and code names stay the implementer's.

**Plan:**

1. The walk itself: a pure description of an animal's rest, step, facing and graze over the wall clock, from its own spot and its own draws, with its Vitest test — leaves the motion defined and tested, nothing on screen yet.
2. The map driving it: each herd in sight wandering on the bob's machinery, its pose kept across every repaint, back to front among its three, held in fog where it stood, walking back to its spot with Ambient animation off, yielding to a tile's coming and leaving — leaves the herds wandering in the game.
3. The proof test in `e2e/sway.spec.ts` (an `ownBoot` test on a held clock, as the file's other tests are): a chronicle with a herd in sight and a herd in fog; after the longest rest and a step, an animal in sight stands off its spot and every animal stands on its tile, the herd in fog at its spots; Ambient animation turned off through the Graphics row, every animal at its own spot once `BOB_TO_REST` has passed — leaves the line proven.
4. The two paragraphs into `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` as the Spec writes them — leaves the pages saying it.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/sway.spec.ts -x`; CI runs the whole suite on the push, `e2e/map.spec.ts`, `e2e/icons.spec.ts`, `e2e/built.spec.ts`, `e2e/predators.spec.ts` and `e2e/landing.spec.ts` among them for the herds' coming, leaving and standing.
