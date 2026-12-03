# The count of units still holding a move

**Line:** **The count of units still holding a move** — a silver button over End turn reads the count of the player's units the map does not dim, under the units' shield, standing on every turn while one can still act and down at none, on the settle phase, while a deal stands and from the End turn press until the next hand; the pointer resting on it reads `Units that can still act`, and a press on it does nothing; the dim and the count are one rule in `src/rules/`; `e2e/units-count.spec.ts` green. Doc-impact: `docs/CHRONICLE-SCREEN.md`, `docs/MAP-SCREEN.md`.

**Spec:**

`docs/CHRONICLE-SCREEN.md`: a new section after _The end-turn button_, written out:

> ## The count of units to act ✅
>
> **A button over End turn counts the player's units that can still act**: the player's units the map does not dim ([`MAP-SCREEN.md`](MAP-SCREEN.md)), so the count and the map never disagree. It is a button of the kit's silver, as the four buttons of the top right corner are, 32 units tall, wearing the units' shield and after it the bare count, both in the dark ink a window's button reads its word in, as wide as they ask and never narrower than it is tall. It stands centred over End turn, its foot a little over End turn's top and clear of the turn's chip, wherever End turn stands, and stays centred there as the count widens.
>
> It stands on every turn the screen stands on while one unit of the player's at least can still act, in city mode as on any turn, and is down where none can, on the settle phase, while a deal stands, and from the End turn press until the screen stands on the next hand, as the resource bar's reading of the end of turn is. It reads the chronicle as it stands and reads again at each change that lands, as the dim does: the step that leaves a unit nothing to do takes it off the count as the map dims it. It never stops End turn and never warns.
>
> The pointer resting on it raises a tooltip over it reading `Units that can still act`, as End turn's raises its name. It stops a press as anything standing over the map does, and a press on it does nothing: it wears neither the hover look nor the pressed look.

`docs/MAP-SCREEN.md` → _What a unit wears_: after the dim's paragraph's first sentence, add:

> The button over End turn counts the units this leaves undimmed ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)).

`src/ui/text.ts`, the tooltip's one entry, its key the implementer's: `Units that can still act`.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (the new section), `docs/MAP-SCREEN.md` (_What a unit wears_, one sentence).

**Scope:**

