# The capstone's standing effect

**Line:** **The capstone's standing effect** — from its landing on, the capstone's row of the ledger reads as an achievement's row does, its count over its need, what passes it and what it lays on every turn, and a red glow stands inside its edges, still; with the ledger folded a wider red glow stands round the tab instead, breathing; before the landing the row and the tab stand as today; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees a chronicle whose capstone has not landed stand the row on its one line with the word and no glow, open or folded, then one whose capstone has landed stand the row reading its count, what passes it and what it lays on every turn with its glow standing and none round the tab, a name in the row showing its small card on the rest and a left click on the row raising the capstone's window, then, the ledger folded, the glow standing round the tab.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _The pinned achievements_' paragraph on the **ledger**: the two sentences "The capstone's row reads the capstone's name and, at the right end of its line, where an achievement's count stands, the word naming it the capstone; it is as tall as that one line, and never fainter. It is lighter under the pointer, as an answer is, and a click on it, left or right, raises the capstone's window, as a click on a pile opens its browse; the pointer resting on it raises nothing." become:

> Until the capstone has landed its row reads the capstone's name and, at the right end of its line, where an achievement's count stands, the word naming it the capstone, as tall as that one line. From its landing on it reads as an achievement's row does: in the word's place the capstone's count over its need, which a need of one does not read, and under the name what passes it, then, where the capstone lays something on every turn from its landing on, what that is, each wrapped onto as many lines as it takes, the row as tall as they stand; and it glows ([`LOOK.md`](LOOK.md)). It is never fainter. It is lighter under the pointer, as an answer is, and a click on it, left or right, raises the capstone's window, as a click on a pile opens its browse; a name in what it reads reacts to the rest and the right click as on a card, and off a name the pointer resting on it raises nothing.

`docs/CHRONICLE-SCREEN.md`, the paragraph on the **tab**, after "An achievement reached while the ledger is folded brings its row out by itself (_Motion_).":

> From the capstone's landing on the folded tab glows in the row's stead, and its glow breathes ([`LOOK.md`](LOOK.md)); it gives way with the tab as a row comes out, and stands again with it.

`docs/CHRONICLE-SCREEN.md`, _Motion_, **Every motion on the chronicle screen plays at the speed set…**: "The marks of the selection and the aim breathe at the pace they were drawn at whatever the speed" becomes "The marks of the selection and the aim, and the folded tab's glow under a landed capstone, breathe at the pace they were drawn at whatever the speed".

`docs/LOOK.md`, a new paragraph after **The frame of a mode**:

> **A landed capstone** is marked by a glow in the capstone's red, a red no other reading wears. With the ledger open it stands in the capstone's row: the glow a mode's frame wears, with no rim of its own, falling inward from the row's edges, shallow, under the row's words, and still. With the ledger folded it stands round the tab: that glow falling outward from the tab's edge, under the tab and over the map and the frame of a mode, reaching several times farther than the row's, and it breathes: its strength falls part of the way and comes back, easing at both ends as the selection's breath does, more slowly than the selected tile's rim. One of the two stands at a time.

Player-facing sentences, each written as the text table writes a goal:

- What passes it, one to a capstone: The first shelter, `Build [card:shelter]`, the sentence its achievement's goal already reads, read from that one entry; The long winter, `Pay every [card:cold-night]`; The monument, `Build the [building:monument]`; The siege, `Kill the [enemy:leader]`.
- What it lays on every turn: The long winter, `Terrain and features give no food`, the second line of its window's text, read from that one entry and not copied; The monument, `Each turn, add a hazard to the discard pile`, a sentence of the row's own, its window's line naming the three hazards as today; The siege and The first shelter, none.
- The count reads through the achievement's own entry, `{count}/{need}`. The word `Capstone` stays for the row before the landing.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (the ledger's paragraph, the tab's, _Motion_'s sentence on what breathes), `docs/LOOK.md` (the new paragraph).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/Xq8GYKDXMzPti5NTCtMh3e; its source is `.playwright/capstone-standing/page/index.html`, which opens on the picked set, `STAR` in it; `look-picked-open-winter.png`, `look-picked-open-monument.png`, `look-picked-open-siege.png`, `look-picked-folded.png` and `look-picked-folded-whole.png` in `.playwright/capstone-standing/looks/` are the reference frames, the folded ones caught somewhere in a breath). Every length is in design units.

- **When it stands**: from the capstone's landing on, read as the rules read it (`capstoneLanded`), for as long as the chronicle goes on. The row takes its landed reading and the glow comes at once as the screen draws a chronicle whose capstone has landed, with no motion of its own; a chronicle opened on a landed capstone stands them from the first frame.
- **The row's words**: the name line as an achievement's, the count over the need at its right end where the word stood, hidden for a need of one as an achievement's is; under it the sentence of what passes it, then the sentence of what it lays on every turn where it has one, each a run of the goal's type and ink at the goal's place, the second under the first at the goal's line height, wrapped at the goal's width; the row as tall as its lines. The count moves as an achievement's does, read on the chronicle each stage draws.
- **The row's presses**: a name in either sentence shows its small card under a resting pointer and its inspection on a right click, as a name in an achievement's goal does; a left click anywhere on the row, a name included, raises the capstone's window, and so does a right click off a name. The whole row is lighter under the pointer, as today.
- **The open glow**: inside the capstone's row, from its four edges inward, inside the ledger's rim: 80 % strong at the edge, gone 16 units in, falling as the mode frame's glow falls (its power, 2.4), in the capstone's red, under the row's words, and still. It is the row's: it scrolls with it and is cut by the ledger's frame as the row is.
- **The folded glow**: round the folded tab, from its edge outward, following its rounded corners: 80 % strong at the edge at rest, gone 64 units out, the same fall, the same red; under the tab, over the map and over a mode's frame. It breathes: from rest at its full strength down to 60 % of it and back in 3.2 seconds, easing in and out at both ends, at the wall clock's pace whatever the Animation speed, begun from rest the moment it comes to stand, as the selection's breath is.
- **One at a time**: the open ledger shows the row's glow and none round its tab; the folded ledger shows the tab's.
- **The capstone's red**: a colour of its own in the look, `0xff6b66` today. The user: "It is not the same use as a price that cannot be played, do not share the token name". It is never read through the unaffordable cost's entry.

