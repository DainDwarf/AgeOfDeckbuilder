# The city's sounds

**Line:** **The city's sounds** — a building built, an improvement placed and the city settled are each heard as their stamp lands, a tile entering a border, a population arriving and a population killed as their flourishes start, and a unit of the player's entering the map as it starts to grow, seven sounds through the game's one table of sounds; the seven prepared files stand in the store with their two entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_, a paragraph added after the one on combat:

"**The city is heard where its flourishes play**, each sound a sound effect that starts as its flourish starts: a building built is one sound and an improvement placed another, each as it lands; the city settled is a third, alone, its building and its tile heard as nothing more; a tile entering a border is a fourth, a population arriving a fifth and a population killed a sixth, whoever builds, whoever's border it is and whoever's city. A unit of the player's entering the map is heard as it starts to grow, whatever it is made of, and a unit of any other faction entering is heard as nothing. A population a unit is made of is heard as that unit entering, and as nothing more. What plays no flourish is heard as nothing: what is out of sight, and a population arriving or killed while the map draws no badge on its city's tile. Each is pitched, drawn and played to its end as combat's sounds are."

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, the two entries of the sound effects' recordings come to read, written out whole:

```
## Kenney's RPG Audio

- **What:** three sound effects in `store/kenney-rpg-audio/`, Kenney's licence file beside them: `knifeSlice`, `knifeSlice2` and `dropLeather`. Each is changed from his file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis again.
- **From:** Kenney Vleugels, <https://kenney.nl/assets/rpg-audio>, the Ogg files as released.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory." No credit is required; the Credits window gives one.
- **Credit:** Sound effects: Kenney, [kenney.nl](https://kenney.nl)

## Freesound

- **What:** nine sound effects in `store/freesound/`, each a recording its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `male-death-345456`, Artmasterrich's; `tom-roll-556196`, Soothsayer Orchestra's; `post-in-ground-179728`, wjoojoo's; `wood-on-concrete-194693`, kingsrow's; `shovel-560957`, Bricklover's; `jacket-flap-494797`, brandondelehoy's; `war-cry-521832`, joelcarrsound's; and `backpack-drop-584441`, BenjaminNelan's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/Artmasterrich/sounds/345456/>, given on 2016-05-08; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16. <https://freesound.org/people/wjoojoo/sounds/179728/>, given on 2013-03-03; <https://freesound.org/people/kingsrow/sounds/194693/>, given on 2013-07-17; <https://freesound.org/people/Bricklover/sounds/560957/>, given on 2021-02-28; <https://freesound.org/people/brandondelehoy/sounds/494797/>, given on 2019-11-24; <https://freesound.org/people/joelcarrsound/sounds/521832/>, given on 2020-06-11; <https://freesound.org/people/BenjaminNelan/sounds/584441/>, given on 2021-08-23; the file of each as its maker gave it, a FLAC, an MP3 and four WAV files, as downloaded on 2026-12-17.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022 and its page says how it was recorded, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, Artmasterrich, Soothsayer Orchestra, wjoojoo, kingsrow, Bricklover, brandondelehoy, joelcarrsound and BenjaminNelan, [freesound.org](https://freesound.org)
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- The seven sounds, their numbers the look's and in the code alone:

  | Sound | Heard as | File in the store | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | A building built | the flourish of a building built starts, where what is stamped holds a building and is not the settle | `freesound/wood-on-concrete-194693.ogg` | 1 | 300 cents either way |
  | An improvement placed | the same flourish starts, where what is stamped holds no building | `freesound/shovel-560957.ogg` | 1 | 300 |
  | The city settled | the same flourish starts, where what is stamped is the settle | `freesound/post-in-ground-179728.ogg` | 1 | 300 |
  | A tile claimed | the flourish of a tile entering a border starts, but the settle's own tile | `freesound/jacket-flap-494797.ogg` | 1 | 300 |
  | A unit entering | a unit of the player's starts to grow onto its tile | `freesound/war-cry-521832.ogg` | 1 | 300 |
  | A population arriving | the flourish of a city growing starts | `kenney-rpg-audio/dropLeather.ogg` | 1 | 300 |
  | A population killed | the flourish of a population killed starts | `freesound/backpack-drop-584441.ogg` | 1 | 300 |

- Each is heard through the game's one table and its one door, at its table loudness times the Sound effects setting, its pitch drawn afresh at each play, one file a sound. The standing sounds keep their files and their numbers.
- A sound is heard exactly where its flourish is played and nowhere else, by the place in the code that plays the flourish: what the map plays no flourish for is silent with no rule of its own. The flourish of a building built starts later than it is thrown, as the stamp lands; its sound starts with it, not as it is thrown.
- The city settled is heard as its own sound alone: neither as a building built for the city's building, nor as a tile claimed for its tile lit.
- Whatever is stamped as a building is heard as a building built, the capstone's among them, whoever builds; whatever is stamped with no building as an improvement placed.
- A tile claimed is any tile entering a border where its flourish plays: the player's by the claim or by any other way, and the neutral's in sight.
- A unit entering is the one sound of the seven with no flourish of its own: it is heard as the unit starts to grow, under its glint where it is made of a population and with none where it is not. The player's units alone: an arrival that grows no unit of the player's is silent, and one that grows several of the player's at once is heard once.
- A population arriving or killed is heard whoever's city it is, where its flourish plays; where the map draws no badge on the city's tile, city mode standing over it among the cases, the flourish does not play and nothing is heard. Two killed at one end of turn are heard a beat apart, one over the other; nothing limits how many sound at once.
- A unit made of a population plays no flourish of a population killed and is heard as the unit entering alone.
- A play-out let go of takes its flourishes down and stops no sound: one already started plays to its end, and a flourish that never plays is never heard, the building's waiting for its stamp among them.
- The seven files, prepared at the intake, copied into the store as they are and never encoded again; the two entries of the licence record rewritten as above, which gives Credits six makers more on its Freesound line.

Out: the settle phase's ending, which the user made a stinger and moved to the stingers' line; an enemy's or the neutral's unit entering, turned down; an improvement heard as a building built, a building's or a claim's sound under the settle's, several takes a sound, each turned down on the page; a sound of its own for the capstone's landing, the windows' and the ledger's line's; city mode coming in and going, its own line's; income's yields and the turn's banner, the cards' and the turn's line's; any ambience.

Reconcile, each chosen by the user (2026-12-17):

- The seven go through combat's table and door as they are: the same drift, the same setting, the same silence where the browser plays none.
- All seven stand at combat's loudness, 1: the user put the claim there with the rest, "softly" being its file and not its number.
- Heard where its flourish plays, as combat is, and so silent out of sight and where the badge's flourish does not play.
- A unit entering differs from combat's "whoever": the player's alone, the user's own.
- Credits lists the Freesound makers as it does since combat's, though CC0 asks for none; the files are changed from their makers', and the licence record says so.

**Traps:**

- The seven files stand prepared in `.playwright/city-sounds/prepared/`, under `freesound/` and `kenney-rpg-audio/`: Ogg Vorbis at quality 6, each measured after its preparation at a peak of -1.0 dBFS with no silence at its start, 12 to 48 KB a file, 187 KB together. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\` (`Freesound\`, `Kenney Sounds\RPG Audio\`), through the ffmpeg winget installed (`Gyan.FFmpeg`; a shell opened before the install does not have it on its path). `.playwright/` is not tracked: the files reach the repository only through the store. Kenney's `License.txt` already stands in the store's folder.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, a credit written exactly as another joins its line, and a line that holds a bracket or `://` outside a link to an https address throws. The Freesound line changes and no line is added. A Vitest file beside it and `e2e/credits.spec.ts` read the record and may hold the line as it stood.
- `src/ui/sounds.ts` is the one table and the one door (`playSound`). The table already holds a sound named for a unit killed: a population killed is another sound under another name.
- Each flourish is thrown from `src/ui/map-motion.ts`, from one place every way to it passes through, and the sound belongs at that place and at no caller of its. Four facts the files do not show at a glance:
  - The flourish of a building built is thrown as the stamp starts and plays after a delay, hidden until then; a flourish taken down before its delay ends never plays. The sound is heard as it plays.
  - What is stamped tells the map whether it is the settle and not whether it holds a building or an improvement alone; the map's own drawing of a build knows it by its parts (`src/ui/map.ts`).
  - The flourish of a tile entering a border is thrown by two: a tile held, which is the tile claimed, and the settle, which is heard as the settle alone.
  - The arrival grows every unit the map was not showing on a tile in sight, an enemy's and the neutral's among them, through the one stage every unit enters by; the growth's and the kill's flourishes are skipped where no badge stands on the city's tile, and the unit made of a population goes another way, which throws neither.
