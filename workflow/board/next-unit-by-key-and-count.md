# The next unit, by key and by the count

**Line:** **The next unit, by key and by the count** — a left click on the count's button and the next-unit key, E until rebound, select the next of the player's units the map does not dim, in the order they entered the map, the map centring on it as a log line's click centres it; the button wears the hover and the pressed look, and is down while city mode is on, where the key does nothing; `e2e/next-unit.spec.ts` green. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/INTERFACE.md`, `docs/MAP-SCREEN.md`.

**Spec:**

`docs/CHRONICLE-SCREEN.md` → _The count of units to act_, as shipped by `94a374c2` and `f89700ce`:

- In the second paragraph, the first sentence becomes:

  > It stands on every turn the screen stands on while one unit of the player's at least can still act, and is down where none can, on the settle phase, while a deal stands, and from the End turn press until the screen stands on the next hand, as the resource bar's reading of the end of turn is; and it is down while city mode is on, from the press that enters it until the press that leaves it, at once each way, since no press in city mode works a unit.

- The third paragraph is replaced by two:

  > The pointer resting on it raises a tooltip over it reading `Units that can still act`, as End turn's raises its name. **A left click on it selects the next of those units**, in the order they entered the map: the one after the unit selected, the first after the last, and the first where the selection is anything but a unit of the player's, a spent one included as a place to count from. The unit is selected as a left click on it selects it, lit and marked, and the map centres on it as a log line's click centres the map on its tiles, its zoom as it stood and wherever a drag would pan it, the unit already selected centred again. The click lets go of what is being aimed, as a left click on any thing does, and leaves the inspection standing. While a command plays out a click on it does nothing. It wears the hover look and the pressed look as the buttons of the top right corner do; the right click does nothing there, and it stops a press as anything standing over the map does.
  >
  > **The next-unit key** does what a left click on the button does, and does nothing where the button is down, or while a held press carries a unit, a population or a card.

`docs/INTERFACE.md` → _The menu_, the Controls paragraph: the list of keys reads "… the city key, the yield key, the icons key, the inspection key, the next-unit key, and the back key …".

`docs/MAP-SCREEN.md` → _Selecting_: after "Nothing more.", add:

> The count of units to act and the next-unit key select a unit of the player's as a left click on it does ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)).

`src/ui/text.ts`: the Controls row's label, `control.next-unit`: `Next unit`.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_The count of units to act_), `docs/INTERFACE.md` (_The menu_, one list), `docs/MAP-SCREEN.md` (_Selecting_, one sentence).

**Scope:**

- **In:** the button's left click, the next-unit key and its Controls row, the button's live looks, the button down in city mode.
- **Out:** a key bound to End turn (Space was set aside for later, maybe for city mode); selecting the next unit by itself once one is spent; a previous-unit key.
- **The order:** the order the units entered the map, which is the order of their numbers. The next is the first counted unit after the unit selected in that order, wrapping to the first; a selected unit that is spent or otherwise not counted is still the place counted from; a selection that is a tile, an enemy, a card, the claim or nothing starts at the first. One counted unit, already selected: the press centres on it again and the selection stands.
- **The selection:** exactly what a left click on the unit's tile out of city mode makes: the unit selected, lit and marked, being aimed, read by the summary; the inspection untouched. A card or a unit being aimed is let go first, so the press is never the card's play on that tile.
- **The pan:** the log line's centring, on the one tile: always centres, even a unit already in view; the zoom stands; it pans only where a drag would (not under a scrim).
- **City mode:** the button is down at once from the press that enters the mode until the press that leaves it, with no motion of its own, and the key does nothing meanwhile. This reverses the shipped "in city mode as on any turn" (the user: city mode means no unit interaction).
- **When nothing happens:** the button down (none to act, the settle phase, a deal standing, from the End turn press until the next hand, city mode); a command playing out; a held press carrying a unit, a population or a card. A held press panning the map is no exception: the key acts.
- **The key:** a control of its own with two slots, E in the first and the second empty, listed after Inspect and before Back. A stored set of keys from before this line takes E where nothing it holds binds E, as every control missing from a store does.
- **The looks:** the corner buttons' live silver look, hover and pressed, and the pointing hand. The tooltip is unchanged. The right click does nothing.
- **Reconcile, each likeness and its choice (all through the standing one as it is):**
  1. _The pan and the log line's click_: the same centring (`centreOn`).
  2. _Letting go of the aim_: the press is a left click on a thing over the map, which already lets everything aimed go; the key goes through that same letting go before it selects.
  3. _The selection_: the selection a step or an attack makes as it re-selects the unit where it landed.
  4. _Nothing while a command plays out_: the gate the city key reads.
  5. _The live looks_: the button as the corner buttons and End turn are when live.
  6. _Down in city mode_: the count's existing down-conditions, plus city mode, at once, not with the settle panel's fade.
  7. _The Controls row_: a row of the standing form; the window grows from 664 to 701 units of 720.

