# The launch screen

**Line:** **The launch screen** — the launch screen stands on the selected age's painting and wears the kit: the three choices at the left (the time arrow showing each age's painting, the regions as rounds holding their pictures, the piles face down under their names), a panel at the right reading what is launched (the region's picture, the city section's card, the choices in words, the colony sentence, Launch), no Continue; the collection screen's piles are face down under their names too; the screen is made once and changed in place; `e2e/launch.spec.ts` passes and `docs/META-SCREENS.md`, `docs/LOOK.md` and `docs/INTERFACE.md` say so. Doc-impact: `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`, `public/assets/LICENSES.md`.

Rests on **The regions' pictures**, delivered first: the two files in `store/regions/` and the module naming them.

The mockup the user settled on, round three, opened on their picks: https://claude.ai/artifact/3HgMfqWXViRGtfZrQGfBkb (its source at `.playwright/launch/index.html`, git-ignored, may be gone). A detail of it this dossier does not contradict is an instruction.

**Spec:**

`docs/META-SCREENS.md`, _The launch screen_, every paragraph but the browse's replaced by these (the browse's paragraph, "The browse stands on a scrim…", stays as it is, between the third and the last):

> **Chronicle** opens the **launch screen**, which wears the navbar. The room it leaves stands on the painting of the selected age ([`LOOK.md`](LOOK.md)), and holds the three choices at its left, one band each under its word, top down — **Age**, **Region**, **Civilization** — and at its right a panel reading what is launched. No title stands over them.
>
> The age is selected on a time arrow across the choices' width, pointing right: one segment per age the game holds, in the order of history, each showing its age's painting and reading the age's name. An age the campaign has not reached shows no painting, reads ??? alone and reacts to no press. The regions of the selected age stand in a row, each a round holding the region's picture, its name under it. A region's **picture** is a map of the region as the game deals it, bare — no feature, no site, no camp, no other city — shot once and kept: it shows the kind of land and is never the map the launch deals, and a region of one name wears the same picture in every age. A region the campaign has not reached stands in the row all the same: its round dark, ? in it and ??? under it, and it reacts to no press. The civilizations the campaign owns stand in a row, each a pile of cards face down, and under the pile its civilization's name, then the count of its cards over the count of its settle cards, the city section's card counted among them.
>
> The selected age and the selected region stand larger than the others and the selected civilization's pile stands raised over them, the age edged in the selection's colour, the region's round and the pile's top card in a ring of that colour, and the others are darkened, each as one thing ([`LOOK.md`](LOOK.md)); a press on another, or on a region's name, selects it. A left click anywhere on a pile selects its civilization, and a right click anywhere on it, its name and its counts among it, opens its civilization's **browse** and selects nothing. The screen opens on the furthest age the campaign has reached, on that age's first region the campaign has reached and on the first civilization. Selecting another age keeps the region where that age holds one of its name, and takes the first region of that age the campaign has reached where it does not; the ground changes to that age's painting at once.
>
> The **panel** stands at the room's right, as tall as the room. Top down it shows the selected region's picture, wider than its round shows it; the selected civilization's city section's card, face up, and beside it the three choices in words, each under its word — the age's name, the region's name, the civilization's name — then the counts of its cards and of its settle cards on one line; under a rule, a sentence saying that each chronicle is a new colony and that the campaign keeps what it reaches whether it stands or falls; and at its foot **Launch**. The card reacts to the rest and the right click as a card does anywhere, the card and a thing it names shown large on a scrim over the whole screen, the navbar among it, and to no left click. Launch opens the chronicle on the choices, on a seed drawn fresh at every launch. While the save holds a chronicle, Launch abandons that chronicle, as [`META.md`](META.md) says, and opens the new one with no ending screen between the two. It raises a **warning** first, always, a window of the menu on its scrim: under the title Chronicle, a sentence saying that launching ends the chronicle in progress as a defeat and that this cannot be undone, then, where that defeat's ledger holds a row, a line over the ledger of what the defeat pays, then Launch and Back. The ledger is the ending screen's ([`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)), in the window's own type and its rows closer: a row per achievement reached and per influence card held that carries influence, each with its influence at its end, a challenge's row greyed and struck through, and under a rule the influence paid in all. Back, the back key or a press on the scrim takes the warning down onto the launch screen, the choices and the save as they were and nothing paid; Launch gone through abandons the chronicle, pays it and opens the new one on the choices as they stand. While the save holds none, Launch opens the chronicle at once. The launch screen holds no Continue: the main menu's is the one. The screen hears no key but the back key.

