# War declared

**Line:** **War declared** — as the player declares war, however it is declared, a banner as the turn's lands reading `War declared` with the Hostile glyph stamped over it, the same glyph is stamped on each of the neutral's in sight, and the play-out holds for the whole of it; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees the banner stand over a unit that has not yet moved, a stamp stand on one of theirs in sight, and the unit land only once the banner has gone.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_. A new paragraph, after **The turn's banner announces the turn**:

> **War declared is announced**: as the player declares war, however it is declared, a banner as the turn's lands in its place reading that war is declared, the Hostile glyph stamped over it, and the same glyph is stamped on the map over each unit of the neutral's in sight and over its city where the map draws it, those nearer the press first ([`LOOK.md`](LOOK.md)). It is a moment a chronicle meets once: the play-out holds for the whole of it, at the speed set, so the unit that declared moves or strikes only once it has played, and after an answer that declares war the hand is live only then. The map does not move for it: off the screen a stamp plays unseen, and with nothing of the neutral's to stamp the banner plays alone. A turn's banner still standing gives way to it. It is see-through as the turn's banner is, and a play-out let go of takes it down. Only the declaration plays it: a chronicle opened on a hostile neutral plays none.

`docs/CHRONICLE-SCREEN.md`, _The war warning_. "the press gone through lands as it would have" becomes:

> the press gone through declares war, which is announced (_Motion_), and lands as it would have.

`docs/LOOK.md`, _The chrome_. A new paragraph, after **The turn's banner**:

> **War declared.** Its banner is the turn's, the Hostile glyph stamped over its top edge as an achievement's check mark is stamped: landing from larger than it stands, a ring of light opening round it over a flash, Kenney's flare. The glyph reads pale over the glyphs' dark outline, stays while the banner stays and fades with it. On the map the same stamp plays over each thing marked, the glyph in the light's own colour and fading as its stamp ends; a stamp starts later the farther it stands from the press, and the last has ended before the banner has gone. The light is the red the log's ring wears round an enemy, added to what it passes over, and gone once it has played.

One new player-facing sentence, a text entry of its own: `War declared`. The warning's title, `Declare War`, is another entry and stays.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_, _The war warning_), `docs/LOOK.md` (_The chrome_).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/BwFZ9QaDwe16igcaemuxxR, source and shots in `.playwright/war-flourish/`; the page opens on the picked set, and its frame at any moment is `?tab=step|attack|answer&t=<ms>`):

- **When.** Whenever the `relations` change is raised: a step gone through at the warning, an attack gone through at the warning, the grievance's answer that declares war, and anything else that raises it. The flourish starts ahead of whatever the declaration is followed by: ahead of the walk on a step, ahead of the lunge on an attack, as the answer's play-out reaches the change. On an attack the unit first walks into range for, the walk plays, then the flourish, then the lunge.
- **The banner** is the turn's as it shipped: the larger ribbon, its centre in the middle of the screen's width and a quarter of its height down, landing in 220 ms from 1.12 times its size, staying 600 ms, fading in 350 ms; 1170 ms in all at the designed speed. It reads `War declared`.
- **The glyph over the banner.** The Hostile glyph, 64 across at rest, its middle 68 above the banner's middle (30 above the ribbon's top edge), in the pale ink words read in on the charcoal, over the glyphs' dark outline. It starts 120 ms after the banner starts and plays the check mark's stamp: it lands from 2.4 times its size in 220 ms, coming from see-through over its first 60 ms; a ring of light opens round it from a radius of 32 to 90 over 490 ms, 3 wide, fading as the check mark's ring fades; a flare 205 across at its widest flashes under it over 350 ms, as strong as the check mark's. The glyph stays while the banner stays and fades with it. It does not take the banner's own landing scale.
- **The stamps on the map.** One over each unit of the neutral's on a tile in sight as the declaration lands, and one over their city where the map draws it, in sight or remembered under the fog; one alone where a unit stands on the city. Each stands on its tile's middle raised by 0.04 of a tile's width, and plays the check mark's stamp over 700 ms, its sizes in tile widths: the glyph 0.6 wide at rest, landing from 2.4 times that in 220 ms, coming from see-through over its first 56 ms, fading evenly over its last 210 ms; the ring opening from a radius of 0.14 to 0.80 over 490 ms, 0.034 wide; the flare 1.5 wide at its widest. The glyph is in the light's red over the glyphs' dark outline.
- **Their order.** A stamp starts 35 ms later for each tile's width of straight distance between its tile's middle and the press's, 245 ms later at most: the last ends 945 ms after the declaration, inside the banner's 1170. The press's tile is the tile stepped onto or the tile attacked; an answer has none, and its stamps go outward from the player's city.
- **The light** is the red the log's ring wears round an enemy (`#e8564a`), at the flourishes' strength (0.8), added to what it passes over: the two rings, the two flares, the map's glyphs.
- **The hold.** The play-out holds for the whole flourish, 1170 ms at the designed speed, and nothing that follows the declaration starts before: the walk, the lunge, the screen standing live again after an answer. The hand and End turn are dead through it, as through any play-out, and a command is refused.
- **The speed.** All of it follows the Animation speed set: at the fastest the hold is 293 ms and the last stamp ends 236 ms in.
- It is see-through: the banner, its glyph and the stamps take no press and raise no tooltip.
- The map does not move for it. A stamp on a tile off the screen plays unseen, and with nothing of theirs marked the banner and its glyph play alone. Measured on the page's three chronicles: on the answer's nothing of theirs is in sight; on the attack's two of their four units are and their city is not.
- Nothing lands in the log for the declaration, as today.

