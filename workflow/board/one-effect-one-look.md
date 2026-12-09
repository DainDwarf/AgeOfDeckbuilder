# One effect, one look

**Line:** One effect, one look — the flourishes' effects checked for differences nobody meant, the attack's glint beside a claimed tile's first among them: the same effect used everywhere it makes sense, an artist's file favoured over a shape drawn by code. Done when every ring of light the game opens is Kenney's `circle_02`, drawn through one shared drawing, the achievement's check mark included, and no ring of light is drawn by code.

**Spec:** `docs/LOOK.md`, _Two families_, the **An effect** paragraph. After its first sentence, add:

> A ring of light is Kenney's ring wherever one opens: his picture of a ring, its brightest band where the ring opens to, so its band widens as it opens.

No other page sentence changes: every moment's paragraph names "a ring of light" or "war's ring", which this sentence now covers. No player-facing text.

**Doc-impact:** `docs/LOOK.md`.

**Scope:**

- In: the ring of light at all seven moments that open one — an achievement reached (the ledger's check mark), war declared (its banner and its stamps on the map), a city growing, a capture, the capstone landing, a victory and a technology learned — drawn as Kenney's `circle_02`, tinted in the colour each ring already wears, added as light as today's is. It opens on today's curve, radii and strength, under today's flare, over today's 700 ms.
- Settled on the page (https://claude.ai/artifact/Qh6v7T53hNPCdmqBeCXaJb, source in `.playwright/ring-kenney/`): the file's brightest band stands where today's line runs at each moment, and plays at today's strength (the page's size ×1 and strength ×1). Its band therefore widens as it opens: on the map about 1.6 px as it starts and 9 px at its widest, on the banner 13.6 px. That is the look picked.
- Reconcile, taken with "go": (1) the achievement's check mark stops drawing its own ring and flare and goes through the shared stamp drawing the other six use, so the file is drawn in one place; (2) each stamp's ring width (the ledger's, the banner's, the tree's and the map's) is removed, the band being the file's; (3) `circle_02` is copied into `public/assets/kenney-particle-pack/` and named in that pack's entry of `public/assets/LICENSES.md` (eleven textures become twelve), the Credits window unchanged; (4) a selected unit's ring, the discs and a technology round's edge are marks, not effects, and stay as they are.
- Out: the attack's glint stays Kenney's thin spark, apart from every other glint, on the user's say. The line of light, the lit tile, row, round and badge stay drawn by code. The flare, the dust, the bits, the slash and the streak change nothing. Every difference kept at an earlier reconcile stays.

**Traps:**

- The file is not centred on its band: in `circle_02` (512 px), the bright inner edge stands 144 px from the middle, 0.56 of the half side, and the light falls off outward to about 0.72. Measured on the page as the brightest band at 0.57 of the half side: the picture's displayed side is the ring's radius × 2 ÷ 0.57. Measure it off the file again rather than guess.
- Kenney's transparent PNGs are grey, not white, in their colour channels (`circle_02`'s brightest pixels are about 250 of 255, its outer glow lower): Phaser's multiplying tint reads them as they are, so the strength stays today's numbers and is not raised to make up for it.
- `src/main.ts` loads each Kenney file through the list of whole files beside `FLARE_FILE` and the glints; a texture named nowhere there is Phaser's missing texture at run time, with no type error.
- Today's ring is a Phaser `Arc` stroked through `setStrokeStyle`; a picture takes `setDisplaySize`, `setTint` and `setAlpha`, as the flare beside it does in the same function. The ledger's flare and ring are drawn by hand in `src/ui/ledger-flourish.ts` on the ledger's own position each frame, since the row moves while it plays.
- `src/ui/war-declared-shape.test.ts` asserts the ring widths (`width: 3`, `width: 0.034`); `src/ui/grow-flourish.test.ts` compares a growth's ring with `stampAt`'s whole ring object; `src/ui/row-flourish.test.ts` reads `stampAt` on the check mark's sizes.
- `docs/PHASER.md` for anything the bundled pages omit on a tinted image under the ADD blend.

**Plan:**

1. `public/assets/kenney-particle-pack/circle_02.png` copied from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Animations\Particles\PNG (Transparent)\circle_02.png`, and `public/assets/LICENSES.md`'s Particle Pack entry naming it: the file stands, loaded with the other whole files at boot.
2. The shared stamp drawing in `src/ui/war-stamps.ts` and the ring-making beside it draw the ring as that picture instead of a circle, and the stamp sizes in `src/ui/row-flourish.ts`, `src/ui/war-declared-shape.ts` and `src/ui/learned-shape.ts` lose their ring width: war's stamps, the banner, the capstone landing, a victory, a capture, a growth and a technology learned now open Kenney's ring.
3. `src/ui/ledger-flourish.ts` draws its check mark's ring and flare through that shared drawing: the achievement's ring is Kenney's too, and no `circle` is made for a ring of light anywhere.
4. The tests named under Traps follow the sizes; `docs/LOOK.md` takes the Spec's sentence; the line is deleted from `workflow/BOARD.md`.

**Verify:** `npm run check`, `npm test`, `npm run lint`. No proof spec: what changes is a look, judged by the `visual-check` skill on the war banner, a stamp on the map and an achievement reached. CI proves `e2e/war-declared.spec.ts`, `e2e/grown.spec.ts`, `e2e/capture.spec.ts`, `e2e/capstone.spec.ts`, `e2e/ending.spec.ts` and `e2e/learned.spec.ts` on the push, which play every moment that opens a ring.
