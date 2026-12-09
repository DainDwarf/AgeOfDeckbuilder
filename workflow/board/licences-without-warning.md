# The licences read without Vite's warning

**Line:** The licences read without Vite's warning — no file under `src/` imports anything from `public/`; the pack record, still at `public/assets/LICENSES.md`, reaches the Credits window and its test through the `licences` plugin of `vite.config.ts`, the one reader of it there; a dev server that serves the game and the Credits window logs no "public directory" warning; check, test and lint pass, and the Credits window and the licences' page read as before.

**Spec:** none on a page: the record keeps the home `DOGMAS.md` _Stack_ → "Assets carry a licence record" gives it, and nothing the player meets changes. The rule applied is `DOGMAS.md` _Code_ → "Single source of truth for facts": the record is read from disk by one door, the plugin that already reads it for the licences' page.

**Doc-impact:** none — no page names how the code reads the record; the record's path, the one fact the pages and the README hold, does not move.

**Scope:**

- **In:** the `licences` plugin hands the record's text to the code as a module of its own (a virtual module); `src/ui/menu.ts` and `src/ui/credits.test.ts` import it from there in place of `public/assets/LICENSES.md?raw`; the module's type is declared beside `ImportMetaEnv` in `src/vite-env.d.ts`. An edit to the record still reaches a running dev server (the module watches the file).
- **Out:** the record's path and contents; `e2e/credits.spec.ts`, which reads the file with `node:fs` from outside Vite and raises no warning; the build's loose copy of `public/assets/LICENSES.md` in `dist/`, which stays; the store's README.
- **Decided at intake:** silencing the warning through a custom logger was turned down, since it hides the warning without fixing it, and so was moving the record out of `public/`.
- **Reconcile:** the plugin's own read of the file for the licences' page and the module's are one read: the record is read from disk in one place in `vite.config.ts`, which both serve from.

**Traps:**

- Vitest runs on `vite.config.ts` and its plugins (the `test` key sits in that file), so the virtual module resolves in `npm test` as it does on the dev server and in the build. A test config split off from it would lose it.
- The warning comes from Vite's dev server alone (`warnAboutExplicitPublicPathInUrl`, `node_modules/vite/dist/node/chunks/node.js`), logged unconditionally when a browser requests a `/public/...` URL as an import. Neither `npm run build` nor Vitest shows it, so only a served page proves it is gone.
- `src/vite-env.d.ts` is a global script (no `import`/`export` at its top level), so an ambient `declare module` stands in it as it is; an import added there would turn it into a module and drop `ImportMetaEnv`'s augmentation.

**Plan:**

1. The `licences` plugin serves the record as a virtual module, read from the one place the licences' page reads it, watched for edits; its type declared in `src/vite-env.d.ts`.
2. `src/ui/menu.ts` and `src/ui/credits.test.ts` import the record from it; no `public/` path remains under `src/`.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The warning's absence: `npm run dev` started in the background with its output sent to a file, then `npx playwright test e2e/credits.spec.ts -x`, which reuses that server (`reuseExistingServer`) and opens the Credits window and the licences' page; the log holds no "public directory" line (run once before the change, the same log shows the warning, so the probe is known to see it). Proof spec: `credits`. CI proves on the push the whole suite, `credits` among it.
