# The capstone's landing window after a play-out let go

**Line:** The capstone's landing window after a play-out let go — a play-out let go of before its landing (the window resized, an abandon) while the turn's banner holds it raises the deal's window but skips the capstone's landing window. Done-condition: an end of turn that lands the capstone, its play-out let go of by a change of the window's shape under the turn's banner or under the landing's window standing whole, stands the landing's window whole with no flash and the row on its landed reading, no deal's window over it; closed, it goes with no flight and the deal's window rises; `e2e/capstone.spec.ts` proves both, and `docs/CHRONICLE-SCREEN.md` _Motion_ says so.

**Spec:** `docs/CHRONICLE-SCREEN.md` → _Motion_, the paragraph **The capstone lands into the ledger**. After its sentence "A play-out let go of takes it down, the row standing on its landed reading or the tab in its glow, and so does the ledger folded or brought back under the flight.", add:

> A play-out let go of before the window has risen, or while it rises or stands, stands it whole at once and with no flash, the screen's edges glowing as long as it stands: closed, it goes with no flight, the row already on its landed reading or the tab in its glow, and what the end of turn opens after the landing, a deal's window or the ending, rises then.

No player-facing text is added.

**Doc-impact:** `docs/CHRONICLE-SCREEN.md` (_Motion_, the one sentence above).

**Scope:**

- In: a play-out let go of by a change of the window's shape (and by the console's unit entering, which lets go the same way) at any point of an end of turn that lands the capstone — before the landing's stage is reached (the turn's banner holding it, or anything ahead of it), while the window rises, while it stands whole — leaves the landing's window standing whole, no flash, the edges' glow standing; the deal's window, or the ending screen, waits for its close instead of replacing it. Closed, the window goes at once, as the let-go landing's window closes today (`'let go'` phase), with no flight; the ledger already stands on its landed reading, as the screen standing on the play-out's end paints it.
- Out: an abandon. The abandon cuts "whatever the screen was in the middle of" (_The abandon warning_): the ending screen rises at once over the landing's window or its absence, as today. A let-go during the panel's flight to the ledger is out too: the window has closed, and today's take-down already stands the row landed.
- Corner cases: a chronicle opened past its landing, or opened on a deal, never raises the landing's window (only the opening's, as today) — the landing's window is raised by a landing the screen let go of, never read off the chronicle alone. A second resize under the let-go window changes nothing about it. The let-go window takes presses at once: it is whole.
- Reconcile: the let-go window is the shipped `'let go'` phase of the landing's window, gone through as it is; the deal waiting for the window's close is the shipped way the opening's capstone window holds a deal until it closes (`closeCapstone`'s `'opening'` case standing the screen as the chronicle stands), gone through as it is. No new form.

**Traps:**

- `playStages` returns early once `this.sequence` is no longer the running one, so a let-go before the `capstone-landing` group never calls the overlay's `play` for it; `jumpToEnd` then stands the screen on `running.leaves`, and the overlay's `render` → `standAs` raises the deal's window there. Whether a landing was skipped is a fact of the stages left unwalked (or of the screen not having raised it), never of the chronicle alone: `capstoneLanded(leaves)` also holds for a chronicle opened past its landing.
- A landing's window already risen and let go (`riseLanding`'s `letGo`, through `takeDownFlourishes` → `overlay.takeDown`) is then replaced by `standAs` → `showDeal` in the same `stand`, since `standingDeal` is undefined; the fix covers both paths.
- `this.abandon` runs `jumpToEnd` before playing the abandon's stages, so whatever `jumpToEnd` raises must give way to `raiseEnding` cleanly: the landing light (the edges' glow, the flash holder) and `landingDown` must not survive under the ending screen.
- The skipped landing's `closed` promise resolves into a `playStages` that has already returned; it must not stand the screen a second time.
- `docs/PHASER.md` for the overlay scene's strata and the held clock.

**Plan:**

1. `src/ui/chronicle-scene.ts` and `src/ui/overlay.ts`: a play-out let go of on an end of turn landing the capstone leaves the landing's window standing whole with no flash, whether it had risen or not, and the screen's stand onto the play-out's end raises a deal's window or the ending only once that window is closed. The abandon still ends on the ending screen with nothing of the landing left.
2. `e2e/capstone.spec.ts`: the proof — a seed whose landing turn ends on a deal (`beforeTheLanding` with an answer keeping `landed.deals.length > 0`), on the held clock: under the turn's banner, a change of the viewport's size stands the capstone's window whole, `capstone-flash` not drawn, the row on its landed reading, the deal's window not standing; a click on the capstone takes it down with no flight and the deal's window rises. A second case: the landing's window standing whole, a change of the viewport's size leaves it standing and the deal's window waits for its close.
3. `docs/CHRONICLE-SCREEN.md`: the sentence in _Spec_.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/capstone.spec.ts -x`. CI proves the rest on the push, `e2e/turn-banner.spec.ts`, `e2e/window.spec.ts` and `e2e/ending.spec.ts` among them.