- **In:** the count's button, its count, its tooltip and its place at every window; the dim's rule moved into `src/rules/` as one door.
- **Out, for the next line** (_The next unit, by key and by the count_): the press, which selects the next unit to act and centres the map on it, the key that does the same, and the button's hover and pressed looks. **Out, for the Life at rest rung:** the units' swaying, which will read the same door.
- **What counts:** exactly the units the map does not dim (`docs/MAP-SCREEN.md` → _What a unit wears_): the player's units alone; a worker counts while it holds an action; any other unit counts while it has a tile in its reach or a unit its attack reaches; an attack that would declare war counts for nothing. An enemy is never counted.
- **When it is down:** at a count of none (nothing stands, no `0`); on the settle phase, where no unit is dimmed and every unit would count; while a deal stands, its window whole or minimized; from the End turn press until the screen stands on the next hand. Those last three are the very span the resource bar's reading of the end of turn is down for; the count reads the same condition. In city mode it stands as on any turn.
- **Its look:** the kit's silver button (`BUTTONS.silver`), 32 units tall, as the pitch drew it: the shield 18 units across, 5 units before the count, the count in bold 16px, 11 units of padding at each end, both in `LOOK.metalInk`, the shield with no outline; at a count of 3 it stands 53 by 32. Never narrower than 32. Its foot stands 16 units over End turn's top, so it clears the turn's chip, which overhangs End turn's top right corner (the pitch's 12 left a unit of air above the chip). It wears the normal look whatever the pointer does.
- **The tooltip:** the name alone, no sentence, placed over the button as End turn's is over End turn.
- **The press:** the button takes the pointer so a press on it never reaches the map, and does nothing; the next line makes it act.
- **Reconcile, each likeness and its choice:**
  1. _The dim and the count_ become one. The dim's rule, its worker clause and its settle-phase clause included, leaves `src/ui/map.ts` (`shadeOf`, which holds them today) for one door in `src/rules/`; the map's shade and the count both read it. The next line's key and the Life at rest rung will read it too.
  2. _The button and the kit's silver buttons_ (the four of the top right corner, `createSquareButton` in `src/ui/menu.ts` over `createSignButton` in `src/ui/chrome.ts`): it is that button as it is. What differs is meant and is what it takes as a parameter: a count beside the sign, and a width that follows the count.
  3. _The shield and city mode's panel count of the player's units_: the same glyph (`population`'s shield, `material-design-icons/shield-account.svg`), counting a different thing, all the player's units against those that can still act. They stay apart; the glyph is shared as it stands.
  4. _When it is down, and the resource bar's reading of the end of turn_: the count goes through the condition the bar's reading uses, not a copy of it.
  5. _Its tooltip and End turn's_: the same tooltip, raised over the box as `nameOver` raises End turn's name.

**Traps:**

- `anythingByHand` (`src/rules/chronicle.ts:1375`) runs `byHand`, the unit's reach, and the map already runs it for each of the player's units at every render to shade them (`src/ui/map.ts:1493-1498`, `:1509`, `:1749`). The count reads that same reading off the one door, never a second pass over the units per render.
- The worker clause and the settle-phase clause live in the UI today, not in `anythingByHand`. The door holds all three; `anythingByHand` keeps its `warCounted` parameter for its other caller, the aim (`src/ui/map.ts:1621`), which counts war.
- `src/rules/units.test.ts:532` already tests `anythingByHand` with and without war; the door's test sits beside it.
- The turn's chip overhangs End turn's top right corner (`src/ui/piles.ts`, the count's `lay`); the button's box is laid where End turn's is, in `src/ui/tray-layout.ts`, at every window, and `src/ui/tray-layout.test.ts` holds that layout's tests.
- [`docs/PHASER.md`](../../docs/PHASER.md) → _What the pointer is over_: the button coming up under a resting pointer gets no `pointerover`, and its going down no `pointerout`; the tooltip follows the game's own reading.
- → _The pointer across scenes_: stopping a press from reaching the map.
- → _Textures_: the NineSlice squeezed along one axis, as a narrow silver button is.
- → _Text_: a count rewritten at each render costs nothing where it did not change.
- → _Under a Playwright spec_: an object made interactive is hit-tested from the next frame; paint order is read off pixels, never the scene graph.

**Plan:**

1. `src/rules/`: the dim's rule as one door, with its Vitest beside `units.test.ts`; `src/ui/map.ts` shades through it. Leaves the map drawn as before and the rules tests green.
2. `src/ui/tray-layout.ts`: the count's box over End turn at every window, the width the count asks taken in, with its test in `tray-layout.test.ts`. Leaves the layout tested, nothing drawn yet.
3. `src/ui/`: the count's button beside End turn on the chronicle screen, built on the kit's silver button, with its tooltip and the conditions it is down under, the tooltip's entry in `src/ui/text.ts`. Leaves the button standing in the game.
4. `docs/CHRONICLE-SCREEN.md` and `docs/MAP-SCREEN.md`: the Spec's sentences as written.
5. `e2e/units-count.spec.ts`: the proof. Leaves the line proved.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- The proof, `npx playwright test e2e/units-count.spec.ts -x`. On a chronicle whose player holds five units, two of them spent (the fixture `hurtBesideAnEnemy(campaignWith(...))` in `e2e/chronicle-screen.ts` grows to it), the spec checks:
  - the button stands reading `3`, centred over End turn and clear of its chip, at 1280 by 720 and at 1920 by 1080;
  - a step that leaves a unit nothing to do brings it to `2` as the map dims that unit;
  - with every unit spent the button is down;
  - it is down on the settle phase and while a deal stands;
  - resting the pointer on it raises `Units that can still act`;
  - a left click on it leaves the selection and the map's view as they stood.
- CI proves the rest on the push; those reading the dim are `e2e/move.spec.ts`, `e2e/attack.spec.ts`, `e2e/faction-signs.spec.ts`, `e2e/civilization-mode.spec.ts`, `e2e/deck-editing.spec.ts` and `e2e/collection.spec.ts`.
