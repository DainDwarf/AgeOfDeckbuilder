# An achievement reached

**Line:** **An achievement reached** — a pinned achievement reached on screen plays its flourish on its row of the ledger while the row closes to its one line under it, nothing waiting for it; with the ledger folded its row comes out of the screen's edge by itself, plays, stays and goes back, the tab then reading the new tally; a ledger at rest stands as it stands today; `e2e/reached.spec.ts` green.

**Spec:** the pages below are the spec once these sentences stand in them. The look was picked on a live page, <https://claude.ai/artifact/LLdLfDQB6WuZWinwMz4kHM>, whose source is `.playwright/achievement-flourish/page.src.html` on this machine (ignored by git, throwaway): where a measure below and the page disagree, the measure below is the one picked.

[`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), _The pinned achievements_, first paragraph. The sentence "Once an achievement is reached its row reads the check mark and the name alone, fainter, as tall as that one line, and the rows under it close up." gains its pointer: "Once an achievement is reached its row reads the check mark and the name alone, fainter, as tall as that one line, and the rows under it close up; reached on screen, it comes to that under a flourish (_Motion_)."

Same section, the tab's paragraph, after "A left click on the folded tab brings the ledger back.": "Either click changes the ledger at once. An achievement reached while the ledger is folded brings its row out by itself (_Motion_)."

[`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), _Motion_, two paragraphs after **A tile entering a border is lit** and before **A flourish never slows the turn**:

> **An achievement reached lights its row**: as an achievement whose technology the campaign pins is reached, a flourish plays on its row of the ledger ([`LOOK.md`](LOOK.md)), and the row comes to its reached reading under it: the check mark lands before the name, the count reads its need, the goal and the count fade as the row closes to its one line, the rows under it closing up with it, and the name turns fainter once the flourish has ended. It keeps the rules of a yield's rise: nothing waits for it, a press acts at once and the end of turn goes on, the ledger does not scroll for it, and on a row scrolled out of the ledger it plays unseen. Each achievement reached plays on its own row, two reached together as one alone. A play-out let go of leaves the row at rest, its flourish gone, and so does the ledger folded under it.
>
> **A folded ledger shows the row reached**: with the ledger folded, the row of an achievement reached comes out of the screen's edge by itself, on a panel of its own no taller than the tab asks, the tab on its outer edge as on the ledger unfolded, the folded tab giving way to it. The flourish plays on it once it stands; it stays a moment after the row has come to rest, then goes back into the edge, the folded tab standing again and reading the new tally. Achievements reached together, or one reached while another's row is out, stand on that one panel, one under the other in the ledger's order, and it goes back a moment after the last has come to rest. It is see-through ([`PRESSES.md`](PRESSES.md)): it reacts to no press and raises no tooltip, and a press over it lands on what stands under it. Its coming, its stay and its going keep their pace whatever the Animation speed; the flourish between them plays at the speed set.

[`docs/PRESSES.md`](../../docs/PRESSES.md), _The presses_, second paragraph: "A tooltip, a refusal's note, the line naming what a card is aimed at and the frame a mode draws around the map are see-through" becomes "A tooltip, a refusal's note, the line naming what a card is aimed at, the frame a mode draws around the map and the row a folded ledger brings out by itself are see-through".

[`docs/INTERFACE.md`](../../docs/INTERFACE.md), the Graphics paragraph, Animation speed's sentence: "as do a mark of the selection breathing, a change of screen (_From one screen to the next_) and city mode's coming in and going ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md))" becomes "as do a mark of the selection breathing, a change of screen (_From one screen to the next_), city mode's coming in and going and a folded ledger's row coming out and going back ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md))".

[`docs/LOOK.md`](../../docs/LOOK.md), _The chrome_, a paragraph after **The log**'s:

> **An achievement reached.** Its row is lit as a tile entering a border is, in influence's gold: a line of light runs along the row's top and along its foot, both from the screen's edge, and closes on the middle of its far end; the whole row glows and fades under it; glints spark along the two edges behind the line, Kenney's stars; and the check mark is stamped, landing from larger than it stands, a ring of light opening round it over a flash, Kenney's flare. It is the tile's flourish on another shape: its light rises, runs and fades as the tile's does, as long and as strong. All of it is light added to what it passes over, and gone once it has played.

