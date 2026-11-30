# The tree

**Line:** The tree — the campaign screen stands on the kit as medallions over the main menu's picture: `e2e/tree.spec.ts` proves that a technology stands as a round holding its picture with its name and its line under it, that the pointer on a round raises its reading at once and takes it down on leaving, that a right click on a round shows its card large, and that the Stone Age's tree stands whole in the room; `docs/META-SCREENS.md` → _The campaign screen_ and `docs/LOOK.md` → _The chrome_ say so. Doc-impact: `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/CHRONICLE-SCREEN.md`.

The design was settled on a page, <https://claude.ai/artifact/DhPv2eNaE9FMminBpocFbe>, its second version; its source and its shots are `.playwright/tree/` on the intake's machine and are not in the repository. Every measure below is in design units and is the page's.

**Spec:**

`docs/META-SCREENS.md` → _The campaign screen_ is replaced by these four paragraphs.

> The room the navbar leaves the campaign screen holds the technology tree, over the main menu's picture, which stands still behind it. Each age is a **ground** in a colour of its own laid over the picture, the grounds laid left to right in the order of history, each with its age's name on a ribbon at its head, and one ground washes into the next across their border, the last into the colour of the age after it, which fills the tree to its right end. A technology stands on its age's ground as a **medallion**, one column after the furthest technology it needs, and an age's victory technology stands on the border at its ground's right end, after every other technology of the age, whatever it needs. Every column is centred on the room's middle, its technologies in the content's order, and a link runs from a technology to each one that needs it, square and its corners rounded, around whatever medallion stands in its way; no link runs to a victory technology.
>
> A **medallion** is a round holding a picture, its technology's name under the round and a line under the name. The picture is the art of the card the technology unlocks, of the first where it unlocks several, of the city's building where it unlocks no card, and a picture of its own where it unlocks neither. The line reads the influence the achievement pays, its glyph and the number, then the sign of a card unlocked once for each card the technology unlocks, whatever its copies; what the technology does not hold the line does not read. A learned technology wears a check mark before its name, its name and its line read paler, and its line is crossed out end to end. An unknown technology's round is dark and reads ?, ??? stands in its name's place, and it wears no line. Every medallion takes the room of a round, a name and a line, an unknown one among them, so nothing moves as the tree is learned.
>
> The pointer on the round of a learned or an available technology raises its **reading** beside the round at once, with no rest, and the reading goes down as the pointer leaves the round. It reads the technology's name, the check mark before a learned one's, then the achievement's condition, wrapped onto as many lines as it takes, then under a rule what the technology unlocks, the cards with their copies, the region, the age and a city's building, one to a line; a technology that unlocks none of them reads no rule, and the influence is read under the medallion alone. The reading is as tall as its own lines. It stands right of the round, level with it, left of it where the room's right edge would cut it, and inside the room. A name in the reading stands in brackets and reacts to nothing, as the reading itself does. A right click on such a round shows large the card its picture is of, the city's card for a city's building, and nothing where the picture is the technology's own. A left click on the round of an available technology that is not pinned pins it, and a left click on a pinned one takes its pin off. A pinned medallion is edged round its round in the pin's colour, the line edged dark on both sides, and wears the pin's badge on the round's edge at its upper right. The name and the line under a round react to nothing; the round of a learned technology reacts to no left click, and the round of an unknown one to nothing at all.
>
> The tree moves left and right and no other way: the two keys that pan left and right move it while they are held, and a press held on the room drags it. A press that drags the tree pins nothing, and while the tree is dragged no reading stands. The wheel does nothing here. The tree stops at its ends, and a tree the room holds whole does not move and stands from the room's left edge. The screen opens with the available technologies centred in the room, from the leftmost of them where the room cannot hold them all, and on the tree's right end where none is available. A card shown large stands on a scrim over the whole screen, the navbar among it; under it the campaign screen hears no key and raises no reading.

`docs/META-SCREENS.md` → _The launch screen_ keeps "each in the colour of its ground on the tree": the three colours stand as they are, Nomadic `0x2a5a41`, Stone `0x4b4f58`, the age to come `0x6b4a26`.

`docs/CHRONICLE-SCREEN.md`, the pinned achievements' row: "the goal as the plate reads it" becomes "the goal as the technology's reading reads it".

`docs/LOOK.md` → _The cast_:

- "on a card, on an answer and on a plate" becomes "on a card, on an answer and on a technology's reading".
- One row more in the table, after the exhaust pile's: `| A card a technology unlocks | two cards, one over the other | Material Design Icons, `cards` |`.

`docs/LOOK.md` → _The chrome_:

