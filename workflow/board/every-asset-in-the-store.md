# Every asset in the store

**Line:** Every asset in the store — `public/assets/` holds `LICENSES.md` and the store alone, every pack the game ships sitting in the store under its own folder, the code reaching each file there, and `DOGMAS.md` _Stack_ saying every pack enters the store. Doc-impact: `DOGMAS.md`, `README.md`, `docs/LOOK.md`.

**Spec:**

`DOGMAS.md` _Stack_, the line **Assets carry a licence record.** becomes, whole:

> - **Assets carry a licence record.** A pack entering `public/assets/` gets its entry in `public/assets/LICENSES.md` in the same unit of work; no entry, no ship. Every pack the game ships enters the **store**, `public/assets/store/`, whatever its licence lets: a private repository mounted as a submodule and read as part of `public/` by the dev server and the builds, by CI through a read-only deploy key held as a secret. A pack that forbids commercial use, forbids changing its files or binds the game's code stays out. A pack lands in the store and is pushed there before the pointer moves on `main`. Why every pack: one rule is easier to follow than a licence read per pack, and the repository is never one more public place an artist's work is taken from. Why the order: CI fetches the commit the pointer names, and a pointer ahead of the store's push is red.

The _Stack_ table's Licence row stands as it is.

`README.md`, the paragraph under _Start it locally_ beginning "The pictures are David Baumgart's bought packs" becomes:

> Every asset the game ships, its pictures, its sounds, its music and its typeface, lives in a private repository mounted as a submodule at `public/assets/store/`, so this repository is never one more public place an artist's work is taken from. A clone of this repository builds without it, and the game does not start: its typeface is missing.

`docs/LOOK.md` _The packs_:

- David Baumgart's bullet: its last sentence, "His files therefore never sit in the public repository: they live in a store of their own the build reads, the main menu's picture with them, which shows his tiles whole, and the credit stands on the Credits window.", becomes "The credit stands on the Credits window."
- Nice Card Game Template 2's bullet loses "The files live in the store with the bought packs."
- DRStudios' and Fantasy RPG Cursors' bullets each lose "The files the game draws live in the store with the bought packs."

`docs/LOOK.md` _The type_ stands as it is: "a build whose face cannot be loaded does not start" holds for a clone without the store.

`public/assets/LICENSES.md`:

- The opening paragraph gains, after its first sentence: "Every pack sits in the store, `store/`, a private repository, never in this repository itself."
- Every entry's folder is written under the store: `paintings/` → `store/paintings/`, `game-icons/` → `store/game-icons/`, `material-design-icons/` → `store/material-design-icons/`, `fonts/source-sans-3/` → `store/fonts/source-sans-3/` (both places in its entry, the licence text's path among them), `simple-icons/` → `store/simple-icons/`, `kenney-particle-pack/`, `kenney-smoke-particles/`, `kenney-ui-audio/` and `marble/` likewise.
- Each entry's sentence saying where its files sit goes: "The files sit in the store, never in this repository." (Baumgart's six, DRStudios', the cursors', Primeval's), "The files sit in the store." (Nice Card Game Template 2's); the main menu's picture's licence loses "David Baumgart's keep it out of this repository: his tiles whole and bare, at about their own size, stand close to the files themselves. The file sits in the store, never in this repository.", and the regions' pictures' loses "The files sit in the store, never in this repository, as the main menu's picture does." No other word of an entry changes.

The store's own `README.md` (in `public/assets/store/`), its first paragraph becomes:

> Every pack [Age of Deckbuilder](https://github.com/DainDwarf/AgeOfDeckbuilder) ships, and the pictures the game shoots of itself. Private, so the game's repository is never one more public place an artist's work is taken from: nothing here is redistributed. The game's repository mounts this one as a submodule at `public/assets/store/`, and every pack's licence record stands there, in `public/assets/LICENSES.md`.

Its second paragraph stands.

**Doc-impact:** `DOGMAS.md` (_Stack_), `README.md`, `docs/LOOK.md` (_The packs_); beside them the licence record and the store's readme, which are not `docs/` pages.

**Scope:**

- In: the nine folders now outside the store — `fonts`, `game-icons`, `kenney-particle-pack`, `kenney-smoke-particles`, `kenney-ui-audio`, `marble`, `material-design-icons`, `paintings`, `simple-icons` — move into the store whole, each keeping its folder name and every file in it (licence files and readmes included), byte for byte. The code's addresses follow; the docs and records above change.
- The licence record stays public at `public/assets/LICENSES.md`: the build, the Credits window's spec and the README read it there.
- The files stay in the public repository's history: no rewrite. Only the free packs were ever committed there.
- A clone without the store builds and stops at boot, the typeface missing; no fallback face is added (the user's pick, `docs/LOOK.md` _The type_ standing).
- `docs/ASSET-SOURCES.md` stands: "What is out, and what is kept in the store, is the dogmas'" stays true.
- Out: anything about the deliverable's packaging; the store's own layout beyond the nine folders arriving.
- Reconcile: the store already does this job; the line widens it to every pack, nothing to merge.

**Traps:**

- The store is a submodule: `git mv` does not cross into it. The files are copied into the store's working tree, committed and pushed there first (`DOGMAS.md` _Stack_: the store is pushed before the pointer moves), then removed from the game's repository and the pointer moved in the same commit as the code. Moving binary files is not an edit: the shell copy is the way, the dogma on Read and Edit/Write governing text edits.
- A file the code names and the tree lacks is silent in play: `decodedFiles` in `src/ui/sheet.ts` drops an image that does not load, and the music (`src/ui/music.ts`, an `Audio` made on play), the sounds (`src/ui/sounds.ts`) and the cursors (`src/ui/cursor.ts`) fetch theirs outside the boot's sheets. Only an image fetched at boot reaches `boot.spec`'s console watch as a 404. Every address the code names is checked against the tree (Verify).
- The typeface's address is built in `src/main.ts` (`loadFace`), not in a table under `src/ui/`.
- `.prettierignore` names `public/assets/fonts/`; the line goes, the store being ignored already. `biome.json` ignores `public/assets` whole and stands.
- `tools/menu-picture-body.ts` writes under `public/assets/store/` already and stands.
- The store's README is markdown in another repository: `npm run fmt` does not reach it (the store is ignored); keep it one line per paragraph by hand.

**Plan:**

1. The store: the nine folders copied in whole, the store's README's first paragraph rewritten, one commit in the store, pushed. Leaves the store holding every pack, the game unchanged.
2. The game's repository: the nine folders removed from `public/assets/`; every address under `src/` (the tables in `src/ui/` and `src/main.ts`'s face) reaching its file under `store/`; the `.prettierignore` line gone; the submodule pointer moved to step 1's commit. Leaves the game drawing, sounding and setting its type from the store alone.
3. The records and pages: `public/assets/LICENSES.md`, `DOGMAS.md`, `README.md`, `docs/LOOK.md`, as the Spec writes them. Steps 2 and 3 are one commit.

**Verify:**

- `npm run check`, `npm test`, `npm run lint`.
- `Get-ChildItem public/assets` lists `LICENSES.md` and `store` alone.
- Every asset address the code names exists under `public/assets/`: each string literal under `src/` that names a file with an image, sound, music or font extension, joined to its folder constant where it has one, resolved under `public/assets/` and tested with `Test-Path`; the report names the count checked and any miss.
- The proof spec: `npx playwright test e2e/boot.spec.ts -x` — the bare address boots the main menu, logs nothing (a 404 at boot is a console error) and loads the face.
- CI's on the push: `e2e/credits.spec.ts` (the licences' page reads the record whole) and every spec, each booting on the store's files.
