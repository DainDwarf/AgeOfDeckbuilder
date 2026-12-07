# An attack

**Line:** **An attack** — every attack whose target the map shows marks its blow on the unit attacked as the blow lands, kill or not: from a unit whose range is one, Kenney's slash across the unit, square to the blow, whole at once, growing a little and fading in the build's pale light; from a unit of a longer range, his streak flying in along the blow in its place; with either a glint where the blow lands and a few bits thrown out in the heart's red, the kill's bits under one rule with numbers of their own; nothing waits for it, and a blow that kills plays it under the kill's flourish; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees an attack that leaves its target standing show no flourish before the blow, then the slash, the glint and the bits on the unit attacked and no streak, then the bits alone, then no flourish with the unit standing at the health the rules leave it, and an attack from a unit of a longer range show the streak and no slash.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph before **A unit killed is marked where it stood**:

> **A blow is marked on the unit attacked**: as an attack's blow lands on a unit in sight, a flourish plays on it ([`LOOK.md`](LOOK.md)): a slash across the unit, square to the line the blow came along, where the attacker's range is one, and a streak flying in along that line where its range is longer, however near its target stands; with either, a glint where the blow lands and a few bits thrown out, red as blood. Whoever attacks plays it, whoever is attacked, and a blow that kills plays it as any other, the kill's own flourish coming over it. The play-out waits for the attack's own motion and never for the flourish, which keeps the rules of a unit killed's: it finishes over what plays next, the next blow among it. Only an attack plays it: a unit whose health moves by no attack plays none.

`docs/LOOK.md`, a new paragraph before **A unit killed.**:

> **An attack.** A blow from a unit whose range is one is a slash across the unit attacked: Kenney's slash, about twice as long as a unit's painting is wide, on that painting's middle, lying square to the line from the attacker to the unit and bowed away from the attacker; it stands whole from the blow, grows a little and fades. A blow from a unit of a longer range is a streak in its place, Kenney's trace, flying in along that line from short of the unit and fading as it lands. Both are light, the pale light a building built is lit in, added to what they pass over, and so is the glint that sparks on the painting's middle with either, Kenney's star, under a streak as it lands. A few bits are thrown out with them and fall back: a kill's bits, fewer, smaller and thrown less far, in the same red, drawn over what they pass over and under the light. The flourish is far shorter than a tile entering a border's, its bits lasting half as long again as its light; it plays as strong, stands where that one stands, under a kill's flourish where the blow kills, and is gone once it has played.

`docs/LOOK.md`, **The map's order.**: "the flourishes of a tile entering a border, of a building built and of a unit killed" becomes "the flourishes of a tile entering a border, of a building built, of an attack and of a unit killed".

