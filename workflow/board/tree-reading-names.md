# The tree's reading names

**Line:** Cannot inspect a tech tree node's panel, need a hover safe zone like the minicards. Done when a technology's reading stands while the pointer is on its round, on the bridge from the round, on the reading or on a small card raised from it; a name in the reading raises its small card on a rest and shows it large on a right click; `e2e/tree.spec.ts` proves it, and `npm test` passes.

**Spec:** `docs/META-SCREENS.md` _The campaign screen_, its third paragraph ("The pointer on the round of a learned or an available technology…"), and `docs/PRESSES.md` _The presses_, the paragraph "A card is everything its face draws."

In `docs/META-SCREENS.md`, the first sentence becomes:

> The pointer on the round of a learned or an available technology raises its **reading** beside the round at once, with no rest; the reading stands while the pointer is on the round, on the reading or on a small card raised from it, and goes down at once once the pointer is on none of them.

and the sentence "A name in the reading stands in brackets and reacts to nothing, as the reading itself does." becomes:

> A name in the reading reacts to the rest and the right click as on a card ([`PRESSES.md`](PRESSES.md)). The reading itself reacts to no press of its own, and a press held on it drags the tree as one held on the room does. While a reading stands over another technology's round, that round is reached only once the reading is down.

In `docs/PRESSES.md`, after "…so the pointer goes from the name onto the card over nothing else.", add:

> A technology's reading reaches across the clear water to its round, from the round's middle and as tall as the round, so the pointer goes from anywhere on the round's edge onto the reading over nothing else; on the round itself the pointer is on the round.

No player-facing text changes: the reading's entries stand as they read.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/PRESSES.md`.

**Scope:**

- In: the reading of a learned and of an available technology takes the pointer; the bridge; the names of its goal and of what it unlocks (cards, terrains, features, improvements, buildings, a unit kind) raise their small cards and show large on a right click, the stack's twelve as everywhere; the small cards' own names chain on as on any small card.
- The bridge runs from the round's vertical middle line to the reading's near edge, as tall as the round, on whichever side the reading stands (left of the round where the room's right edge sends it there). It lies under the round: inside the round's circle the pointer is on the round, its hover look and its right click as today; outside the circle it is on the bridge. Settled against a bridge starting at the round's box edge, which leaves up to ~40 units of nothing between the circle and the reading near the round's top and foot.
- The reading goes down at once once the pointer is on none of round, bridge, reading, or a small card raised from it, as it goes down today; the small cards keep their own handover. The small cards raised from a reading go down with it.
- A left click on a name does nothing; a left or a right click on the reading's body or on the bridge does nothing; a press held on either drags the tree, the reading and its small cards going down as a drag lowers the reading today. The pan keys held lower them too.
- The pointer wears the help sign over a name, the arrow over the reading's body and the bridge (`docs/PRESSES.md`'s list already says so; no edit).
- A right click on a name raises the stack's scrim, which ends every hover: the reading goes down with it. Once the stack is down, whatever stands under the pointer is hovered as it stands, a neighbour's round included; nothing brings the reading back by itself.
- The campaign screen's tutorial: under its second paragraph the reading stands under the tutorial's scrim as today, and its names react to nothing there.
- A medallion changing during the learnings raises no reading, as today.
- Out: the reading's place, size and looks; the medallion's own presses; any rest before the reading takes the pointer (turned down for the plain rule: the reading covers the next column's round, and the player leaves it over its top or foot).
- Reconcile, chosen: the reading's names go through the same door the ledger's goal names do (`docs/CHRONICLE-SCREEN.md`: "A name in a goal reacts to the rest and the right click as on a card"), so the rest, the handover and the right click are one behaviour on both; the reading's reach toward its round is stated beside the small card's reach toward its name, one paragraph of `docs/PRESSES.md`.

**Traps:**

- The tree's intake (2026-11-30) made the reading take no pointer on purpose: it is 236 wide, 14 off a round 76 wide, and the next column's middle is 190 away, so a reading covers that column's round. This line accepts the covering; nothing else in the tree's layout changes.
- The round's press is a circle inside a square zone, through `createChromeRound` in `src/ui/chrome.ts` (a `reaches` hook already widens it); a bridge that took the round's hover would light the round's veil off its circle or cut its right click.
- `drawRun` in `src/ui/plate.ts` already answers the names it drew; the tree drops them today. The ledger wires its goal's names to its small cards in `src/ui/pinned-achievement.ts` (`goalReadOf`), the stack in `src/ui/stack.ts` has its own chain over the large card, and the campaign screen raises a card large through `large.show`.
- The reading lives in the tree's scrolled root; the tree does not move while a reading stands (a drag and the pan keys lower it), but a window resize does lay the room out again: the small cards follow their names then.
- Hovers and tooltips under a rising scrim end through the game's own pointer reading, never Phaser's over and out: `docs/PHASER.md`, the two pointer entries (`followPointer` in `src/ui/pointer.ts`).
- The proof test today asserts the opposite: "the pointer on a round raises its reading … and takes it down as it leaves the round, onto the reading itself included" in `e2e/tree.spec.ts`.

**Plan:**

1. The reading takes the pointer and the bridge stands from the round's middle to it; the reading stands and goes down by the rule above, the drag and the pan keys lowering it as today. Leaves the reading reachable, its names still inert.
2. The reading's names raise their small cards and show large on a right click through the ledger's door, the chain going down with the reading and under any scrim. Leaves the line's behaviour whole.
3. `docs/META-SCREENS.md` and `docs/PRESSES.md` as the Spec writes them; the comment in `src/ui/tree.ts` saying the reading takes no pointer corrected.
4. `e2e/tree.spec.ts`: the reading test rewritten to the new rule — the reading stands as the pointer crosses the bridge near the round's top and onto the reading, a rest on a card's name raises `small-card-0` reading that card's face, a right click on it shows it large, and the pointer leaving the reading takes it down.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tree.spec.ts -x`. CI proves the rest on the push, `e2e/inspect.spec.ts`, `e2e/reference.spec.ts`, `e2e/pin.spec.ts`, `e2e/campaign.spec.ts` and `e2e/tutorial.spec.ts` among them.