No player-facing text is added: the row's words are the ones it reads today.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`, `docs/PRESSES.md`, `docs/INTERFACE.md`. Outside `docs/`: `public/assets/LICENSES.md`, whose Kenney entry reads three textures once the flare is in the store.

**Scope:**

In, the row's change, at the designed speed, from the `reached` change:

- The flourish lasts as the tile's does and plays as strong: one length, one strength, read by both.
- **The row lit**: the row's box filled with the gold, laid and added as light in the tile's own shares, on the tile's bell.
- **The line**: two paths from the screen's edge, one along the row's top and one along its foot, each turning down or up the row's far end to meet at its middle; drawn out and faded on the tile's line timing; a core about 1.8 units wide over a glow about 4 wide, blurred, at 0.45 of the core's strength.
- **The glints**: 8, four to a path, set evenly along each from the screen's edge, each playing over half the flourish from later the farther along it stands, on the tile's glint rise; the two stars two by two; about 31 to 46 units wide by the tile's fixed scatter; turned by it as the tile's are.
- **The stamp**: the check mark lands from 2.4 times its size to its size over the first 220 ms, eased out; a ring of the gold opens round it from a radius of about 5 units to about 29 over the first 0.7 of the flourish, about 1.8 wide, fading faster than it opens; under it the flare, about 46 units wide at its fullest, rising over the first 0.15 of the flourish and gone by half of it, at 0.8 of the flourish's strength.
- **The gold** is `LOOK.influence`.
- **The row closes while the flourish plays**: from the reach, over 300 ms, eased in and out, the row's height going from its full height to its name line's, the rows under it and the ledger's foot following; the goal and the count are cut to the row's box and are gone by 0.6 of the closing; the flourish's box is the row's as it closes.
- **The check mark and the name's step right** come in over 150 ms from the reach, eased out.
- **The count reads its need over its need** from the reach until it has faded; a need of one reads no count, as today.
- **The name stays in the unreached ink until the flourish has ended**, then turns to the reached ink over 300 ms. The row is at rest then, 1000 ms after the reach.
- All of the above plays at the Animation speed set.

In, the folded ledger:

- The panel is as tall as a panel a tab stands on is at the least for one row, the row in its middle with no rule over it; with several rows it is as tall as they stand, a rule between two. The unfolded tab's look stands on its outer end; it is drawn, dead and see-through with the rest.
- It slides out of the screen's edge over the length whatever rises out of nothing takes, eased out, and back over the length whatever goes takes, eased in; the folded tab fades out as it comes and in as it goes, reading the new tally when it stands again. It stays 800 ms after the last row has come to rest. The slide and the stay run at the wall clock; the row's flourish starts once the panel stands whole.
- See-through: no press, no hover, no tooltip, no wheel lands on it; a click where the folded tab stood lands on the map while the panel is out. Decided.

Corner cases decided here:

- An achievement whose technology is not pinned has no row: nothing plays.
- The capstone's row never plays.
- A chronicle opened with achievements already reached stands at rest: only the change plays.
- The victory's achievement plays as any other, under the ending screen rising over it.
- A play-out let go of takes every row's flourish down and the panel out by itself with it: rows at rest, the folded tab reading the tally. A flourish still playing when the next command starts plays on.
- The player folding the ledger while a row's flourish plays takes it down, the row at rest; no panel comes out for it.
- A change of window takes them down as well, at rest.
- A second reach while a panel is out joins it: its row stands under or over the first in the ledger's order, and the stay counts from the last row at rest.
- The flourish's marks over the row are cut by nothing: a glint may reach past its row and past the ledger's edge. While its row stands wholly out of the ledger's frame, nothing of it is drawn.
- The names a goal reads stop reacting at the reach, as today.

Out: the count ticking before the reach; a fold that slides on the player's own click (a line of its own if ever wanted); the log's tab and the log; the tab lit and the tally rolling, the whole ledger unfolding, the sweep, the scatter and the flash, all shown on the page and not picked.

What the reconcile chose:

