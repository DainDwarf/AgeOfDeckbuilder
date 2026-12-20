# The build ships what the game opens

**Line:** The build ships what the game opens — a build holds, of the store, the files the game names and each pack's own papers and no other, on Pages and on itch alike; the game refuses to ask for a file it does not name; a build fails where a named file is missing from the store; and `npm run itch` refuses to push a build past one of itch's limits for a browser game, naming the limit and the number.

**Spec:** the build is the stack's, so the sentences are `DOGMAS.md`'s and `CLAUDE.md`'s; no `docs/` page says what a build holds.

- `DOGMAS.md` _Stack_, the Hosting row, becomes: "GitHub Pages, the `dist/` built from `main`'s last green tip, served under `/AgeOfDeckbuilder/`; the itch.io page, restricted to the playtest group, the same bundle built with a relative base and pushed by butler (`npm run itch`), by CI from each version's tag, the push refused where the bundle passes one of itch's limits for a browser game. No server, ever."
- `DOGMAS.md` _Stack_, **Assets carry a licence record**: "read as part of `public/` by the dev server and the builds, by CI through a read-only deploy key held as a secret" becomes "read as part of `public/` by the dev server, by CI through a read-only deploy key held as a secret", and after the sentence on what stays out comes: "A build holds, of the store, the files the game names and each pack's own papers, its licence or its readme, and no other; the game asks for no file it does not name." Its reasons gain: "Why the build's share: a pack left whole on a public site is an artist's work given away on its own, and a file a build alone lacks is found by the first player."
- `CLAUDE.md` _Commands_: `npm run build` reads "Vite build into `dist/`, holding of the store the files the game names and the packs' papers."; `npm run itch` gains, after its first sentence, "It refuses to push a build past one of itch's limits for a browser game."
- A refusal of the push reads, one line to each limit passed: `the build holds <n> files, itch takes 1,000`; `the build weighs <n> MB, itch takes 500`; `<path> weighs <n> MB, itch takes 200 a file`; `<path> is <n> characters long, itch takes 240`.
- The game's refusal of a file it does not name reads `the game names no file <file>`; the build's of a named file the store lacks reads `the store holds no file <file>`.

**Doc-impact:** none — the build's sentences stand in `DOGMAS.md` _Stack_ and `CLAUDE.md` _Commands_, which this line changes as written above; `docs/LOOK.md`'s "the licence ships beside the files" and `docs/INTERFACE.md`'s licences' page stay true as they stand.

**Scope:**

