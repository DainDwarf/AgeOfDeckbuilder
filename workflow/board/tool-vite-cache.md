# A tool's Vite wipes the dev server's cache

**Line:** A tool's Vite wipes the dev server's cache — the tools' Vite servers (the forge, the menu picture, the tools' tests) share the dev server's dependency cache and wipe it under it, which then answers "504 Outdated Optimize Dep" until restarted; met three times, the visual check's forges among them. Done-condition: with `node_modules/.vite/deps` standing, a forge run, a sim run over several seeds and a menu picture's game served leave it as it was (the same `_metadata.json`, no new `deps_temp_*` beside it), proven by one Vitest test under `tools/`.

**Spec:** none on a page; the line is the tools' plumbing. Measured at intake (2026-12-04): with `npm run dev` up and its `deps` built, one `npm run forge -- --list stone` deleted `node_modules/.vite/deps` and left one more orphaned `deps_temp_*` (eight stood already, timestamped in bursts seconds apart, the sim's parallel processes racing each other). The dev server kept serving from memory until its next re-optimisation.

**Doc-impact:** none — no `docs/` page describes how the tools boot Vite.

**Scope:**

- In: `tools/vite-boot.ts`'s two servers. The module-runner server (`runBody`: the forge, the sim, the menu picture's body, and the tools' tests, which spawn those entries) runs no client dependency optimisation at all: it serves nothing to a browser, so it writes no cache. The served game (`gameServed`, the menu picture's browser) keeps its optimisation in a cache directory of its own, apart from the dev server's, so a dev server and a picture shoot stand side by side.
- In: the proof test.
- Out: the dev server's and the e2e suite's config (Playwright reuses the dev server, no second Vite); Vitest's own cache (`node_modules/.vite/vitest`, already apart).
- Corner case: two `gameServed` at once (two picture shoots) may still race on their shared tools' cache; accepted, a picture shoot runs on the user's say only.
- The orphaned `deps_temp_*` folders in the user's `node_modules/.vite` are deleted once by the delivery session (untracked, local).
- Reconcile: `vite-boot.ts` is the only place a second Vite starts; nothing to fold.

**Traps:**

- Vite is 8.2.2: read its own options (`node_modules/vite/dist/node/index.d.ts`, `optimizeDeps`, `cacheDir`) for how to stop the client optimiser on a server; an option remembered from Vite 4 (`optimizeDeps.disabled`) may be gone. Check by the effect on disk, not by the option's name.
- `runBody` runs `configFile: false`, so it does not inherit `vite.config.ts`; `gameServed` reads the config file — an option set there would reach the dev server too, which is out of scope.
- A test that starts a server must close it even when it fails, and must not delete or rebuild the dev server's `deps` (a session's dev server may be running beside it): it reads the folder's state before and after, never resets it.
- `tools/forge-save.test.ts` and `tools/sim.test.ts` already spawn the entries through `execFileSync`; the proof may sit beside them.

**Plan:**

1. `tools/vite-boot.ts`: the runner's server stops optimising client dependencies; the served game takes its own cache directory, git-ignored as `node_modules/` already is.
2. A Vitest test under `tools/`: records `node_modules/.vite`'s listing (and `deps/_metadata.json` where it stands), runs a forge entry and a sim of a few seeds, serves the game through `gameServed` and fetches its entry module, then asserts the listing and the metadata unchanged.
3. Delete the orphaned `node_modules/.vite/deps_temp_*` by hand.

**Verify:** `npm run check`, `npm run lint`, `npm test` (the new test proves the line, with the tools' existing tests still green). By hand once: `npm run dev` in the background, load its entry, run `npm run forge -- --list stone`, and see `node_modules/.vite/deps` still standing. No e2e spec; CI runs the whole suite on the push.
