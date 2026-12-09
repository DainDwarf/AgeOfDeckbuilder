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

- **The capstone's landing window after a play-out let go** — an end of turn landing the capstone, its play-out let go of by a change of the window's shape under the turn's banner or under the landing's window whole, stands that window whole with no flash, the row landed and no deal's window over it; closed, it goes with no flight and the deal's window rises; `e2e/capstone.spec.ts` proves both. Doc-impact: `docs/CHRONICLE-SCREEN.md`. [board/capstone-landing-let-go.md](board/capstone-landing-let-go.md)
- **The map's order, written once** — `map-order.spec` drops its hand-copied list of the map's groups, which every delivery adding to the map has to retype, and keeps what it proves: one order whatever is switched on, a ringed unit among the units, a dragged unit over the others; and whether `docs/LOOK.md`'s ordered list of everything the map draws is needed, or too exhaustive.
- **The e2e helpers ask in one question** — the `e2e/chronicle-screen.ts` helpers that ask the page one question per object inside an `expect.poll`, as `controls`' `rows()` did, read what stands together in one question.
- **One point type and one additive light** — the identical `Point` types in `src/ui/` (`border-loops.ts`, `card-shape.ts`, `stack.ts`, `tree-layout.ts`) become one, and the additive-light image built inline across the flourishes one shared maker.
- **The licences read without Vite's warning** — Vite warns on every serve that `public/assets/LICENSES.md?raw`, imported in `src/ui/menu.ts`, is a public asset imported from JS.
- **A background image** — a picture behind the map on the chronicle screen, mostly, which could also stand beside the design on an extra-wide window.
