# A technology learned

**Line:** **A technology learned** — the campaign screen shows each technology learned since it last stood: the tree opens as it stood before, each learned medallion takes an achievement row's flourish on its round under a large check mark stamped and fading, its links are drawn along in gold, what it makes available comes out of the dark as its last link arrives and takes its pin, and an age reached has its ribbon lit; a medallion that is changing takes no pointer until its part has played, and the save keeps what is not shown yet and holds none once the screen has opened; `e2e/learned.spec.ts` proves it on a campaign the rules' own payment paid. Doc-impact: `docs/META-SCREENS.md`, `docs/META.md`, `docs/LOOK.md`.

**Spec:** `docs/META-SCREENS.md`, _The campaign screen_; `docs/META.md`, _The save_; `docs/LOOK.md`, a paragraph of its own after _A victory and a defeat_. The settled picture is https://claude.ai/artifact/Dr9hEFa5Gx1YT7kHQpg3Wz on "Set everything to → Recommended", which is what its source opens on: `.playwright/learned-flourish/page.src.html`, its `planOf` function for when each part plays and its `paint` function for the eases and the shares the sentences below do not carry. Where that source and Scope disagree, Scope wins.

`docs/META-SCREENS.md`, a new paragraph at the end of _The campaign screen_:

"**A learning is shown on the tree.** The technologies learned since the campaign screen last stood are shown as it next opens, whichever way it opens: the tree opens as it stood before them and plays each learning in the order they were learned, a beat apart, a long run of them closer together, from the moment the screen stands whole out of the dark. A learned technology's medallion takes its flourish ([`LOOK.md`](LOOK.md)) and loses its pin, and its name and its line turn to a learned one's as the flourish ends; its links are drawn along from its round in the colour a learned technology's links wear; each technology the learning makes available comes out of the dark as the last of those links reaches it, an age's victory technology as the links beside it arrive, several a moment apart, and takes its pin once it stands; and where the learning reaches an age, that age's ribbon is lit. A technology made available and learned before the screen stood comes out of the dark first and takes its flourish after. A medallion that is changing raises no reading and takes no press until its own part has played; every other medallion, the tree and the navbar react from the screen's first frame, and the navbar reads the influence as it stands. The learnings are shown once the screen has opened: leaving it, or the game, while they play does not play them again. The tree does not move for them, and they play at their own pace whatever the Animation speed."

`docs/META.md`, in _The save_, first paragraph, after "…so it pays once and an ended chronicle is never kept; one a save holds all the same is dropped at the boot, unpaid, as a chronicle the boot cannot read is." add:

"The save keeps beside the campaign the technologies an ending's pay learned that the campaign screen has not shown yet, in the order they were learned, each with whether it wore its pin; the campaign screen shows them as it next opens ([`META-SCREENS.md`](META-SCREENS.md)), and from then the save keeps them no longer."

`docs/LOOK.md`, a new paragraph after _A victory and a defeat_:

"**A technology learned.** Its medallion takes an achievement row's flourish on a round, in influence's gold: a line of light runs round the round's rim from its left, over and under, and closes at its right, where its links leave; the round glows and fades under it; glints spark round the rim behind the line, Kenney's stars; and a check mark is stamped over the round's middle as war's glyph is stamped on the map, far larger than the ledger's, landing from larger than it stands, a ring of light opening round it over a flash, Kenney's flare, and fading as its stamp ends, the name under the round taking its own. The line is thicker than a row's and the glints larger, a round being larger than a row is tall. A link turning to a learned one's colour is drawn along its way, a glint at its head, Kenney's star in the same gold. A technology coming out of the dark fades from the unknown round to its picture, its round lit in the pale light of a building built, rising and falling as that light does; its pin's badge lands as a check mark does on the ending screen's payout, with no ring and no flash. An age reached has its ribbon lit: a flash behind it, Kenney's flare, and glints along its top and its foot as a victory's ribbon sparks at first, smaller, and nothing stays. Every light is added to what it passes over, and gone once it has played."

No player-facing sentence is added or changed: no text table entry, no card's text.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/META.md`, `docs/LOOK.md`.

**Scope:**

