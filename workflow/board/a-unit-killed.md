# A unit killed

**Line:** **A unit killed** — a unit killed in sight wears its health bar empty from the blow that kills it, a unit at full health coming to wear one, then fades where it stands where it shrinks today, and as it fades a flourish plays where it stood, a skull stamped as war's glyph is stamped on a unit, smoke rising and bits thrown out in the heart's red, whoever is killed and whoever killed it, the play-out waiting for the fade alone; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees an attack that kills show the unit attacked whole with its bar empty and no flourish, then partly faded at its full size under the skull larger than at rest, then gone with the play-out ended and the flourish still standing, then no flourish, and a unit killed at full health wear an empty bar at the blow.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_, a new paragraph after **The city settled is stamped onto its tile**:

> **A unit killed is marked where it stood**: a unit killed in sight takes the blow as any unit attacked does, its health bar emptied as the blow lands, a unit at its full health coming to wear an empty one then; it fades where it stands, and as it fades a flourish plays where it stood: a skull stamped over the place, smoke rising off it and bits thrown out, red as blood ([`LOOK.md`](LOOK.md)). Whoever is killed plays it, whoever killed it, and a unit killed by no attack plays it the same, its bar emptied as it starts to fade. The play-out waits for the fade, as for any change, and never for the flourish, which keeps the rules of a tile entering a border's but holds no selection's rim: it finishes over what plays next, a unit coming onto the tile among it, and over the fog where the fog comes back over the tile. A unit killed out of sight plays nothing.

`docs/LOOK.md`, a new paragraph after **The city settled.**:

> **A unit killed.** The skull a health bar wears under an attack that would kill is stamped where the unit stood, as war's glyph is stamped on a unit, with no ring and no flash round it: as wide as a unit's painting and on that painting's middle, white over the glyphs' dark outline, landing from larger than it stands and fading as the flourish ends. Under it smoke rises off the place, a build's dust in its puffs and its earth pale, held close and rising where a build's spreads low and wide; and bits are thrown out all round and fall back, Kenney's dirt, in the red of a health bar's heart whoever is killed. None of it is light: it is drawn over what it passes over, the skull over the bits and the bits over the smoke. The flourish lasts as long as a tile entering a border's and plays as strong, stands where that one stands, and is gone once it has played.

`docs/LOOK.md`, **A unit's health bar.**, a new sentence after "A unit at its full health wears neither.":

> A unit killed wears the bar empty from the blow that kills it until it has gone, all of it the grey of health lost and the heart at its foot, and a unit killed at its full health comes to wear it so at the blow.

`docs/LOOK.md`, **The map's order.**: "the flourishes of a tile entering a border and of a building built" becomes "the flourishes of a tile entering a border, of a building built and of a unit killed".

No new player-facing sentence, no log line.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_, the new paragraph), `docs/LOOK.md` (the new paragraph, the health bar's sentence, the map's order).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/PCXcEDjJYGoKr5HSZ7eWu7; its source is `.playwright/killed-flourish/page.src.html`, and `node .playwright/killed-flourish/look.cjs <looks>.json` shoots its frame at any moment, `?tab=kill|archer|lost|garrison&t=<ms>&view=close`; the page opens on the picked set but for one pick, the bare unit's bar, `&bare=shown`). Every length is at the designed speed and follows the Animation speed set; times are counted from the start of the attack, whose lunge and bump stay as they are: the lunge 150 ms out and 150 back, the bump from 150 to 330 ms.