No new player-facing sentence, no log line.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_, the new paragraph), `docs/LOOK.md` (the new paragraph, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/LByJqBj7VnpH9iWHN7jSQj; its source is `.playwright/attack-flourish/page.src.html`, which opens on the picked set, and `node .playwright/attack-flourish/look.cjs <looks>.json` shoots it at any moment, `?tab=hit|archer|hurt|garrison|kill&t=<ms>&view=close`, `frames.cjs` a sheet of such moments cut about the unit; the page's `markAt` in its `grow` branch, `glintAt`, `pierceAt` and `bitsAt` are the picks, and its frames are the reference). Every length is at the designed speed and follows the Animation speed set; times are counted from the start of the attack, whose lunge, swell and health bar stay as they are: the lunge 150 ms out and 150 back, the swell from 150 to 330 ms, the bar taking the blow at 150.

- **What plays it.** Every attack the map plays whose target's marker it shows, from the moment the target's swell starts, 150 ms. Whoever attacks and whoever is attacked, the blow that kills among them. An attack the map does not play, or whose target it shows no marker for, plays nothing, as it plays no swell.
- **Which mark.** By the attacker's range, read off the unit as the map shows it on the tile the attack is made from: one, the slash; longer, the streak, also where its target stands beside it. Nothing reads the distance between the two.
- **The place and the line.** Everything plays about the middle of the attacked unit's painting, where a kill's flourish plays. The blow's line runs from the middle of the attacker's tile to the middle of the target's, and its angle is the angle of that line on the screen.
- **The slash**: Kenney's `slash_03`, tinted the build's pale light (`LOOK.builtLight`) and added as light. The file is an upright crescent; it is turned by the blow's angle and no more, which lays its length square to the blow and its bow away from the attacker. Its mark is 0.8 of a tile long end to end at rest, and the mark's own middle stands on the painting's middle (the mark takes about 0.61 of the file's height and stands a little right of the file's middle, at about 0.56 of its width: measure it on the file). Over 260 ms, `q` its share: `0.8 + 0.3·easedOut(q)` of that size, at 1.25 of the flourish's strength under a bell rising over its first 0.2, and laid once more at half that, Kenney's slash being thin.
- **The streak**: Kenney's `trace_01`, the same light, added, laid twice at its strength. The file is an upright streak; it is turned to lie along the blow's line, at 1.29 of a tile to the file's side, which makes the streak itself about half a tile long. Over the same 260 ms it starts 0.55 of a tile short of the painting's middle, back along the blow's line, and comes onto it by `easedOut(q / 0.35)`; at 1.25 of the flourish's strength until `q` is 0.35, then fading evenly to nothing at 0.65.
- **The glint**: Kenney's `star_08`, the same light, added, on the painting's middle, turned 0.4. With the slash, over the same 260 ms: `0.6·(0.5 + 0.5·easedOut(q / 0.3))` of a tile wide, at 1.25 of the flourish's strength under a bell rising over its first 0.2. With the streak it plays over the last three quarters of them, `l = (q − 0.25) / 0.75` in `q`'s place, 0.56 in 0.6's.
- **The bits**: 5, the kill's three dirts in turn in the heart's red, by the kill's own rule on other numbers: thrown as far as `0.1 + (0.2 + 0.2·scatter(i+17))·easedOut(t)` where the kill's reach `0.36`, `0.22` wide where the kill's are `0.34`, over 390 ms where the kill's take the flourish's 700; the ways, the lift, the fall, the shrinking, the turn and the strength are the kill's. They play with the slash and with the streak alike, and on a blow that kills.
- **Where it stands.** In the flourishes' group, the bits under the slash or the streak under the glint: over the units, a city's bars and badge, and the yield glyphs. Where the blow kills, the kill's flourish, started 180 ms later, stands over the blow's. No group is added to the map's order.
- **How it lives.** As a unit killed's flourish: nothing waits for it, the map does not move for it, off the screen it plays unseen, whatever the map draws again meanwhile it plays on, and what takes a kill's flourish down takes it down.

Corner cases decided here:

- **A blow that kills** plays the whole of it, bits included, then the kill's flourish with its own bits.
- **A unit of a longer range attacking the unit beside it** strikes with the streak.
- **A unit on a city's tile**: the city's bars and badge stay over the unit, the flourish over them.
- **Attacks in a row**, an enemy phase's among them, each play their own, two on one unit among them.
- **A unit whose health moves by no attack**, hurt or healed, swells as it does and plays none.
- **An attack that declares war** plays war's flourish first, the play-out held, and its blow then plays this one as any.
- **An attack walked to first** is struck from its landing: the line and the range are read there.

Out: the lunge, the swell, the health bar, the log, the attacker's dim, the kill's flourish; a slant that never changes or falls from the attacker's side, the mark drawn across end to end or passing over, three scratches, a cut drawn by code, the attack's red, the heart's red or the attacker's colour for the light, the unit's own shape lit (all on the page, none picked); the glint through a star the game already holds, which is a line of its own on the board; any wait on the flourish.

What the reconcile chose:

- **The bits** and a kill's become one rule, each with numbers of its own: how many, how far, how wide, how long. The kill's numbers stay as they are.
- **The glint** is Kenney's `star_08`, a new file, as picked, beside the `star_06` and `star_01` a claimed tile's edge sparks with; whether one glint serves everywhere is the board's last line, not this one.
- **The light** is the build's own entry, taken as it is under the build's meaning: no colour is added.
- **The flourish's life** goes through a unit killed's as it is, in everything but its length.

**Traps:**

- **The swell is shared**: `bump` (`src/ui/map-motion.ts`) also plays a unit hurt or healed by no attacker, through `bumpedOn`, which plays no flourish. The blow's starts with the swell of an attack's target alone, at the moment the health bar takes the blow, and never where the swell is not played.
- **The attack's group names the tile the attack is made from**, a landing where a step came first; the map stands on the chronicle with the attacker there by the time the group plays, and the attacker's unit, its range with it, is read as the map shows it on that tile.
- **Every flourish is carried over one length** (`flourished`, the flourish's 700 ms): the blow's light lasts 260 and its bits 390. How the shorter lengths are carried is the implementer's; a flourish is carried by a counter that is not awaited, and is completed, never stopped, when taken down.
- **A kill's flourish brings its group over every other killed flourish as it starts** (`showKilledFlourish`, `src/ui/map-flourish.ts`) and a border's stands at a depth over both; the blow's must end under the kill's started by the same blow, 180 ms after it. The page draws the two the other way round for those 80 ms; the Scope's order is the one taken.
- **Strength past whole**: an image's alpha stops at 1, and the slash, the streak and the bits are each laid more than once on the page to pass it. The kill's bits already stand "at the strength two draws make" in one image; the light's two draws add.
- **The page's turns are the canvas's**, clockwise on the screen from the x axis, which are Phaser's rotations: the slash file as released is turned by `atan2` of the blow's line, the streak by that and a quarter turn.
- **The slash's mark stands off its file's middle**: it is placed by its own box, through the image's origin, never by an offset added to its position (`DOGMAS.md`, _Code_, the API's native convention).
- **The files**: `slash_03.png`, `trace_01.png` and `star_08.png` come from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Particles\PNG (Transparent)\` into `public/assets/kenney-particle-pack/`, are loaded where the dirt's and the glints' are (`src/main.ts`), and are named in the pack's record in `public/assets/LICENSES.md`, whose **What** counts and lists the files.
- **`LOOK.builtLight` and `LOOK.heart`** keep their names and their meanings; the blow takes each under the meaning it has.
- **`e2e/killed.spec.ts` holds as written**: it reads the kill's flourish by its name, so the blow's standing inside the swell breaks nothing there, and the blow's is over before the kill's when it waits for no flourish.
- `docs/PHASER.md`, _Layers, Containers and Groups_: a Layer sorts by depth only when a sort is queued. _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the swell and the flourish standing, so it opens on the designed speed under an installed, held clock, as `e2e/killed.spec.ts` does; that spec's opening and its readings of a flourish standing are the ones to share. A mark at the very start of its bell has no strength and is hidden: the proof reads a few frames into the swell.

**Plan:**

1. The three files in the repository, loaded, with their licence record.
2. The kill's bits under one rule that takes its numbers, the kill's test holding as it stands.
3. The blow's shape as pure functions beside the kill's, held by their unit tests: which mark a range wears, whatever the distance; the slash, the streak, the glint under each, and the bits on their numbers.
4. The flourish on the map: its marks in the flourishes' group, played about the attacked unit's painting, blows in a row each their own, under a kill's.
5. The attack's motion starting it with the target's swell, the attacker's range and the blow's line handed to it.
6. The pages' sentences, as the Spec writes them.
7. The proof spec.

Estimated at 250 to 350 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/blow.spec.ts -x`, a new spec. On the designed speed, under a held clock, the player's unit of range one attacking an enemy the blow leaves standing: as the press lands, no flourish standing; a few frames into the swell, the blow's flourish standing over the attacked unit's tile, its slash, its glint and its bits showing and no streak; once the light's length has passed, the slash and the glint gone and the bits still showing; once the bits' length has passed, no flourish standing, the unit standing with its bar at the health the rules leave it, the chronicle the attack's outcome. And the player's unit of a longer range attacking an enemy in its range: a few frames into the swell, the streak showing and no slash.
- CI's on the push, never run locally: `killed`, `attack`, `archer`, `log`, `fog`, `map`, `map-order`, `broken-motion`, `war-declared`, `breath`, `unit-ring`, `city-mode`, `controls`, and every spec that plays an attack or an enemy phase through the press.
