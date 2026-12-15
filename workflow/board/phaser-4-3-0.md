# Phaser 4.3.0

**Line:** Phaser 4.3.0 — the pin moved from 4.2.1 to 4.3.0, shapes and strokes drawn as 4.3.0 draws them, and `docs/PHASER.md` read again on it: every citation on 4.3.0's lines, each entry whose mechanism changed restated, the entries a fix made moot gone, the diamond's among them. Done when `package.json` pins `"phaser": "4.3.0"` with the lockfile to match, every `node_modules/phaser/` citation in `docs/PHASER.md` points at the line of 4.3.0 that says what the entry claims, no page or trap comment names 4.2.1 as the pinned version, and `npm run check`, `npm test` and `npm run lint` pass.

**Spec:** `docs/PHASER.md`, the whole page, by its own opening rule: "A bump of the pin re-reads every citation." Its first sentence names 4.3.0. Each entry is read against 4.3.0's source: where the mechanism holds, its citations move to 4.3.0's file and lines; where the mechanism changed, the entry is restated to what 4.3.0 does, at the page's altitude and in its voice (the fact, what a natural reading or Phaser 3 says otherwise, the citation); where a fix made the entry moot, the entry goes. _Shapes and Graphics_ loses the stroked Polygon's diamond entry (phaserjs/phaser#7361, fixed in 4.3.0). `docs/index.md`'s line for the page names 4.3.0. No player-facing sentence.

**Doc-impact:** `docs/PHASER.md`, `docs/index.md`.

**Scope:**

- In: the pin and the lockfile; the full re-read of `docs/PHASER.md`; `docs/index.md`'s version; the trap comments under `src/` and `e2e/` that state an entry whose mechanism this line restates or removes, re-shaved to what is true on 4.3.0 or cut where no trap remains; `.claude/agents/ui-check.md`'s startup banner line (`Phaser v4.2.1` becomes `v4.3.0`).
- Out, kept for their own lines: the batch's one texture unit and the torn rotated Text — the _Text_ entry on phaserjs/phaser#7372 keeps its words, only its citations of the workaround (the render node manager, the batch handler) move to 4.3.0's lines; `src/main.ts`'s `setMaxParallelTextureUnits(1)` and its comment stay; `.claude/agents/ui-check.md`'s SwiftShader paragraph naming #7372 stays. The restored context's mipmaps — the _Textures_ claim that a restored context makes a texture anew with its mipmaps keeps its words, only its citations move; the comments in `src/main.ts`, `src/ui/map-border.ts` and `src/ui/marble.ts` repeating it and the listeners stay.
- Out: any change to how the game draws. 4.3.0's drawing is taken as it comes, the cut's probe having shot the screens on both versions. Code that works around a 4.2.1 mechanism 4.3.0 changed — a stroke drawn on a canvas or filled in triangles because a Graphics had no joins at 2 units — stays as it is; only its comment is re-shaved. Each such workaround is named in the report, for the user to make a line of or not.
- Corner case: a citation whose 4.2.1 code is gone from 4.3.0 with the entry's mechanism intact elsewhere is re-cited where the mechanism now lives. One whose mechanism is gone and is not one of the two kept entries is restated or removed by the rule above, and named in the report.
- Corner case: if 4.3.0 turns out not to fix #7361, the diamond entry stays restated on 4.3.0 and that is a deviation.
- Reconcile: nothing in the tree does this job; the page's own rule is the procedure.

**Traps:**

- 4.3.0 rewrote the stroke path: under the new game config setting `render.sdfShapes`, on by default and not set in `src/main.ts`, a Graphics stroke is drawn by a fragment shader with joins that come to a point (cut at a miter limit) at every width, and no pixel is drawn by two segments (`node_modules/phaser/src/renderer/webgl/renderNodes/StrokePath.js`, its class comment). The _Shapes and Graphics_ entry on joins above a width of 2 and the two trap comments that repeat it (`src/ui/map-path.ts`, `src/ui/map-border.ts`, both "a Graphics strokes 2 units wide or less …") are the first restatements this finds; `map-border.ts`'s "two strokes over one point stand stronger than one" is part of the same claim. `Graphics.js` and `GraphicsWebGLRenderer.js` grew by hundreds of lines too: the command buffer entry is read closely.
- Every one of the 81 cited files differs between 4.2.1 and 4.3.0, if only by a header line, so no citation is assumed to hold its line number: each is opened.
- Around 50 comments under `src/` and `e2e/` point at `docs/PHASER.md`; only those stating a restated or removed entry change. The comment hook flags any block over three lines that an edit touches.
- Every dependency is pinned exactly (`DOGMAS.md` _Stack_): `"4.3.0"`, no caret.
- `docs/PHASER.md` is one line per paragraph (`npm run fmt` unwraps it).

**Plan:**

1. The pin moved and installed; `npm run check` and `npm test` green on it, so the tree builds on 4.3.0 before any page changes.
2. `docs/PHASER.md` read section by section against 4.3.0's `node_modules/phaser/src`, each entry re-cited, restated or removed; the version named on the page and in `docs/index.md`.
3. The trap comments under `src/` and `e2e/` stating a restated or removed entry re-shaved; the banner line in `.claude/agents/ui-check.md`.
4. The report lists, by section, the entries restated and removed with the 4.3.0 change behind each, and the workarounds left standing that 4.3.0 makes moot.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: the line changes nothing on screen of its own; the cut's probe ran the whole suite green on 4.3.0. CI proves every spec on the push. Visual check: none, the cut's probe having compared the screens on both versions.
