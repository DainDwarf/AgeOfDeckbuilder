# End turn out of the scene

**Line:** End turn out of the scene — the End turn button, a whole widget living inside the chronicle scene with four helpers made only for it, becomes a piece of its own. Done when `src/ui/end-turn-button.ts` holds the button as listed under Scope, `src/ui/chronicle-scene.ts` holds none of it beyond the one call creating it and the presses it hands in, and `npm run check`, `npm test`, `npm run lint` and `e2e/buttons.spec.ts` pass.

**Spec:** no design page changes; the line is code motion, nothing on screen moves. `docs/CHRONICLE-SCREEN.md` _The end-turn button_ and `docs/INTERFACE.md` stay the spec of what the button does, unchanged. No player-facing sentence.

**Doc-impact:** none — no `docs/` page cites where the button's code lives.

**Scope:**

- In — moved to `src/ui/end-turn-button.ts`: the private method `addEndTurn` of `ChronicleScene` (`src/ui/chronicle-scene.ts`, from about line 1111) as a module-level creator taking the scene, in the shape its neighbours have (`createResourceBar`, `createPiles`, `createDisplayButton`: scene, stratum, what it reads, its presses); and the four helpers and the type made only for it, `EndTurnAs`, `endTurnAs`, `signOf`, `nameKeyOf`, `turnChipped` (about lines 131–172). The part it hands back keeps its contract: `render`, `play` (the turn's roll on the `turn` group), `live`.
- Stays in `src/ui/chronicle-scene.ts`: the call creating the button (about line 708) with its three presses — ending the turn through the play-out, whether the deal window stands minimized, bringing it back — and every place that drives `live`, and the button's place in the parts' list.
- Out: no rename of any identifier or object name; the named objects `end-turn`, `end-turn-veil`, `end-turn-count`, `end-turn-leaving` keep their names, so no spec changes. No behaviour change: the deal's button live under the minimized window alone, interactive dead or live so no press reaches the map, the roll's motion and the render taking it down, all as they stand.
- Reconcile, nothing merged: the sign button stays `createSignButton` and `createVeil`/`veilOverFitted` in `src/ui/chrome.ts`; the chip, its count text and the tooltip name stay `createCount`, `countText`, `onCount`, `nameOver` in `src/ui/piles.ts`, read by the new module as they are; the chip's roll is the game's only motion of its kind and stays the button's own.

**Traps:**

- `Part` is a type local to `src/ui/chronicle-scene.ts`; the neighbours (`src/ui/piles.ts`, `src/ui/resource-bar.ts`) export their own part type that matches it structurally. How the new module types what it hands back is the implementer's call; it must not import `chronicle-scene.ts` (the scene imports it).
- The method reads `this` as the scene (`this.tweens`, every `create*` call, `onResize(this, …)`, `stopMotion(this, …)`): each becomes the scene handed in.
- `DOGMAS.md` _Stack_: a piece the scene builds never imports `src/content/`; the button reads no catalogue today, keep it so.
- Imports that only the button used leave `src/ui/chronicle-scene.ts` (read on 2026-12-01: `ButtonSign`, `TextKey`, `STEEL`, `createSignButton`, `createVeil`, `veilOverFitted`, `countText`, `createCount`, `nameOver`, `onCount`, `trayNow`, `EASE`, `ended`, `type Box`); `dealWaiting` and `onSettlePhase` stay, the scene reads them elsewhere. `npm run lint` flags an unused one.
- Comments move with their code unchanged; the comment hook flags moved blocks over three lines: each is an existing trap, said so in the report, never paraphrased afresh.

**Plan:**

1. `src/ui/end-turn-button.ts` made with the button, its type and its four helpers; it compiles on its own.
2. `src/ui/chronicle-scene.ts` calls it where it called `addEndTurn`, the method, the helpers and the now-unused imports gone.

**Verify:** `npm run check`, `npm test`, `npm run lint`. Proof: `npx playwright test e2e/buttons.spec.ts -x`. CI's on the push: `minimize.spec.ts` (the deal's button), `press.spec.ts`, `hover.spec.ts`, `settle.spec.ts` and the rest of the suite.
