# The city settled

**Line:** **The city settled** — as the player settles, the city's own building is stamped onto its tile under a building built's flourish, the tile is lit as a tile entering a border is in the player's border's colour, the border fades in round it, the city's bars and badge grow in once the building has come, and the play-out holds for the whole flourish; a city the map comes to draw later comes as before; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees the settle card played show the city's building larger than at rest with the hand dead, then at rest under both flourishes with the hand still dead, then the hand live with the flourishes gone and the border, the bars and the badge whole.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_. The last sentence of **A building built is stamped onto its tile** becomes:

> Only the build plays it: a building or an improvement built out of sight, which the map comes to draw later, comes as any mark of a tile comes, and so does a city the map comes to draw.

A new paragraph after it:

> **The city settled is stamped onto its tile**: as the player settles, the city's own building lands as a building built does, under that flourish, and its tile is lit as a tile entering a border is, in the colour of the player's border, the two flourishes starting together as the building lands ([`LOOK.md`](LOOK.md)). The border comes in round the tile from the landing, as the stretch a border takes fades in, and the city's bars and its badge grow in as a tile's marks come, once the building has come. It is a moment a chronicle meets once: the play-out holds for the whole of it, at the speed set, so the hand and End settle phase are live only once it has played. The map does not move for it, it selects nothing, and a play-out let go of takes it down, the city standing whole. Only the settle plays it: a city the map comes to draw, the neutral's among them, comes as any mark of a tile comes.

`docs/LOOK.md`, a new paragraph after **A building built, an improvement placed.**:

> **The city settled.** The city's own building is stamped and lit as a building built is, its dust thrown out from its foot, and its tile is lit as a tile entering a border is, in the colour of the player's border; no border having reached the tile, the line of light starts from its lower right corner. The two play together from the landing and last as long, the tile's light over the building's and its dust, and all of it over a unit standing on the tile.

No new player-facing sentence, no log line.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_), `docs/LOOK.md` (the new paragraph).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/CyFxeFSydUfUwByWnLWfa4; its source is `.playwright/settled-flourish/page.src.html`, and `node .playwright/settled-flourish/look.cjs <looks>.json` shoots its frame at any moment, `?tab=village|hearth|guarded|feature&t=<ms>&view=close`; the page opens on the starred set, and the picked set is that one with the building's own shape lit ticked, `&only=dust,gleam,edge`). Every length is at the designed speed and follows the Animation speed set; times are counted from the start of the tile's change, which is where today's growth starts.

- **What plays it.** The `retiled` change of the settle: a change of a tile the map plays as a move between two faces, among whose coming marks stands a city's own building. In play that is the player's settle alone, the neutral's city standing from the deal.
- **The stamp.** The city's building is stamped as a building built is, through the build's own stamp unchanged: 350 ms, from 1.7 times its size, at rest from 280 ms, whole in strength from 122 ms. A city's building lies on no patch, so none fades in.
- **The build's flourish** plays on it unchanged: from 262 ms for 700 ms, the building's own shape lit in the built light, the eight puffs of dust from its foot, the foot the middle of the bottom edge of the box its paintings fill at rest.
- **The tile's flourish** is a tile entering a border's, unchanged in its shapes, its length and its strength, in the player's border's colour, started at 262 ms with the build's and ended with it at 962 ms. Nothing was held before, so its line starts from the corner `flourishStart` answers then, the lower right one.
- **The border** fades in round the tile from 262 ms over 400 ms, eased as a tile's painting is: a border giving way with nothing to fade out.
- **The bars and the badge** grow in together from nothing over 250 ms, eased as a tile's marks are, about the middle of the box the two bars and the badge fill together, starting once the tile's change has played: 350 ms, or 400 ms where the ground changes under the building (a forest opening), which the change waits for as today.
- **The hold.** The play-out ends once the flourishes have ended, 962 ms: the hand and End settle phase are dead until then and live at once after, where today they are live at 272 ms (416 on a forest). End settle phase turns gold then, as it does today when the play-out ends.
- **Where it stands.** The stamped building stays where it stands in the map's order, under a unit on the tile and under a feature's disc. Both flourishes stand in the flourishes' group, the tile's over the build's light and dust; no group is added to the map's order. The bars and the badge stay in their group, over the unit and under the flourishes.
- **How it lives.** The map does not move for it. It selects nothing and holds no selection's rim. What takes a claim's flourish and a build's down takes these down, and a play-out let go of leaves the building, the border, the bars and the badge whole.

Corner cases decided here:

- **A forest under the settle** opens over 400 ms from the start, as today; the stamp lands on the ground still changing.
- **A unit entered before the settle** stands on the tile throughout: the building lands under it, the flourishes play over it, its badge and bar as they are.
- **A feature's tile**: the feature's disc stands over the building throughout, as today.
- **The neutral's city, or any city, coming into sight** on a `charted` change grows as today and plays nothing.
- **A chronicle opened with the city standing** plays nothing.
- **Other presses during the hold** are whatever a play-out admits today, as under War declared's hold.