Corner cases decided here:

- **An achievement's row coming out of the folded edge**: the tab's glow fades with the tab as it gives way and comes back with it; the panel that comes out carries no glow.
- **The tab hidden** for any reason: its glow is hidden with it.
- **Under a scrim or a minimized window**: the glows stand as the ledger does, the breath going on.
- **The capstone landing with the ledger folded**: the tab's glow comes to stand as the landing is drawn; the row is not brought out.
- **The ledger already at the log**: the taller row pushes the rows under it down and the ledger scrolls, as for any rows that ask for more. Measured with five achievement rows on a 1920 window: The long winter's row two lines taller, 16 units under the foot; The monument's three lines taller, 34 units; The siege's one line, the ledger still whole.
- **The first shelter**: its need is one, so the name line's right end reads nothing once it has landed; its row reads the sentence the achievement's row under it reads.
- **Saves**: nothing is kept; a save from before this line opens as any.

Out: anything drawn per capstone (the winter's taken food greyed in the yield overlay, snow on the land, a mark on the discard pile, a pointer over the leader: all on the first page, none taken); the every-turn sentence in red; a glow round the whole ledger; a flourish as the capstone lands, which is the next line's and lands into this reading; the capstone's window, its text and its presses; the row before the landing; the tab's tally; the log's tab, which never glows.

What the reconcile chose:

- **The row's glow** and the mode frame's glow become one glow: the same fall, told its colour, how far it reaches, which way it falls from the edge and whether a rim is drawn. The frame keeps its own numbers and its rim.
- **The tab's breath** goes through the standing breath as it is (`breathe`, the wall clock's pace, eased at both ends), at a length of its own, slower than the selection's so the two never read as one signal.
- **The capstone's row** landed goes through the achievement row's lay: the same name line, count, goal run and reacting names. What stays its own: the second sentence, the click that raises the window, the lighter face under the pointer, and no reached state.
- **The red** stays apart from the unaffordable cost's, one value today under two names, on the user's say.
- **The sentences**: the winter's every-turn sentence and the first shelter's goal are each one entry read in two places; the monument's row sentence stays apart from its window's line, shorter on the user's say.

**Traps:**

- `docs/PHASER.md` for anything drawn or masked in `src/ui/`; it is cited, not restated.
- The ledger's rows live in a scrolling panel cut by the ledger's frame (`createPanel`, the rows' `held` boxes); the row's glow must sit inside that cut. The tab is made before the panel, which is drawn over its inner end, and the same tab code makes the log's tab.
- The mode frame's glow is baked into a nine-slice piece with the kit's rim (`framed` in `src/ui/chrome-kit.ts`), its corners cut past its reach; a landed row is at least 56 units tall, so a 16-unit reach fits a nine-slice, and the tab's 64-unit glow lies outside a 54-unit-tall tab whose face runs 10 units past the screen's edge.
- The folded tab fades through `giveWay` and is hidden through `show`; the folded panel that brings a row out is see-through and takes no press.
- An achievement's count is hidden for a need of one, and its names react through the goal run's names (`drawRun`, the small cards, `inspect`); the capstone's row is handed none of that today, only the press that raises its window.
- The capstone's name and its window's text live in `src/ui/event-text.ts`, which the glossary lint does not read; the achievements' goals live in `src/ui/text.ts`, which it does. The new sentences are rules text and belong where the lint reads them; a word the lint refuses is swapped for the glossary's and named in the report.
- The catalogue's coherence test reads every id's texts; a capstone with no goal sentence must fail it, and one with no every-turn sentence must not.
- A breath is a tween for ever: it is stopped when its glow goes, and a chronicle screen opened again starts none it does not need.
- `e2e/capstone.spec.ts`, `e2e/pin.spec.ts` and `e2e/reached.spec.ts` read the capstone's row by name, its word and its height among them; on their chronicles the capstone has not landed unless the spec lands it.

**Plan:**

1. The look gains the capstone's red; the glow's fall is shared between the mode frame and a glow with no rim, the frame's shots unchanged.
2. The text table gains each capstone's sentence of what passes it and the monument's every-turn sentence, the coherence test reading them for every capstone of every age.
3. The capstone's row takes its landed reading: the count, the two sentences, the reacting names, its height, the press that raises the window kept; before the landing it stands as today.
4. The row's glow stands in it from the landing on.
5. The folded tab's glow stands round it from the landing on, breathing, giving way and hiding with the tab.
6. The two design pages say so.
7. The spec's new test, and the standing tests that read the row brought to what it reads now.

About 350 lines changed: one delivery.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof is `npx playwright test e2e/pin.spec.ts -x`, which gains the test the done-condition names (the glows read as standing or not, never their pixels or the breath's values); CI proves `e2e/capstone.spec.ts`, `e2e/reached.spec.ts` and every other spec on the push. The visual check looks at the open row on the three Stone Age capstones and The first shelter, the folded tab through a whole breath, both in city mode, and the row scrolled half out of the ledger.