`docs/META-SCREENS.md`, _The collection screen_, the collection mode's paragraph: "A pile reacts to the right click and the rest as on the launch screen: a right click opens its civilization's browse." becomes "A pile reacts to the right click as on the launch screen: it opens its civilization's browse."

`docs/INTERFACE.md`, the kind label's paragraph: "— in the hand, in a browse, on the deal window, on a pile of the launch screen, on a stack and on a pile of the collection screen, in a civilization's browse, shown large and small alike —" becomes "— in the hand, in a browse, on the deal window, on the launch screen's panel, on a stack of the collection screen, in a civilization's browse, shown large and small alike —".

`docs/LOOK.md`:

- _The launch screen's selected pile_ becomes: "**The launch screen's selected pile** wears a ring round its top card: a line of the selection's white standing off the card's body, a thin dark line along each of its sides. A pile that is not selected is darkened as one thing, nothing showing through it. Under a pile its civilization's name reads bold, in the charcoal's ink, over its counts, on the launch screen and on the collection screen alike."
- In _The chrome_, after _The technology tree_, two paragraphs:

  > **An age's painting** is a landscape in the public domain, one to an age: Thomas Cole's _The Savage State_ for the Nomadic Age, John Constable's _Stonehenge_ for the Stone Age, J. M. W. Turner's _Ulysses deriding Polyphemus_ for the Bronze Age and his _Dido building Carthage_ for the Iron Age. It is laid as the main menu's picture is, reaching the window's edges, under a wash of the scrim's colour as dark as the tree's.
  >
  > **The launch screen** stands on the selected age's painting. A segment of its time arrow shows its age's painting, lightly darkened, under a light wash of the age's colour on the tree, and on it the age's name, bold, over a soft dark shadow, in the charcoal's ink on the selected one and in the paler ink on the others; the selected segment is edged in the selection's white and the others in a steel grey, and the segment of an age not reached is a dark reading ??? in a steel grey. A band's word reads bold in the paler ink over a soft dark shadow, and so does a region's name, the selected one's in the charcoal's ink. A region's round is a medallion's round, larger: the kit's counter chip drawn as a round, the region's picture filling it inside the chip's rim. The selected one wears the pile's ring run round it; one not reached holds a dark and a question mark as an unknown technology's round does, ??? under it in the same grey; under the pointer a round a press would select is lighter, as a medallion's is. An age, a region and a pile not selected are each darkened by half toward the page's colour as one thing, so the painting never shows through them. The panel is a panel as the collection screen's. Its picture stands inside it with its corners rounded; a choice's word is set small in a fainter ink over its value, bold, in the charcoal's ink; the counts read in the fainter ink; under a faint rule the sentence reads in the paler ink, centred, broken as a window's line is; Launch is a window's gold button.

- The chrome's closing paragraph: "The main menu, the navbar, the Menu button, the menu's windows, the collection screen and the campaign screen wear the chrome. The launch screen otherwise keeps a flat grey paper of its own, its buttons and wells drawn on it." becomes "The main menu, the navbar, the Menu button, the menu's windows, the collection screen, the campaign screen and the launch screen wear the chrome."
- _A button_'s list of gold buttons gains "the launch screen's Launch".

Player-facing entries, verbatim:

- The panel's sentence: `Each chronicle is a new colony. Whether it stands or falls, the campaign keeps what it reaches` — the user's pick. "Colony" is this sentence's own word, by the user's decision: it gets no glossary row, chronicle being the term.
- The panel's counts, one line: `Cards: {cards} · Settle: {settle}`.
- The panel's three words are the bands' own entries (Age, Region, Civilization); a pile's name is the civilization's name; the pile's counts keep their entry.
- Gone from this screen: Continue's label and readings here. The entry `launch.continue` and `whereChronicleStands` stay, the main menu's.