Out: a banner, a ring of light going out, a flare, sparks, a pale light for the tile, the border drawn by the line of light, the hand live from the landing (all on the page or named beside it, none picked); the card's flight from the hand; the log; the Nomadic tutorial's own words.

What the reconcile chose:

- **The stamp** goes through a building built's as it is, with its numbers.
- **The dust and the building's light** go through a building built's flourish as it is.
- **The tile's flourish** goes through a tile entering a border's as it is. Two differences are meant: it starts as the building lands and not on the change, and with nothing held before it starts from the lower right corner. The border's fade is the border giving way, started with it.
- **The bars and the badge** grow as a tile's marks do, not as a unit's badge fades in.
- **The hold** is War declared's kind: the one sentence of _A flourish never slows the turn_ on a moment a chronicle meets once.
- **Two flourishes on one tile** has no standing case: the tile's stands over the build's.

**Traps:**

- **The city's building is a mark of its own kind** (`'city-building'`, `src/ui/map.ts`), which today makes no change of a tile a build: it grows with the marks that grow. Only a `retiled` change may stamp it; `retiled` and `charted` reach the map through one door (`tileChanged`).
- **The settle is five changes in a row** (`settled`, `src/rules/cards.ts`): `retiled`, `held`, `population`, `assigned`, `settled`. The chronicle the `retiled` change leaves holds no border and no city: the border is the `held` change's and today's bars and badge come with the renders after it. The picks start the border's fade and the tile's flourish at 262 ms, inside the `retiled` change's motion, which runs to 350 or 400 ms; and they grow the bars and the badge after a render would have drawn them whole.
- **`taken` plays nothing where nothing was held before** (`src/ui/map-motion.ts`): the settle's `held` change answers nothing today, and must neither play a second flourish nor draw the border whole under the fade.
- **A flourish started late is drawn at its first frame at once** (`flourished` draws at 0 before its delay): the build's first frame shows nothing; the tile's first frame is to be read before it is given a delay.
- **The border's flourishes are kept by their tile's key** and answered to the selection's rim (`borderFlourishEnding`); the settle's stands there with no selection waiting on it.
- **A flourish is completed, never stopped, when taken down**, and is carried by a counter that is not awaited: a waited tween is destroyed unannounced by a jump to the end, its marks left standing (the comment in `flourished`). The hold waits on the flourish's end as the border's flourish tells it, never on the tween.
- **The scene's `Holding` door holds a window, not the hand** (`src/ui/chronicle-scene.ts`): what holds the hand is a motion a part answers for a stage, as war's banner is awaited among its stage's motions. A play-out let go of drops its waited motions and takes the flourishes down.
- **The bars and the badge are pooled marks in one group** (`city-badges`, `src/ui/map.ts`, `src/ui/map-own-marks.ts`), repainted by every render: a render over a growth cut short must leave them at rest, and city mode's flight reads their rest size.
- `docs/PHASER.md`, _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Layers, Containers and Groups_: a Container's `getBounds` counts the children it hides. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the stamp standing, so it opens on the designed speed under an installed, held clock, as `e2e/built.spec.ts` does; that spec's readings of a stamped mark and of a build's flourish are the ones to share.
- Every spec that settles through the press now waits for the hold: a wait by a span of time, where one exists, becomes a wait for the state.

**Plan:**

1. The stamp on the settle: the city's own building stamped on its `retiled` change, the build's flourish over it, a `charted` change as today.
2. The tile's flourish and the border's fade, started as the building lands, the `held` change playing nothing more.
3. The bars and the badge growing in once the tile's change has played.
4. The hold: the play-out ending once the flourishes have ended, a play-out let go of leaving everything whole.
5. The pages' sentences, as the Spec writes them.
6. The proof spec, and whatever wait in `e2e/` counted on the settle's 250 ms.

Estimated at 150 to 250 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/settled.spec.ts -x`, a new spec. On the designed speed, under a held clock, the settle card played on a tile of the centre part: partway through the stamp, the city's building stands larger than at rest, the hand dead; once the stamp's length has passed, the building at rest, the hand still dead, the build's flourish and the tile's flourish both standing over the tile; once the flourish's length has passed after that, the hand live, the chronicle the settle's outcome, no flourish standing, the border drawn, the bars and the badge at rest.
- CI's on the push, never run locally: `settle`, `built`, `claim`, `map`, `map-order`, `fog`, `city-mode`, `turn-banner`, `broken-motion`, `war-declared`, `controls`, and every spec that opens on a settle played through the press.
