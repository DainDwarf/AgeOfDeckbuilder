# The batch back on its texture units

**Line:** The batch back on its texture units — `src/main.ts` no longer holds the batch to one texture unit, `docs/PHASER.md` holds no entry on the rotated Text's tear and states what the batch's units cost, a rotated card's text stands whole under software drawing, and CI's time on the delivered commit is read against the runs before it. Doc-impact: `docs/PHASER.md`.

**Spec:** `docs/PHASER.md`.

- _Text_: the entry **A rotated Text tears in a multi-texture batch** is deleted whole. 4.3.0 rounds the texture id before it compares (`src/renderer/webgl/shaders/src/GetTexture.glsl`, its `#else` branch; the 4.3.0 changelog's fix for #7372), so the trap is gone.
- _Filters and masks_, the entry **A filter's second texture binds only under the renderer's `maxTextures`**: its sentence "The cap stays at Phaser's default; the batch's own count is the knob the tearing needs." becomes "The cap stays at Phaser's default."
- _Textures_, a new entry at its end, its citations read on 4.3.0's lines:

  > **The batch draws on every texture unit the renderer has, and under software drawing each unit costs.** The render node manager sets `maxParallelTextureUnits` to the renderer's `maxTextures` on a desktop (`src/renderer/webgl/renderNodes/RenderNodeManager.js:142`), and the batch shader is built for that many samplers, picking each pixel's by a chain of compares (`src/renderer/webgl/shaders/src/GetTexture.glsl`); the game leaves it there. On the chronicle screen at turn 1 the batch draws 22 times a frame against 137 on one unit, the frame the same on a card and about 5 ms slower under Playwright's software drawing, 92 ms against 87.

No player-facing sentence.

**Doc-impact:** `docs/PHASER.md`.

**Scope:** In: the `setMaxParallelTextureUnits(1)` call in `src/main.ts`'s `READY` handler and the two-line trap comment above it go; the `renderer` constant stays, the anisotropic filter and the restore listener read it. The three `docs/PHASER.md` edits above. Out: the config's `maxTextures`, untouched (the mask's second unit rests on it); the restore listener and its comment, which are the next line's; `CHANGELOG.md`, written at the version bump only. The choice was the user's: Phaser's default over a count of the game's own, though one unit measured about 5 ms faster a frame under software drawing and the same on the RTX 3080 Ti; CI's real cost is read on the delivered commit, not argued in advance.

**Traps:**

- `docs/PHASER.md` _Filters and masks_ names `maxTextures` and the batch's count as two different knobs: the config's `maxTextures` caps every draw's units, a filter's included, and at one the Mask filter samples an unbound unit. Nothing here touches the config.
- The measurements behind the new entry were taken by a throwaway probe, `.playwright/units-probe/` (its own config, port 5373; `frame-software.txt`, `frame-gpu.txt`, the hand shot `hand-16.png`). The entry's numbers are those, not to be measured again.
- The tear showed only under SwiftShader, on the hand's outer cards, turned by `FAN` in `src/ui/hand.ts`; at 4.3.0 on sixteen units the shot shows their titles whole.

**Plan:**

1. `src/main.ts`: the call and its comment removed; the boot otherwise as it stands.
2. `docs/PHASER.md`: the three edits, in the same commit.

**Verify:**

- `npm run check`, `npm run lint`, `npm test`.
- Proof spec: none. The rotated card's text is proved by the visual check: the chronicle screen at turn 1 (`settledOn(1)`) under the e2e's headless Chromium, the hand's outer cards' titles shot and read whole, no strip missing.
- CI proves the whole suite on the push.
- After CI lands, the hand-back reads CI's time on the delivered commit against the last five green runs on `main` before it: the eight e2e shards' job minutes summed (`gh run view <id> --json jobs`), and the median per-test ratio over the tests whose titles are in both runs (each `✓ n e2e/<spec>:<line> › <title> (<secs>)` line of `gh run view <id> --log`). Both numbers are reported with the spread of the five runs before, and said to be within it or not.
