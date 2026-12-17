# The cards' and the turn's sounds

**Line:** **The cards' and the turn's sounds** — the turn's banner landing, the discard pile going back into the draw pile, each card drawn and each tile yielding are heard, four sounds through the game's one table of sounds, the tiles of one income climbing a step each up to a top; the six prepared files stand in the store with their entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_.

In the first paragraph, the sentence "A **sound effect** marks a moment for the ear, under the music." comes to read:

"A **sound effect** marks a moment for the ear, under the music, and is ageless: it belongs to no age, to no content and to no music."

A paragraph added at the section's end, after the one on the city:

"**The turn and the cards are heard where their motions play**, each sound a sound effect that starts as its motion starts. The turn's banner landing is one sound, the discard pile going back into the draw pile another, and a card drawn a third, each card of a draw heard as it leaves the draw pile, whatever draws it. A tile yielding to the player's city is a fourth, heard as its glyphs appear, at income or by a card, whatever it yields. The tiles of one income climb: the first is heard at the sound's own pitch and each one after it a step higher, up to a top that the rest keep, and the next income starts again from the bottom; the tiles one card makes yield climb the same way. What shows no such motion is heard as nothing, the upkeep, what a card gives outright and another city's income among them, and so are the cards that leave the hand for a pile. Each is pitched, drawn and played to its end as combat's sounds are, a climb straying as one, so that its steps stay even."

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, an entry is added after Kenney's Interface Sounds and Freesound's comes to read, both written out whole:

