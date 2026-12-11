# The main menu's picture drifts

**Line:** The main menu's picture drifts — the main menu's picture, shot wider about the map's middle, slides sideways back and forth behind the block, held still by Ambient animation; `e2e/main-menu.spec.ts` proves it.

**Spec:**

- `docs/META-SCREENS.md` _The main menu ✅_, first paragraph: after "It reacts to nothing, and it reaches the window's edges where the window is wider or taller than the design." add: "It slides slowly sideways behind the block, as life at rest ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_): back and forth across the land it holds beyond the window's sides, slowing into each end of its way and picking up again out of it, at one pace whatever the window's shape, so a wider window turns sooner. Each time the main menu opens the picture stands as it stood before it slid, the player's city right of the block, and sets off east. A window resized while it slides keeps the land it shows, brought back inside the room the new window leaves where it falls outside it, and slides on the way it went. With Ambient animation off it stops where it stands, and once Ambient animation is on it slides on from there."
- `docs/LOOK.md`, the main menu's paragraph: replace "The picture is cut inside the map and shows it to its every edge." with "The picture is cut inside the map about its middle and shows it to its every edge: wider than any window shows it, so land always stands beyond the window's sides for it to slide over, and tall enough to reach the top and bottom edges of a window as narrow as three by two. It slides slowly enough that the land seems to drift under the panel, and its turn at each end eases over a few seconds."
- `docs/INTERFACE.md` _The menu ✅_, the Graphics window's paragraph, Ambient animation's sentence: replace "Off, everything [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_ names as looping by itself stands still, the smoke rising no more, on every screen, and nothing else changes." with "Off, everything [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md) _Motion_ names as looping by itself stands still, the smoke rising no more, on every screen, and so does the main menu's picture ([`META-SCREENS.md`](META-SCREENS.md)); nothing else changes."
- No player-facing text.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`.

**Scope:**

- In: the picture shot again wider and taller, cut about the map's middle; the slide; Ambient animation holding it; the main menu's spec.
- The shot: `npm run menu-picture` with its recipe unchanged (seed 37, the builder, turn 42, the city on the easternmost admitted tile), its cut centred on the map's middle tile instead of standing it right of the picture's middle, 4060 by 1710 pixels at today's density (812 by 342 map units, 2030 by 855 units of the design: 2 of its pixels a unit, as today). The user saw this shot on the pitch page and took it; the store takes it.
- The way (all picked on the page, the stars): sideways only, no zoom; back and forth between the two places where the picture's edge meets the window's side; a steady pace of 10 units a second; at each end the speed falls to rest and rises back over 6 seconds along half a cosine, so one way of length D takes D / pace + 6 s, and where pace × 6 s passes D the ease shortens to D / pace. On a 16:9 window: 750 units of way, 1 min 21 s one way.
- The start: each time the main menu's scene is made (the boot, and every return from another screen), the picture's middle stands 170 units right of the design's middle, today's view, brought inside the room on a window too wide for it, already moving at the pace it has at that point of the way, east first: the view travels east, the picture moving left.
- At the wall clock's pace, whatever the Animation speed.
- Ambient animation off: the picture stops where it stands at once; on: it slides on from that place exactly as it would have, its clock having stood still. It never goes back to its start and never eases out of rest on this turn. This differs from every other loop on purpose (they start again from rest): the slide has no rest to start from without a jump. Reconcile, chosen with "go".
- A window resized mid-slide: the picture keeps its place on the land, brought inside the new room where it falls outside it, and slides on in the direction it went. Reconcile, chosen.
- The wash still covers the whole window; whether it moves with the picture or stands is the implementer's, nothing on screen telling them apart while the picture covers the window.
- Reconcile, chosen: the slide keeps the wall clock's pace through the shared door the breaths use; the picture is laid through the ground picture the launch screen and the campaign screen share, re-laid as it slides, those two screens unchanged; the start's 170 units move from the shooting command into the game, beside the picture's size.
- Corner: a window whose shape leaves no way at all (none the game is played in: 21:9 leaves 323 units) holds the picture still at its middle.
- Out: zoom, a picture per age (`IDEAS.md`), the launch screen's and the campaign screen's grounds.

**Traps:**

- Every spec runs with Ambient animation on (`settingsSetBack` sets it to the system's, and the runner asks for no reduced motion), so the picture slides in every spec that boots on the main menu. `rested` is two frames and waits on nothing that moves. `e2e/main-menu.spec.ts`'s "stands over its picture, its middle on the design's" test reads the picture's middle and breaks: it becomes where the slide starts.
- `held` in `src/ui/breath.ts`, and `countSeconds` through it, start a loop again from its start each time Ambient animation is turned on; the slide must stand where it stood. The herds' wander keeps a clock of its own (`src/ui/herd-wander.ts`), the precedent.
- `tools/menu-picture-body.ts`: Chromium shaved the shot to 4059 wide when the cut touched the shooting window's edge; a window 40 pixels wider than `windowFor` gives cured it at the intake. The cut is whole map units at 5 pixels each, so 4060 by 1710 is exact; the command refuses a cut off the map and a shot of another size, and it passed at the intake. The run takes about 2.2 minutes.
- The store is the submodule `public/assets/store` (`AgeOfDeckbuilder-store`): the new `main-menu/picture.jpg` is committed and pushed there first, then the pointer rides the delivery's commit, as the regions' pictures did.
- The game keeps every texture's side at 4096 at most; 4060 is under it.
- `DOGMAS.md`: the picture is moved through its setters, never made again.
- The frame: under the software renderer the main menu's frame is 33.4 ms at the median with the picture still and with it moved every frame (measured at the intake), so the slide costs nothing measurable.

**Plan:**

1. The shot: the command cuts about the map's middle at the new size, its shooting window given room round the cut; run it into the store, commit and push the store. Leaves the store holding the wider picture, the game laying it still at today's view.
2. The way as a pure function of the room, the pace, the ease and the time, with its Vitest test: it never leaves the room, turns at each end, slows into each turn, and one way takes the length the Scope says. Leaves the way tested and unused.
3. The main menu slides the picture: the start, the wall clock, Ambient animation's stop and resume, the resize. Leaves the slide on screen.
4. `e2e/main-menu.spec.ts`: the start, the slide east, Ambient animation turned off in Settings over the main menu holding it and turned on moving it on from there, the picture covering the window at both ends of its way on a wider and a taller window. The docs sentences.

**Verify:** `npm run check`, `npm test`, `npm run lint`; `npx playwright test e2e/main-menu.spec.ts -x` proves the line; CI proves the rest on the push, the specs booting on the main menu among them. The hand-back names whether the store's shot is the page's (the town at 8 people).
