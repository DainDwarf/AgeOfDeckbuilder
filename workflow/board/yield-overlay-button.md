# The yield overlay button

**Line:** **The yield overlay button** — the resource bar opens on a button, left of food's reading, that does what the yield key does and is sunk while the overlay shows any resource, the five core readings and the button heard as the switch, and the tile's tutorial lights the button with the five core readings; `npm run check`, `npm test` and `npm run lint` pass, and `e2e/yields.spec.ts` passes.

**Spec:**

- `docs/MAP-SCREEN.md` _The yield overlay_, after the sentence on the yield key: "The **yield overlay button**, first on the resource bar ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)), does what the yield key does, and is sunk in a well while the overlay shows any resource, as a latched reading is. The pointer resting on it raises a tooltip under it reading `Yield overlay`."
- `docs/CHRONICLE-SCREEN.md` _The resource bar_, its first paragraph: "The resource bar is one plate hung from the middle of the screen's top edge, as wide as the yield overlay button and its seven readings, and the map runs to the top of the screen beside it. The **yield overlay button** ([`MAP-SCREEN.md`](MAP-SCREEN.md)) stands first on the plate, left of food's reading, drawn on the plate as a reading is, its sign and no number ([`LOOK.md`](LOOK.md))." The rest of the paragraph stands as it is.
- `docs/CHRONICLE-SCREEN.md` _The map's tutorials_, the tile's tutorial: "Its paragraphs talk about the tile selected, the summary and the resource bar's five core readings with the yield overlay button before them, in that order, …" The hazard's tutorial stands as it is.
- `docs/LOOK.md` _The cast_, a row after the Hex grid button's: "| The yield overlay button | the six resources' glyphs on a ring, each in its colour, food's at the top and the rest round it in the order the resource bar reads them | the resources' own signs |".
- `docs/LOOK.md`, the well's paragraph: "… a latched reading of the resource bar, the sunk yield overlay button, the latched Icons button, …".
- Player-facing text: the tooltip, `Yield overlay`, a `button.` entry of `src/ui/text.ts` as the Hex grid button's is.

**Doc-impact:** `docs/MAP-SCREEN.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md`.

**Scope:**

- In: the button on the bar, its sign, its well, its tooltip; its press; the sound of its press and of the five core readings' presses; the tile's tutorial's third paragraph lighting it.
- The press goes through the yield key's own rule (the reconcile's choice): the overlay showing anything is cleared, from nothing every resource, culture included, shows. The key and the button share that one rule, so the two never drift apart. The button's sunk look reads the overlay's state, so a press on a reading, the key and the button all leave it right.
- The look, as pitched and picked (`Yield overlay button` artifact): drawn as a reading on the charcoal, with no square button face. Its sign is the six resource glyphs, at the bar's 26 units across, each glyph 0.36 of that and outlined as a glyph on the bar is, on a ring of radius 0.36 of it, food at the top and the rest clockwise in the bar's order. Sunk, it sits in the same `inactive-tab` well a latched reading does, shifted by the same step. It takes its place in the bar's row through the same layout the readings take, its zone the width of its sign, the plate growing by it. At 1280×720 the gap between the plate's right end and the corner buttons shrinks from about 100 to about 45 units, and nothing overlaps.
- Sound (the reconcile's choice): a press on the button and a press on any of the five core readings are heard as the switch, per `docs/INTERFACE.md`'s rule on a press that turns a thing on or off. This mends today's gap: the readings are silent, though no page asks it, and the interface's sounds' delivery listed them neither heard nor silent. Culture and idle stay as they are, heard as city mode coming where they bring it.
- The tooltip is the word alone, as the corner buttons' are (the reconcile's choice), not a reading's name over a sentence.
- Corner cases decided: under a minimized deal window the button reacts as the key does (a display, `CHRONICLE-SCREEN.md`'s paragraph on the minimized window already says so); under a window or a scrim it reacts to nothing, as a reading does; in city mode it toggles the overlay as the key does. The hazard's tutorial keeps lighting the five readings alone, since it talks about the small numbers after them. The tutorial's sentence is unchanged.
- Out: a ring of glyphs used anywhere else; any change to the corner buttons; the Controls window, whose `Yield overlay` row stands as it is.

**Traps:**

- `e2e/press.spec.ts`'s `onThePaper` takes the point halfway between the bar's left end and food's reading as paper; that point now lands on the button. The helper must find paper elsewhere on the bar, for instance before the button, so its test still presses paper.
- The tile's tutorial and the hazard's share `coreReadings` in `src/ui/tutorial.ts`; the button must enter the tile's box alone.
- Glyphs are drawn white and tinted (`src/ui/glyphs.ts`); a resource's glyph in its colour is what the bar already draws, so the ring needs no new file in the store.
- The proof spec reads the overlay through `latched` (`e2e/chronicle-screen.ts`); check whether that reads the readings' latched state or the overlay's, so the button's sunk state is read the same way and not through an object kept for the spec (`DOGMAS.md` _Testing_).
- `docs/PHASER.md`: a newly raised object takes clicks only from the next frame, so a spec rests before it presses the button.

**Plan:**

1. The yield key's rule reachable from the bar, so the button's press and the key go through it alike; nothing changes on screen.
2. The button on the bar: its place in the layout, its sign on a ring, its well when the overlay shows anything, its hover zone and tooltip text; the plate grows by it.
3. The sounds: the button and the five core readings heard as the switch.
4. The tile's tutorial: its third paragraph's box takes in the button; the hazard's stays on the five readings.
5. The pages: `docs/MAP-SCREEN.md`, `docs/CHRONICLE-SCREEN.md`, `docs/LOOK.md` as the Spec writes them.
6. The specs: `e2e/yields.spec.ts` gains a test, a press on the button showing every resource, the button sunk, a second press clearing it, and a press on a reading then on the button clearing what the reading raised; `e2e/sound.spec.ts` gains a test, a press on a core reading and one on the button each heard as the switch; `e2e/tutorial.spec.ts`'s tile test reads the button lit with the five readings; `e2e/press.spec.ts`'s paper point moved.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `e2e/yields.spec.ts`, run alone (`npx playwright test e2e/yields.spec.ts -x`). CI proves on the push `e2e/sound.spec.ts`, `e2e/tutorial.spec.ts`, `e2e/press.spec.ts`, `e2e/hover.spec.ts`, `e2e/window.spec.ts`, `e2e/pin.spec.ts` and `e2e/map.spec.ts`, which read the bar.
