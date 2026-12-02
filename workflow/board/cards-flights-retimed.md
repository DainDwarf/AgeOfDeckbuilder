# The cards' flights retimed

**Line:** **The cards' flights retimed** — a block's cards leave one after another, 50 ms apart at the designed speed; a card turns over in 180 ms, narrowing on a curve that gathers speed and widening on one that slows in; a card drawn slows into the hand and a card bound for the discard or the exhaust pile gathers speed as it goes, each over the 250 ms a flight takes today; a unit hit swells for 90 ms each way; every other motion plays on the curve and at the length it has today, and `docs/CHRONICLE-SCREEN.md` _The piles_ says the two things a player sees of it.

**Spec:** `docs/CHRONICLE-SCREEN.md` _The piles_, the paragraph opening "A card discarded or exhausted flies from the hand to its pile". Two sentences are added to it, after "A card drawn leaves the draw pile as a small back, grows as it flies and turns face up where it lands.":

- "The cards of one block leave one after another."
- "A card drawn slows into the hand, and a card bound for a pile gathers speed as it goes."

No player-facing text entry changes. The numbers are the look's and stand on no page.

What the user watched and took, on the review's page (https://claude.ai/artifact/8nqx2h3U5Yjd4R4HTxwUKN, its Recommended set on the cards tab), in Phaser's own names:

| Motion | Today | The line |
| --- | --- | --- |
| One card behind the other, drawn, discarded or exhausted | 20 ms | 50 ms |
| A card turning over, both halves together | 120 ms, `Sine.easeInOut` on each half | 180 ms, `Cubic.easeIn` narrowing then `Cubic.easeOut` widening |
| A card drawn flying from the draw pile to its place in the hand | 250 ms, `Sine.easeInOut` | 250 ms, `Cubic.easeOut` |
| A card flying from the hand to the discard or the exhaust pile | 250 ms, `Sine.easeInOut` | 250 ms, `Cubic.easeIn` |
| A unit hit swelling to 135% and back | 60 ms each way | 90 ms each way, its curve unchanged |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:** In: the five rows above, and the two sentences. Out, each playing exactly as today: the cards already held sliding to their new places as the hand widens (250 ms, today's curve); the shuffle (300 ms, today's curve); a card or a unit let go sliding home (150 ms); the collection's and the deck panel's carried card sliding home; every motion of the map but the swell; the bar's readings, the turn's chip, the infopanel's next card, a deal's window and the ending screen. No named vocabulary of curves, no Motion section in `docs/LOOK.md`: the user could not see a curve's difference on any motion but the cards' flights, and each later motion line picks its own curve on its own page.

Decided here:

- The gap between cards is one number for a block drawn, discarded or exhausted.
- A turn-over is one motion wherever a card turns: the back turning face up where a drawn card lands, and a card turning into the card it became on its way to a pile. Both take the 180 ms and the two halves' curves.
- The swell is 90 ms wherever a unit swells: an attack's target, and a unit damaged or healed by no attacker.
- The two new curves are named for what they tell, as a colour is named for what it means, and the standing curve keeps its name and every other use.
- An end of turn that discards five cards and draws five takes about 0.3 s longer at the designed speed; the user was told and took it.

Reconcile: the flight that carries a card serves five jobs today on one curve (a card drawn, a card to a pile, the cards held re-fanning, the shuffle's back, a carried card sliding home). The curve becomes what the job hands it; the three jobs out of scope hand it today's. The piles' wait for a block to land already reads the flight's length, the gap and the turn-over's length, and stays in step through them.

**Traps:**

- The swell of an attack's target starts 150 ms in, a literal beside the bump that is the lunge's outward length, not the swell's. The lunge is unchanged, so that 150 stays; only the swell's own length moves.
- `src/ui/piles.ts` waits out a block by the same three numbers the hand flies it with (the flight, the gap, the turn-over), so a pile's count ticks once the last card is down. A number changed in one place and not read from the shared one breaks that.
- A yoyo retraces its curve reversed (`node_modules/phaser/src/tweens/tween/TweenData.js:308-313`); the swell keeps its curve, so nothing changes there.
- Phaser takes a curve by its string name; the names are the keys of `node_modules/phaser/src/math/easing/EaseMap.js`.
- At ×4 the new lengths are 22.5 ms a half for the turn-over and 22.5 ms each way for the swell, over one frame of a 60 Hz screen where today's 15 ms are under it: that is the reason for both, and no test asserts a frame count (`DOGMAS.md` _Testing_).
- Specs open on ×4 unless they call `onDesignedSpeed`; eight specs do (city-mode, console, end-of-turn-reading, ending, fog, graphics, pointer-sweep, population-badge). A wait in one of them sized to today's block of cards is read before it is trusted.
- The hand's own resting slide (`src/ui/hand.ts`, a card coming down into the lane) spells the standing curve as a literal; it is out of scope and stays.

**Plan:**

1. `src/ui/card-motion.ts`: the gap and the turn-over take their new lengths; the two curves stand beside the standing one, each named for what it tells; the flight takes the curve its job hands it, today's where none is handed; the turn-over's halves take one curve each. Leaves: every caller compiling, the three out-of-scope jobs on today's curve.
2. `src/ui/hand.ts`: a card drawn flies on the curve that slows in, a card bound for a pile on the one that gathers speed; the cards held re-fan as today. Leaves: the hand's draw and its two ways out as the table says.
3. `src/ui/map-motion.ts`: the swell takes 90 ms each way. Leaves: an attack, a hit and a heal by no attacker swelling alike.
4. `docs/CHRONICLE-SCREEN.md` _The piles_: the two sentences.
5. `workflow/BOARD.md`: the line deleted, and this file with it.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec: `npx playwright test e2e/piles.spec.ts -x`, the end of a turn discarding and drawing through the changed flights with the piles counting what landed. CI's on the push, listed at the hand-back: `broken-motion.spec.ts`, `end-of-turn-reading.spec.ts`, `attack.spec.ts`, `heal.spec.ts`, `hand-aim.spec.ts`, `press.spec.ts`, `console.spec.ts`.
