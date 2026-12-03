# The selection and the aim breathe

**Line:** **The selection and the aim breathe** — the selected tile's rim and each rim an aimed card lights breathe in glow and strength, the band reaching from 5 to 9 units deep as the whole rim falls to three quarters of its strength and back; the selected unit's ring and each ring an aimed card puts on a unit breathe in size, from its own to 120% and back; the selection over 2000 ms a breath, the aim over 1000, smooth at both ends, at the wall clock's pace whatever the Animation speed, a speed changed mid-breath included; the aim's rims pooled; `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md` and `docs/INTERFACE.md` say so, and `e2e/breath.spec.ts` proves it.

**Spec:** three pages. No player-facing text entry changes. The numbers are the look's and stand on no page.

`docs/LOOK.md` _The map_, _The selection_: its last sentence, "What tells them apart at rest is nothing.", becomes

> At rest nothing tells them apart, and neither stands still: each breathes, the selected tile's rim slowly and an aimed card's rims twice as fast, all of an aim's rims in step. A breath deepens the rim's band and fades the rim and its line together, then brings them back, easing in and out at both ends. It starts from the rim at rest the moment the tile is selected or the card is aimed, and goes on as long as that selection or that aim stands, whatever the map draws again meanwhile.

`docs/LOOK.md` _A unit's ring_ takes two sentences after "It is never darkened by the fog, being the screen's reaction as the selection is.":

> It breathes as the rim it stands for does, at the same pace, the selected unit's slowly and those of an aimed card twice as fast, but in size: it grows about the painting's middle and back, its band and its strength held. It goes on breathing on the ground while its unit is dragged.

`docs/LOOK.md` _The attack's marks_: in its first sentence, "the same ring in everything but its colour, lying where a selected unit's lies" becomes

> the same ring in everything but its colour and its breath, lying where a selected unit's lies and holding still

`docs/CHRONICLE-SCREEN.md` _Motion_ takes one sentence at the end of the paragraph opening "Every motion on the chronicle screen plays at the speed set":

> The marks of the selection and the aim breathe at the pace they were drawn at whatever the speed ([`LOOK.md`](LOOK.md)): a breath plays no change, it marks what stands.

`docs/INTERFACE.md` _The menu_, the paragraph opening **Graphics**: "and a motion of the hand's own — a scrolled panel's fling, a held key's pan — is no motion of the chronicle's and keeps its pace;" becomes

> and a motion of the hand's own — a scrolled panel's fling, a held key's pan — is no motion of the chronicle's and keeps its pace, as does a mark of the selection breathing;

What the user watched and took, on the line's page (https://claude.ai/artifact/4AZ62mZv3k4AJbgCk9f5ag, source in `.playwright/breath/`), the rims and rings drawn live by a port of `paintFaded` and `fadedAt` over the real screen at a 1920 window two zoom notches in, today's state checked against the game's own shots at a mean of 1.2 of 255. The picks box, pasted:

> selRim: 2000 ms, strength 75%, depth 9, size 100%; aimRim: 1000 ms, strength 75%, depth 9, size 100%; selRing: 2000 ms, strength 100%, depth 5, size 120%; aimRing: 1000 ms, strength 100%, depth 5, size 120%; line: breathes; curve: sine; reach: still

| Mark | Today | The line |
| --- | --- | --- |
| The selected tile's rim | still: band 5 units deep at `LOOK.selectionRim`, line at `LOOK.selectionLine` | one breath every 2000 ms: the band reaches 9 units deep while the band and the line both fall to 75% of their resting strength, and back |
| Each rim of an aimed card | still, the same rim | the same breath every 1000 ms |
| The selected unit's ring | still | one breath every 2000 ms: the whole ring scales about its middle (`unitStandsAt`) from 1 to 1.2 and back, its band's depth and its strength held |
| Each ring an aimed card puts on a unit | still, the same ring | the same breath every 1000 ms |
| The attack's red rings, the arrow, the path's chevrons and number, the reach, the claim marks, the log's rings | still | still |

