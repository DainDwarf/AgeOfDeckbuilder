# A restored context keeps a texture's filter

**Line:** **A restored context keeps a texture's filter** — `docs/PHASER.md`'s claim that a restored context makes a texture anew with its mipmaps corrected, the trap comments that repeat it cut, and the listeners cut down to what a restore does lose. Done when `docs/PHASER.md` _Textures_ says a restored context remakes a texture with the filter it was last given and a canvas texture's `refresh` gives it back the config's filter, no comment under `src/` says a restore brings the mipmaps back, the marble's and the disc shadow's linear filter are set once with no restore listener, and the one restore listener left re-applies the anisotropic filter alone.

**Spec:** `docs/PHASER.md` → _Textures_.

- The TileSprite entry's last sentence, "A texture's `setFilter(LINEAR)` takes its mipmaps out of the reading (…), and a restored context makes it anew with them (`:1711-1728`)", becomes, at the page's altitude: a texture's `setFilter(LINEAR)` takes its mipmaps out of the reading and is kept on the texture's wrapper (`src/renderer/webgl/WebGLRenderer.js:2538-2556`, `src/renderer/webgl/wrappers/WebGLTextureWrapper.js:362-381`), so a restored context makes the texture anew with the filter it was last given (`WebGLRenderer.js:1054-1060`, `WebGLTextureWrapper.js:249-277`, `:391-407`); a canvas texture's `refresh` gives it the config's filter again (`WebGLRenderer.js:2337-2349`, reached through `src/textures/TextureSource.js:374-386`), so a filter set on a canvas is set after its last refresh. Citations are read on the installed 4.3.0 and corrected where a line moved.
- The NineSlice entry keeps its sentence on the restore and gains its reason: the game sets the anisotropy on the card itself, outside the wrapper's record, so the texture a restored context makes anew is without it.

No player-facing sentence.

**Doc-impact:** `docs/PHASER.md`.

**Scope:**

- In: the two entries above; `src/main.ts`'s restore listener re-applying the anisotropic filter alone, its comment saying only that a restore loses the anisotropy (docs/PHASER.md); the marble's linear filter set once at boot; `src/ui/map-border.ts`'s disc-shadow restore listener and its shutdown `off` gone, the filter set once after the canvas's last `refresh` as today; the trap comments in `map-border.ts`, `marble.ts` (its doc comment's clause on the restore) and `main.ts` cut or restated.
- Out: no committed spec; no other texture's filter changes; nothing the player sees changes.
- Corner cases: the disc shadow's canvas is filtered after its `refresh` today and must stay so; any `refresh` of the marble or the shadow after their filter would undo it — none exists, and none is added.
- Reconcile: after the cut the boot's restore listener is the only one; nothing to merge.

**Traps:**

- The restore emits `RESTORE_WEBGL` after every texture wrapper is remade (`WebGLRenderer.js:1054-1081`), so the anisotropic listener finds the new `WebGLTexture` on each source's `glTexture`; it gets the extension afresh each time, as it does today, since the extension object of the lost context is dead.
- The anisotropic filter is bound through `renderer.glTextureUnits.bind`, never a bare `bindTexture` (comment at `src/main.ts`, kept).
- `docs/PHASER.md`'s header: every entry cites the installed package by file and line; a citation is read in `node_modules/phaser/` before it is written.

**Plan:**

1. `docs/PHASER.md` _Textures_: the two entries restated, citations read on 4.3.0. Leaves the page true.
2. `src/main.ts`: the restore listener cut to the anisotropic filter, the marble filtered once; comment restated. `src/ui/marble.ts`: the doc comment's restore clause cut. Leaves the boot filtering as before, re-applying only the anisotropy on a restore.
3. `src/ui/map-border.ts`: the disc shadow's restore listener, its shutdown `off` and the comment gone, the filter set once. Leaves no restore listener outside the boot.
4. A throwaway probe, not committed: a spec file under `e2e/` run alone, which opens a chronicle with the disc drawn, loses and restores the context through `WEBGL_lose_context`, waits for `RESTORE_WEBGL`, and reads off the card, through `gl.getTexParameter` with each texture bound through Phaser, `TEXTURE_MIN_FILTER` of the marble's and the disc shadow's textures (`LINEAR` expected) and `TEXTURE_MAX_ANISOTROPY_EXT` of one anisotropic sheet (the card's most expected, where the extension exists). Its readings go in the report's Verification; the file is deleted before the commit.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the throwaway probe of step 4, run with `npx playwright test e2e/<probe>.spec.ts -x`, and deleted. No proof spec is committed. CI proves the whole suite on the push.