**Traps:**

- `unitsToAct` (`src/rules/chronicle.ts`) answers a set of unit numbers in `chronicle.units` order; the order wanted is the numbers' (they come from `nextUnit`, rising as units enter). Check the two agree, or order by number.
- `commandUnit` (`src/ui/chronicle-scene.ts:569-573`) re-selects the walked unit once its play-out ends: a press during the walk would be overridden, which is why the press and the key are gated on `playing`, as the city key is (`:733`, `:749`).
- The button's press reaches `leftClicked`'s `thing` case, which calls `unaimAll` (`chronicle-scene.ts:844-849`); the key, read beside the other controls (`:934-953`), lets go through `unaimAll` itself.
- `src/ui/units-to-act.ts` builds the button with `live: () => false` and is told `live(on)` with the bar's reckoning (`chronicle-scene.ts:331-334`); city mode is a second, separate reason for it to be down, not a change to the reckoning's switch, which city mode leaves standing for the bar.
- A button going down under a resting pointer as city mode is entered: [`docs/PHASER.md`](../../docs/PHASER.md) → _What the pointer is over_; its tooltip goes down with it.
- → _Keys_: the new control rides `onKeyDown` and `bindings`; a default the browser owns is none here, E being bare.
- → _Under a Playwright spec_: an object made interactive is hit-tested from the next frame.
- `e2e/controls.spec.ts` reads every row (`AS_FOUND`) and `src/ui/bindings.test.ts` the defaults: both grow by the row. `e2e/units-count.spec.ts` has a test (line 234) asserting that a left click on the button leaves the selection and the map's view as they stood and that it wears neither look: that test is rewritten by this line.
- The Controls window's height is `bodyHeight` in `src/ui/menu.ts`; 701 of 720 units leaves under ten above and below.

**Plan:**

1. `src/ui/bindings.ts`, `src/ui/text.ts`: the next-unit control, its default and its label, with `bindings.test.ts`. Leaves the row in Controls, the key doing nothing.
2. `src/ui/units-to-act.ts`, `src/ui/chronicle-scene.ts`: the button live with its looks and down in city mode; the press and the key selecting the next unit and centring the map, with their gates. Leaves the line playable.
3. `docs/CHRONICLE-SCREEN.md`, `docs/INTERFACE.md`, `docs/MAP-SCREEN.md`: the Spec's sentences as written.
4. `e2e/units-count.spec.ts` and `e2e/controls.spec.ts` brought to the new rule; `e2e/next-unit.spec.ts`, the proof. Leaves the line proved.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof, `npx playwright test e2e/next-unit.spec.ts -x`, on the fixture `e2e/units-count.spec.ts` uses (five units of the player's, two spent):
  - a left click on the button with nothing selected selects the first counted unit by number, lit, and the map's middle comes to its tile;
  - E then selects the next, skipping the spent ones, and after the last comes back to the first;
  - with a spent unit selected, E selects the first counted unit after it;
  - with a card being aimed, the click lets the card go and plays nothing;
  - in city mode the button is down and E selects nothing and pans nothing; leaving the mode brings the button back;
  - the button wears the hover look under the pointer, and the right click on it changes nothing;
  - E rebound in Controls to another key moves the press to that key.
- Also run `npx playwright test e2e/units-count.spec.ts -x` and `npx playwright test e2e/controls.spec.ts -x`, both changed by this line.
- CI proves the rest on the push; those near it are `e2e/move.spec.ts`, `e2e/attack.spec.ts`, `e2e/log.spec.ts`, `e2e/city-mode.spec.ts`, `e2e/press.spec.ts` and `e2e/inspect.spec.ts`.
