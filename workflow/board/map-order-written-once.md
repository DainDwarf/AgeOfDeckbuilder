# The map's order, written once

**Line:** The map's order, written once — `map-order.spec` drops its hand-copied list of the map's groups, which every delivery adding to the map has to retype, and keeps what it proves: one order whatever is switched on, a ringed unit among the units, a dragged unit over the others; and whether `docs/LOOK.md`'s ordered list of everything the map draws is needed, or too exhaustive. Done when `e2e/map-order.spec.ts` holds no list of the map's group names and checks each situation it walks against the first one, `docs/LOOK.md` _The map_ → **The map's order.** and `docs/INTERFACE.md`'s UI order read in broad bands as written below, and `npx playwright test e2e/map-order.spec.ts -x` passes.

**Spec:**

`docs/LOOK.md` _The map_, the paragraph **The map's order.** becomes, verbatim:

> **The map's order.** What the map draws stands in one order, the same whatever is switched on. From the ground up: the land with what lies on it, the claim marks and the borders; the buildings and the discs; the marks of the selection and the aim; the units, and the light a city growing and the red a population killed lay on its building; a city's bars and its badge; the yield glyphs and what is read over them; the flourishes and war declared's stamps; and the infopanel, a refusal's note and the tooltip. City mode's dark is no sheet in that order: it is in the paintings themselves, as the fog's is, so it darkens no mark of the selection and no unit, and nothing changes place when it comes on. A unit being dragged is drawn over the other units.

`docs/INTERFACE.md`, the paragraph opening "The chronicle screen is drawn on two surfaces": its first two sentences stay as they stand ("The chronicle screen is drawn on two surfaces: … stands over the whole map. On the map the order is the map's own, which [`LOOK.md`](LOOK.md) states."); everything after them becomes, verbatim:

> On the UI, from the bottom up: the frame of a mode round the whole screen; the band the hand and the piles stand in; the panels along the screen's edges, a panel over its tab, and the buttons beside them; the piles and the resting cards of the hand; the resource bar, the panels hanging from it and the end-turn button; the banners and a minimized deal window; and a card in motion, a card lifted out of the hand and the line naming what it is aimed at. A refusal's note stands over everything on the surface it is raised from but a tooltip and the small card.

The scrim's paragraph after it is unchanged. No player-facing text.

**Doc-impact:** `docs/LOOK.md`, `docs/INTERFACE.md`.

**Scope:**

- In: `e2e/map-order.spec.ts` loses its `ORDER` list. Its first test reads the map's groups at each situation it walks (the city selected, the overlay on, city mode, a card aimed) and holds each one to the groups read at the first: the same names, in the same order, each on the same stratum. The ringed tiles and the units group holding the city's unit and every ringed unit are checked as today. The second test, a dragged unit over the other units, is unchanged.
- In: the two page paragraphs above, rewritten as given.
- In: the docblocks on `MapStrata` in `src/ui/map-scene.ts` that restate the order inside a stratum (the yields' above all) are cut to what is a trap or to nothing, per `DOGMAS.md` _Code_ "Comments are for traps only"; the type's own one-line docblock ("in the order they stand") stays.
- Out, decided with the user: the spec no longer proves that the order matches the page. A group added on the wrong stratum or at the wrong place no longer reds this spec; its own line's spec and the visual check catch it, as `hex-grid.spec` and `claim.spec` already read their neighbours through `mapOrder`.
- Out: the order itself — no group moves in the code. The scrim's paragraph in `docs/INTERFACE.md`. Every other page sentence placing a thing over or under another stands as it is.
- Reconcile: nothing else holds a copy of the order; nothing to merge.

**Traps:**

- `mapOrder` and the `MapGroup` type in `e2e/chronicle-screen.ts` are also used by `e2e/hex-grid.spec.ts` and `e2e/claim.spec.ts`; leave their shape as it is.
- All the map's groups are made when the screen is built, so every situation should read the same set. If a situation reads a group the first did not, or lacks one, that is a finding for the report's Deviations, never a reason to loosen the comparison back to a filter.
- The comment hook flags a docblock over three lines when an edit touches it; `MapStrata`'s yields docblock is one, and is being cut.

**Plan:**

1. `e2e/map-order.spec.ts`: the list goes, the first test holds every situation to the first one; the spec stands proving the line.
2. `src/ui/map-scene.ts`: the `MapStrata` docblocks shaved; nothing else in the file moves.
3. `docs/LOOK.md` and `docs/INTERFACE.md`: the two paragraphs replaced with the text above.
4. `workflow/BOARD.md`: the line deleted; this file deleted.

**Verify:** `npm run check`, `npm run lint`. The proof: `npx playwright test e2e/map-order.spec.ts -x`. CI's on the push: `e2e/hex-grid.spec.ts`, `e2e/claim.spec.ts`, the rest of the suite.