```
## Kenney's Casino Audio

- **What:** four sound effects in `store/kenney-casino-audio/`, Kenney's licence file beside them: `card-place-1` to `card-place-4`. Each is changed from his file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis again.
- **From:** Kenney Vleugels, <https://kenney.nl/assets/casino-audio>, Casino Audio 1.1, the Ogg files as released.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory." No credit is required; the Credits window gives one.
- **Credit:** Sound effects: Kenney, [kenney.nl](https://kenney.nl)

## Freesound

- **What:** fourteen sound effects in `store/freesound/`, each a sound its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `male-death-345456`, Artmasterrich's; `tom-roll-556196`, Soothsayer Orchestra's; `post-in-ground-179728`, wjoojoo's; `wood-on-concrete-194693`, kingsrow's; `shovel-560957`, Bricklover's; `jacket-flap-494797`, brandondelehoy's; `war-cry-521832`, joelcarrsound's; `backpack-drop-584441`, BenjaminNelan's; `air-burst-9257` and `air-burst-low-9257`, both burnttoys's one recording; `page-turn-484968`, SpaceJoe's; `shuffle-19245`, deathpie's; and `crunch-348112`, LilMati's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis; `air-burst-low-9257` is slowed besides, which lowers it.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/Artmasterrich/sounds/345456/>, given on 2016-05-08; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16. <https://freesound.org/people/wjoojoo/sounds/179728/>, given on 2013-03-03; <https://freesound.org/people/kingsrow/sounds/194693/>, given on 2013-07-17; <https://freesound.org/people/Bricklover/sounds/560957/>, given on 2021-02-28; <https://freesound.org/people/brandondelehoy/sounds/494797/>, given on 2019-11-24; <https://freesound.org/people/joelcarrsound/sounds/521832/>, given on 2020-06-11; <https://freesound.org/people/BenjaminNelan/sounds/584441/>, given on 2021-08-23; <https://freesound.org/people/burnttoys/sounds/9257/>, given on 2005-10-31; <https://freesound.org/people/SpaceJoe/sounds/484968/>, given on 2019-09-15; <https://freesound.org/people/deathpie/sounds/19245/>, given on 2006-05-25; <https://freesound.org/people/LilMati/sounds/348112/>, given on 2016-06-20; the file of each as its maker gave it, a FLAC, an MP3 and eight WAV files, as downloaded on 2026-12-17.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, Artmasterrich, Soothsayer Orchestra, wjoojoo, kingsrow, Bricklover, brandondelehoy, joelcarrsound, BenjaminNelan, burnttoys, SpaceJoe, deathpie and LilMati, [freesound.org](https://freesound.org)
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- The four sounds, their numbers the look's and in the code alone:

  | Sound | Heard as | File in the store | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | The turn's banner | it starts to land, reading a turn | `freesound/whoosh-427823.ogg`, in the store already | 1 | 300 cents either way |
  | The shuffle | the discard pile starts towards the draw pile | `freesound/shuffle-19245.ogg` | 0.6 | 300 |
  | A card drawn | its back leaves the draw pile | `kenney-casino-audio/card-place-1.ogg` to `card-place-4.ogg`, one of the four at each card | 1 | 300 |
  | A tile yielding | its glyphs appear | `freesound/crunch-348112.ogg` | 1 | 300, drawn once a climb |

- Each is heard through the game's one table, at its table loudness times the Sound effects setting.
- **The turn's banner.** Heard wherever a banner reading a turn lands, turn 1's after the settle phase among them. War declared's banner is heard as nothing here: its stinger is the stingers' line's.
- **The draw.** One sound to each card, as that card leaves, so as far apart as the cards leave at the speed set. Both parts of a draw a shuffle splits are heard, and the shuffle between them. The first hand, the end of turn's and a card's draw are heard alike. The cards already held, sliding to their new places, are heard as nothing.
- **The shuffle.** Heard where the discard pile travels into the draw pile. A draw pile shuffled on its own moves nothing and is heard as nothing. The sound outlasts the motion, its loudest moment falling as the next cards land: heard so on the page and kept.
- **A tile yielding.** One sound to a tile, whatever and however much it yields, on screen or off it. Each tile of a climb is 200 cents over the one before; the seventh stands an octave over the first and is the top, every tile after it at the seventh's pitch. The drift is drawn once for the whole climb and carried by each of its tiles. An income is one climb, and the tiles one card played makes yield are another, whatever climb came before; a card that makes a single tile yield is heard at the sound's own pitch.
- A play-out let go of, or jumped to its end: what had not started by then is heard as nothing, a card of a draw that had not left its pile among them, and what sounds already plays to its end.
- The six files new to the store, prepared at the intake, copied in as they are and never encoded again, Kenney's licence file beside his four; the licence record as above, which gives Credits two makers more on its Freesound line and no new line.

Out: the hand discarded and a card exhausted, left unticked on the page; the upkeep, the neutral's income and what a card gives outright, which show nothing; one sound to a resource; one sound for a whole draw; war declared's banner and what turn 1's banner is under the settle phase's stinger, the stingers' line's; another sound for the archer's shot, the review line's; a card played and a unit's walk, the test's line.

Reconcile, each chosen by the user (2026-12-17):

- The banner's whoosh is the far blow's recording. The banner takes it, the far blow keeps it until the review line gives it another: "keep it for the banner, we'll review the archer then". Over 498 simulated ends of turn 8 far blows were seen.
- Every other sound draws its pitch afresh at each play; a climb draws it once, or its steps would blur.
- A card's yield is heard as income's. A population arriving raises a glyph through the same motion and keeps its own sound, and so does one killed.
- A card drawn and a card shown large stay apart: a card placed, and a quiet page turn.
- The banner, the draw and the yields stand at the full of their files as combat's and the city's do, the shuffle at the press's loudness, picked by ear on the page.

**Traps:**

- The six files stand prepared in `.playwright/turn-sounds/prepared/`, under `freesound/` and `kenney-casino-audio/`, Kenney's `License.txt` of that pack beside his four: Ogg Vorbis at quality 6, each measured after its preparation at a peak of -1.0 dBFS or a tenth over, at most 3 ms of silence at its start, 12 to 33 KB a file, 107 KB together. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\` (`Freesound\`, `Kenney Sounds\Casino Audio\`). `.playwright/` is not tracked: the files reach the repository only through the store. `kenney-casino-audio/` is a new folder of the store.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- Two names of the table hold one file from this line on, the far blow's and the banner's. The boot fetches and decodes every take of every name, so that file would be fetched and decoded twice; and `soundOf` in `e2e/sound.spec.ts` turns a played key into the first name holding it, so a banner would read as a far blow there. The spec has to tell a banner without pretending the two keys differ.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, and a credit written exactly as another joins its line. Kenney's new entry carries his sound effects' credit to the letter and so adds no line; Freesound's line changes, and a test may hold it as it stood.
- The door, `playSound` in `src/ui/sounds.ts`, draws the pitch itself and takes none. Phaser's `detune` is in cents and moves the pace with the pitch: a tile at the top is half as long as the first, which is wanted.
- The banner lands through one function shared with war declared's, `src/ui/turn-banner.ts`: only the one that reads a turn is heard.
- The draw's delays run on the tween manager, which follows the Animation speed; the scene's clock follows none (`docs/PHASER.md`). A draw's first card has no delay, and a tween without one starts by another road than one with it.
- The tiles of an income are taken one stage at a time, a gap between two (`yieldGapsIn` in `src/ui/yield-rise.ts`); a card's play takes its stages with none, so two tiles a card makes yield start together, a step apart in pitch.
- A tile's yield rises through the marks a population arriving and one killed rise through (`src/ui/map-motion.ts`): the sound belongs to the yield alone.
- A sound is never sped. The pitch's draw and the take's are the screen's own randomness, in `src/ui/`: they never touch the rules' seeded generator.
- `e2e/sound.spec.ts` holds exact lists of what was played, and every one that ends a turn or plays a card that yields grows with this line: the press then the capture, the press then the population arriving, the press then the population killed, the neutral's growth, End turn pressed in city mode. `beforeASilentEnd` looks for an end of turn heard as nothing, which no longer exists: a banner lands at each. Each list is read again and stays exact, never loosened to one that holds anything; `HEARD` names the stages a test may hear and is read again with them.
- From this line on every spec that ends a turn plays sounds, in headless Chromium, on CI's runners with no sound card. The suite asserts the console logs nothing: a console line this brings is red everywhere, the push's run is the proof, and a red one is reported, not retried.
- `.playwright/turn-sounds/shots/*.json`, untracked and on this machine alone, hold when each of these moments started in five films of the real game at the designed speed, as a check of the order: in the Stone Age turn with a shuffle the press at 320 ms, three yields at 320, 496 and 688, the banner at 1104, two cards drawn from 1520, the shuffle at 2080, three cards from 2400.

**Plan:**

1. The store: the six files into `freesound/` and the new `kenney-casino-audio/`, Kenney's licence file with them, committed and pushed there. The licence record's entry added and Freesound's rewritten in the game's repository. Leaves Credits naming the makers, and nothing new heard.
2. The table gains the four sounds with their numbers, a file two names share fetched once. Leaves every sound decoded at the boot, and nothing new heard.
3. The banner, the shuffle and each card drawn heard as their motions start. Leaves the turn heard but for its income.
4. The tiles yielding heard, with the climb: how far up the nth tile of a climb stands is one pure function with its Vitest test, the top among what it holds.
5. `e2e/sound.spec.ts`, `docs/INTERFACE.md`, the board line deleted.

About 250 to 400 lines changed, most of them the spec's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, its standing lists read again and tests added, each on the game's content and by the real gestures:

- an end of turn with no shuffle is heard as its press, one yield to each tile that yields, the banner, then one card to each card drawn;
- an end of turn whose draw pile runs short is heard with the shuffle between the two parts of the draw;
- a card that makes a tile yield is heard as one yield and no card drawn;
- a move that declares war, its warning gone through, is heard with no banner's sound.

Every key a test expects is read from the game's own table. A spec asserts no loudness, no pitch and no length: the climb is the Vitest test's. Where no helper of `e2e/` holds a chronicle for one of them, the implementer builds it through the rules as the helpers beside it do, and reports a case it could not reach rather than dropping it silently. CI proves on the push every other spec, of which `credits.spec.ts` and the specs that end turns walk the changed path most directly.