- _A ribbon_ gains: "An age's name on the tree stands on a smaller one, in a smaller type, the name as it is written and not in capitals."
- A paragraph after _A pile's button_:

  > **The technology tree** stands on the main menu's picture, laid as the main menu lays it and cut to the room, under a wash of the scrim's colour darker than the main menu's, and over the wash each age's colour at half its strength, so the land reads faintly through the colour. A medallion's round is a pile's button, larger: the kit's counter chip drawn as a round, the picture filling it inside the chip's rim. Under the pointer the round of an available technology is lighter, as a pile's round is, and it wears no pressed look. An unknown technology's round holds a dark in the picture's place and a question mark in a steel grey, and ??? under it in the same grey. A name under a round reads bold in the charcoal's ink, a learned one's in the paler ink, each over a soft dark shadow so it holds on the picture. On the line under it the influence reads as a stock does, its glyph in its colour and its outline and the number after it, and the sign of a card unlocked stands in the pale ink, in its outline. A learned technology's line reads in fainter inks and is crossed out by the line a row the ending screen's ledger kept unpaid wears, from the line's first mark to its last. A pinned medallion's edge is the pin's, run round the round, and its badge is the kit's red badge, small, its middle on the round's edge. A link is one line of one weight: in the links' gold out of a learned technology, in a steel grey out of any other. The reading is a panel as a tooltip's, read as a plate was: the name bold in the charcoal's ink, the condition and the reward in the paler ink, a faint rule between the two, a number of a resource followed by its glyph.

- The last paragraph's two sentences become: "The main menu, the navbar, the Menu button, the menu's windows, the collection screen and the campaign screen wear the chrome. The launch screen otherwise keeps a flat grey paper of its own, its buttons and wells drawn on it."

`docs/LOOK.md` → _The packs_, DRStudios' bullet: "its counter chip and its focused input field" becomes "its counter chip, its badge and its focused input field".

**Player-facing text**, `src/ui/text.ts`:

- `plate.goal` (`Goal`) and `plate.reward` (`Reward`) leave the table: nothing reads them.
- One entry more, the unknown round's: `?`.
- `plate.learned`, `plate.unknown`, `plate.cards`, `plate.region`, `plate.age` and `plate.building` read as they do.

**Doc-impact:** `docs/META-SCREENS.md` (_The campaign screen_), `docs/LOOK.md` (_The cast_, _The chrome_, _The packs_), `docs/CHRONICLE-SCREEN.md` (one clause). `public/assets/LICENSES.md` takes the new glyph and the new kit piece.

**Scope:**

In, each as the page drew it:

- **The medallion.** A round 76 across. The name bold at 14, its middle 13 under the round; the line's middle 18 under the name's. On the line: influence's glyph at the size the plate drew it and the number at 14, a gap of 9, then the card signs at 16, 3 apart; the whole centred under the round. A row is 120 tall, round, name and line; 22 between two rows; 190 from one column's middle to the next; the first column's middle 114 from the tree's left end and the last as far from its right. The Stone Age's tree is then 1178 wide and the four-technology column 546 tall of the room's 672.
- **The pictures.** The art the unlocked card's face holds in its window, cut round about its middle. Settlement wears the Village, the city's building it unlocks; Bartering wears Food trade's, its first card; Metalworking, which unlocks neither, wears Baumgart's copper ingots, `icons-strategic-resources-and-goods/Icons/copper_ingots.png`, already in the store, on the round's dark and no ground.
- **The grounds.** The picture, a wash of the scrim's colour at 0.80 over it, each age's colour at 0.5 over that, washing into the next across 180 as today. The picture fills the room and nothing beyond it: a window wider than the design shows the page beside the room as today.
- **The ribbons.** 30 tall, the words bold at 16 in the ink a window's title reads in; left end 24 from its ground's head, top 20 under the room's top. They move with the tree.
- **The links.** 3 wide, from the middle of a round's right side to the middle of the next round's left side: level to the midpoint between the two columns, up or down, level again, corners rounded by 8 at the most. Around a medallion in its way as today, a row counted as its round, its name and its line. The links' gold is `0xd9a441` under a role of its own in the look file, the user's pick over the pale ink kept from today; the steel grey is `0x7b828b` at 0.9, a role of its own too.
- **The pin.** Today's edge, 4 dark under 2 pale, on the round's edge. The kit's `badge_normal`, 18 across, its middle on the round's edge up and to the right at 45 degrees. The flat disc goes, and `LOOK.pinMark` with it if nothing else reads it.
- **The reading.** 236 wide on the tooltip's panel, the plate's pads, name line and 18-unit rows; 14 off the round, level with the round's middle; kept 8 inside the room's top, foot and right edge.
- **The right click** on a round, and the back key taking the large card down as on any screen.

Out:

- A sign for a region, an age or a city's building under the name: they are read in the reading alone. The user: "Lets start without signs".
- An age's ribbon staying at the room's left edge. No tree is wider than the room in this version; the ribbon of a tree that pans is cut at the edge as today's name is, and is the line's that brings such a tree.
- The launch screen, which keeps its flat paper until its own line.
- The warm stone for the Stone Age's ground: the grey stands. The user: "It looks good for now".

Corner cases decided here:

- The reading's names keep their brackets and react to nothing. The small cards and the foot bubble leave the campaign screen with them; the navbar's tooltip stays.
- Bartering's second card, Goods trade, is read by name in the reading and shown large from nowhere on this screen.
- A learned technology's reading stands in the same inks as an available one's but for the check mark.
- A left click or a right click on the reading cannot happen: it stands only while the pointer is on the round.
- The opening rule and the two ends stand as written, for a tree wider than the room; on today's content the tree never moves.