In, as picked on the page (2026-12-08, "All as starred, it's perfect") and at the reconcile ("all good as recommended"). Every length is at the wall clock's pace; a unit is a unit of the meta screens' design space; "the flourish" is `FLOURISH`, its length and its strength.

What is remembered:

- The ending's pay, and nothing else, records each technology it learns as not shown yet, in the order learned, with whether the technology was pinned as it was learned. Pays add to what is already not shown: a chronicle abandoned by a launch pays with no campaign screen in between.
- The campaign screen, as it opens on a campaign holding some, draws the tree as it stood before them, plays them, and marks them shown in the save at once, in one write. A campaign holding none opens as today and writes nothing.
- A campaign built any other way holds none: a new campaign, `npm run forge`, a technology learned with its needs by a tool or a spec.
- The save file carries them; an import plays them on its campaign screen, a clear holds none. A save written before this line reads as holding none. One the catalogue cannot resolve, or naming a technology the campaign has not learned or naming one twice, is dropped as a pin it cannot resolve is, the campaign standing.

When each part plays:

- The first learned technology starts as the screen stands whole: `OUT_OF_NOTHING` after the screen's first frame. Each next one starts 400 ms after the one before, in the order learned; with more than six, the last starts 2000 ms after the first and the gap is shared evenly — the payout rows' rule, through its door.
- A learned technology that one of the others made available starts no earlier than its own round stands whole out of the dark.
- A link from a technology learned now leaves 250 ms into that technology's flourish and takes 400 ms, whatever its length, eased in and out.
- A technology made available arrives as the last of the links turning gold now reaches it; an age's victory technology, to which no link runs, as the links of the technologies it needs among those learned now would have arrived. To that is added 80 ms times its place among every technology the flourish makes available, counted column after column, top down.
- An age's ribbon is lit as its technology's links leave, for the length of the flourish.

A learned technology, from its start:

- The line of light round its rim: the flourish's line (`lineAt`, painted as the row's and the tile's are) along two paths from the round's left point, one over and one under, meeting at its right; its radius the round's less 1.5 units; core 2.4, glow 5, blur 10 units; `LOOK.influence`.
- The glow: `litAt`, laid and added, a disc the round's size, `LOOK.influence`.
- The glints: the row's eight through `glintsAlong`, set along the two half rims from the left, behind the line, at the row's size in units, which is half again the row's on the screen.
- The stamp, about the round's middle: war's map stamp through `ringedStampAt`, fading as that one does, with sizes of its own, twice the ledger's in units: ring from 10 to 58, 3.6 wide, flare 92. What is stamped is the check mark the names wear, a Text in the UI's bold face 36 units tall, `LOOK.influence` lightened 45 % of the way to white, over the glyphs' dark outline.
- Its pin, where it wore one: the edge and the badge fade over 200 ms from the start.
- Its name and its line turn to a learned one's from the flourish's end, over 300 ms, eased in and out, one fading out as the other fades in.

A link turning gold is drawn along its own way from the learned round, in `LOOK.learnedLink`, over the steel link standing under it; a glint rides its head, the first of the row's two stars, 30 units wide and the flourish's strength at its most, rising over the first fifth of the link's way and falling over the rest, in `LOOK.influence`, added. A link to a technology that stays unknown is drawn all the same.

A technology made available, from its arrival:

- Over 300 ms, eased in and out: its round fades in over the unknown round, which stands under it until it is covered; its name and its line fade in as the unknown name fades out.
- A disc the round's size in `LOOK.builtLight`, added, on `builtLightAt` over the flourish's length.
- Its pin, once the round stands (300 ms in): the edge fades in over 150 ms; the badge lands through the check mark's landing, coming out of see-through over 60 ms, staying.

An age reached: behind the ribbon and under it, Kenney's flare 1.9 times as wide as the ribbon, at 70 % of the flourish's strength at its most, rising over the flourish's first quarter and falling over the rest; over the ribbon, the victory ribbon's first glints through the same door at 0.85 times a row's size in units, 10 units in from the ribbon's ends. Both `LOOK.influence`, added. The ribbon lit is the one of the age the learned technology unlocks; where the tree holds no ribbon for it, nothing is lit.

