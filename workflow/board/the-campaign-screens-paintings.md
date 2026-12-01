# The campaign screen's paintings

**Line:** **The campaign screen's paintings** — the technology tree stands on its ages' paintings in place of the main menu's picture: each age's painting covers its own ground and moves with the tree, one fading into the next across their border under a band of the ages' colours, the age to come wearing Turner's _Ulysses deriding Polyphemus_, whose file enters the repository; the grounds and the navbar reach the window's edges; the main menu and the launch screen look as they do; `e2e/tree.spec.ts` passes and `docs/META-SCREENS.md`, `docs/LOOK.md` and `docs/INTERFACE.md` say so. Doc-impact: `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`, `public/assets/LICENSES.md`.

The mockup the user settled on, in two rounds: https://claude.ai/artifact/X1z2SYjLUNbXdNfqu5Qatp (its source at `.playwright/campaign-paintings/index.html`, git-ignored, may be gone). The page opens on Claude's lean, not on the user's picks: the picks are the ones written here, and where the page and this dossier disagree this dossier is right. A detail of the page this dossier does not contradict is an instruction.

**Spec:**

`docs/META-SCREENS.md`, _The campaign screen_:

- The first paragraph's opening, from "The room the navbar leaves the campaign screen holds the technology tree, over the main menu's picture" to "which fills the tree to its right end and the room beyond it.", becomes:

  > The room the navbar leaves the campaign screen holds the technology tree. Each age is a **ground**: the age's painting ([`LOOK.md`](LOOK.md)), darkened, under the age's own colour. The grounds are laid left to right in the order of history, each with its age's name on a ribbon at its head, an age the campaign has not reached among them, and one ground fades into the next across their border, the last into the ground of the age after it, that age's painting under its colour, which fills the tree to its right end and the room beyond it. The grounds move with the tree, and where the window is wider or taller than the design they reach its edges, the navbar with them.

  The rest of the paragraph, from "A technology stands on its age's ground as a **medallion**", stays as it is.

- The fourth paragraph, after "The tree stops at its ends, and a tree the room holds whole does not move and stands from the room's left edge.", gains: "On a window wider than the design the tree shows past the room's sides as far as the window's edges, and a press held there drags it as one held on the room does."

`docs/LOOK.md`, in _The chrome_:

- _The technology tree_'s first sentence, "**The technology tree** stands on the main menu's picture, laid as the main menu lays it and cut to the room, under a wash of the scrim's colour darker than the main menu's, and over the wash each age's colour, so the land reads faintly through the colour.", becomes:

  > **The technology tree** stands on its ages' paintings, each covering its own ground and reaching a little past each of its borders, the first from the window's left edge and the last to its right one; a painting fades in over the one before it across their border. Over them all lies a wash of the scrim's colour, lighter than the launch screen's, and over the wash the ages' colours: faint over a ground's body and rising to their strongest on a border, where the two ages' colours wash into each other, so the fade between two paintings reads as a band of colour.

  The rest of the paragraph stays as it is.

- _An age's painting_'s last sentence, "It is laid as the main menu's picture is, reaching the window's edges, under a wash of the scrim's colour as dark as the tree's.", becomes: "It covers the room it is given, as small as covers it, and of what does not fit, a share of its own is cut off its left and another off its top."
- _The launch screen_'s first sentence, "**The launch screen** stands on the selected age's painting.", becomes: "**The launch screen** stands on the selected age's painting, laid as the main menu's picture is, reaching the window's edges, under a wash of the scrim's colour darker than the tree's."

`docs/INTERFACE.md`, _The window_: "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows, the page bare around them; the main menu's picture and the launch screen's painting, the navbar over it, reach past the design to the window's edges, and a scrim risen over either screen darkens it as far." becomes "The meta screens are one design of 1280 by 720 units, drawn as large as the window's shape allows; the main menu's picture, the launch screen's painting and the campaign screen's grounds, the navbar over the last two, reach past the design to the window's edges, and a scrim risen over any of the three darkens it as far, and the page is bare around the collection screen."

