# The city's sounds, reviewed

**Line:** **The city's sounds, reviewed** — a building built, an improvement placed, a population arriving and a population killed are heard as the four files picked, a population arriving at four fifths of its file; the city settled, a tile entering a border and a unit entering kept as they are; the four prepared files stand in the store and the four they replace are gone from it, Kenney's RPG Audio with them; the licence record and Credits name their makers; `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: none.

**Spec:** `docs/INTERFACE.md`, _What is heard_, as it stands: its paragraph on the city says when each of the seven sounds is heard and never which file, and nothing of it changes.

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, the entry _Kenney's RPG Audio_ leaves whole, its heading and its four lines, and Freesound's entry comes to read, written out whole:

```
## Freesound

- **What:** twenty sound effects in `store/freesound/`, each a sound its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `metallic-whoosh-240640`, MissCellany's, who made it from lmbubec's `1_Knife_Slash_A.wav` and dave.des's `fast simple chop 5.aif`; `bow-and-arrow-511490`, Lydmakeren's; `death-grunt-416838`, tonsil5's; `tom-roll-556196`, Soothsayer Orchestra's; `post-in-ground-179728`, wjoojoo's; `concrete-smash-522099`, magnuswaker's; `shoveling-223352`, 7778's, who made it from Starvolt's `Shuffling 3 Front.wav`; `jacket-flap-494797`, brandondelehoy's; `war-cry-521832`, joelcarrsound's; `pop-439186`, FourthWoods's; `pain-grunt-515624`, mrickey13's; `air-burst-9257` and `air-burst-low-9257`, both burnttoys's one recording; `page-turn-484968`, SpaceJoe's; `shuffle-19245`, deathpie's; `crunch-348112`, LilMati's; `rattle-475827`, zeffon's; `hint-320181`, dland's; and `coins-512216`, Mateusz_Chenc's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis; `air-burst-low-9257` is slowed besides, which lowers it, and `concrete-smash-522099` is brought from 96 kHz to 48 kHz besides.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16. <https://freesound.org/people/wjoojoo/sounds/179728/>, given on 2013-03-03; <https://freesound.org/people/brandondelehoy/sounds/494797/>, given on 2019-11-24; <https://freesound.org/people/joelcarrsound/sounds/521832/>, given on 2020-06-11; <https://freesound.org/people/burnttoys/sounds/9257/>, given on 2005-10-31; <https://freesound.org/people/SpaceJoe/sounds/484968/>, given on 2019-09-15; <https://freesound.org/people/deathpie/sounds/19245/>, given on 2006-05-25; <https://freesound.org/people/LilMati/sounds/348112/>, given on 2016-06-20; <https://freesound.org/people/zeffon/sounds/475827/>, given on 2019-07-01; the file of each as its maker gave it, two FLAC and six WAV files, as downloaded on 2026-12-17. <https://freesound.org/people/dland/sounds/320181/>, given on 2015-08-20; <https://freesound.org/people/Mateusz_Chenc/sounds/512216/>, given on 2020-04-07; <https://freesound.org/people/MissCellany/sounds/240640/>, given on 2014-06-13, made from <https://freesound.org/people/lmbubec/sounds/118792/>, given on 2011-04-27, and <https://freesound.org/people/dave.des/sounds/127197/>, given on 2011-08-27, as MissCellany's page says; <https://freesound.org/people/Lydmakeren/sounds/511490/>, given on 2020-03-31; <https://freesound.org/people/tonsil5/sounds/416838/>, given on 2018-01-28; the file of each as its maker gave it, four WAV files and an MP3, as downloaded on 2026-12-18. <https://freesound.org/people/magnuswaker/sounds/522099/>, given on 2020-06-14; <https://freesound.org/people/7778/sounds/223352/>, given on 2014-03-17, made from <https://freesound.org/people/starvolt/sounds/189230/>, given on 2013-05-23, as 7778's page says; <https://freesound.org/people/FourthWoods/sounds/439186/>, given on 2018-08-30; <https://freesound.org/people/mrickey13/sounds/515624/>, given on 2020-04-28; the file of each as its maker gave it, two WAV files, an MP3 and an Ogg Vorbis file, as downloaded on 2026-12-19.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it, and the page of each sound one was made from: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, MissCellany, lmbubec, dave.des, Lydmakeren, tonsil5, Soothsayer Orchestra, wjoojoo, magnuswaker, 7778, Starvolt, brandondelehoy, joelcarrsound, FourthWoods, mrickey13, burnttoys, SpaceJoe, deathpie, LilMati, zeffon, dland and Mateusz_Chenc, [freesound.org](https://freesound.org)
```

**Doc-impact:** none — the design page says when each sound is heard and never which file. The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- Four of the city's seven sounds change their file, the numbers the look's and in the code alone:

  | Sound | File in the store | Takes | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | A building built | `freesound/concrete-smash-522099.ogg` | one | 1 | 300 cents either way |
  | An improvement placed | `freesound/shoveling-223352.ogg` | one | 1 | 300 |
  | A population arriving | `freesound/pop-439186.ogg` | one | 0.8 | 300 |
  | A population killed | `freesound/pain-grunt-515624.ogg` | one | 1 | 300 |
  | The city settled | `freesound/post-in-ground-179728.ogg`, as today | one | 1 | 300 |
  | A tile entering a border | `freesound/jacket-flap-494797.ogg`, as today | one | 1 | 300 |
  | A unit entering | `freesound/war-cry-521832.ogg`, as today | one | 1 | 300 |

- When each is heard, over what, and how it is pitched and played to its end: as today, nothing of it changes.
- The four files new to the store, prepared at the intake, copied in as they are and never encoded again.
- The files no sound holds any more leave the store: `freesound/wood-on-concrete-194693.ogg`, `freesound/shovel-560957.ogg`, `freesound/backpack-drop-584441.ogg`, and the folder `kenney-rpg-audio/` whole, `dropLeather.ogg` and Kenney's licence file, no sound of the game being of that pack any more.
- The licence record as above.

Out: the city settled, a tile entering a border and a unit entering, heard again and kept; an improvement heard as a building, a building's or a tile's sound under the city settled's, several takes to a sound and a unit of another faction heard entering, each left as picked on 17 December; every other sound of the table, the two review lines' after this one.

Decided by the user on the page (2026-12-19, https://claude.ai/artifact/U9kpAmW4R8PYJs8sqK1Wk7): the four picks, three at the full of their files and a population arriving at 80%, the three others kept, one file a sound. The population's two came from a wider search the user asked for, "I don't like the population gain/loss".

Reconcile, served to the user on 2026-12-19 with a recommendation each and taken whole:

- A unit killed and a population killed are two men's grunts, two recordings of two makers, and stay apart: they can fall in one end of turn.
- Two populations killed a beat apart barely sound over one another, the new sound 40 dB under its peak before the second starts, where today's ran on a second over it.
- A population arriving is the city's one sound under the full of its file.
- A building built and an improvement placed sound about twice as long as today, each played to its end as today.
- Kenney's RPG Audio leaves the store and the record whole; Kenney stays in Credits by his other packs.
- Credits names magnuswaker, 7778, FourthWoods and mrickey13, and with 7778 the maker whose sound theirs is made from, Starvolt; kingsrow, Bricklover and BenjaminNelan leave it with their sounds.

**Traps:**

- The four files stand prepared in `.playwright/city-review/prepared/freesound/`: Ogg Vorbis at quality 6, two channels each, each measured after its preparation at a peak of -1.0 to -0.9 dBFS and at most 1 ms of silence at its start, 1272, 1299, 118 and 474 ms long, 7 to 49 KB a file, three at 48 kHz and one at 44.1 kHz. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Freesound\`. `.playwright/` is not tracked: the files reach the repository only through the store.
- The store is a submodule at `public/assets/store/`, and its commit, the four files in and the three files and the folder out, is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- The boot fetches and decodes every take of every name: a file the table names and the store does not hold rejects the boot.
- A population arriving's 0.8 is the table's own loudness, a share of the file's, as the press's 0.6 is; nothing else of the entry differs from its neighbours'.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, and a credit written exactly as another joins its line. Kenney's RPG Audio's credit is written as his three other sound packs' are, so Credits keeps Kenney's line as it stands; Freesound's line changes. No test holds either by its words, and `e2e/credits.spec.ts` walks the window the record makes.
- `e2e/sound.spec.ts` reads a played key back through the game's own table (`soundOf`), and expects names, `building-stamp` and `population-arrived` among them, never a file, a loudness, a pitch or a length: no test should need a change, and one that does is reported.

**Plan:**

1. The store: the four prepared files into `freesound/`, the three replaced files and `kenney-rpg-audio/` out, committed and pushed there. Leaves the game as it sounds today, its old files gone from the store's head and its pointer not yet moved.
2. The table's four entries name the new files, a population arriving at its loudness, and the pointer moves with them; the licence record's Freesound entry rewritten and Kenney's RPG Audio's taken out. Leaves the city heard as picked and Credits naming the makers.
3. The board line deleted.

About 20 to 30 lines changed.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, its standing tests on a building built and on a population arriving read again, no test added. CI proves on the push every other spec, of which `credits.spec.ts` walks the changed record most directly.
