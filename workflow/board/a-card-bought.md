# A card bought

**Line:** **A card bought** — on the collection screen, in every mode, a copy bought is stamped onto its stack as a building built is, the card's own shape lit and glints sparking up its two sides in influence's gold; the stack, its reading and the prices change at the press as today, the navbar's influence ticks down as a reading of the resource bar does, and that card's price takes no press and wears no look under the pointer until its lights have gone; `e2e/collection.spec.ts` proves it. Doc-impact: `docs/META-SCREENS.md`, `docs/LOOK.md`.

**Spec:** `docs/META-SCREENS.md`, _The collection screen_; `docs/LOOK.md`, a paragraph of its own after _A technology learned_. The settled picture is https://claude.ai/artifact/QJsAhnoDQGkqeq93ePdykc with the picks under Scope set on it; its source is `.playwright/bought-flourish/page.src.html`, its `planOf` function for when each part plays and its `paint`, `arriving` and `lights` functions for what each draws. Where that source and Scope disagree, Scope wins.

`docs/META-SCREENS.md`, a new paragraph at the end of _The collection screen_:

"**A copy bought is shown on its stack.** A press on a price buys at once: the stack, its reading and its price stand as the buy leaves them from the press, and so does every other price, one the influence no longer covers greyed. The copy then arrives on the stack whose price was pressed and the stack takes its flourish ([`LOOK.md`](LOOK.md)), in every mode, and the navbar's influence ticks down to what is left, as a reading of the resource bar ticks. Until its flourish has played, that card's price takes no press and wears no look under the pointer, though it reads the price of the next copy; one the buy left unaffordable stands greyed as any. Everything else reacts as it does: the other prices, the card itself, the buttons beside its price, the panels and the navbar, and a copy bought of another card plays its own flourish beside the first. A mode opened ends what is playing, and so does leaving the screen, the navbar reading the influence as it stands. The flourish rides its stack as its panel scrolls, plays on under a scrim, and plays at its own pace whatever the Animation speed."

`docs/LOOK.md`, a new paragraph after _A technology learned_:

"**A card bought.** The copy is stamped onto its stack as a building built is stamped: the card's face, as its stack shows it, lands on the stack's top card from larger than it stands, coming out of see-through, and is gone as it lands, the stack holding it already. On its way it stands where a dragged card stands, over the panels and the navbar, cut by neither. As it lands the card's own shape is lit as a building built's shape is lit, with no dust, in influence's gold, the gold a technology learned is lit in, and glints spark up its two sides from its foot to its top, an achievement row's, Kenney's stars in the same gold. The lights are added to what they pass over, last as long as a tile entering a border's and play as strong, stand over the panel's stacks and are cut where its cards are cut, and are gone once they have played."

No player-facing sentence is added or changed: no text table entry, no card's text.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`.

**Scope:**

In, as picked on the page (2026-12-09, the picks box pasted back) and at the reconcile ("go"). Every length is at the wall clock's pace; a unit is a unit of the meta screens' design space; "the flourish" is `FLOURISH`, its length and its strength.

At the press, in its frame, as today and unchanged: the campaign is kept, the small card comes down, the mode's panel is laid again, so the stack holds its copy (one edge more up to the stack's most, none from there on), reads its copies and its next price, stands undimmed where the deck editing mode had it dimmed, and every price the influence no longer covers is greyed. The one thing the press no longer does at once is the navbar's number.

The copy, from the press:

- A card face of the card as its stack's top card shows it once the buy has been laid (its city section's face where the civilization mode shows one, its tone as the stack then stands), about the top card's middle, through `builtStampAt`: its scale and its strength, so from 1.7 times its size to its own over `0.8 * BUILT_STAMP`, whole by `0.35 * BUILT_STAMP`. It is destroyed as the landing ends, 280 ms after the press.
- It stands in the stratum a carried card stands in, over the panels and the navbar and under the bubbles, the tooltip and the scrims, cut by no panel, and follows its stack's place while its panel scrolls.

The lights, from `BUILT_FLOURISH_LATE` after the press and for the flourish's length:

