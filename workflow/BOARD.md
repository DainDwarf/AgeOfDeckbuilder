# Board

A shrinking list whose goal is zero, in two sections. **Rungs** are the version's deliverables, in order, each a title and one sentence: they land when the version opens, or through `/todo` on the user's order, and when a rung's turn comes `/intake` cuts it into lines and deletes it, the lines being its trace. **Lines** are one item each; **priority is order; completion is deletion.** A line reaches this file only through `/todo`, on the user's order, or a rung's cut, as a title and one sentence; a passing thought goes to [`IDEAS.md`](IDEAS.md) instead. `/intake` then settles the line's design with the user and gives it a done-condition, machine-verifiable where possible, its doc-impact, and a dossier `board/<slug>.md` holding its contract — spec, scope, traps, plan — written once, on the settled state, and deleted with the line. A line with a dossier link is ready for delivery; one without waits for intake. A line that cannot be completed is documentation — it moves to `docs/`.

Before intake: `- **Title** — what it is about.` After intake: `- **Title** — done-condition. Doc-impact: <`docs/` pages, or none>. [dossier]`

## Rungs

The look's pool — the ideas each rung takes, the fits and colour readings accepted until this version, the cursor finding — is [`LOOK.md`](LOOK.md), read at each rung's cut and deleted at the close.

- **Life at rest** — idle motion where nothing is happening: the player's unspent units swaying until they dim, herds wandering in their tiles and the pool's other candidates, each loop at its own pace whatever the Animation speed.
- **The Nomadic tutorial** — a tutorial teaching the Nomadic Age, city mode among what it explains, its first chronicle's goal being to capture a site.
- **Sound and music** — last, so a version closed early still looks whole.
- **The deliverable** — optimising the deliverable and its workflow: how the build is packaged, how it is sent to itch, and the rest of that road, thought through once the graphics and the sound are finished; the boot is measured again there, and the boot's quick wins (each sheet uploaded once, the loose files never made textures, the fronts' recolouring once per file) are kept or replaced.

## Lines

- **One point type and one additive light** — `src/ui/` holds one `Point` type, which the four named ones and every inline `{ x, y }` annotation there have become, and every picture added as light that the flourishes build is made through one maker; check, test and lint pass and no screen changes. Doc-impact: none. [board/one-point-and-one-light.md](board/one-point-and-one-light.md)
- **The licences read without Vite's warning** — no file under `src/` imports from `public/`, the pack record staying at `public/assets/LICENSES.md` and reaching the Credits window and its test through the `licences` plugin, its one reader; a dev server serving the Credits window logs no "public directory" warning, and check, test, lint and `credits.spec.ts` pass. Doc-impact: none. [board/licences-without-warning.md](board/licences-without-warning.md)
- **A background image** — a picture behind the map on the chronicle screen, mostly, which could also stand beside the design on an extra-wide window.
