# One opening per spec file

**Line:** One opening per spec file — the tests of a spec file share one booted page, each opening its save through the doors Import and Continue go through, a re-entry measured at 2.5 s against a boot's 5 to 8; the game holds the save and each setting in memory once read, so each is set back through its own door between tests, and a test on a held clock, a reload or another pixel density keeps a boot of its own. Done when every spec file's tests share one page booted for the file, each test opening through the doors Import and Continue go through and finding the settings and the window set back through their own doors; the tests whose page must be made before the game boots, or loaded again, and the specs that test the boot, the address or the save's own reading, boot a page of their own; `DOGMAS.md` _Testing_ says so; CI is green.

**Spec:** `DOGMAS.md` _Testing_ (no `docs/` page covers the specs). Three edits there:

- In **"A spec opens on the save it wrote."**, the clause "then written through the game's own save writer and booted on;" becomes "then written through the game's own save writer and opened as Import and Continue open it;".
- In the same line, "A spec opens on the fastest speed the player can set, planted in the entry the game keeps it in as the save is;" becomes "A spec opens on the fastest speed the player can set, set as the player sets it;".
- A new line after it: "**A spec file boots one page, and its tests share it.** Each test opens through the doors Import and Continue go through, and finds each setting and the window set back through its own door; a test whose page must be made before the game boots, or loaded again, boots a page of its own, and a failed test's file goes on in a page booted anew. Why: a boot costs twice what an opening in a booted page does, and a page per test is the runner's default."

No player-facing sentence.

**Doc-impact:** none in `docs/` — the rule is a dogma; `DOGMAS.md` _Testing_ as above.

**Scope:**

- In: a page shared by the tests of one spec file, booted bare on the main menu once per file, with the names' readers installed before that boot; the reset before every test, the file's first included; the opening helpers taking the shared page; the own-boot tests saying so; the dogma edits.
- Per file, never per worker: a worker runs several files, and a spec run alone locally must be what CI ran. A file's first test and the first test after a change of file boot the page anew.
- A failed test: the runner starts a fresh worker, the next test boots anew, the rest of the file runs and reports. Never the runner's serial mode, which stops a file at its first failure.
- The reset before each test, in this order: any held mouse button and key released; the window set back to the config's size where a test moved it; each setting the game holds in memory (animation speed, interface size, bindings and their inversion, ambient animation) set back through its own door to what a bare boot of the suite finds — the fastest speed unless the test is on the designed one; the save kept through the door Import goes through, then the main menu standing as Import leaves it; then the opening the test asks for.
- What the test opens on: a chronicle through the door Continue goes through, and the capstone's window closed as today; a meta screen (launch, campaign, collection) from the main menu as today.
- Own boot, as today: a test whose page must be made before the game boots (a clock installed before the open, another pixel density) or that loads the page again; the specs that test the boot, the address or the save's own reading open the way they test, as the dogma already says.
- The window-resizing tests share the page; the reset sets the window back.
- Reconcile, as chosen: **opening** — `openSaved`, `openLaunch`, `openCampaign`, `launchScreenOver` and the plants under them stay one helper per destination, same names and arguments: on the shared page they open through the doors, on an own-boot page they boot as today; spec calls are untouched. **Settings** — the planted entries before a boot and the doors on a booted page stay apart, a meant difference; `onDesignedSpeed` stays the one way a test asks for the designed speed, honoured by both. **Continue** — `pressContinue` and `mainMenuThenContinue` stay the screen's presses, which `continue.spec` and `resume.spec` test; the reset calls the code the press calls, never presses. The window is set back through `resizedTo` as it is.
- Out: the probes under `.playwright/spec-probe/`; the CI shard count; any budget or timeout change.

**Traps:**

- The save is held in `src/ui/save-entry.ts`'s module memory once read, and each setting in `animation-speed.ts`, `interface-size.ts`, `bindings.ts` and `ambient-animation.ts` (the last caches the reduced-motion query with its entry); writing `localStorage` in a booted page changes nothing the game reads (measured, `.playwright/spec-probe/reentry.spec.ts`). A module imported in `page.evaluate` from the dev server's own address (`/src/ui/save-entry.ts`, `/src/ui/chronicle-scene.ts`) is the app's own instance, and the game's Continue then opens what it kept (measured, same probe).
- Import's door is `keepSave` then the main menu standing (`src/ui/menu-scene.ts`, the `import-warning`'s through press): with a chronicle under it the chronicle scene's `leave('main-menu')` runs, whose `letGo` drops the play-out under way. Skipping it lets the previous test's play-out tail commit after the new save is kept and write over it. The door is a closure in the menu scene; what it calls is reachable.
- Each setting's door cycles or toggles (`pressAnimationSpeed`, `pressInterfaceSize`, `pressAmbientAnimation`) or rebinds (`rebind`, `invert`, `restoreDefaults`); a setting is set back by its door until it reads what the boot would have found, never by writing the module's variable.
- `resizedTo` waits for the canvas's backing to leave its size: called on a window already at that size it never returns. The config's window is `DESIGN_WINDOW`.
- A worker-scoped fixture outlives files; the per-file boot is the fixture noticing the file changed. The runner tears a worker down after any failed test.
- `screenshot: 'only-on-failure'` is taken of the pages the runner's own `page` fixture made; whether a page made outside the test gets one is unverified. A failing test on the shared page must still leave its screenshot.
- Listeners added per test (`watch`) pile up on a shared page; each test's problems are its own.
- Init scripts (`readNames`, the plants) run at every load of the page; the shared page's are added once, before its one boot. `kept`'s once-per-session mark stays as it is for the own-boot path.
- `tools/menu-picture-body.ts` imports `openSaved` and runs outside the test runner, on a fresh page: it keeps the booting path.
- A press waits out a drawn frame after a scene starts (`docs/PHASER.md`; `DOGMAS.md` _Testing_ "A spec rests"): the opening after the reset rests as today's does.

**Plan:**

1. The shared page in `e2e/`, booted bare on the main menu once per spec file, a fresh one after a failure, and specs importing their `test` from it — leaves every spec running as today on a booted page it no longer reboots.
2. The reset before each test, in the Scope's order — leaves each test opening on a known page.
3. The opening helpers and the plants in `e2e/chronicle-screen.ts` taking either page, the own-boot path unchanged — leaves spec calls untouched.
4. The own-boot tests and specs saying so, across the spec files — leaves the clock, reload and density tests booting as today.
5. The failure screenshot proven on the shared page by a deliberately failing local run, reverted — leaves the failure evidence as it was.
6. `DOGMAS.md` _Testing_ edits.

Estimate: 500–700 lines changed, most of them one-line imports across the spec files.

**Verify:** `npm run check`, `npm run lint`, `npm test`. Proof spec: `npx playwright test e2e/controls.spec.ts -x` (shared tests, bindings set back between them, and reload tests keeping their own boot); its time before and after named in the report. CI proves every other spec. At the hand-back, the e2e shards' summed minutes on the push's run are read against run 48661630727 (1bfa1554), or the last green run on `main` before the push.