The pointer: a medallion learned now takes no hover and no press of either button, and raises no reading, until its name has turned; one made available, until its badge has landed. A pointer resting on it as its part ends gets its reading then, with no move asked. Everything else reacts from the first frame as today: the other medallions, the drag and the pan, the navbar, the menu, a card shown large. The flourish plays on under a scrim.

Corner cases decided here:

- The navbar's influence reads the campaign's own from the first frame; nothing plays on it.
- The tree opens where it opens today, on the campaign as it stands, and does not move for the flourish; its marks ride the tree under a drag or a pan.
- A changing medallion's reading, once it reacts, is the one of the campaign as it stands.
- Leaving the screen mid-flourish ends it with the scene; nothing is completed, nothing waits on it, and the next opening plays nothing.
- A technology learned now whose every link runs to technologies that stay unknown still takes its flourish and its links.
- A pin the player puts or takes off by a click stands and leaves at once, as today: a meant difference from a pin that comes or goes with a learning.
- Saves from before this line need no care beyond reading as holding none.

Out: the round swelling, the badge shrinking away, the pale light on the learned one, gold on those made available, links fading in whole, those made available coming together, a round turning over or stamped, a ring or glints on those made available, a start under the fade (all on the page, not picked); a press that skips the flourish; a replay; the tree scrolling to what changes; anything on the navbar, the launch screen or the collection screen; a click's pin stamped; sound.

Reconcile, each chosen: the stamp goes through war's map stamp with its own sizes, a Text where war stamps a glyph; the line goes through the flourish's line with widths of its own, the round's two half rims its paths as a tile's two half edges are; the glints go through an achievement row's; the glow goes through the row's `litAt` (the page's added-alone light was not kept); the name's turn follows a ledger row's name, once the flourish has ended (the page's turn at the check mark's landing was not kept); the light on a technology made available goes through `builtLightAt` (the page's own curve was not kept); its pin's badge lands as the payout's check mark does; several learned at once follow the payout rows' gap and cap; the age's ribbon takes the victory ribbon's first glints at its own size and place, and stays apart from a victory's standing glow and standing glints; a click's pin stays apart; the glint at a link's head is new.

Estimated size: about 800 lines changed, tests and the spec included; put to the user as a cut in two, who kept it one line.

**Traps:**

- The record is made by the ending's pay and not by the learning itself: `learnedWithNeeds` in `tools/`, which `npm run forge`, `npm run menu-picture` and every spec's campaign go through, folds the same learning, and a record made there would play a flourish on every spec that opens the tree and on every forged save.
- `src/ui/tree.ts` draws the tree once, each medallion in one state, a learned one, an available one and an unknown one being made of different objects, its reading and its presses wired as it is drawn; the flourish needs a changing medallion standing in both states at once. `e2e/tree.spec.ts`, `e2e/pin.spec.ts` and `e2e/campaign.spec.ts` read medallions and their parts by name and by the `state` kept on the holder: what they find under a name once the flourish has ended is the medallion of the campaign as it stands, and nothing is kept or named for a spec (`DOGMAS.md`, _Testing_).
- A medallion fading is still hit: only a hidden object or one at no alpha is skipped (`docs/PHASER.md`, _Layers, Containers and Groups_ and _What the pointer is over_). The dead pointer on a changing medallion is said, not left to its alpha; and Phaser raises no over on an object coming live under a resting pointer, so the reading at a part's end goes through the game's own reading of what the pointer is on (`src/ui/pointer.ts`), as the tree's `cover` does when a scrim falls.
- A Graphics joins the segments of a stroke only above a width of 2, and a link is 3 wide with corners rounded by `strokeLink`: a link drawn out a piece at a time shows its joints. The share drawn so far is stroked whole each time (`docs/PHASER.md`, _Shapes and Graphics_).
- A Shape carries no tint (same section): the ring and the discs take their colour as a stroke's and a fill's.
- The flourish plays on the campaign scene's own tweens, whose time scale is 1 at every start; the overlay scene the campaign screen borrows for a card shown large is the chronicle's and may stand at another scale. The tween manager counts a gap over 500 ms as 33 ms, and a scene's shutdown destroys its tweens in silence: nothing waits on the flourish's end (`docs/PHASER.md`, _Time and tweens_).
- The change of screen tells the screen nothing of when it stands whole (`src/ui/screen-change.ts`): the start is `OUT_OF_NOTHING` after the scene's first frame, as the page counts it. The campaign screen is also the boot's first screen where the address names it, and fades in the same.
- The check mark is text, not a glyph of the cast: the ledger's is a Text scaled by `checkMarkScale` (`src/ui/pinned-achievement.ts`), and `ringedStampMark` in `src/ui/war-stamps.ts` holds a glyph. The stamp's light is drawn by `drawStampLight` whatever is stamped.
- Kenney's flare and both stars are in the store already (`FLARE_FILE`, `GLINT_FILES`); no file comes in.
- `ribbonGlintsAt` in `src/ui/ending-shape.ts` holds the victory's size and insets as its own constants; the tree's are others.
- Specs that reach the campaign screen through End chronicle on a chronicle that reached an achievement now land in a flourish, and a read of a changing medallion or a press on one before its part has ended reads the tree as it stood or is dropped in silence: one wait for the tree standing, in the shared helpers, ahead of every such read and press.
- A spec's campaign is built through the rules (`DOGMAS.md`, _Testing_): the proof's is paid by the rules' own payment of a chronicle built headlessly that reached achievements and ended, planted with no chronicle in progress, an ended chronicle in a save being dropped unpaid at the boot. `e2e/ending.spec.ts` builds real endings with rows.
- The shots the page replays were made by `.playwright/learned-flourish/zz-learned-shoot.spec.ts`, run from `e2e/`; its two campaigns are folded by the learning, not paid, and are no model for the proof's.