What the reconcile chose:

- The medallion goes through a pile's button, the round of the kit's counter chip with its lighter look under the pointer, the size and what stands on it being what differs.
- The reading goes through the tooltip's panel and the plate's text layout, and keeps apart from the tooltip in two things that are meant: it comes with no rest, and it is laid beside its round.
- The ground goes through the main menu's picture as the main menu lays it; its wash is its own, 0.80 against the main menu's 0.55, meant, since names and links are read on it.
- The age's name goes through the ribbon a browse's title stands on, at a height and a type of its own, 30 and 16 against a title's 26.
- The crossed line goes through the ending ledger's as it is, 2 thick in the unpaid ink. There it says a row was not paid and here that a reward was; the user took it knowing so.
- The pin's edge is today's, round; its mark is new, the kit's badge for the flat disc.
- The card sign is a new symbol of the cast, and never the draw pile's stack.

**Traps:**

- `docs/PHASER.md` before anything in `src/ui/` or `e2e/`: _Textures_ and _Filters and masks_ for a picture cut round, _Text_ for a name's shadow, _What the pointer is over_ for a round's reach, _Under a Playwright spec_ for the proof.
- **The store is a repository of its own**, the submodule at `public/assets/store`. The kit's badge is `png/2x/badge_normal.png` in the pack bought, `C:\Users\daind\OneDrive\Bureau\Bought Assets\DRStudios\uiforge-metal-ui-kit\`, and enters `store/uiforge-metal-ui-kit/png/2x/` by a commit in the store, pushed before the main repository's commit that moves the submodule on. The kit's files are never handed out, and Baumgart's never sit in the public repository.
- **The badge was read on the page as the kit paints it**, a red glossy dot whose sheen can read as a bar across it at 18. The user picked it over a pin glyph on the kit's chip knowing so; it is not to be redrawn.
- **The glyph enters by the cast's rules**: Material Design's `cards`, its categories read in the set's `meta.json` as it enters, none of them Brand / Logos, its author in the licence record, the file white for a tint to colour.
- **The art a card's face holds is masked to its window**, oval or arched. The round takes the middle of it: on the page a square of nine tenths of the art's width about its middle, drawn into a circle of nine tenths of the round's width, sits inside every window.
- **The reading covers the next column's round**, 190 away against its 236: that is why it goes down the moment the pointer leaves its round, and why it must never take the pointer. A reading that stopped a hover or a press would hide the round under it for good.
- **The specs that read the tree by its objects' names** are `e2e/tree.spec.ts`, `e2e/pin.spec.ts` (its first test), `e2e/archipelago.spec.ts` (both), `e2e/inspect.spec.ts` (the city section's building named on a technology's plate) and `e2e/reference.spec.ts` (an improvement and a unit kind named in a technology's goal). The last two kinds of name are still read in the pinned achievements' ledger on the chronicle screen, which reads the same goals; what those two tests prove moves there or is already proved there, and is not dropped unseen.
- **`src/ui/plate.ts` is read by the pinned achievements' ledger and the collection screen too.** What the tree stops using there stays for them.
- **`src/ui/tree-layout.ts` is pure and tested**; its test file states today's plate geometry and changes with it.
- The implementer's cost grows with the specs it runs: one spec at a time with `-x`, `e2e/tree.spec.ts` first.

**Plan:**

1. The store takes the kit's badge, and `public/assets/LICENSES.md` the badge and the `cards` glyph; the cast and the chrome's sheet know both. Nothing draws them yet; `npm run check` and `npm test` pass.
2. `src/ui/tree-layout.ts` and its test lay medallions: the round, the row, the column pitch, the square links and their lanes, a tree narrower than the room. Where `src/ui/tree.ts` cannot stand on the new layout without step 3, the two land as one step.
3. `src/ui/tree.ts` draws the tree as the spec says: the picture and the grounds, the ribbons, the links, the medallions in their three states, the pin, the reading, the right click. `src/ui/look.ts` takes the new roles, `src/ui/text.ts` loses two entries and gains one, `src/ui/campaign-screen.ts` hands the tree what it now needs and no more.
4. The specs: `e2e/tree.spec.ts` rewritten on the done-condition, then the four others the Traps name, each run alone.
5. The three `docs/` pages and the board line.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof: `npx playwright test e2e/tree.spec.ts -x`.
- Each of these alone with `-x` as it is touched: `e2e/pin.spec.ts`, `e2e/archipelago.spec.ts`, `e2e/inspect.spec.ts`, `e2e/reference.spec.ts`.
- CI proves on the push, for the hand-back: `e2e/campaign.spec.ts`, `e2e/launch.spec.ts` and every other spec, the whole suite.
- The `visual-check` skill on the campaign screen, at 1280 by 720 and in one window wider and one taller than the design, on a new campaign, on one with four technologies learned and on one with every technology learned.