- The card's own shape, lit through `builtLightAt`, in `LOOK.influence`, added: the whole face as it stands on the stack, its front, what stands out over its top and the badges at its corners, never a plain rectangle.
- The glints: the row's eight through `glintsAlong` at a row's size, set up the card's two sides, one unit inside each side, from 4 units over its foot to 4 under its top, the farther up playing later; the row's stars and `glintTurn`; `LOOK.influence`, added.
- They join the stack's panel: over every stack it holds, cut where its cards are cut, scrolling with it.

The price, from the press until the lights have gone (`BUILT_FLOURISH_LATE + FLOURISH.length`, 963 ms):

- That card's price takes no press, wears neither the hover nor the pressed look, and the pointer over it is the one over nothing pressable. It stands in its live look and reads the next copy's price.
- Where the buy left the card unaffordable it is greyed from the press as today and there is nothing to wait for.
- As the wait ends, a pointer resting on it gets the hover look and its own pointer with no move asked.
- The wait holds the price and nothing else: the card's face, the − and + of the civilization mode, a drag in the deck editing mode, every other stack. In the civilization mode the wait goes with the card: the right button turned to + by a copy removed reacts, and turned back to the price before the lights have gone it waits again until they have.

The navbar's influence, from the press: the number ticks from what it reads to the campaign's influence over `READING_TICK`, on the ease a reading of the resource bar ticks on, the reading laid again off the Menu button each time the number's width changes. Any other reading of the influence (a mode opened, a screen opening) sets it at once and ends a tick.

Corner cases decided here:

- A copy bought of another card while one plays: its own flourish beside the first; the navbar ticks on from what it reads, over a fresh `READING_TICK`, to the influence as it stands.
- A mode opened ends every flourish at once: the copy in the air and the lights gone, every price reacting, the navbar set at once. The collection's stacks are the same objects in the collection mode and the deck editing mode, shown again in another place, so nothing ends by itself.
- Leaving the screen ends it with the scene; nothing is completed and nothing waits on it. The save holds the buy from the press, as today.
- Under a scrim (a card shown large, the menu) it plays on.
- A stack scrolled out while it plays: its lights go with it under the cut; the copy in the air follows it uncut for what is left of its 280 ms.
- An edit that lays the panel again while it plays (a copy added or removed, another buy) moves no stack and leaves the flourish playing.
- From the fifth copy on, the stack shows no edge more: the stamp and the lights play the same.
- Saves need no care: nothing is kept.

Out: the copy laid down from above, coming out of its price or turning over; a line of light, a ring over a flare, dust; the pale light; the reading and the price changing as the copy lands; the number changing at once; the other prices greying once the number has paid; the waiting price greyed or pressed; every price waiting (all on the page, not picked); buying in bursts, which is not planned; a copy added to a deck or removed from one, left out on the user's say; a press that skips the flourish; sound; anything on the campaign screen and the launch screen.