**Plan:**

1. The rules and the save (`src/rules/campaign.ts`, `src/rules/save.ts`): the campaign holds the learnings not shown yet, the ending's pay adds to them, one transform marks them shown, the save writes and reads them and drops what it cannot resolve; Vitest on the fixture catalogue beside each. Leaves the game unchanged on screen.
2. The flourish's shape, pure, beside the flourishes' own in `src/ui/`: what changes between the tree as it stood and as it stands, when each part starts, and each part at a moment through the standing doors (`flourish.ts`, `row-flourish.ts`, `war-declared-shape.ts`, `built-flourish.ts`, `ending-shape.ts`); the starts tested in Vitest on a fixture tree. Leaves the game unchanged on screen.
3. The tree (`src/ui/tree.ts`, `src/ui/tree-layout.ts`) standing as it stood and playing the flourish, the changing medallions dead to the pointer until their part has ended; `src/ui/campaign-screen.ts` handing it what is not shown and marking it shown as it opens. Leaves the line's behaviour whole.
4. The shared wait in `e2e/chronicle-screen.ts` and the specs that read or press the tree after an ending; then `e2e/learned.spec.ts`, the proof below.
5. The three `docs/` pages as written under Spec; this line deleted from `workflow/BOARD.md` and this file with it.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Vitest, on the fixture: an ending's pay records what it learned, in order, with the pin each wore, after what was already not shown, and a learning outside a pay records nothing; marking shown leaves none; the save gives them back, reads a save without them as holding none, and drops one it cannot resolve. On a fixture tree: learned technologies start a gap apart in their order, a long run within the cap; a link leaves after its technology has started; a technology two of them make available arrives with the later link; a victory technology arrives with the links beside it; one made available and learned in the same run takes its flourish after it stands.
- The one spec that proves the line: `npx playwright test e2e/learned.spec.ts -x`, opened on a campaign the rules paid from a chronicle that learned a technology making others available. As the screen opens, the learned technology's medallion reads as available and those it makes available as unknown; a press on one of them then pins and unpins nothing; nothing made available stands before the technology that makes it so has started; once it has played, every medallion reads as the campaign stands, those made available pinned, and a press on one takes its pin off; the save then holds none not shown, and the screen left and opened again, and the page loaded again, stands whole from its first frame.
- CI proves on the push: `e2e/tree.spec.ts`, `pin.spec.ts`, `campaign.spec.ts`, `ending.spec.ts`, `victory.spec.ts`, `screen-change.spec.ts`, `manage-save.spec.ts`, `archipelago.spec.ts`.