Corner cases decided here:

- **A turn's banner still standing** as war is declared is taken down as war's lands. One banner stands at a time. War's never outlives its own play-out, so no turn's banner lands over it.
- **The grievance's answer.** The deal's window is down before the play-out starts, so the flourish plays over the bare screen; the answer's other cases, a camp or a raid, raise no `relations` change and play none.
- **A play-out let go of**, by a change of the browser window's shape or by an abandon, takes the banner, its glyph and the stamps down with the map's other flourishes and releases the hold: the screen stands at once on what the play-out leaves, the unit landed.
- **A window the player opens** during the hold (the menu, a pile's browse) takes nothing down: the flourish finishes under the scrim, as the map's flourishes do today.
- **What is marked is read once**, as the declaration lands. A unit of theirs that comes into sight during the flourish gets no stamp.
- **A neutral already hostile, or a chronicle with no neutral**, raises no `relations` change and plays nothing; a chronicle opened, continued or resumed on a hostile neutral plays nothing.

Out: any standing reading of hostile on the map once the moment has passed (named at intake, not taken up; it is the user's to order); the warning's window and its words; a line in the log; the screen's edge reddening, their border flaring and sparks at the press, which were on the page and not picked.

What the reconcile chose:

- **The banner**: the two become one. The turn's banner and war's are one banner, handed what it reads and whether a glyph is stamped over it; the later taking the earlier's place is that banner's own rule.
- **The stamp**, over the banner and on the map, goes through the achievement's check mark's stamp as it is: the same landing, the same ring opening and fading, the same flash. Two differences are meant and are what the stamp takes: on the map it starts late by its distance from the press, and its glyph fades at its end where the check mark stays. Its sizes are each place's own.
- **The red** stays apart from the faction's own colour a claimed tile's flourish wears (`#b4453c` for the enemies): it is the log's ring's red for an enemy, a standing colour, brighter, picked because the darker reads dim as light.
- **On the map**, the stamps stand where the map's flourishes stand in its order, and are taken down by what takes those down.
- **The hold** stays apart from the turn's banner's: the turn's makes only a window the turn opens wait, war's makes everything after the declaration wait. That difference is what the play-out's hold takes.
- **The words** have no standing likeness: a new text entry.

**Traps:**

- `docs/PHASER.md`, _Time and tweens_: the banner's stay and each stamp's late start run on the tween manager's time, never the scene's clock; `killTweensOf` and a scene's shutdown end a tween silently, so a hold waiting on a flourish taken down waits for ever unless the take-down releases it, as the turn's banner's does.
- `docs/PHASER.md`, _Layers, Containers and Groups_, for the glyph over the banner; _Under a Playwright spec_: paint order is invisible to Playwright, and a position read before the next drawn frame is the old one.
- **The attack's lunge is played at the `attack` group's cue**, and the `relations` change is the first stage that group holds: by the time the walk reaches the change, the lunge has played and the map has marked the change as covered. War declared by an attack is therefore known at the group's cue, from the group holding a `relations` change, and the hold comes ahead of that group's motion.
- **A play-out awaits together every motion the parts hand it for one stage** (`playStages`, `src/ui/chronicle-scene.ts`). A flourish handed as a motion of the stage the lunge or the walk is handed for plays under it and holds nothing ahead of it.
- **The turn's banner's hold is of another kind**: its promise is gathered and awaited only ahead of a stage on which a part raises a window. War's is awaited ahead of whatever follows the declaration, and a declaration that ends its play-out, the answer's, is still held to the flourish's end before the screen stands live.
- **A move's path is read ahead of the declaration** (`readOn`, `src/ui/map-motion.ts`): the map tells a `relations` change handed just ahead of a `move` in the same group, and reads the path on the chronicle before it. The map must still be handed the `relations` change and then the `move`, in that order, with nothing between.
- The map's part answers nothing for a `relations` change today, which is the scene's word to render it: the screen stands on the hostile chronicle, the unit not yet moved, for the whole hold.
- The deal's window is wiped at the answer's press, before the play-out starts, with no going of its own to wait for.
- A play-out let go of drops its motions and does not stop them (`jumpToEnd`); the map's flourishes are completed, not stopped, when taken down. What a stamp or the banner chains after itself must not run over the screen that stands.
- The Hostile glyph is read today in a card's text ink with no outline (`src/ui/glyphs.ts`); both stamps wear another ink over the outline, and the larger one lands at 2.4 times 64 across.
- The flare is the file the check mark's stamp already draws; no new file comes into the repository.
- The stamp's shape over time is shared with the ledger's row, whose sizes are the ledger's units: only the curves are shared.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof spec catches the banner standing, so it opens on the designed one under an installed, held clock, as `e2e/turn-banner.spec.ts` does.
- Every spec that declares war meets what follows 293 ms later on the fastest speed: `e2e/neutral.spec.ts`, `e2e/grievance.spec.ts`, `e2e/fog.spec.ts` and the helpers of `e2e/chronicle-screen.ts` they go through. A wait by a span of time, where one exists, becomes a wait for the state.

**Plan:**

1. One banner: the turn's banner handed what it reads and whether a glyph is stamped over it, the turn's own use unchanged and `e2e/turn-banner.spec.ts` still true. The new text entry.
2. The stamp's shape over time as a pure function with its test, through the check mark's curves, taking a late start and whether its glyph fades at its end.
3. The glyph stamped over the banner, in the red and the pale ink, see-through, taken down with the banner.
4. The stamps on the map: what is marked read as the declaration lands, each stamp at its place and its late start, standing where the map's flourishes stand, taken down with them.
5. The hold: the flourish started ahead of whatever follows a declaration, the walk, the lunge and the screen standing live, and released as it ends or is taken down; a turn's banner standing gives way.
6. The pages' sentences, as the Spec writes them.
7. The proof spec, and whatever wait in `e2e/` counted on a declaration costing no time.

Estimated at 450 to 600 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/war-declared.spec.ts -x`, a new spec. On the designed speed, under a held clock: a step onto the neutral's land gone through at the warning shows the banner standing reading `War declared`, the neutral hostile, the unit still drawn on the tile it left and a stamp standing on a unit of theirs in sight; once the banner's length has passed the banner and the stamps are gone and the unit stands on the tile pressed. The grievance's answer that declares war shows the banner standing with the hand dead, and the hand live once its length has passed. A chronicle opened on a hostile neutral shows no banner.
- CI's on the push, never run locally: `neutral`, `grievance`, `fog`, `turn-banner`, `attack`, `move`, `embark`, `log`, `deal`, `reached`, `window`, `resume`, `continue`.
