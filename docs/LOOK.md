# The look

> The game's look: the hands its pictures are painted in and the job each paints, the cast of its symbols, the pointer, the type, and the terms of the packs they come from. A design page, under [`DESIGN.md`](DESIGN.md)'s legend. How the map and the pieces on it wear them is [`LOOK-MAP.md`](LOOK-MAP.md)'s, how the cards do [`LOOK-CARDS.md`](LOOK-CARDS.md)'s, and the chrome [`LOOK-CHROME.md`](LOOK-CHROME.md)'s. How the chronicle screen is worked is [`CHRONICLE-SCREEN.md`](CHRONICLE-SCREEN.md)'s, and its map [`MAP-SCREEN.md`](MAP-SCREEN.md)'s; what the map is made of is [`MAP.md`](MAP.md)'s; [`../DOGMAS.md`](../DOGMAS.md) holds the rules every asset enters by.

## Two families ✅

Everything drawn is one of two families, and each has one job.

- **Pictures** are paintings of things: a terrain, a river, a building, a feature, a unit's kind, a card's subject, an age's ground. Each job a picture does is painted by one hand, and no hand paints another's job. **David Baumgart's hand** paints the world and whatever is taken from it: his painted hex terrain, his painted locations, his painted objects, his painted resource icons, his painted arms and armour icons, his painted crafting and foraging icons; the map, the pieces on it, a card's art box, a medallion's round and a region's picture are his. **The ages' landscapes**, paintings in the public domain, paint an age's ground (_An age's painting_, [`LOOK-CHROME.md`](LOOK-CHROME.md)). **A photograph of black marble**, ambientCG's, paints the ground the chronicle screen's map and the collection screen stand on (_The marble_, [`LOOK-CHROME.md`](LOOK-CHROME.md)). Code draws geometry, recolours and composes a hand's pieces; it paints no picture, and a picture its job needs that its hand has not painted is composed from that hand's pieces or waits. A picture is composed from one hand's pieces, so two hands never share one; where pictures of two hands stand together, one is the ground the other stands on, as a medallion's round and a region's round stand on an age's landscape.
- **Symbols** are signs of quantities, states, factions, sites, piles and buttons: a resource, population, influence, a unit's stat, a unit's state, a faction, a site, a pile, a button. Every symbol is a **flat, filled, one-colour glyph** from one of three sources, **game-icons.net** where the sign is an object, **Material Design Icons** where it is a plain form and **Simple Icons** where it is a site's mark, tinted by code in the colour its meaning is known by, so it stays small, sharp and recolourable on any theme. A symbol's shape alone tells it from every other symbol, so no symbol's meaning rests on its colour. A symbol stands without its word where it reads a number or a state, and where it is the sign of a pile or of a button, which names itself on the rest. A symbol is never a picture of a thing on the map.

**A card's frame** is neither: a painted piece of the interface from another hand, chicogames', taken because it sits quietly beside Baumgart's paintings, which stand in its window. The heart and the crossed swords a unit's card reads its health and its damage on are pieces of that frame.

**The chrome** is neither either: DRStudios' metal kit, a piece of the interface from another hand, drawn round every panel, window and button the screens are worked through ([`LOOK-CHROME.md`](LOOK-CHROME.md)).

**An effect** is neither: what a motion throws or lights to mark a moment, a puff of dust, a glint, a ring. A ring of light is Kenney's ring wherever one opens: his picture of a ring, its brightest band where the ring opens to, so its band widens as it opens. An effect is made of light and plain shapes that code draws, of **Kenney's particle textures**, neutral white shapes thrown small and tinted by code, or of both, and of nothing else: a tinted particle has no style of its own, where an animation drawn by another hand would stand its drawing beside Baumgart's paintings.

A painted world under flat symbols is the convention of the genre, and neither the two families nor the hands read as several styles, because none of them does another's job.

## The cast ✅

Each symbol wears one glyph, and a meaning wears that one sign wherever it is read: health's heart at the foot of a health bar, the flame and the flag on a prepared unit's badge, on the map and in its card's window, move's arrows for a terrain's movement cost, population's sign for the idle count, for a worked tile and for a number of population in a text.

A glyph stands in a square and is as large as that square's side. It is drawn in its colour over a dark outline grown out of its shape, of one width at every size it is drawn at and on every ground, so a pale glyph holds on pale paper and any glyph on any terrain. A glyph standing on a disc that has a rim of its own wears no outline, and neither does a stat's glyph in the text box of a unit's card.

**In a text**, a number of a resource or of population reads as the number and the symbol's glyph right after it, with no word: on a card, on an answer and on a technology's reading. A tooltip, a refusal's note and the ending's sentences draw no glyph and read the word.

| Symbol | Its sign | From |
| --- | --- | --- |
| Food | an apple | Material Design Icons, `food-apple` |
| Production | a hammer | Material Design Icons, `hammer` |
| Military | two crossed swords | Material Design Icons, `sword-cross` |
| Money | two coins | game-icons.net, Delapouite's Two coins |
| Science | a lit bulb | Material Design Icons, `lightbulb-on` |
| Culture | two joined notes | Material Design Icons, `music` |
| Population | a head and shoulders | Material Design Icons, `account` |
| Idle, on city mode's panel | population's sign with three small Zs at its shoulder | Material Design Icons, `account` and `sleep` |
| The player's units, on city mode's panel and on the count of units to act | a figure on a shield | Material Design Icons, `shield-account` |
| Influence | a star | Material Design Icons, `star` |
| Health | a heart | Material Design Icons, `heart` |
| Damage | a sword | Material Design Icons, `sword` |
| Range | a ring under a cross, a sight's | Material Design Icons, `target` |
| Move | four arrows from one point | Material Design Icons, `arrow-all` |
| Action | a fist | game-icons.net, Skoll's Fist |
| Sight | an eye | Material Design Icons, `eye` |
| Pillaging | a flame | game-icons.net, sbed's Fire |
| Capturing | a flag | Material Design Icons, `flag-variant` |
| Hostile | two crossed axes | game-icons.net, Lorc's Crossed axes |
| An attack that would kill | a skull | game-icons.net, sbed's Death skull |
| The player | a crown | Material Design Icons, `crown` |
| The neutral | a scale | Material Design Icons, `scale-balance` |
| The enemies | a battle axe | Material Design Icons, `axe-battle` |
| A site | a star of four points | Material Design Icons, `star-four-points` |
| A card nothing plays | a crossed circle | Material Design Icons, `block-helper` |
| A hazard | a warning triangle | Material Design Icons, `alert` |
| The capstone | a crown in a laurel wreath | game-icons.net, Lorc's Laurel crown |
| The draw pile | a stack of cards | game-icons.net, Delapouite's Stack |
| The discard pile | a hand dropping a card | game-icons.net, Faithtoken's Card discard |
| The exhaust pile | a box | Material Design Icons, `archive` |
| A card a technology unlocks | two cards, one over the other | Material Design Icons, `cards` |
| The end-turn button | an hourglass | game-icons.net, Lorc's Hourglass |
| The end-turn button on the settle phase | a village | game-icons.net, Delapouite's Village |
| The end-turn button while a deal stands | a speech balloon holding a question mark | Material Design Icons, `message-question` |
| The turns left | an hourglass | game-icons.net, Lorc's Hourglass |
| The Menu button | three bars | game-icons.net, Delapouite's Hamburger menu |
| The Icons button | a map pointer | Material Design Icons, `map-marker` |
| The Faction signs button | a crowned shield | Material Design Icons, `shield-crown` |
| The Hex grid button | three outlined hexagons | Material Design Icons, `hexagon-multiple-outline` |
| The yield overlay button | the six resources' glyphs on a ring, each in its colour, food's at the top and the rest round it in the order the resource bar reads them | the resources' own signs |
| The Minimize button | an eye struck through | Material Design Icons, `eye-off` |
| The pinned achievements' tab | a triangle | Material Design Icons, `menu-left` |
| The campaign screen | a marker on a path | Material Design Icons, `map-marker-path` |
| The itch.io link | itch.io's mark | Simple Icons, `itchdotio` |
| The GitHub link | GitHub's mark | Simple Icons, `github` |
| The Discord link | Discord's mark | Simple Icons, `discord` |

## The pointer ✅

The pointer is painted gold, nine cursors by Leonid Androshcuk (Deburger): the arrow, the pointing hand, the open hand, the closed hand, the not-allowed sign, a crossed circle, the help sign, the arrow with a question mark at its top right, the step sign, two footprints, the attack sign, a sword, and the aim sign, a reticle. The browser draws it, so it moves with the mouse and is never a frame behind. The arrow and the help sign point with the arrow's tip and the pointing hand with its fingertip; every other picture points with its middle. The help sign is made from two of his pictures, the arrow whole and his lone question mark shrunk into its top right corner, so it reads as the arrow with a question asked.

It is one size at every interface size and on every screen. A browser shows its own arrow in place of a larger picture wherever that picture touches the bottom or the right edge of the window, which is where the hand and the end-turn button stand. A dense screen takes the pack's denser pictures, drawn at that same size.

The step sign is footprints where the cast draws Move as four arrows: four arrows on a pointer read as dragging the thing under it. The not-allowed sign is the crossed circle of a card nothing plays, in the pointer's gold and never the red of an unaffordable cost, since it also stands where no cost is asked.

## The type ✅

Every word the game shows is set in **Source Sans 3**, regular and bold: Adobe's humanist sans, drawn for interfaces, its figures lining and of one width so a counter ticks in place. The face ships with the build and is loaded before the first text is laid out, so every machine lays out the same screens, and a build whose face cannot be loaded does not start. The debug console's monospace is the machine's own. No text is set under one smallest size, the smallest that reads as a word on the smallest window the game is read in ([`INTERFACE.md`](INTERFACE.md)); a text on the map is measured at the map's designed zoom, the zoom being the player's own magnifier.

## The packs ✅

- **David Baumgart's hex sets and icon sets**, bought one pack at a time as a region, an age or a screen needs it: the hex terrain, the hex rivers, coasts and seas, the hex locations, his resource icons, his arms and armour icons and his crafting and foraging icons, and the ancient objects he sent by mail. His terms: free and commercial games allowed, the files modified and recombined at will, never repackaged or given away on their own, no image model trained on them, and credit to "David Baumgart" asked, a link to dgbaumgart.com welcome. The credit stands on the Credits window.
- **The ages' landscapes**, paintings in the public domain, one to an age (_An age's painting_, [`LOOK-CHROME.md`](LOOK-CHROME.md)): they ask nothing, and the painters are credited on the Credits window.
- **Nice Card Game Template 2**, chicogames', bought: the cards' fronts and back, the name's plate, the disc, and the heart and the crossed swords. Creative Commons Attribution-ShareAlike 3.0: chicogames is credited, and a file the game changes, a front turned to a kind's colour and its glass thinned among them, stays under the same terms.
- **DRStudios' UIForge kits**, a bundle of nine, bought: the metal kit draws the chrome. Its terms: free and commercial games allowed, as many as are made, the raw files never handed out on their own.
- **Fantasy RPG Cursors (gold)**, by Leonid Androshcuk (Deburger), bought: the pointer's nine pictures, the help sign made from two of his. His terms: free and commercial games allowed, the pictures changed at will, never handed out on their own, never given to a model to learn from or to make pictures with; a game that succeeds takes a licence of its own, which this purchase is.
- **Kenney's Particle Pack and Smoke Particles**, CC0: the effects' particle textures. They ask nothing, and Kenney is credited on the Credits window.
- **ambientCG's Marble 016**, CC0: the marble. It asks nothing, and ambientCG is credited on the Credits window.
- **game-icons.net**, CC BY 3.0: each glyph's author is named on the Credits window, and its title and its licence in the licence record, which the licences' page shows.
- **Material Design Icons**, the Pictogrammers' set, Apache 2.0 for every icon but those of its Brand / Logos category, which the game takes none of: each glyph's categories are read in the set's `meta.json` as it enters, its author is named in the licence record, a file the game changed says so, and the licence ships beside the files.
- **Source Sans 3**, Adobe's, under the SIL Open Font License 1.1: the licence ships beside the files, and a modified version may not keep the name.
- **Simple Icons**, CC0: the marks of itch.io, GitHub and Discord. A mark stays its brand's: it is drawn unaltered, in one flat ink, with no outline and no effect, that ink the pale one a well's mark wears, the nearest of the game's inks to the white its brand's rules ask.
