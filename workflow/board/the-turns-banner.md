# The turn's banner

**Line:** **The turn's banner** — as a turn opens, the first after the settle phase as any other, a banner reading the turn lands over the map while the turn rolls in on End turn's chip, stays and fades, the draw playing under it and a window the turn opens waiting for it; `docs/CHRONICLE-SCREEN.md` and `docs/LOOK.md` say so, and a spec sees the banner stand reading the turn the rules give and the deal's window stand only once it has gone.

**Spec:** two pages.

`docs/CHRONICLE-SCREEN.md`, _Motion_. A new paragraph, after **A flourish never slows the turn**:

> **The turn's banner announces the turn**: as a turn opens, the first after the settle phase as any other, a banner reading the turn lands over the map, in the middle of the screen's width and in its upper part, while the turn rolls in on End turn's chip; it stays a moment and fades, all of it at the speed set. It keeps the rules of a yield's rise: the draw plays under it, a press acts at once and the end of turn goes on, the next turn's banner taking its place where it still stands. It is see-through ([`PRESSES.md`](PRESSES.md)). A window the turn opens waits for it: the play-out holds until the banner has gone, and the window rises then. A play-out let go of takes it down. Only a turn opening plays it: a chronicle opened on a turn plays none.

In **A flourish never slows the turn**, the last sentence becomes:

> A moment a chronicle meets once holds the play-out for its whole flourish, and the turn's banner holds it ahead of a window the turn opens.

`docs/LOOK.md`, _The chrome_. A new paragraph, after **An achievement reached.**:

> **The turn's banner** is a ribbon as the ending screen's outcome stands on, as large and in its type, reading the turn as a turn's heading of the log reads it. It lands from a little larger than it stands, as quickly as an achievement's check mark lands, and fades more slowly than it landed. It stands over the map and the chrome, and under every window.

No new player-facing sentence: the banner reads the text entry the log's heading reads, `Turn {turn}`.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_), `docs/LOOK.md` (_The chrome_).

**Scope:**

