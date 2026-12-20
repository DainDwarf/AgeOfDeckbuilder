# The dark wait

**Line:** **The dark wait** — while the game boots, a line in the gold grows along the window's bottom edge as what the boot fetches arrives, stands full while the game is made and fades as the first screen fades in out of the dark, and a failed boot stands its page with no line; `e2e/boot.spec.ts` holds one file of the boot back and reads the line standing short of the window, then gone once the main menu stands. Doc-impact: `docs/INTERFACE.md`.

**Spec:**

- `docs/INTERFACE.md`, the page's opening line: its list of what the page holds names the boot, between the address and a failed boot.
- `docs/INTERFACE.md`, a new section _The boot_ between _The address_ and _A failed boot_, marked as the page's legend marks what is built: "While the game boots, a line in the gold grows along the window's bottom edge, from its left end to its right, as what the boot fetches arrives; nothing else stands on the page's dark. Full, it stands while the game is made, and it fades as the first screen fades in out of the dark. Nothing on it is pressed."
- `docs/INTERFACE.md` _A failed boot_, its first sentence, which today reads "the page says so in place of the blank screen": "When the game cannot start, the page says so in place of the dark page and its line: that the game could not start, and under it the error's own words, so a report can carry them."
- `DOGMAS.md` _Stack_, the rule **All UI is Phaser**, one sentence added after "and the canvas Phaser creates." and before its _Why_: "What must stand while Phaser cannot draw, before the game stands or once it has failed to, the page draws itself."
- No player-facing sentence: the line carries no word and no number.

**Doc-impact:** `docs/INTERFACE.md`; `DOGMAS.md` takes the one sentence above in the same commit.

**Scope:**