- In: the files the game names gathered in one place, read by the boot and by the build alike; the builds' copy of `public/` replaced by the named files and the papers, at the addresses they have today; the game's refusal; the build's refusal; the push's refusal.
- The files the game names are every file it can ask for, not what one boot fetches: the sheets' files and their rasterised files, the whole files, the sounds' takes, every playlist's pieces, the nine cursors at both sizes, the font's two weights. Today 416 files and 58.4 MB, none missing from the store.
- A pack's papers: under each top-level folder of the store the build takes a named file from, every file whose extension no named file wears. Today 18 files and 0.15 MB: the licence files, the readmes and descriptions, the cursors' `.docx`, WOW Sound's `.pdf`, the kit's `pack.json`. The store's own `README.md`, at its root, is in no pack and does not ship.
- `public/assets/LICENSES.md` stops shipping as a loose file: the game reads it as a module and the licences' page holds it whole.
- Itch's limits, as its page for browser games states them: 1,000 files after extraction, 500 MB in all, 200 MB a file, 240 characters a path, the path counted from the bundle's root. A build at a limit passes; one past it is refused, every limit passed named, and butler is not started.
- Out: the dev server, which serves the whole of `public/` as today, the specs and the tools with it; the Pages build, which checks no limit; the licences' page and the Credits window, every pack of the record having a file in the build; a boot of the built game on CI; the sheets' form, the next line's.
- Corner cases: a file named twice ships once; a pack none of whose files is named ships nothing, its papers neither (no pack is so today); the game's refusal is thrown where the address is made, so a boot that names a file outside the list fails as any failed boot does.
- Reconcile: nothing in the tree gathers the game's files or weighs a build. The build's own files (the licence, the licences' page) are written by the `licences` plugin of `vite.config.ts`, and the store's files join the build beside it; the game's modules are read outside the browser through Vite's module runner, as `tools/vite-boot.ts` reads them for every tool, and the build reads the list that way.

**Traps:**

- The lists stand in `src/main.ts` today (`SHEETS`, `WHOLES`), and `main.ts` boots the game as it is imported, so nothing outside the browser can import it. Three kinds of file never pass through a list: the fonts (`loadFace` in `main.ts`), the cursors (`cursorFile` in `src/ui/cursor.ts`, two sizes, one fetched per screen), the music (`src/ui/playlist.ts`, fetched as each piece plays).
- Every address the game makes goes through `assetAt` (`src/ui/sheet.ts`), which the modules that build the lists import: the refusal must not close an import cycle through it.
- The modules the lists are built from import Phaser as a type alone and touch `document` and `window` inside functions alone, so they load under the module runner as they are. Proven by the intake's probe, `.playwright/deliverable/opened.mjs`, which prints the 416 files by kind and by pack; it gathers the lists by hand and is no part of the delivery.
- Plain Node resolves no extensionless import: `vite.config.ts` and `tools/itch.ts` import `vite`, `node:*` and files named with their extension alone, and anything under `src/` through the module runner. A server made inside the build to run it takes `configFile: false`, or it loads this configuration again.
- The CI job that runs `npm test` checks out no store: no Vitest test reads `public/assets/store/`. The limits are tested on a list of paths and sizes the test authors; the store's presence is the build's refusal, not a test's.
- Vite copies `public/` into a build unless `build.copyPublicDir` is off; `public/` holds the store and `LICENSES.md` and nothing else.
- Both builds lay the files at `assets/store/…` under their base, `/AgeOfDeckbuilder/` on Pages and `./` on itch: `assetAt` reads `import.meta.env.BASE_URL` and is not changed for either.
- A Vitest test that makes an address (`cursorStyle` takes its own `at`) must still run with no boot behind it.

**Plan:**

1. The named files in one module under `src/ui/`, built from the sheets, the whole files, the sounds, the playlists, the cursors and the fonts; `src/main.ts` boots from it. Leaves the game booting as today, every list read from one place.
2. The game's refusal, where an address is made. Leaves a file outside the list failing on the dev server and in the specs.
3. The build, in `vite.config.ts`: `public/` no longer copied, the named files and the papers written into the bundle, a named file the store lacks refused. Leaves `dist/` holding the build's share on both bases.
4. The limits as a function over a bundle's paths and sizes, under `tools/`, with its Vitest test on an authored list, and `tools/itch.ts` reading `dist/` through it before butler. Leaves the push refused past a limit.
5. `DOGMAS.md` and `CLAUDE.md` as the Spec has them; the line deleted, this file with it.

Estimated at about 250 lines changed.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- `npm run build`, then `dist/` counted: under `dist/assets/store/` the 416 files `node .playwright/deliverable/opened.mjs` prints and the 18 papers, nothing else of the store, no `dist/assets/LICENSES.md`; about 440 files and 61 MB in all.
- The built game booted: `npx vite preview --base /AgeOfDeckbuilder/` in the background, then `node .playwright/deliverable/boot.mjs http://localhost:4173/AgeOfDeckbuilder/ shipped 1`. It reaches the main menu and fetches what the cut's `built-fetched.txt` beside it lists, written this time as `shipped-fetched.txt`; the preview is stopped after.
- The push's refusal is proven by its Vitest test alone: `npm run itch` is not run, butler pushing for real.
- One spec, for the refusal standing under a real boot: `npx playwright test e2e/boot.spec.ts -x`. CI proves the rest on the push, every spec booting through the list.
