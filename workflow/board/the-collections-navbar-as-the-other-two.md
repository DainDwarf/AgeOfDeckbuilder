# The collection's navbar as the other two

**Line:** The collection's navbar as the other two — the collection screen is laid out on the shape the campaign and launch screens are, painted to the window's edges, so its navbar reaches the window's top and sides and stands at the same place on the three screens at every window shape, its panels staying inside the design on the page's own dark; the proof spec passing.

**Spec:** `docs/INTERFACE.md` _The window_ and `docs/META-SCREENS.md` _The navbar_ and _The collection screen_, with these edits:

- `docs/INTERFACE.md` _The window_, the sentence "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows; the main menu's picture, the launch screen's painting and the campaign screen's grounds, the navbar over the last two, reach past the design to the window's edges, and a scrim risen over any of the three darkens it as far, and the page is bare around the collection screen." becomes: "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows; the main menu's picture, the launch screen's painting and the campaign screen's grounds reach past the design to the window's edges, the navbar reaches them on each of its three screens, the collection screen's panels standing inside the design on the page's own dark, and a scrim risen over any screen of the meta darkens it as far."
- `docs/META-SCREENS.md` _The navbar_, the sentence "The **navbar** is a panel along the top edge, the whole width of the screen." becomes: "The **navbar** is a panel along the top edge, the whole width of the screen, and where the window is wider or taller than the design it reaches the window's top and sides on each of the three, so it stands at one place on all three."
- `docs/META-SCREENS.md` _The collection screen_, deck editing paragraph, "Let go anywhere else, off the screen or under a scrim, the card comes home and nothing changes." becomes: "Let go anywhere else, beside the room, off the screen or under a scrim, the card comes home and nothing changes."

No player-facing text.

**Doc-impact:** `docs/INTERFACE.md`, `docs/META-SCREENS.md`.

**Scope:**

- In: the collection screen laid out on the shape the campaign and launch screens are (`'design to the edges'`, `META_SHAPES` in `src/ui/overlay-scene.ts`), and what follows from it with no code of its own: the navbar reaching the window's top and sides (on a taller window it runs from the window's top to its foot at the design's, its buttons near that foot, as on the other two); a scrim over the collection screen (a card shown large, a browse, the menu's) darkening the whole window; the dark of a change of screen covering the room to the window's edges.
- Out: any ground beside the panels — the page's own dark stays there (a background image is an idea, jotted). No panel widens: every panel, its stacks to a line and its share of the room stay as laid out on the design at every window shape.
- Corner decided: a card carried in the deck editing mode and let go beside the room, on the page's dark past the design's edge, comes home, as today; the dashed edge does not show there, as today. Each side's landing stays its share of the design's room.
- Reconcile: the collection goes through the standing door as it is — the shape the campaign and launch screens use, the navbar already sizing itself from it. No variant, no parameter.

**Traps:**

- `e2e/window.spec.ts`'s last test asserts the collection screen letterboxed (every camera cut to the design, "the page bare above and below"). It states the old design and is rewritten by this line, not kept passing.
- A panel's mask follows its camera's place (`filtersFollow` in `src/ui/design-space.ts`, used by `src/ui/panel.ts`; `docs/PHASER.md` names the mask trap). Under the edges shape the camera covers the whole canvas and scrolls the design into its middle; the launch screen's browse already clips correctly under that shape, but a collection panel's cut at its head and foot is checked on a wider and a taller window.
- The carrier (`src/ui/panel.ts`) converts the pointer through the stratum's camera; a release past the design's edge must still read as outside the share and send the card home.
- Another session may be delivering city mode's change (`src/ui/screen-change.ts`, `e2e/screen-change.spec.ts`) at the time of this intake: read `git log` before touching either.

**Plan:**

1. `src/ui/overlay-scene.ts`: the collection screen takes the edges shape; the doc comment over the shapes says the navbar's three screens reach the window's edges. Leaves the screen painted to the edges.
2. Whatever the collection screen reads off the shape that breaks under it (masks, the carrier, the scrollbars, the browse's scrim), fixed in place; expected none, reported as a deviation where one is found.
3. `e2e/window.spec.ts`: the letterbox test rewritten — on a wider window (1720 by 720) and a taller one (1920 by 1200), the navbar's bounds on the collection screen are those it has on the launch screen, reaching the window's top and sides, and the collection's panels stand where they stand on the design, centred. Leaves the line proved.
4. The three doc edits above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/window.spec.ts -x`. CI proves on the push: `e2e/collection.spec.ts`, `e2e/deck-editing.spec.ts`, `e2e/civilization-mode.spec.ts`, `e2e/screen-change.spec.ts`, `e2e/launch.spec.ts`, `e2e/tree.spec.ts`, with the rest of the suite.
