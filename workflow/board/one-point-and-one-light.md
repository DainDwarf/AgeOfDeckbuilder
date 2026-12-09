# One point type and one additive light

**Line:** One point type and one additive light — `src/ui/` holds one exported `Point` type, which the four named `Point` types (`border-loops.ts`, `card-shape.ts`, `stack.ts`, `tree-layout.ts`) and every hand-written `{ x: number; y: number }` annotation in `src/ui/` (readonly or not) have become, save a site that writes a point's field in place; and every picture added as light that the flourishes build is made through one shared maker; `npm run check`, `npm test` and `npm run lint` pass and no screen changes.

**Spec:** none on a page: the line is behaviour-preserving. The rule it applies is `DOGMAS.md` _Code_ → "Single source of truth for facts": a place on the screen is one concept across `src/ui/`, and "light added to what it passes over" (`docs/LOOK.md`, the flourishes' paragraphs) is one treatment.

**Doc-impact:** none — no rule, look or shape the player meets changes.

**Scope:**

- **In, the point:** the four named `Point` types become one exported `Point`; every inline `{ x: number; y: number }` / `{ readonly x: number; readonly y: number }` annotation under `src/ui/`, tests included (57 lines across 31 files today), names it instead — parameters, returns, fields, array element types. A composite type that carries extra fields beside `x`/`y` (`map-camera.ts`'s `from` with its `centre`) names `Point` for its inner point only where that reads plainly; it is not reshaped.
- **In, the light:** one maker for a picture added as light — it makes the image from a texture key and sets the additive blend, nothing else; the caller keeps its own tint, position, origin, scale, size, alpha and visibility. Every site that builds an image and sets `Phaser.BlendModes.ADD` on it goes through it: `war-stamps.ts`'s flare and ring (its local `added` helper replaced by the maker), the glints of `map-flourish.ts` (border and capture), the three lines of light built on a canvas (`map-flourish.ts`, `learned-flourish.ts`, `ledger-flourish.ts`), `ending-screen.ts`'s victory glow, and any other such image the implementer meets.
- **Reconcile:** `goldLight` (`learned-flourish.ts`) and `builtLit` (`map-flourish.ts`) stay, under their names — the colour each carries is a meaning — and are built through the maker. War-stamps' `added` goes.
- **Out:** `Corner` in `src/rules/map.ts` and `tileMiddle`'s return (the rules' own word; the rules import nothing from `src/ui/`); `PackPoint` in `card-frames.ts` (a point in the pack's pixels, a different coordinate space, meant); the two local `Point` types and the inline annotations under `e2e/`. Shapes added as light — the hexagon (`map-flourish.ts`), the disc (`learned-flourish.ts`), the row's rectangle (`pinned-achievement.ts`), the growth's pill graphics — keep their inline `setBlendMode`. The two sites that switch a standing image between added and normal (`glyphs.ts`, the copies' pool in `map-flourish.ts`) stay as they are.
- **Corner case:** a site that assigns to a point's `x` or `y` in place keeps a mutable type of its own; `src/ui/` holds 14 lines assigning to an `x` or `y` today, most of them on Phaser objects, not on these annotations.

**Traps:**

- TypeScript's `readonly` does not block assignability: a mutable `{ x; y }` passes where a readonly `Point` is asked, so the typecheck will not flag a site that writes a field — the implementer reads each annotation's uses before naming it `Point` readonly.
- The glints in `map-flourish.ts` are built visible and hidden by their layer; `goldLight` and the stamp's light are built hidden. The maker does not decide visibility, or one of them changes on screen.
- Where `Point` lives is the implementer's; `src/rules/` must not import it.

**Plan:**

1. The one `Point` exported from `src/ui/`; the four named types gone, their importers (`launch-screen.ts`, `learned-flourish.ts`, `learned-shape.ts`, `map-border.ts`, the tests) reading the one.
2. The inline annotations under `src/ui/` naming it, file by file.
3. The light maker beside the stamp's light or wherever the implementer finds it reads best; `war-stamps.ts`, `map-flourish.ts`, `learned-flourish.ts`, `ledger-flourish.ts`, `ending-screen.ts` (and `bought-flourish.ts` if it builds such an image) through it; `goldLight` and `builtLit` through it.

**Verify:** `npm run check`, `npm test`, `npm run lint`. Proof spec: none — the line changes no screen. CI proves on the push the specs that walk the touched marks: `claim`, `built`, `grown`, `capture`, `war-declared`, `learned`, `reached`, `victory`, `ending`, `tree`, `map`, `map-order`, `launch-warning`.