`public/assets/LICENSES.md`, a new entry, in the form its neighbours use (the Credits window reads the `- **Credit:**` line):

```
## The ages' paintings

- **What:** one painting to an age, in `paintings/`, behind the launch screen and on its time arrow: _The Course of Empire: The Savage State_ by Thomas Cole (1834) for the Nomadic Age, and _Stonehenge_ by John Constable (1835, Victoria and Albert Museum) for the Stone Age, the mount round Constable's sheet cut off.
- **From:** Wikimedia Commons, `File:Cole_Thomas_The_Course_of_Empire_The_Savage_State_1836.jpg` and `File:Constable_-_Stonehenge,_1629-1888,_2006AK8142.jpg`, fetched on 2026-12-01 at 2560 pixels wide.
- **Licence:** public domain: both painters died before 1852 and both works were published before 1931.
- **Credit:** Paintings by Thomas Cole and John Constable, from [Wikimedia Commons](https://commons.wikimedia.org)
```

**Doc-impact:** `docs/META-SCREENS.md`, `docs/LOOK.md`, `docs/INTERFACE.md`, `public/assets/LICENSES.md`.

**Scope:**

In, as the user picked them (2026-12-01):

- **The layout**, in units of the design, the room starting under the navbar at 48. The choices stand from 24 to 852; the panel from 876, 392 wide, from 60 to 708. The bands start at 62, each a word with 26 of head, then its body, 14 between two bands. The arrow is 64 tall with today's notch and growth shares (0.4 and 0.14 of its height), across the choices' whole width. A round is 128, the selected one 1.15 times that, centres 181 apart, the first round's box starting at 30; its name 16 under the grown round's foot. A pile keeps today's measures (three backs 5 apart, raised by 10, 190 from one pile to the next), 6 more room over it than the head leaves, its name then its two counts under it. On the mockup the lowest thing ends at 711 of 720.
- **The panel**, inside: the picture 16 in from the top and the sides, 360 by 168, showing the file's whole width (16 tiles across), its corners rounded by 4; 14 under it the city section's card at hand size, its left 16 in; the words' column 18 right of the card; a faint rule 18 under the card across the panel; the sentence under it, centred, in 344 of width; Launch 320 by 40, centred, 22 over the panel's foot.
- **A round's cut**: 8 tiles across about the file's middle.
- **The ground**: the selected age's painting, laid through what lays the main menu's picture, under the scrim's wash at the tree's strength (`LOOK.treeWash`, 0.8). On a 16 by 9 window the room shows the painting's whole width, and of the height that does not fit, 60 in a hundred is cut off the top of the Savage State and 70 off Stonehenge's; a segment of the arrow cuts its painting by the same shares.
- **The arrow's washes**: the scrim's colour at 30 in a hundred over the painting, then the age's ground colour at 20 in a hundred.
- **The paintings' files**: the Nomadic and the Stone Age's, in the repository under `public/assets/paintings/`, at 2560 wide, Constable's mount cut off. The Bronze and the Iron Age's are named on `docs/LOOK.md` and land when something draws them.
- **The pile**, face down on both screens: card backs with a back on top, its ring round the top back when selected, its civilization's name over its counts. Left click selects and right click opens the browse, as today.
- **Made once**: every object of the screen is made at `create` and changed in place when a choice is selected (`DOGMAS.md` _Stack_); nothing is destroyed to be drawn again.

Out: a fade between two paintings (Motion); a fifth region, which does not fit left of the panel at 128 (four do; the game holds two); the campaign screen's grounds (the next line); the main menu, unchanged.

Corner cases decided:

- The kind label's tooltip that rose under the browse's scrim: no pile wears a face any more, so the defect has no site left and nothing is fixed. The delivery checks in one grep that no other press opens a browse from under a kind label, and reports what it finds.
- An age the game holds with no painting named is refused when the module loads, never drawn on a flat ground.
- The time arrow's unknown segment and an unknown region show nothing of their age's painting or their region's picture.
- The seven-hexagon clusters leave the game with what computed them, their tests with them.
- The console's `seed` entry on this screen is untouched.