Reconcile, each chosen: the stamp goes through a building built's as it is; the lit shape through a building built's light, the colour the one difference, influence's gold as a technology learned wears it; the glints through an achievement row's as they are, on the card's two sides (the page's own turn of each star was not kept); the navbar's tick through the resource bar reading's, its length and its ease (the page's even tick was not kept); the waiting price follows the tree's changing medallion, dead to the pointer until its part has played and read by the pointer again with no move; the stack changes at the press with its reading (the page's fade of the new edge and of the undimming over the landing was not kept); the copy in the air stands with a dragged card, uncut, and the lights are cut with their panel (the page cut nothing; "cut where its panel's cards are cut" was first served for both).

Estimated size: about 350 lines changed, tests and specs included.

**Traps:**

- The collection screen's scene is `collection`, with tweens of its own whose time scale is 1 at every start: the Animation speed is set on the chronicle screen's three scenes alone (`src/ui/animation-speed.ts`). The overlay scene the screen borrows for a card shown large is the chronicle's and may stand at another scale: nothing of the flourish plays on it. The tween manager counts a gap over 500 ms as 33 ms, and a scene's shutdown destroys its tweens in silence (`docs/PHASER.md`, _Time and tweens_).
- A stack's buttons are no interactive objects: each panel tests the pointer against what its parts answer when asked (`held()` in `src/ui/collection-stack.ts`: a box, the reactions, the press), and the pointer's look comes from there. The wait is what the price answers while it waits. Nothing raises an over on a part coming live under a resting pointer: the look at the wait's end goes through the game's own reading of what the pointer is on (`src/ui/pointer.ts`), as the tree does it for a medallion whose part has played (`src/ui/learned-flourish.ts`, `src/ui/tree.ts`).
- The greyed look is the unaffordable one (`drawn.live(false)`), and the page showed it reading as unaffordable for a second: the wait never goes through it.
- The views are made once and kept, shown and hidden as a mode opens (`src/ui/collection-screen.ts`), and the collection's side is one set of stacks for two modes; a stack is kept by card across every lay (`keptIn`). A flourish's objects therefore outlive a lay and a change of mode unless they are taken down.
- A card face is a container of many parts and no texture holds its shape; a build's light fills copies of one image (`src/ui/map-flourish.ts`, the fill tint mode), and a Shape carries no tint (`docs/PHASER.md`, _Shapes and Graphics_). A part of the face that cannot be lit is a deviation to report, not a rectangle to fall back on.
- From a stack of a panel's first line the copy at 1.7 times reaches over the panel's head and the navbar's foot; the glints reach past the card's sides over the stacks beside it.
- `readInfluence` (`src/ui/navbar.ts`) sets the number and lays the reading right-anchored off the Menu button in one go, and the campaign screen and the launch screen wear the same navbar: the tick is the buy's alone.
- A colour is read by its meaning (`DOGMAS.md`, _Code_): the light is influence's, `LOOK.influence`, and no entry comes in. Kenney's two stars are in the store (`GLINT_FILES`); no file comes in.
- `e2e/collection.spec.ts`, `e2e/deck-editing.spec.ts` and `e2e/civilization-mode.spec.ts` press a price and then read the navbar's number, read the price's look under the resting pointer (the hover look, at once, today) or press the same price again (`civilization-mode.spec.ts`, the loop that adds or buys). A read of the navbar after a buy waits out its tick; a second press on the same price waits for the flourish's end, a press before it being dropped in silence: one wait in the shared helpers (`e2e/chronicle-screen.ts`), reading the flourish's own objects gone, nothing kept or named for a spec (`DOGMAS.md`, _Testing_).
- A spec opens on the fastest speed and this flourish keeps its pace: each buy followed by a press on the same price costs a spec about a second.
- The shots the page replays were made by `.playwright/bought-flourish/zz-bought-shoot.spec.ts`, run from `e2e/` in 17 minutes; it is no model for the proof.

**Plan:**

1. The flourish's shape, pure, beside the flourishes' own in `src/ui/`: the copy, the lights and whether the price waits at a moment since the press, each through its standing door (`built-flourish.ts`, `row-flourish.ts`, `flourish.ts`); Vitest beside it. Leaves the game unchanged on screen.
2. The stack and its price (`src/ui/collection-stack.ts`), and each mode's buy (`src/ui/collection-screen.ts`, `src/ui/deck-panel.ts`): a buy plays the copy and the lights on its stack, the price waits, a mode opened takes down what plays. Leaves the flourish whole but the navbar's number, still set at once.
3. The navbar (`src/ui/navbar.ts`): the influence ticks on a buy and is set at once by any other reading. Leaves the line's behaviour whole.
4. The shared wait in `e2e/chronicle-screen.ts` and the three specs that buy; the proof below.
5. The two `docs/` pages as written under Spec; this line deleted from `workflow/BOARD.md` and this file with it.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Vitest, on the shape: the lights start as a build's do after its stamp and the price reacts as they end, never before; the copy stands at its own size as its landing ends; the glints stand on the card's two sides, the farther up playing later.
- The one spec that proves the line: `npx playwright test e2e/collection.spec.ts -x`, its test of a buy. A press on the price of a card still affordable after a buy: the save holds the buy, and the stack's copies and its price read as the buy leaves them, at once; a second press sent at once buys nothing; the price under the resting pointer wears its live look with no hover and the pointer is the one over nothing pressable; once the flourish has played, with no move of the pointer, the price wears its hover look and the pointer its pressable one, the navbar reads the influence left, and a press buys again. Every number is read from the rules.
- CI proves on the push: `e2e/deck-editing.spec.ts`, `e2e/civilization-mode.spec.ts`, `e2e/campaign.spec.ts`, `e2e/screen-change.spec.ts`.