- **What plays it.** Every unit killed whose marker the map shows: the target of an attack that kills, and a unit killed by no attack. Whoever it belongs to and whoever killed it. A kill the map shows no marker for plays nothing, as today.
- **The bar.** As the bump starts (150 ms), where a blow that does not kill sets the bar's fill, the killed unit's bar is set empty at once: the whole bar the grey of health lost, the heart at its foot, never the skull. A unit that wore no bar, killed at its full health, wears that empty bar from the same moment, standing at once and not faded in as a first wound's bar is. The bar is darkened with its unit as any bar is.
- **The leaving.** From 330 ms the unit's whole marker fades to nothing where it stands over 200 ms, eased as the shrink is, at its full size: painting, halo, canoe, badge, sign and bar. It replaces the shrink. The play-out goes on at 530 ms, as today.
- **The flourish** starts as the fade starts, 330 ms, lasts the flourish's length, 700 ms, and plays at the flourish's strength; nothing waits for it. Three parts, about the middle of the unit's painting (8 map units under its tile's middle), none of them added as light:
  - **The skull**: the `killed` glyph, 0.45 of a tile wide, on the painting's middle, in the skull's white over the glyphs' dark outline. It lands as war's glyph lands on the map, from 2.4 times its size over 220 ms, comes in over 56 ms and fades over the flourish's last 210 ms, at full strength between.
  - **The smoke**: 7 puffs, the build's dust's four files in turn, in the dust's earth pale. Each leaves the middle by a way `2π(i + 0.6·scatter(i+70))/7`, as far as `0.05 + (0.2 + 0.08·scatter(i+9))·easedOut(t)` tile widths, flattened by 0.6 up and down, the whole rising `0.26·t`; `(0.3 + 0.3·easedOut(t))·(0.8 + 0.4·scatter(i+31))` wide; at 0.9 of the flourish's strength under a bell rising over its first 0.15; turned `6·scatter(i) + 0.7·t`.
  - **The bits**: 9, Kenney's `dirt_01`, `dirt_02` and `dirt_03` in turn, in the heart's red (`LOOK.heart`) whoever is killed. Each by a way `2π(i + 0.7·scatter(i+40))/9`, as far as `0.1 + (0.36 + 0.2·scatter(i+17))·easedOut(t)`, flattened by 0.7, lifted `0.12·sin(πt)` and fallen `0.16·t²`; `0.34·(0.7 + 0.6·scatter(i+3))·(1 − 0.4·t)` wide; turned `6·scatter(i+8) + 2·t`; each drawn twice at 1.25 of the flourish's strength under a bell rising over its first 0.1, capped at whole, Kenney's dirt being thin (once at the strength two such draws make reads the same).
  - `t` is the share of the flourish played, `scatter` and `easedOut` the flourishes' own, lengths in tile widths. The page's `PLAY.smoke`, `PLAY.shards` and `PLAY.skull` are these, and its frames are the reference.
- **Where it stands.** In the flourishes' group, the smoke under the bits under the skull: over the units, a city's bars and badge, and the yield glyphs. No group is added to the map's order.
- **How it lives.** As a building built's flourish: the map does not move for it, off the screen it plays unseen, whatever the map draws again meanwhile it plays on, the fog covering its tile among it, and what takes a build's flourish down takes it down. It holds no selection's rim and selects nothing.

Corner cases decided here:

- **A unit killed by no attack** has no bump: its bar is set empty, or comes empty, as the fade starts, and the flourish starts with the fade.
- **A unit killed at full health** in one blow wears the empty bar through the bump and the fade.
- **A unit on a city's tile**: the city's bars and badge stay over the unit and its bar, the flourish over them.
- **A unit on a camp, a site or a feature**: the tile's marks stay as they are under the flourish.
- **An embarked unit** fades with its canoe; the skull stands on its painting's middle as on any unit's.
- **Kills in a row** each play their own flourish, two on one tile among them, the later over the earlier.
- **A unit walking onto the tile** while the flourish plays is drawn under it.
- **A play-out taken down before the fade** plays neither the fade nor the flourish, as it plays no shrink today; the map draws what the kill leaves.
- **The fog** coming back over the tiles the killed unit alone saw is drawn as the play-out goes on, as today, the flourish playing on over it.

Out: the lunge, the bump, a blow that does not kill, the log, the attacker's dim; a slash at the blow, which is the next line's, **An attack**; the unit's own shape lit, a ring of light, the unit tipping over or lifting off, a dark smoke, a red per faction, the skull landing with the blow (all on the page, none picked); the skull at the bar's foot once the blow has landed; any wait on the flourish.

What the reconcile chose:

- **The skull's stamp** goes through war's stamp on the map as it is in its landing, its coming in and its fade. What differs is meant and is what the shared stamp takes: the glyph, its width (0.45 of a tile against 0.6), its place (the painting's middle against a little over the tile's), its paint (the skull's white over the outline, not added, against the light's red added), and no ring and no flare.
- **The smoke** shares a build's dust's puffs, colour and strength and stays apart in its motion, which is meant: a build's dust is 8 puffs thrown low and wide from the foot, out to 0.62 of a tile and rising 0.07; the kill's is 7 held within 0.33 and rising 0.26.
- **The bits** have no standing likeness: three new files, in a colour the look already names.
- **The fade** keeps the shrink's 200 ms and its ease, so the play-out goes on when it does today; the 250 ms a badge or a bar fades out by is not taken.
- **The bar set empty** goes through what sets a hurt unit's bar at a blow, the unit read at no health; a bar standing at once where none was worn is the kill's own, a first wound's fading in.
- **The flourish's life** goes through a building built's as it is.