What the reconcile chose (the user took all twelve): the region's round goes through the tree's medallion round as it is, larger; its ring is the pile's ring, same weights and standoff; what is not selected is darkened as the pile is today, for ages and regions too; the ground goes through the main menu's picture's door, the painting and the wash's strength its parameters; Launch is a window's gold button, 320 by 40; the panel's card reacts as the city section's card does in the collection's civilization mode; the pile keeps its presses; the collection screen's piles are this pile; the sentence is broken as a window's line is (`src/ui/balanced-wrap.ts`); the regions' pictures were cut into the line ahead; the paintings sit in the repository with a licence entry and a credit.

**Traps:**

- `docs/PHASER.md` before anything in `src/ui/`: how a picture becomes a texture at the boot and what the boot's quick wins assume (each sheet uploaded once, the loose files).
- The paintings as fetched stand in `.playwright/launch/bg/` (`cole-savage-state.jpg`, `constable-stonehenge.jpg`, 2560 wide, git-ignored, may be gone); otherwise fetch `https://commons.wikimedia.org/wiki/Special:FilePath/<file name>?width=2560` with a generic user agent, slowly: Commons throttles quick requests.
- Constable's scan shows a thin mount edge on all four sides: measure it on the file and cut it before the file lands.
- Today an age and a region not selected fade by their container's alpha (`LOOK.unselected` on `setAlpha`), which over a painting shows the painting through them; the pile already darkens by tone (`dimmedTo`). All three take the pile's way.
- A meta screen is shot in windows that are not 16 by 9 too (1920 by 940, 1500 by 1000): the painting must reach the window's edges there, as the main menu's picture does, and the panels' masks have been cut a letterbox bar short on such windows before.
- The Credits window is built from `public/assets/LICENSES.md`'s `- **Credit:**` lines (`src/ui/credits.ts`, held by `src/ui/credits.test.ts`): only `https` addresses in the `[words](address)` form pass.
- `whereChronicleStands`, `launch.continue` and the payment ledger's rows are read by the main menu and the launch warning: only this screen's Continue goes.
- The collection screen's right panel is 188 wide for a pile and lays its piles by each pile's own foot: the name adds a line of height under every pile there.
- `e2e/launch.spec.ts` reads the pile's card for its kind label and its names; those readings move to the panel's card. `e2e/continue.spec.ts` holds tests of this screen's Continue beside the main menu's.
- The fits accepted on this screen until now (the ring past the press zone, the ring under the word Civilization, the counts at 717) are measured again on the new layout and named in the report.

**Plan:**

1. The paintings: the two files cut and placed, the module naming an age's painting, the boot making them textures, the licence entry.
2. `src/ui/look.ts`: the entries the screen's washes and inks need, each by its meaning.
3. `src/ui/civilization-pile.ts` and what reads it on the collection screen: the pile face down under its name; the collection screen's layout taking the taller pile.
4. `src/ui/launch-layout.ts` and its test: the screen's measures as pure functions, the clusters' arithmetic gone.
5. `src/ui/launch-screen.ts`: the ground, the arrow, the rounds, the piles and the panel, made once; selection changing them in place; Continue gone.
6. `src/ui/text.ts`: the two entries.
7. The specs: `e2e/launch.spec.ts` rewritten on the new screen, the helpers in `e2e/chronicle-screen.ts` it needs, the tests of this screen's Continue removed from `e2e/continue.spec.ts`, the collection specs' readings of a pile's card.
8. The four pages.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the one spec that proves the line, `npx playwright test e2e/launch.spec.ts -x`; the `visual-check` skill on the launch screen and the collection screen at 1280 by 720, 1920 by 940 and 1500 by 1000. CI proves on the push: `continue.spec.ts`, `launch-warning.spec.ts`, `browse.spec.ts`, `collection.spec.ts`, `deck-editing.spec.ts`, `civilization-mode.spec.ts`, `main-menu.spec.ts`, `credits.spec.ts`, `boot.spec.ts`, `inspect.spec.ts`.
