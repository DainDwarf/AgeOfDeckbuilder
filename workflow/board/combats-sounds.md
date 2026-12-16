# Combat's sounds

**Line:** **Combat's sounds** — a blow is heard as its flourish starts, one sound from a unit whose range is one and another from a unit of a longer range, a unit killed as a third and a capture as a fourth, each through the game's one table of sounds, the near blow drawn from two takes; the five prepared files stand in the store with their two entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_, a paragraph added after the one on a press:

"**Combat is heard where its flourishes play**, each sound a sound effect that starts as its flourish starts: a blow from a unit whose range is one is one sound and a blow from a unit of a longer range another, a unit killed is a third, over its blow's, and a capture a fourth, whoever strikes, whoever is killed, whoever captures and whatever is captured. What plays no flourish is heard as nothing, so combat out of sight is silent. Each is pitched a little off the last, as a press is, and a sound that holds several takes plays one of them, drawn afresh each time. A sound once started plays to its end at its own pace, whatever the Animation speed and whatever becomes of the play-out, and it is as loud wherever the map stands and however near it is drawn."

No player-facing text but Credits', which reads the licence record. The record, `public/assets/LICENSES.md`, gains two entries after Kenney's UI Audio, written out:

```
## Kenney's RPG Audio

- **What:** two sound effects in `store/kenney-rpg-audio/`, Kenney's licence file beside them: `knifeSlice` and `knifeSlice2`. Each is changed from his file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis again.
- **From:** Kenney Vleugels, <https://kenney.nl/assets/rpg-audio>, the Ogg files as released.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory." No credit is required; the Credits window gives one.
- **Credit:** Sound effects: Kenney, [kenney.nl](https://kenney.nl)

## Freesound

- **What:** three sound effects in `store/freesound/`, each a recording its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `male-death-345456`, Artmasterrich's; and `tom-roll-556196`, Soothsayer Orchestra's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/Artmasterrich/sounds/345456/>, given on 2016-05-08; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022 and its page says how it was recorded, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, Artmasterrich and Soothsayer Orchestra, [freesound.org](https://freesound.org)
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- The four sounds, their numbers the look's and in the code alone:

  | Sound | Heard as this flourish starts | Files in the store | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | The near blow | an attack's blow from a unit whose range is one | `kenney-rpg-audio/knifeSlice.ogg`, `kenney-rpg-audio/knifeSlice2.ogg`, one of the two drawn at each play | 1 | 300 cents either way |
  | The far blow | an attack's blow from a unit of a longer range | `freesound/whoosh-427823.ogg` | 1 | 300 |
  | A unit killed | a unit killed's | `freesound/male-death-345456.ogg` | 1 | 300 |
  | A capture | a capture's | `freesound/tom-roll-556196.ogg` | 1 | 300 |

- Each is heard through the game's one table and its one door, at its table loudness times the Sound effects setting, its pitch drawn afresh at each play as a press's is. The table's sounds come to hold one file or several: a sound of several plays one of them, drawn evenly at each play; the press and the switch keep their one file and their numbers.
- A sound is heard exactly where its flourish is played and nowhere else, by the place in the code that plays the flourish: what the map plays no flourish for is silent with no rule of its own. So a blow, a kill or a capture out of sight is silent; a blow on a unit the map does not show is silent; whoever strikes, whoever is struck, whoever captures, the enemies and the neutral among them, sounds the same.
- A blow that kills is heard as its blow, then as the kill over it, each as its own flourish starts; neither waits for the other nor cuts it.
- A unit killed by no attack is heard as the kill alone. A raft killed is heard as any unit killed is.
- The player's city captured is heard as any capture is; the defeat's own stinger is a later line's.
- Nothing limits how many sound at once: an end of turn's blows land a second apart.
- A play-out let go of takes its flourishes down and stops no sound: one already started plays to its end, and a flourish that never plays is never heard.
- The five files, prepared at the intake, copied into the store as they are and never encoded again, with Kenney's `License.txt` beside his two; the two entries in the licence record, which give Credits two lines more under its Sound effects heading.

Out: war declared, which the user made a stinger and moved to the stingers' line; the archer's shot heard as it leaves, turned down on the page; a second sound for a capture that is not the player's, turned down; any ambience; the reward's window rising after a capture, the windows' line's; a population killed and every sound of the city, the city's line's.

Reconcile, each chosen by the user (2026-12-16):

- A blow peaks about 5 dB over a press and lasts six times longer or more, and that difference is meant: the press stays at its 0.6, combat stands at 1.
- One file or several becomes one thing: the table's door takes a sound of one file or of several, the standing sounds going through it unchanged.
- The pitch's drift, the settings that silence a sound, the browser that plays none and the window in the background go through the standing door as they are.
- Credits lists the Freesound makers as it lists Kenney, though CC0 asks for none.
- The files are changed from their makers', and the licence record says so, as it does for the music.

**Traps:**

- The five files stand prepared in `.playwright/combat-sounds/prepared/`, under `kenney-rpg-audio/` (with `License.txt`) and `freesound/`: Ogg Vorbis at quality 6, each measured after its preparation at a peak of -1.0 dBFS with no silence at its start, 16 to 25 KB a file, 95 KB together. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\` (`Kenney Sounds\RPG Audio\`, `Freesound\`), through the ffmpeg winget installed (`Gyan.FFmpeg`; a shell opened before the install does not have it on its path). `.playwright/` is not tracked: the files reach the repository only through the store.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI. Its README already admits files changed as the licence record says.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, a credit written exactly as another joins its line, so Kenney's RPG Audio adds no line of its own, and a line that holds a bracket or `://` outside a link to an https address throws. A Vitest file beside it and `e2e/credits.spec.ts` read the record.
- `src/ui/sounds.ts` is the one table and the one door (`playSound`): every sound is fetched and decoded before the game through an `OfflineAudioContext` and handed to the audio cache under a key, and Phaser plays a buffer by its key alone, throwing on a key the cache does not hold (`docs/PHASER.md`, _Sound_). A sound of two files is two buffers: how the table names them is the implementer's, the choke point staying one.
- A sound's `detune` is a playback rate (`docs/PHASER.md`, _Sound_): a sound pitched up plays shorter. Nothing of this line reads a sound's length.
- The flourishes are thrown from `src/ui/map-motion.ts`, each kind from one place that every way to it passes through: a blow's as the unit attacked starts its bump, a kill's as the unit starts to fade, a capture's from the two ways a capture plays, what leaves its tile and the player's city standing. The sound belongs at those places and at no caller of theirs. A flourish plays at the designed speed whatever the Animation speed; the sound is never sped with it.
- The two draws, the take's and the pitch's, are the screen's own randomness, in `src/ui/`: they never touch the rules' seeded generator.
- From this line on every spec that plays an attack, a kill or a capture plays a sound, in headless Chromium, on CI's runners with no sound card. The suite asserts the console logs nothing: a console line this brings is red everywhere, the push's run is the proof, and a red one is reported, not retried.
- `e2e/sound.spec.ts` records the key handed to the game's sound manager (`recordSounds`, `soundsPlayed`): a spec expects a near blow as one of the keys the game's own table gives that sound, never a literal.
- A tutorial stands over a chronicle opened on a campaign that has not seen it and takes the press meant for the map: a planted chronicle rides a campaign that has seen every tutorial (`tutoredCampaign`, `tutoredAs` in `e2e/chronicle-screen.ts`).
- The boot fetches and decodes every sound of the table before the game: five files and 95 KB more. The deliverable's rung measures the boot; nothing here is to defer them.