- A flourish plays at the designed speed whatever the Animation speed; the sound is never sped with it. The pitch's draw is the screen's own randomness, in `src/ui/`: it never touches the rules' seeded generator.
- From this line on every spec that settles, claims, builds, plays a unit card or ends a turn that grows a city plays a sound, in headless Chromium, on CI's runners with no sound card. The suite asserts the console logs nothing: a console line this brings is red everywhere, the push's run is the proof, and a red one is reported, not retried.
- `e2e/sound.spec.ts` records the key handed to the game's sound manager (`recordSounds`, `soundsPlayed`) and holds exact lists: a standing test whose chronicle settles, claims, enters a unit or grows a city hears more from this line on, and its list is read again, never loosened to a list that holds anything.
- A tutorial stands over a chronicle opened on a campaign that has not seen it and takes the press meant for the map: a planted chronicle rides a campaign that has seen every tutorial (`tutoredCampaign`, `tutoredAs` in `e2e/chronicle-screen.ts`). City mode's coming is known to be missed by `cityModeChanged` now and then; `claimedOnScreen` is the helper that claims by the real gestures.
- `.playwright/city-sounds/zz-city-sounds.spec.ts`, untracked and on this machine alone, is the throwaway spec the intake filmed the eight moments with, each reached by real gestures on the game's content: the settle, a farm and a clay pit each put in the hand and played through a worker, the claim, a unit card let go, a settle card's unit, and two ends of turn. It is a map of how each moment is reached, not a spec to copy: it plays a persona for dozens of turns to find its chronicles, which a test never does.
- The boot fetches and decodes every sound of the table before the game: seven files and 187 KB more. The deliverable's rung measures the boot; nothing here is to defer them.