In, as picked on the mockup (https://claude.ai/artifact/2u9cc3yqNYEcuQooJVFJzA, source in `.playwright/dark-wait/`) and in prose after it:

- **The line.** Flat, square-ended, with no track under it, on the page's dark, over the game's canvas once the canvas stands. It runs along the window's bottom edge across the window's whole width, 32 units thick, a unit being a meta screen's: the window's width over 1280 or its height over 720, whichever is smaller. It follows a change of the window while it stands.
- **Its colour.** The gold, whole: a look entry of its own, for its own meaning (how much of the boot has arrived), valued at the gold.
- **When it comes.** At once, with no delay and no fade, as soon as the game's code runs and before the first file is asked for. It stands on every boot, the fastest and one served from the browser's cache included, and on the address that names `continue` as on the bare one.
- **What it reads.** Its length is the share arrived of the window's width, exactly, with no easing, and it never shortens. In a built game the share is the bytes arrived of the weight of everything the boot fetches, the weight known before the first byte arrives. On the dev server, where no build has weighed the files, the share is the files arrived of the files asked for.
- **When it leaves.** It stands full from the last file until the first screen starts to fade in, the game being made meanwhile (and, on the dev server, its sheets painted). It then fades out over the length and on the ease the dark over that screen fades on, whatever the Animation speed, and is taken off the page.
- **A failed boot.** A boot that fails takes the line away and stands its page, at whatever moment it fails, before the game is made or after.
- **Presses.** Nothing on the line is pressed and it stops nothing: the first screen reacts from the first frame it is drawn, under the line as it fades.

Out: a word, a number or a track beside the line; a delay before it comes; a loader drawn by Phaser; the main menu standing before the rest has arrived; the specs or the dev server booting on finished sheets; the music, which is streamed after the boot and counts for nothing.

Corner cases decided here: a file that cannot be fetched fails the boot as it does today, and the line goes with it; what the browser loads by itself and no script can read as it arrives is counted as each ends; anything fetched once the first screen stands is no part of the boot.

The reconcile, all four taken as recommended:

1. The slider's fill and the line stay apart: the fill is the gold at its own strength over a track, the line the gold whole on the page's dark.
2. The line's leaving goes through the standing fade: the length and the ease a change of screen fades in on, read from where the game keeps them, never copied.
3. The failed boot's page and the line stay apart, with the one rule between them: a failed boot takes the line away.
4. The dev server fills by files arrived; the built game counts bytes.

**Traps:**

- The boot's order stands: every file and both faces are awaited before the game is made, since a Text keeps the fallback face's measures for a face loaded after it (`docs/PHASER.md`, _A Text is measured and drawn when it is made_). `src/failed-boot.ts` is `src/main.ts`'s first import on purpose, and its listener is dropped at the end of the READY handler; a boot can fail before the game exists and inside that handler.
- The READY handler holds the thread while the textures are made, about 0.6 s on a built game and several seconds on the dev server and on CI: nothing on the page animates meanwhile. The dark over the first screen starts to fade in the screen-change scene's update after the screen opens, on the page's clock (`src/ui/screen-change.ts`, `src/ui/animation-speed.ts`); the line's fade starts there, not when the last file lands.
- The game reads each fetched body whole today (`src/ui/sheet.ts`, `src/ui/sounds.ts`); counting bytes as they arrive means reading the body's stream. A bitmap is made from a blob with the options `docs/PHASER.md` gives. Measured at the intake: a counter that clones each response and reads the copy held the first fetch back for seconds on a fast line (5 s unthrottled, 21 s at 100 Mbit/s, twice, the cause not found and the user's own game on the graphics card at the time), and a pass-through on the one body was not measured to its end. The built boot is timed before and after the count goes in, under the same browser, and the count is reported with both numbers.
- A body's stream hands the file's own bytes whatever the host compresses in transit: the weight is the files' size as they stand in the build.
- The build already knows what it ships: the store's share and the pictures painted ahead (`vite.config.ts`, `tools/build-body.ts`), and the code reads a build's facts through the virtual modules declared in `src/vite-env.d.ts`. The game asks for no file it does not name (`src/ui/named-files.ts`). The boot that paints the sheets at a build is a dev-server boot.
- A build opens what it wrote, refuses anything the game logs and presses on from the main menu (`tools/build-body.ts`): the line logs nothing and stops no press.
- The faces go through the browser's own loader and the cursors through images of the page (`src/main.ts`, `src/ui/cursor.ts`): no stream to read.
- Phaser's canvas is appended to the body, fitted and centred, and fullscreen takes the body (`src/main.ts`): and `e2e/boot.spec.ts` counts the page's canvases. `src/failed-boot.ts` is the precedent for a thing the page draws: the look's entries read through `css`, no text outside `src/ui/text.ts`.
- The ease is Phaser's, read from the pinned package (`node_modules/phaser/src/math/easing/`) before a CSS curve is said to match it.
- A colour is one look entry per meaning (`DOGMAS.md` _Code_): the line's is new, beside the slider's fill and never through it. The 32 is a look's measure and stands on no page.
- `DOGMAS.md` _Testing_: the spec states what a player could state (a line stands, short of the window's width; nothing of it is left) and reads no pixel, no coordinate and no moment inside the fade; the reading it needs is a helper in `e2e/`. A boot spec opens the way it tests, and holding a file back by the route has its precedent in `e2e/boot.spec.ts`, which aborts a face. CI draws a frame in tens of milliseconds at best: nothing is asserted between the release and the main menu standing.
- A probe that boots the game on the graphics card (`--use-angle=d3d11 --enable-gpu`) lags whatever the user is playing: any boot timed in this delivery runs in the default headless browser.

**Plan:**

1. `DOGMAS.md` and `docs/INTERFACE.md` take their sentences.
2. The share the line reads stands as a pure rule beside the UI's other pure functions, with its Vitest: bytes of a known weight, files where no weight is known, never past full, never back.
3. A build hands the code the weight of what its boot fetches (`vite.config.ts`, `src/vite-env.d.ts`, `tools/build-body.ts` where the painted pictures' sizes are known); the dev server hands none.
4. The line stands on the page from the first moment of `src/main.ts`, wearing its new entry of `src/ui/look.ts`, and grows as the boot's fetches arrive (`src/ui/sheet.ts`, `src/ui/sounds.ts`, the faces and the cursors as they end).
5. The line fades as the first screen fades in and leaves the page; a failed boot takes it away (`src/failed-boot.ts`).
6. `e2e/boot.spec.ts` gains its test and `e2e/` its reading of the line; `e2e/failed-boot.spec.ts` and the failed face's test read that no line stands beside the failed boot's page.
7. The board line and this file are deleted.

About 300 lines changed, one session.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/boot.spec.ts -x`. `npm run build` in the background: the build's own opening is the one boot of the bytes' path, and its timing before and after is the count's cost. CI proves on the push: `e2e/failed-boot.spec.ts`, `e2e/main-menu.spec.ts`, `e2e/continue.spec.ts`, `e2e/screen-change.spec.ts`, and every spec's opening, which now passes under the line.