In, as the user picked them on the page (https://claude.ai/artifact/63T8EsdHPUrXarWEZJmeUo, source and shots in `.playwright/turn-banner/`):

- The banner is the larger ribbon as it stands on the ending screen, 76 tall with words of 44, its centre in the middle of the screen's width and a quarter of the screen's height from its top, laid again as the screen is resized.
- It starts as the chip's roll starts. It lands in 220 ms, from 1.12 times its size down to its size while it comes from see-through to whole, both eased out; it stays 600 ms; it fades in 350 ms, evenly. 1170 ms in all at the designed speed.
- All three parts follow the Animation speed set: at the fastest it lasts 293 ms.
- The draw plays under it, as today: on a turn that opens on no window nothing waits, the hand stands and is live while the banner still stands, and a press acts under it.
- On a turn that opens on a window of its own, the deal's or the capstone's landing, the play-out holds until the banner has gone and the window rises then: the hand and End turn stay dead through the hold, as through any play-out. Measured on the game, the window starts to rise 640 ms after the roll starts today (the roll 400, the draw 240) and 1170 ms after it with the banner, 530 ms later; at the fastest speed 133 ms later.
- Turn 1 plays it as the settle phase ends, though the chip stood on no number before.
- It is see-through: it reacts to no press, raises no tooltip, and a press over it lands on what stands under it.
- The chip's roll stays as it is.

Corner cases decided here:

- **A turn ended under a banner still standing.** The next turn's banner takes its place: the one standing is taken down as the next lands. One banner stands at a time.
- **A play-out let go of**, by a change of the window's shape or by an abandon, takes the banner down with the map's rises and flourishes and the ledger's row, whether the play-out that raised it is still running or has ended, and releases a hold waiting on it: the window the turn opened rises at once, as the screen stands on what the play-out leaves.
- **A window the player opens** under a banner still standing (the menu, a pile's browse, the capstone asked for) takes nothing down: the banner finishes under the scrim, as the map's flourishes do today.
- **City mode entered** under a banner still standing leaves it playing.
- **A chronicle opened, continued or resumed** on a turn plays none, and neither does the settle phase opening: only the tick of a turn does.
- **A chronicle that ends** on the end of turn opens no turn and plays none.

Out: War declared's words, its glyph and its hold of a press, which are that line's; any other banner; any change to the roll, the draw or the windows' own rise.

What the reconcile chose:

- **The ribbon** goes through the larger ribbon as it is, the one the ending screen's outcome and the main menu's name stand on.
- **The words** go through the text entry the log's heading reads.
- **Coming and going** stay apart from a window's, which rises out of nothing in 333 ms and goes in 200 at the wall clock's pace: the banner is a flourish, lands as long as an achievement's check mark lands (220 ms) and follows the speed set.
- **Standing by itself** stays apart from the folded ledger's row on two counts, both meant: the banner stays 600 ms where the row stays 800, and follows the speed set where the row keeps its pace. They share being see-through.
- **Taken down** goes through what takes the map's flourishes down as it is.
- **The hold** has no standing likeness: nothing shipped holds a play-out for a flourish. It is built here as the page's rule states it, a play-out held for a flourish, with nothing in it that knows the banner from another flourish.

**Traps:**

- `docs/PHASER.md`, _Time and tweens_. The stay is a wait that follows the tweens: it runs on the tween manager's time, never on the scene's clock, which the Animation speed does not scale. The tween manager's scale goes back to 1 at every scene start. `killTweensOf` and a scene's shutdown end a tween silently: a hold waiting on a banner's tween that is taken down waits for ever unless the take-down releases it.
- `docs/PHASER.md`, _Layers, Containers and Groups_ and _Text_, for a ribbon and its words scaled as one about the banner's centre.
- `docs/PHASER.md`, _Under a Playwright spec_: Playwright cannot see paint order, and a position read before the next drawn frame is the old one.
- A play-out waits for every motion a part hands it for a stage (`playStages`, `src/ui/chronicle-scene.ts`). The roll is handed for the `turn` group, so the draw already waits for the roll; the banner's motion handed the same way would hold the draw for 1170 ms. The banner is not handed to its stage.
- The two windows a turn opens rise by two different roads: the capstone's landing is a group of the play-out, which the overlay holds until the window closes; the deal's window is raised by the overlay's render as the play-out ends and the screen stands on what it leaves. The hold comes ahead of both.
- A play-out let go of drops its motions and does not stop them (`jumpToEnd`): what a banner's tween chains after it must not run over the screen that stands.
- End turn wears no chip on the settle phase, and the roll of turn 1 has no number leaving: the banner does not depend on the chip standing.
- The banner outlives the play-out that raised it on a turn that opens on no window: the next play-out, a card played under it, starts while it stands, and must take nothing of it down.
- "Banner" in `docs/LOOK.md` already names a piece of the kit, the one whose gold rim frames city mode. The turn's banner stands on a ribbon and is no use of that piece.
- A spec opens on the fastest speed unless it catches the screen inside a motion (`DOGMAS.md`, _Testing_): the proof spec catches the banner standing, so it opens on the designed one, under an installed, held clock as `e2e/reached.spec.ts` catches a flourish.
- Every spec that ends a turn onto a deal or onto the capstone's landing meets the window later than today, by 133 ms on the fastest speed. A helper that waits for the window by a span of time, where one exists, waits for the window standing instead.

**Plan:**

1. The banner standing alone: a part of the chronicle screen that, handed the turn, lays the larger ribbon reading it at its place, plays the landing, the stay and the fade at the speed set, is see-through, and can be taken down at once. Its shape over time is a pure function with its test, as the stamp's is.
2. The banner played as a turn opens: started with the chip's roll on every tick of a turn, the settle phase's end included, never handed to its stage; a banner standing gives way to the next; a play-out let go of and a change of the window's shape take it down with the map's flourishes.
3. The hold: a play-out held for a flourish ahead of a window the turn opens, the capstone's landing and the deal's window both, released as the banner ends or is taken down.
4. The two pages' sentences, as the Spec writes them.
5. The proof spec, and whatever helper in `e2e/` waited on a window by time.

Estimated at 250 to 350 lines changed, one delivery.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- Proof: `npx playwright test e2e/turn-banner.spec.ts -x`, a new spec. On the designed speed, under a held clock: a turn ended onto a turn that opens on no window shows the banner standing, reading the turn the rules give, with the hand already live under it, and gone once its length has passed; a turn ended onto a deal shows the banner standing with no deal's window, and the deal's window standing once the banner has gone; the settle phase ended shows the banner reading the first turn.
- CI's on the push, never run locally: `deal`, `capstone`, `minimize`, `settle`, `end-of-turn-reading`, `log`, `resume`, `continue`, `yield-rise`, `reached`, `landing`, `window`, and the specs of the events and the capstones that end a turn onto their window (`bad-air`, `drought`, `flood`, `grievance`, `predators`, `strangers`, `travellers`, `wildfire`, `long-winter`, `monument`, `siege`).