`public/assets/LICENSES.md`, _The ages' paintings_, the four lines become:

```
- **What:** one painting to an age, in `paintings/`, behind the launch screen, on its time arrow and behind the technology tree: _The Course of Empire: The Savage State_ by Thomas Cole (1834) for the Nomadic Age, _Stonehenge_ by John Constable (1835, Victoria and Albert Museum) for the Stone Age, the mount round Constable's sheet cut off, and _Ulysses deriding Polyphemus_ by J. M. W. Turner (1829, National Gallery) for the Bronze Age.
- **From:** Wikimedia Commons, `File:Cole_Thomas_The_Course_of_Empire_The_Savage_State_1836.jpg`, `File:Constable_-_Stonehenge,_1629-1888,_2006AK8142.jpg` and `File:Turner_-_Ulysses_deriding_Polyphemus_1829.jpg`, fetched on 2026-12-01, Cole's and Turner's at 2560 pixels wide and Constable's at its full 2500.
- **Licence:** public domain: the three painters died before 1852 and the three works were published before 1931.
- **Credit:** Paintings: Thomas Cole, John Constable and J. M. W. Turner, from [Wikimedia Commons](https://commons.wikimedia.org)
```

No player-facing entry is added or changed: the line authors no text.

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`, `public/assets/LICENSES.md`.

**Scope:**

In, as the user picked them (2026-12-01). Across, everything is measured from the tree's left end, in units of the design; a **border** is where an age's ground ends, the middle of its victory technology's column, as today.

- **A painting's box.** Each age's painting, and the age to come's, stands in the tree and moves with it. It covers a box from 90 before its ground's start to 90 past its border: the first age's from the window's left edge instead, with the tree at its left stop, and the age to come's to the window's right edge, with the tree at its right stop. Top to foot the box runs from the navbar's foot to the window's foot. A painting is laid as small as covers its box.
- **A painting's cut.** Of what does not fit its box, a share is cut off the painting's left and a share off its top, the rest off its right and its foot: 57 in a hundred off the Savage State's left and 60 off its top, 50 and 70 off Stonehenge's, 50 and 60 off _Ulysses_'. The cut off the top is the one each painting already holds.
- **The fade.** A painting fades in over the one before it across 180 centred on the border between them, from nothing 90 before the border to whole 90 past it; the one before stands whole under it as far as that. The first painting fades nowhere.
- **The dark.** One wash of the scrim's colour at 60 in a hundred over the paintings, from the navbar's foot to the window's foot and from the window's left edge to its right one, standing still.
- **The colour.** Over the dark, the ages' colours, moving with the tree. Their strength is 10 in a hundred over a ground's body, rising in a straight line from 10 at 180 before a border to 60 on the border and falling back to 10 at 180 past it. The colour is one age's as far as 90 before its border, washes in a straight line into the next age's across the 180 centred on the border, as today, and is the next age's from there. The age to come's colour is today's, and stands at 10 past the last border's band, to the window's right edge. Left of the first ground's start, toward the window's left edge, the first age's colour goes on at the strength the same line gives there, never under 10.
- **The age to come** wears the Bronze Age's painting, Turner's _Ulysses deriding Polyphemus_, under its colour, though the game holds no Bronze Age.
- **An age not reached** wears its painting, its colour and its name as a reached one does.
- **The window's edges.** The campaign screen is painted to the window's edges as the launch screen is: the navbar's panel follows by what it already does, and the grounds, the dark and the colours reach the window's sides and foot.
- **The main menu's picture** leaves the tree, and what laid it for the tree alone leaves with it.

Today's tree is 1178 wide in a room of 1280: the Nomadic ground runs from 0 to 114, the Stone Age's to 1064, and the age to come's to the room's end. So today's boxes are, on a 16 by 9 window: the Savage State from 0 to 204, Stonehenge from 24 to 1154, _Ulysses_ from 974 to 1280. The Nomadic ground is a strip, and stays one: the user's word.

Out: the main menu, unchanged; the launch screen's look, unchanged; the collection screen, which stays one design with the page bare around it; the time arrow, which gains no Bronze Age segment; the Iron Age's painting, whose file lands when something draws it; a tree that opens or stops by the window's width; motion of any kind.

Corner cases decided:

- **The tree stays measured on the design.** Its room, its stops, where it opens and where a reading stands are the 1280 design's, as today. On a wider window it stands from the design's left edge, and the first ground alone runs on to the window's left edge.
- **Nothing of the tree is cut at the design's sides.** On a window wider than the design, a medallion, a link or a ribbon moved past the room's side shows as far as the window's edge.
- **A press held beside the room drags the tree**, wherever under the navbar it lands, to the window's edges. A round there reacts as a round in the room does.
- **Under a scrim**, a card shown large or the menu, the grounds are darkened to the window's edges, as the launch screen's painting is.
- **A window that changes** lays the first and the last painting's boxes again, and their cuts with them; nothing is made again.
- **The readings accepted at the picked strengths**: over Constable's pale stones the steel links and an unknown technology's ??? are the weakest readings on the screen, and a victory technology stands on its border, in the strongest colour. The user saw both on the page and took the strengths. The visual check reports their contrast and changes nothing.
- **An age the game holds with no painting** is refused as today; the age to come's painting is refused the same way where the module holds none for it.
- **A save** needs no care: the line reads no campaign field it did not read.

What the reconcile chose (the user took all six):

1. **How dark a painting is: apart.** The launch screen's ground keeps its 80 in a hundred and the tree takes 60. The look holds one entry today for both; they become two entries, each named for its meaning.
2. **Where a painting is cut: one.** The share cut off the left becomes the painting's own number beside the share cut off its top, and the launch screen's ground, the time arrow's segments and the tree read both through the one function that lays a painting on a box. On a 16 by 9 window nothing is cut across the launch screen's ground, so it does not change; on a 1500 by 1000 window the Savage State moves by about one unit there.
3. **Reaching the window's edges: through the standing door**, the shape the launch screen is laid out on.
4. **The age to come's painting: through the standing door.** The Bronze Age's painting joins the module that names an age's painting and is made a texture at the boot beside the other two; the tree asks for the painting of the age after the last it holds.
5. **An age not reached: apart.** The launch screen's time arrow keeps its dark segment reading ???; the tree shows the age's painting.
6. **The age's colour over its painting: apart.** The time arrow keeps its 20 over a dark of 30.

**Traps:**

- `docs/PHASER.md` before anything in `src/ui/` or `e2e/`: _Textures_ for how a crop draws and how a file that is not a power of two is minified, _Layers, Containers and Groups_ for what a Layer does with depth and alpha, _Filters and masks_ for what a mask costs and why the tree should need none.
- A strength per corner is one straight ramp across the whole quad drawn (`node_modules/phaser/src/renderer/webgl/renderNodes/submitter/SubmitterQuad.js:133-203` for an Image, the gradient fill of a Graphics for a wash), so a painting that fades in across 180 and then stands whole is more than one quad, and so is a colour that holds, rises and falls. Read how a cropped Image's quad and a parent's alpha enter those corners before choosing the pieces; cite what is read.
- The paintings stand in the tree's own Container, which the tree moves; the dark does not move. Today the picture and the wash stand in the Layer beside the tree's root and the grounds inside it.
- The Bronze Age is not in the catalogue. The boot makes a texture of each painting of the ages the catalogue holds (`src/main.ts`), and the catalogue's coherence test asks a painting of each of those ages: the age to come's painting needs its own way into both, and no age of the catalogue may be invented for it.
- Turner's file as fetched stands at `.playwright/launch/bg/turner-ulysses-polyphemus.jpg` (2560 by 1666, 0.93 MB, the same re-encoding as the two shipped; git-ignored, may be gone). Otherwise fetch `https://commons.wikimedia.org/wiki/Special:FilePath/Turner%20-%20Ulysses%20deriding%20Polyphemus%201829.jpg?width=2560` with a generic user agent, slowly: Commons throttles quick requests. It shows no mount.
- The Credits window is built from `public/assets/LICENSES.md`'s `- **Credit:**` lines (`src/ui/credits.ts`, held by `src/ui/credits.test.ts`).
- The launch screen reads the tree's dark by name today (`LOOK.treeWash` in `src/ui/launch-screen.ts`): once the tree's is 60, the launch screen must read an entry of its own at 80, or it brightens unseen.
- The function that lays a painting on a box is read by the time arrow's segments too, painted once into a texture kept for the game: a segment is wide and low, so nothing is cut across it, and its look must not move.
- `e2e/tree.spec.ts` reads the grounds by the rectangles named `ground-<age>` and `ground-to-come`, a border as the middle between two of them and the tree's right end off the last one's width; those objects change shape, and the readings are written again on what stands, by a helper in `e2e/` where one is needed, never an object kept for them.
- `e2e/window.spec.ts` holds "the campaign screen on a taller window stands one 1280 by 720 design as large as the window allows, centred, the page bare above and below": that promise leaves the campaign screen by the user's pick and stays true of the collection screen, the one meta screen still laid out so; the test moves to it. `e2e/launch.spec.ts` holds the test of a screen reaching the window's edges, the form the tree's follows.
- The tree does not move today, so no shot shows a painting panning. A painting is drawn up to about two and a half times smaller than painted on a 1280 window, minified linearly; where a later age makes the tree pan, a shimmer would show there first.
- A meta screen is shot in windows that are not 16 by 9 too (1920 by 940, 1500 by 1000), and headless Chromium draws by software: a look that turns on a texture's filtering is shot on the card too (`docs/PHASER.md`, _Textures_).

