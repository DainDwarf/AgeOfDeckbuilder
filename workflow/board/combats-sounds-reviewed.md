# Combat's sounds, reviewed

**Line:** **Combat's sounds, reviewed** — the near blow, the far blow and a unit killed are heard as the three files picked, the far blow sharing no file with the turn's banner, the capture kept as it is; the three prepared files stand in the store and the three they replace are gone from it, the licence record and Credits name their makers, `docs/INTERFACE.md` says what ageless means, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_.

In the first paragraph, the sentence "A **sound effect** marks a moment for the ear, under the music, and is ageless: it belongs to no age, to no content and to no music." comes to read:

"A **sound effect** marks a moment for the ear, under the music, and is ageless: it belongs to no age, to no content and to no music, and fits its moment in every age the game holds."

Nothing else of the section changes: the paragraph on combat says when each of its four sounds is heard and never which file, and "a sound that holds several takes plays one of them" still holds of a card drawn.

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, the first line of Kenney's RPG Audio comes to read:

```
- **What:** one sound effect in `store/kenney-rpg-audio/`, Kenney's licence file beside it: `dropLeather`. It is changed from his file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis again.
```

and Freesound's entry comes to read, written out whole:

```
## Freesound

- **What:** nineteen sound effects in `store/freesound/`, each a sound its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `metallic-whoosh-240640`, MissCellany's, who made it from lmbubec's `1_Knife_Slash_A.wav` and dave.des's `fast simple chop 5.aif`; `bow-and-arrow-511490`, Lydmakeren's; `death-grunt-416838`, tonsil5's; `tom-roll-556196`, Soothsayer Orchestra's; `post-in-ground-179728`, wjoojoo's; `wood-on-concrete-194693`, kingsrow's; `shovel-560957`, Bricklover's; `jacket-flap-494797`, brandondelehoy's; `war-cry-521832`, joelcarrsound's; `backpack-drop-584441`, BenjaminNelan's; `air-burst-9257` and `air-burst-low-9257`, both burnttoys's one recording; `page-turn-484968`, SpaceJoe's; `shuffle-19245`, deathpie's; `crunch-348112`, LilMati's; `rattle-475827`, zeffon's; `hint-320181`, dland's; and `coins-512216`, Mateusz_Chenc's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis; `air-burst-low-9257` is slowed besides, which lowers it.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16. <https://freesound.org/people/wjoojoo/sounds/179728/>, given on 2013-03-03; <https://freesound.org/people/kingsrow/sounds/194693/>, given on 2013-07-17; <https://freesound.org/people/Bricklover/sounds/560957/>, given on 2021-02-28; <https://freesound.org/people/brandondelehoy/sounds/494797/>, given on 2019-11-24; <https://freesound.org/people/joelcarrsound/sounds/521832/>, given on 2020-06-11; <https://freesound.org/people/BenjaminNelan/sounds/584441/>, given on 2021-08-23; <https://freesound.org/people/burnttoys/sounds/9257/>, given on 2005-10-31; <https://freesound.org/people/SpaceJoe/sounds/484968/>, given on 2019-09-15; <https://freesound.org/people/deathpie/sounds/19245/>, given on 2006-05-25; <https://freesound.org/people/LilMati/sounds/348112/>, given on 2016-06-20; <https://freesound.org/people/zeffon/sounds/475827/>, given on 2019-07-01; the file of each as its maker gave it, two FLAC, an MP3 and eight WAV files, as downloaded on 2026-12-17. <https://freesound.org/people/dland/sounds/320181/>, given on 2015-08-20; <https://freesound.org/people/Mateusz_Chenc/sounds/512216/>, given on 2020-04-07; <https://freesound.org/people/MissCellany/sounds/240640/>, given on 2014-06-13, made from <https://freesound.org/people/lmbubec/sounds/118792/>, given on 2011-04-27, and <https://freesound.org/people/dave.des/sounds/127197/>, given on 2011-08-27, as MissCellany's page says; <https://freesound.org/people/Lydmakeren/sounds/511490/>, given on 2020-03-31; <https://freesound.org/people/tonsil5/sounds/416838/>, given on 2018-01-28; the file of each as its maker gave it, four WAV files and an MP3, as downloaded on 2026-12-18.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it, and the page of each sound one was made from: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, MissCellany, lmbubec, dave.des, Lydmakeren, tonsil5, Soothsayer Orchestra, wjoojoo, kingsrow, Bricklover, brandondelehoy, joelcarrsound, BenjaminNelan, burnttoys, SpaceJoe, deathpie, LilMati, zeffon, dland and Mateusz_Chenc, [freesound.org](https://freesound.org)
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_, one sentence). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- Three of combat's four sounds change their file, the numbers the look's and in the code alone:

  | Sound | File in the store | Takes | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | A near blow | `freesound/metallic-whoosh-240640.ogg` | one | 1 | 300 cents either way |
  | A far blow | `freesound/bow-and-arrow-511490.ogg` | one | 1 | 300 |
  | A unit killed | `freesound/death-grunt-416838.ogg` | one | 1 | 300 |
  | A capture | `freesound/tom-roll-556196.ogg`, as today | one | 1 | 300 |

- When each is heard, over what, and how it is pitched and played to its end: as today, nothing of it changes.
- The three files new to the store, prepared at the intake, copied in as they are and never encoded again.
- The three files no sound holds any more leave the store: `kenney-rpg-audio/knifeSlice.ogg`, `kenney-rpg-audio/knifeSlice2.ogg` and `freesound/male-death-345456.ogg`. `kenney-rpg-audio/` keeps `dropLeather.ogg`, a population arriving's, and Kenney's licence file.
- The licence record as above; the ageless sentence in the design page.

Out: the turn's banner, which keeps `freesound/whoosh-427823.ogg`, now alone; the capture, heard again and kept; an archer's shot heard leaving, a blow left out where it kills and several takes to a sound, each left as picked on 16 December; every other sound of the table, the three review lines' after this one.

Decided by the user on the page (2026-12-18, https://claude.ai/artifact/NYqTcGpDHhJ73F1wp9y3p9): the three picks, each at the full of its file, the capture kept "because it was still the best for that moment", one file a sound. Ageless is theirs too: a sound "still fits later ages", and a far blow may be an arrow's, which "covers many ages".

Reconcile, served to the user on 2026-12-18 with a recommendation each and not struck:

- The near blow goes from two takes drawn afresh to one file told apart by its drift alone.
- The near blow's whoosh and the banner's stay apart, two recordings heard together in the film of an end of turn.
- The far blow and the banner stop sharing a file.
- Credits names MissCellany, Lydmakeren and tonsil5, and with MissCellany the two makers whose sounds hers is made from, lmbubec and dave.des; Artmasterrich leaves it with the sound.

**Traps:**

- The three files stand prepared in `.playwright/combat-review/prepared/freesound/`: Ogg Vorbis at quality 6, each measured after its preparation at a peak of -1.0 to -0.8 dBFS and at most 2 ms of silence at its start, 339, 456 and 1391 ms long, 9 to 19 KB a file. Two of the three are of one channel. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Freesound\`. `.playwright/` is not tracked: the files reach the repository only through the store.
- The store is a submodule at `public/assets/store/`, and its commit, the three files in and the three out, is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- Until this line two names of the table hold one file, the far blow's and the banner's, and `e2e/sound.spec.ts` reads a played key back as every name that holds it (`soundOf`, and `readAs` over it). From this line on no two names share a file. What existed for the sharing alone is the implementer's to keep or take out, and is reported either way.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, and a credit written exactly as another joins its line. Freesound's line changes; no test holds it by its words, and `e2e/credits.spec.ts` walks the window the record makes.
- Kenney's RPG Audio keeps its credit line to the letter, so Credits keeps Kenney's line as it stands.
- The boot fetches and decodes every take of every name: a file the table names and the store does not hold rejects the boot.

**Plan:**

1. The store: the three prepared files into `freesound/`, the three replaced files out, committed and pushed there. Leaves the game as it sounds today, its old files gone from the store's head and its pointer not yet moved.
2. The table's three entries name the new files, and the pointer moves with them; the licence record's two entries rewritten. Leaves combat heard as picked and Credits naming the makers.
3. `e2e/sound.spec.ts` read again where it stood on the shared file, the design page's sentence, the board line deleted.

About 20 to 40 lines changed.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, its standing tests on a near blow that kills and on a far blow read again, no test added: every key a test expects is read from the game's own table, and a spec asserts no loudness, no pitch and no length. CI proves on the push every other spec, of which `credits.spec.ts` walks the changed record most directly.