**Plan:**

1. The store: the five files and Kenney's licence file into `kenney-rpg-audio/` and `freesound/`, committed and pushed there. The licence record's two entries in the game's repository. Leaves Credits naming the makers, and nothing heard.
2. The table and its door take a sound of one file or of several, the four sounds added with their numbers, the press and the switch as they were. Leaves every sound decoded at the boot, and nothing new heard.
3. The four sounds heard where their flourishes are played. Leaves combat heard.
4. `e2e/sound.spec.ts`, `docs/INTERFACE.md`, the board line deleted.

About 150 to 250 lines changed.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, one test added: on the game's content, an attack by a unit of the player's whose range is one on an enemy in sight is heard as the near blow, one by a unit of a longer range as the far blow, an attack that kills as its blow then the unit killed, and a capture in sight as the capture; a unit killed out of sight is heard as nothing. Every key the test expects is read from the game's own table, the near blow as any of its takes. A spec asserts no loudness, no pitch and no length. Where no helper of `e2e/` holds a chronicle for one of the five, the implementer builds it through the rules as the helpers beside it do, and reports a case it could not reach rather than dropping it silently. Vitest holds whatever pure function the table's draw comes to be, on a fixture, if one comes of it. CI proves on the push every other spec, of which `killed.spec.ts`, `fog.spec.ts`, `credits.spec.ts` and every spec that ends a turn beside an enemy walk the changed path most directly.