**Plan:**

1. The painting: Turner's file placed in `public/assets/paintings/`, the module naming an age's painting holding it and each painting's share cut off its left, the boot making it a texture, the licence entry.
2. `src/ui/launch-layout.ts` and its test: a painting laid on a box by both its shares; the launch screen's ground and the time arrow reading it as before.
3. `src/ui/look.ts`: the tree's dark and the launch screen's as two entries, the colour's two strengths on the tree, each by its meaning; `src/ui/launch-screen.ts` reading its own.
4. `src/ui/tree-layout.ts` and its test: where each painting's box stands, where it fades, and the colour's strength along the tree, as pure functions of the grounds and what the window shows.
5. `src/ui/tree.ts`: the grounds drawn from them, made once and laid again as the window changes; the main menu's picture gone from the tree; a press beside the room dragging the tree.
6. `src/ui/overlay-scene.ts`: the campaign screen laid out to the window's edges; `src/ui/main-menu.ts` losing what only the tree read.
7. The specs: `e2e/tree.spec.ts` reading the new grounds, with a test that each ground shows its age's painting, the age to come's among them, and that on a window wider or taller than the design the grounds and the navbar reach its edges; `e2e/window.spec.ts`'s bare-page test moved to the collection screen.
8. The four pages.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the one spec that proves the line, `npx playwright test e2e/tree.spec.ts -x`; the `visual-check` skill on the campaign screen, on a new campaign and on one in the middle of the Stone Age, and on the launch screen, at 1280 by 720, 1920 by 940 and 1500 by 1000, the launch screen's ground compared with its look before the line. CI proves on the push: `window.spec.ts`, `campaign.spec.ts`, `pin.spec.ts`, `launch.spec.ts`, `main-menu.spec.ts`, `credits.spec.ts`, `boot.spec.ts`, `collection.spec.ts`.