The curve: the page's "smooth" is `(1 − cos 2πp) / 2` over a breath, which is Phaser's `Sine.easeInOut` over half a breath played out and yoyoed back. "The line breathes" means the line's strength falls with the band's; the line's place and width do not move with the depth.

**Doc-impact:** `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md`, `docs/INTERFACE.md`.

**Scope:** In: the four breaths; the wall-clock pace holding through a speed change, for the breaths and for the two standing motions that already keep the wall clock's pace; the aim's rims pooled; the five docs edits; the proof spec. Out, each exactly as today: the rules (`src/rules/` is not touched); the rest look of every mark; the reach, the attack's marks, the path, the claim marks and the log's rings; the meta screens.

Decided here:

- **A breath starts at rest and moves away first**: the rim's band at 5 units and full strength, the ring at its own size, at the moment the selection or the aim begins. A selection begins whenever the map's selection changes — another tile, another unit, a unit's tile selected in place of the unit or the reverse — and an aim whenever a card's aim opens. A render that keeps the selection (an end of turn played out, a card played, a command landing, the Icons button, city mode entered with the tile still selected) keeps the breath where it is. A selection taken down and the same tile selected again starts over.
- **An aim's rims breathe as one, and its rings as one**, in step with each other; they start when the aim opens and stop when it closes.
- **The selection's ring and an aim's rings never stand together** (`docs/LOOK.md` _A unit's ring_), so a ring breathes at the selection's pace or the aim's, never both.
- **The selected unit's ring breathes while the unit is dragged**, staying on the ground at its tile as it does today.
- **Fog and city mode change nothing**: a rim on a tile in fog, a ring on a unit kept in fog as last seen, and a rim selected in city mode breathe as in sight.
- **The Animation speed changes no breath**, at a chronicle's opening or by a press while a breath runs.
- **The ring at 120% passes further over the tile's two lower edges**, about 3 px more at the zoom the page was judged at: taken with the size.
- **The attack's rings hold still in this line**; whether they breathe as an aim is the next board line's question.

Reconcile, taken by the user:

- **The wall clock's pace has one door** (`atWallClock`, `src/ui/animation-speed.ts`), through which the camera's glide to a tile (`src/ui/map-camera.ts`) and the yield overlay's fade (`src/ui/overlay.ts`) already run. The breaths go through it. Today it fixes a tween's scale once, as the inverse of its scene's scale at that moment, so a speed pressed while the tween runs plays it at the new speed over the old; the door is reshaped in this line so a tween through it keeps the wall clock's pace through a press, the glide and the fade with it.

**Traps:**

- The selected tile's rim is two objects in the `selected` group, the faded band as an image of the `selection-rim` canvas texture and the line as a Polygon (`selectionMarks`, `src/ui/map.ts`); its visibility is set in `paintRings`, which runs at every render. An aimed card's rims are made per aim by `selectionMarks` in a group `openAim` makes and destroys with the aim (`aimTile`, `src/ui/map.ts`): pooling them is the line's own clause, and the aim review's advisory (`DOGMAS.md` _Stack_).
- The band is painted once into its texture at the resting depth (`selectionRims`, `src/ui/map-fade.ts`, `RIM_DEPTH`): a depth is not an object's property a tween can drive. Whatever paints the deeper bands, a canvas texture's `refresh` uploads it to the card with its mipmaps (`docs/PHASER.md` _Textures_), and the tests' software renderer pays every upload; a depth painted once per step it is shown at is uploaded once. The rim's strength is the image's and the Polygon's alpha.
- The unit ring's texture (`unit-ring`, `unitRings`, `src/ui/map-fade.ts`) is shared by every ring, the attack's red ones included, which are the same image tinted (`ringAbout`): a breath is put on a ring's container, never on the texture.
- A ring is a container from a pool, and a take sets the container's scale back to one (the comment over `ringPool`, `src/ui/map.ts`); `paintRings` hides every ring and takes them again at each render. So nothing of a breath's place in its cycle can live on the container: it is reapplied to whatever ring is taken, from a start time that outlives the render.
- `atWallClock` sets a tween's scale to `1 / scene.tweens.timeScale` once; `pressAnimationSpeed` writes the new scale onto the `map`, `ui` and `overlay` scenes' tween managers at once (`chronicleScreenAtSpeed`). The tween manager's scale goes back to 1 at every scene start (`docs/PHASER.md` _Time and tweens_).
- Tweens run on `Date.now()` and count a gap over 500 ms as 33 ms (`docs/PHASER.md` _Time and tweens_): a breath under a hidden tab comes back where it left off, which is fine.
- `killTweensOf` and a scene's shutdown destroy a tween silently (`docs/PHASER.md` _Time and tweens_): a breath that repeats for ever is stopped by the selection's or the aim's end, and nothing waits on it.
- A breath is no motion of a play-out: a play-out's cut (`jumpToEnd`, `dropWaitedMotion`) must neither stop it nor wait for it, and the end of turn waits on none.
- The user's standing call: a tween's ends (its `0` and `1`) stay at their use sites and never enter `LOOK`, which holds only a strength something rests at. The rest strengths stay `LOOK.selectionRim` and `LOOK.selectionLine`.
- The specs read the rims and rings through `window.shownIn` over the `selected`, `aim-lit` and `rings` groups (`selectionShown`, `ringsShown`, `e2e/chronicle-screen.ts`), which keep only shown children: a pooled rim given back must read as not shown, and `aim-lit` is found by name (`window.named`).
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md` _Testing_); no test asserts a pixel, a frame count or a coordinate. CI's runner draws about ten frames a second. The standing way to catch a motion is `fog.spec.ts`'s: the page holds the map's tweens on the frame it sees what it waits for, and the spec reads after.

**Plan:**

1. `src/ui/animation-speed.ts`, with `src/ui/map-camera.ts` and `src/ui/overlay.ts` as they need: a tween through the wall clock's door keeps the wall clock's pace through a speed press. Leaves: nothing on screen changed; the glide and the fade no longer speed up when the speed is pressed under them.
2. `src/ui/map.ts` and `src/ui/map-fade.ts`: the aim's rims pooled; the rim's breath (band depth and strength together) on the selected tile's rim at the selection's pace and on the aim's rims at the aim's, through the door. Leaves: tiles breathing.
3. The same files: the ring's breath in size, the selected unit's at the selection's pace, the aim's rings at the aim's, through the door; the attack's rings untouched. Leaves: the line as the table reads.
4. `e2e/breath.spec.ts`, on the fastest speed: a selected tile's rim is seen to fall from its resting strength and come back; an aimed card's rims breathe twice as fast and in step; a selected unit's ring grows and comes back while the attack's ring on its target stays as it is; a speed pressed while a breath runs leaves its pace as it was; a render that keeps the selection leaves its breath where it was. Every fixture built headlessly through the rules (`hurtBesideAnEnemy` and the workers' claimed tiles of the page's spec are a ready start).
5. `docs/LOOK.md` _The selection_, _A unit's ring_ and _The attack's marks_, `docs/CHRONICLE-SCREEN.md` _Motion_, `docs/INTERFACE.md` _The menu_: the sentences of Spec.
6. `workflow/BOARD.md`: the line deleted, and this file with it; `workflow/LOOK.md` _Motion_'s entries for the two breaths struck.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/breath.spec.ts -x`. CI's on the push, listed at the hand-back: `unit-ring.spec.ts`, `attack.spec.ts`, `minimize.spec.ts`, `archer.spec.ts`, `console.spec.ts`, `frame-press.spec.ts`, `graphics.spec.ts`, `aimed-yield.spec.ts`, `map-order.spec.ts`, `fog.spec.ts`. The feel is the user's, on new content only: nothing in the hand-back sends them to try it.