1. The tile's flourish and the row's become one: the rise, the line's timing, the glints' timing, the length and the strength are shared, so a retune of one retunes both; the shape it runs along and how many glints it throws are what each names. The tile's flourish plays exactly as it does today.
2. The flare, `flare_01`, comes into the store beside the two stars, from the same pack.
3. The panel's coming and going take the standing lengths and the wall clock; the slide itself is meant, where the rest of the chrome fades.
4. The panel joins the see-through things and goes by its own time, never at a press.
5. The player's fold stays at once.
6. A play-out let go of takes the row's flourish down as it takes the tile's.

**Traps:**

- The ledger is a part with a `render` and no `play`: the play-out's loop renders it on every settling stage, the `reached` one included, which is what jumps the row today. Whatever plays the reach must hand the loop nothing to wait on, and a render arriving while a row plays must not snap it to rest; a render after a take-down must.
- `reached` stages come one per achievement, each carrying the chronicle after it; the victory's comes after `ended`.
- The rows stand in a scrolling panel masked to its frame (`src/ui/panel.ts`, and `docs/PHASER.md` on masks); the row's height feeds its held box and the panel's scrolled extent, both of which follow the closing.
- The fold tab is shared with the log (`src/ui/fold-tab.ts`): what the ledger asks of it must leave the log's as it is.
- The Animation speed is the scenes' tweens' time scale; a motion kept at the wall clock goes through `atWallClock` (`src/ui/animation-speed.ts`), and the lengths out of nothing and into nothing stand there.
- `jumpToEnd` in `src/ui/chronicle-scene.ts` is where a play-out is let go of and where the tile's flourishes are taken down; it returns early when no play-out runs, so a change of window with a flourish outliving its play-out needs its own take-down.
- The flare is `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Particles\PNG (Transparent)\flare_01.png`, the folder the two stars came from (the store's `star_06.png` is byte for byte that folder's). The Credits read `LICENSES.md` (`src/ui/credits.test.ts`, `e2e/credits.spec.ts`): the credit line itself does not change.
- A unit of the design space is a pixel on a 1920 window; the measures above are in units.
- A spec that catches the screen inside a motion opens on the designed speed and holds the page's clock (`onDesignedSpeed`, `heldClock`, `clockAhead` in `e2e/chronicle-screen.ts`); it asserts no pixel, no frame count and no coordinate, and reads every number from the rules and from the constants the code exports. `e2e/claim.spec.ts` is the pattern for a flourish read on screen.
- Phaser is read, never remembered: `node_modules/phaser/skills/` and `docs/PHASER.md`.

**Plan:**

1. The flourish's timing made no longer the border's alone, in `src/ui/`: the shared length, strength and timing shapes stand where both read them, `border-flourish.ts` reading them with nothing of its play changed; its Vitest file still green as it is.
2. The row's flourish as pure functions beside it, with their Vitest file: the paths along a box, the glints along them, the stamp, the row's change at a moment (its height, what has faded, the inks), all at a share of the flourish.
3. The flare in `public/assets/kenney-particle-pack/`, loaded with the stars; `public/assets/LICENSES.md` reading three.
4. The row's marks and the play of a reach on the unfolded ledger, in `src/ui/pinned-achievement.ts` and what it needs of the scene: the ledger at rest standing as before, the reach played, nothing waited on, the take-down on a play-out let go of, on a fold and on a change of window.
5. The folded ledger's panel: out, the flourish, the stay, back, see-through, the folded tab giving way and returning with the tally; several rows on one panel.
6. `e2e/reached.spec.ts` and the helpers it needs in `e2e/chronicle-screen.ts`.
7. The docs sentences above.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/reached.spec.ts -x`, the spec this line adds: a chronicle built through the rules one play from a pinned achievement, the play made on screen; unfolded, the row plays its flourish in the gold while it closes, a press acting meanwhile, and ends at rest as a ledger opened on that chronicle stands; folded, the row's panel comes out, a press over it lands on the map, and it goes back with the tab reading the tally the rules give; at another speed the flourish's length follows and the panel's coming and going do not. CI's on the push: `e2e/pin.spec.ts`, `e2e/log.spec.ts`, `e2e/claim.spec.ts`, `e2e/map-order.spec.ts`, `e2e/credits.spec.ts`. Then the visual check.

Size: about 500 lines changed, around half an hour of implementer time.