**Plan:**

1. The store: the seven files into `freesound/` and `kenney-rpg-audio/`, committed and pushed there. The licence record's two entries rewritten in the game's repository. Leaves Credits naming the makers, and nothing new heard.
2. The table gains the seven sounds with their numbers. Leaves every sound decoded at the boot, and nothing new heard.
3. The seven heard where their flourishes are played, the unit entering as it starts to grow. Leaves the city heard.
4. `e2e/sound.spec.ts`, `docs/INTERFACE.md`, the board line deleted.

About 250 to 400 lines changed, most of them the spec's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, tests added, each on the game's content and by the real gestures: the settle is heard as the city settled alone; a building card played through a worker as a building built and an improvement card as an improvement placed, neither before its stamp lands; a claim as a tile claimed alone, its click on the tile bringing no press; a unit card as a unit entering alone, with no population killed, and a settle card's unit as a unit entering; an end of turn that grows the player's city as its press, then a population arriving; a population of the player's killed as a population killed; and a unit of another faction entering in sight as nothing. Every key a test expects is read from the game's own table. A spec asserts no loudness, no pitch and no length. Where no helper of `e2e/` holds a chronicle for one of them, the implementer builds it through the rules as the helpers beside it do, and reports a case it could not reach rather than dropping it silently. CI proves on the push every other spec, of which `credits.spec.ts`, the specs that settle and claim and every spec that ends a turn walk the changed path most directly.
