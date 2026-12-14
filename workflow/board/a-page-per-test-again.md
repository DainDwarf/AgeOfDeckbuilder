# A page per test again

**Line:** A page per test again — `e2e/shared-page.ts` is gone and every test boots a page of its own, the save and the fastest speed planted before its load; nothing in `e2e/` reaches the game's modules from inside the page; `DOGMAS.md` _Testing_ holds no shared page; CI green. Doc-impact: `DOGMAS.md`.

**Spec:** `DOGMAS.md` _Testing_ (not a `docs/` page; no `docs/` page names the shared page):

- The bullet **A spec file boots one page, and its tests share it.** is deleted whole.
- In **A spec opens on the save it wrote, on the game's content.**, "then written through the game's own save writer and opened as Import and Continue open it;" becomes "then written through the game's own save writer and booted on;", and "A spec opens on the fastest speed the player can set, set as the player sets it;" becomes "A spec opens on the fastest speed the player can set, planted in the entry the game keeps it in as the save is;". The rest of the bullet stands as written.

No player-facing sentence.

**Doc-impact:** `DOGMAS.md` _Testing_, the two edits above. No `docs/` page.

**Scope:**

- In: only the sharing comes out. The shared page and its variant `ownBoot` go, along with the shared-only branch of the opening helpers, the set-back between tests, the in-page Import and Continue doors reached by module address, the address table, the held-input recorder and its `window` declaration, the guard that refuses a load on a shared page, and every comment that names the shared page. Each opening helper keeps the path a page booted of its own takes today: the save planted, then the address loaded.
- Out: the tidy-ups that shipped with the shared page stay, at the user's word: the launch, collection and campaign openings taking a campaign; the capstone opening split from the closed one; the one wait for the chronicle screen; the one guarded clock install. This is not a revert of 4b8d6d52.
- Out: the slowest tests near CI's limit. That is the next line's, measured again on this line's CI run. A test that times out on CI after this lands is reported, never budgeted here.
- Every test written since the shared page landed, the tutorials' among them, now runs on a page of its own for the first time. One that fails there is diagnosed, and the cause goes in the report. An assertion is never loosened to pass.
- Reconcile: every test opens through the standing own-boot path as it is. Nothing new is built.

**Traps:**

- `ownBoot.describe` and `ownBoot.use` stand in `e2e/cursor.spec.ts` (two device pixels to the CSS pixel) and `e2e/failed-boot.spec.ts` (WebGL off). They become Playwright's own `test.describe` / `test.use`, the options kept.
- A page's init scripts pile up and all run at every load. A test that opens twice plants twice: the planted save is written once per plant, held by its session mark, so a reload finds what play kept. This is standing behaviour; leave it as it is.
- `export type AnimationSpeed` in `src/ui/animation-speed.ts` was exported for the set-back alone. If nothing imports it once the set-back is gone, the export goes too.
- `onDesignedSpeed`'s and `clockInstalled`'s comments in `e2e/chronicle-screen.ts` name the shared page; they lose that clause.

**Plan:**

1. `e2e/chronicle-screen.ts`: the shared branch and everything only it uses comes out. Each opening helper is left with the one path, planted and loaded.
2. Every spec: `test` imported from `@playwright/test` again; each `ownBoot` becomes `test`; `e2e/shared-page.ts` deleted.
3. `src/ui/animation-speed.ts`: the type's export taken back if unused.
4. `DOGMAS.md`: the two edits of the Spec.

**Verify:**

- `npm run check`, `npm run lint`.
- `e2e/` holds no `shared-page`, no `ownBoot`, and no `import(` inside a page evaluate (a Grep).
- Proof: `npx playwright test e2e/capstone.spec.ts -x`. It opened both ways under the shared page, on its own page and on the shared one, and now opens one way.
- CI proves the rest of the suite on the push. That covers every spec, the tutorials' and `main-menu.spec.ts`'s openings among them.