**Traps:**

- **A killed unit is not in the chronicle the blow leaves** (`healthTaken`, `src/ui/map-motion.ts`, answers nothing for it and keeps the bar it wore): the empty bar is painted from the unit as the map still shows it, its health read as none, and the bar's painting reads a `HealthBar` whose `kills` sets the skull at the foot, which the pick refuses.
- **Markers are pooled and painted again by every render** (`src/ui/map.ts`, `src/ui/map-marks.ts`): today's shrink leaves a marker at no size and a render gives it back whole; a fade leaves it at no strength instead. Check that a marker handed out again, after the fade or after a play-out taken down in the middle of it, stands at full strength, and its bar with it (`asUnitHealthBar` sets its bar's strength and its visibility).
- **The shrink is shared**: `shrink` also takes off the marks a tile's change removes; only the two kills' use of it goes.
- **`bumped` leaves without the shrink where its flight was taken down**, and `killedOn` touches down after its own: the flourish starts from the same place the fade does, and never where the fade is not played.
- **A flourish is carried by a counter that is not awaited, and is completed, never stopped, when taken down** (the comment in `flourished`); one started late is drawn at its first frame at once. The kill's starts with the fade, so with no delay.
- **The flourishes' group is the top of the map's order** and its marks are pooled; war's stamps (`src/ui/war-stamps.ts`) keep one tween for all of theirs and take the last down at each new declaration, which the kill's must not copy: kills in a row each play on.
- **The files**: `dirt_01.png`, `dirt_02.png` and `dirt_03.png` come from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Particles\PNG (Transparent)\` into `public/assets/kenney-particle-pack/`, are loaded where the dust's and the glints' are (`src/main.ts`), and are named in the pack's record in `public/assets/LICENSES.md`, whose **What** counts and lists the files.
- **`LOOK.heart`** is named for the heart at a health bar's foot; the bits take it under that meaning, and no colour is added.
- `docs/PHASER.md`, _Time and tweens_: `killTweensOf` destroys a tween where it stands. _Under a Playwright spec_: paint order is invisible, and a position read before the next drawn frame is the old one.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof catches the bump, the fade and the flourish standing, so it opens on the designed speed under an installed, held clock, as `e2e/built.spec.ts` and `e2e/settled.spec.ts` do; their readings of a flourish standing are the ones to share.
- An enemy's attack is played in the enemy phase by the same door as the player's; a spec that counts a killed unit gone by a span of time, where one exists, waits for the state.

**Plan:**

1. The three files in the store, loaded, with their licence record.
2. The flourish's shape as pure functions beside the build's and war's, held by their unit tests: the skull through war's stamp, the smoke, the bits.
3. The flourish on the map: its marks in the flourishes' group, played where a unit stood, kills in a row each their own.
4. The kill's motion: the bar set empty at the blow, the fade in the shrink's place with the flourish started from it, for an attack's kill and for a kill by no attack.
5. The pages' sentences, as the Spec writes them.
6. The proof spec.

Estimated at 250 to 350 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/killed.spec.ts -x`, a new spec. On the designed speed, under a held clock, the player's unit attacking an enemy's hurt unit the blow kills: inside the bump, the unit attacked standing whole, its bar empty, no flourish standing; partway through the fade, the unit's marker at its full size and neither whole nor gone, the play-out not ended, the kill's flourish standing over its tile, its skull larger than at rest; once the fade's length has passed, the unit gone, the chronicle the attack's outcome, the flourish still standing, its skull at rest; once the flourish's length has passed, no flourish standing. And an attack that kills a unit at its full health: inside the bump, that unit wearing an empty bar.
- CI's on the push, never run locally: `attack`, `bad-air`, `log`, `fog`, `map`, `map-order`, `broken-motion`, `built`, `settled`, `claim`, `war-declared`, `controls`, and every spec that plays an attack or an enemy phase through the press.
