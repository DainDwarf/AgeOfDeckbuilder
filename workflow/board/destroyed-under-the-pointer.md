# A thing destroyed under the pointer keeps its hover

**Line:** A thing destroyed under the pointer keeps its hover — a thing destroyed while the pointer rests on it never hears the pointer leave, so its hover or its tooltip outlives it; the menu's links alone handle it, each on its own. Done when every tooltip is raised for a thing it names and goes down as that thing is destroyed, the wait for a rest included, at the tooltip's one door; the menu link's and the foot bubble's own destroy handlers are gone; `npm run check` passes and the link test of `e2e/credits.spec.ts` stays green.

**Spec:** `docs/INTERFACE.md` → _What stands over what_, the tooltip paragraph: "a thing rising, falling or coming live under a pointer that holds still is hovered or left as one the pointer moved onto or off." The sentence stands as written and nothing is added to it. The line authors no player-facing sentence: no text-table entry, no card text.

**Doc-impact:** none — `docs/INTERFACE.md` already states the rule, and the line changes nothing the player sees today.

**Scope:**

- In: a tooltip cannot be raised without naming the thing it is raised for, and it goes down when that thing is destroyed. The thing named is the one whose destroying leaves the bubble beside nothing: a face's root for a label or a stat of a card's foot, the answer's plate for a refused answer's tooltip, and otherwise the thing hovered.
- In: the two by-hand rules that do this job today go through the one door and are removed. The menu link's destroy handler goes with its comment (`linkOn`, `src/ui/menu.ts`). The foot bubble's own destroy hook goes, the bubble naming its face as the thing it is raised for (`createFootBubble`, `src/ui/card-face.ts`); what the foot bubble still tracks of which label of which face raised it is its own and stays.
- Out: the hover's door. `onHover` (`src/ui/design-space.ts`) goes on forgetting a hover at its thing's destroy and runs no leave there; see Traps for why. A destroyed thing's hover look dies with the thing, so nothing of it is left to see.
- Out: the small cards. Each owner goes on taking the chain down before it destroys what raised it (the browse's wipe, the large cards' lay, the launch screen's lay, the collection screen's lay, the infopanel's let-go, the hand). Reconcile chose "stay apart": an owner takes the chain down at once, where a pointer moving off a name leaves it the hand-over; with the thing gone there is nothing to hand over to, so the difference is meant.
- Out: the infopanel's own bookkeeping of what its standing card raised, which serves the small cards.
- Out: the launch screen's kind label whose tooltip rises under the browse's scrim. Its cause is a scrim rising, not a destroy, and it waits for the meta screens rung's cut.
- Corner, decided: a bubble still waiting for its rest goes down with its thing as a standing one does, so no bubble is painted beside a thing that is gone.
- Corner, decided: only the thing the bubble was last raised for takes it down. Once a second thing has raised the bubble, or the bubble was hidden, the first thing's destroy does nothing, neither to the bubble standing nor to a rest being waited for.
- Corner, decided: a bubble that goes down with its thing has gone down as any hidden one has, so a thing laid again under the still pointer raises its bubble at once within the hand-over. This is what the two handlers removed do today, both calling the tooltip's own hide.
- Reconcile, the three likenesses: the link's tooltip goes through the shared rule as it is; the card label's bubble becomes one with it, in the shared form; the small cards stay apart.

**Traps:**

- `docs/PHASER.md` → _What the pointer is over_ and _Across a restart_ hold the Phaser facts this line rests on; read them before the code.
- Why the hover's door is left alone: a Container destroys its children in list order (`node_modules/phaser/src/gameobjects/container/Container.js:986-993`) and a destroyed Shape has no geometry left (`src/gameobjects/shape/Shape.js:398-404`). A leave run at its thing's destroy would write to siblings destroyed before it: the Credits address's underline is added before its zone (`makersLaid`, `src/ui/menu.ts`), so the zone's leave would call `setSize` on a dead rectangle and throw. Do not move the rule to `onHover`.
- A game object emits its destroy event before its listeners are removed, with `isDestroyed` already set (`src/gameobjects/GameObject.js:1016-1025`).
- A scene's shutdown destroys the bubble and the things it was raised for alike, in display-list order, so a thing's destroy can reach the tooltip after its own bubble is destroyed. Today's two handlers already call hide at a shutdown; check that the one door is safe there, and report it as a deviation if it is not.
- The tooltip is one bubble per surface (`createTooltip`, `src/ui/tooltip.ts`), raised from eleven places: `src/ui/card-face.ts` (the face's foot), `src/ui/chronicle-scene.ts` (End turn), `src/ui/city-panel.ts`, `src/ui/fold-tab.ts`, `src/ui/menu.ts` (a link, a square button), `src/ui/overlay.ts` (a refused answer), `src/ui/piles.ts` (a pile, and `nameOver`, which the End turn button and the refused answer raise through), `src/ui/resource-bar.ts`, `src/ui/summary.ts`.
- Apart from a link and a card's face, none of the things a tooltip is raised for is destroyed while its screen stands: they are made once, or pooled and hidden. A hidden thing is already left by `followPointer`, since a hidden object is no hit.
- No Vitest file covers `src/ui/tooltip.ts`, and none can: it reaches Phaser. The proof is the spec.
- Comments are for traps only: the comment over the link's handler goes with it, and the new door gets a comment only where a trap above bites.

**Plan:**

1. `src/ui/tooltip.ts`: a raise names the thing it is raised for, and the bubble, standing or waiting for its rest, goes down at that thing's destroy, the corners above held. Leaves the door whole and the raise sites not yet compiling.
2. The raise sites listed under Traps each name their thing. Leaves `npm run check` green and every tooltip falling with its thing.
3. `src/ui/menu.ts` and `src/ui/card-face.ts`: the link's destroy handler and the foot bubble's destroy hook are removed. Leaves the one door as the only place a destroy takes a tooltip down.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `npx playwright test e2e/credits.spec.ts -x`: its link test ends on the back key under a pointer resting on a link and reads the menu's tooltip down, which the link's own handler holds today and the door holds once it is gone. CI proves on the push the other specs that read a tooltip: `browse`, `buttons`, `campaign`, `card-reads`, `deal`, `faction-signs`, `hex-grid`, `hover`, `launch`, `log`, `menu`, `minimize`, `piles`, `pin`.
