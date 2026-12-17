# The stingers

**Line:** **The stingers** — war declared, the settle phase's ending, the capstone's landing, a victory and a defeat are each heard as their age's stinger, starting with its moment, as loud as the Music setting says, the music falling to nothing under it and coming back as it ends, silent from an ending's until the chronicle is left; the five prepared files stand in the store with their entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`, `docs/PHASER.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_.

In the first paragraph, "A **stinger** is a short phrase of music that marks a moment over the music, which lowers under it." comes to read:

"A **stinger** is a short phrase of music that marks a moment over the music, which lowers under it: it is its age's, as the music is, and as loud as the Music setting says."

In the paragraph on a chronicle's music, "The music rises as the chronicle's screen opens, plays on through its ending and falls as the chronicle is left; the chronicle opened next starts on another piece." comes to read:

"The music rises as the chronicle's screen opens and falls as the chronicle is left, silent already where the chronicle has ended; the chronicle opened next starts on another piece."

and "At a Music loudness of 0% the playlist runs on unheard." comes to read:

"At a Music loudness of 0% the playlist runs on unheard, and no stinger is heard."

A paragraph added after that one, before the one on a press on a button:

"**A chronicle's stingers are its age's**, which ages may share as they share a playlist: war declared has one, the settle phase's ending one, the capstone's landing one, a victory one and a defeat one. Each starts with its moment: war declared's as its banner lands, the settle phase's ending's as the press that ends it is taken, the capstone's landing's as its window starts to rise, and an ending's as the ending screen starts to rise, whatever ended the chronicle. A stinger takes the place of no sound effect: the press that brings it keeps its sound, and so does what its moment plays. It plays to its end at its own pace and at its own pitch, whatever the Animation speed and whatever becomes of the play-out, and one that starts while another rings takes its place. The music falls quickly to nothing as a stinger starts, runs on unheard under it and comes back as it ends; after an ending's it stays silent until the chronicle is left. A chronicle left while a stinger rings takes it down with the music. A moment that does not play is heard as nothing, a banner that never lands and a window that stands at once among them, and a chronicle opened past a moment plays nothing for it; an ending screen always rises, so an ending is always heard."

In the paragraph on city mode and the windows, "The one a landing raises is heard as nothing as it rises and as the menu is as it is closed, its panel reaching the ledger heard as nothing." comes to read:

"The one a landing raises is heard as no sound effect as it rises, its stinger alone, and as the menu is as it is closed, its panel reaching the ledger heard as nothing."

`docs/PHASER.md`, _Sound_: what the delivery reads of Phaser to take a sound of the manager's down while it plays, and to change its loudness while it plays, is written there as a line of its own, with its file and lines, as the lines beside it are. Nothing is written where the delivery reads no such fact.

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, Primeval's entry comes to read and a second is added right after it, both written out whole:

```
## Primeval

- **What:** three pieces and two stingers of Preston Peak's pack in `store/primeval/`: _Bony Village_, _Encountering the Beasts_ and _Exploring Pangaea_, then _Success Theme_ and _Defeat Theme_. Each piece is changed from his file: its loop laid three times end to end and faded over its last seconds, re-encoded to Ogg Vorbis, its loudness changed. Each stinger is changed from his file: re-encoded to Ogg Vorbis, its loudness changed.
- **From:** Preston Peak, <https://ppeak.itch.io/primeval>, the pack's WAV files as downloaded on 2026-12-15.
- **Licence:** his own terms, as the pack's page has them: a commercial game may use the music, edited, looped and cut, and ship it as a part of the game; never resold, sublicensed or handed out as audio files on their own, and never registered with a system that claims videos. The page says "No AI was used in the creation of this music pack." Credit is asked: "Music by Preston Peak".
- **Credit:** Music: Preston Peak, [ppeak.itch.io](https://ppeak.itch.io/primeval)

## Freesound's stingers

- **What:** three stingers in `store/freesound/`, each a recording its maker gave to Freesound, its number there in its name: `bass-drum-213321`, Taira Komori's `bass_drum.mp3`; `native-flute-figure-85794`, sandyrb's `NATIVE FLUTE FIGURE 05.wav`; and `didgeridoo-398272`, InspectorJ's `Didgeridoo, A.wav`. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis.
- **From:** <https://freesound.org/people/Taira%20Komori/sounds/213321/>, given on 2014-01-08; <https://freesound.org/people/sandyrb/sounds/85794/>, given on 2009-12-17; <https://freesound.org/people/InspectorJ/sounds/398272/>, given on 2017-07-27; the file of each as its maker gave it, an MP3 and two WAV files, as downloaded on 2026-12-17.
- **Licence:** CC BY 4.0, <https://creativecommons.org/licenses/by/4.0/>, as each sound's page has it: "Attribution 4.0". Credit is required: each maker's name, the title, the licence, and that the sound was changed, which this entry says; InspectorJ's page asks for the credit in a form of its own, which the Credits window gives. Each is its maker's own recording, made from no other sound, as its page says, and each was given before 2022, which is what shows that no generative model made it.
- **Credit:** Music: Taira Komori, "bass_drum.mp3", [freesound.org](https://freesound.org/people/Taira%20Komori/sounds/213321/), CC BY 4.0
- **Credit:** Music: sandyrb, "NATIVE FLUTE FIGURE 05.wav", [freesound.org](https://freesound.org/people/sandyrb/sounds/85794/), CC BY 4.0
- **Credit:** Music: "Didgeridoo, A.wav" by InspectorJ (www.jshaw.co.uk) of [Freesound.org](https://freesound.org/people/InspectorJ/sounds/398272/), CC BY 4.0
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_), `docs/PHASER.md` (the sound's lines). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- Five stingers, one set, the Nomadic Age's and the Stone Age's alike, as they share a playlist. Their numbers are the look's and stand in the code alone:

  | Stinger | Starts as | File in the store | Table loudness | Its end, for the music |
  | --- | --- | --- | --- | --- |
  | War declared | its banner lands | `freesound/bass-drum-213321.ogg` | 0.75 | 2164 ms |
  | The settle phase's ending | the settle phase ends | `freesound/native-flute-figure-85794.ogg` | 1 | 2631 ms |
  | The capstone's landing | its window starts to rise | `freesound/didgeridoo-398272.ogg` | 0.75 | 3693 ms |
  | A victory | the ending screen starts to rise | `primeval/success-theme.ogg` | 1 | 4753 ms |
  | A defeat | the ending screen starts to rise | `primeval/defeat-theme.ogg` | 1 | 7852 ms |

- **Its end.** A stinger's end, for the music, is where it stays 40 dB under its peak, which is what the page the user picked on counted: the number of the last column, measured on the prepared file. Four of the five files ring on quietly past it, and that tail is played, as the page played it.
- **The music under a stinger.** It falls to nothing over 300 ms from the stinger's start, starts back 500 ms before the stinger's end and is whole 1500 ms after it started back. The playlist runs on meanwhile: a piece that ends plays its silence and the next one starts, under the lowering if it still stands. After a victory's or a defeat's the music never starts back: the ending screen stands in silence once the stinger has ended, until the chronicle is left. The chronicle opened next rises whole, as today.
- **A stinger is in the game's one table of sounds**, and differs from a sound effect in four things: it is as loud as Music says and never as Sound effects says, a change of the slider while it rings followed as the music follows it; it is never pitched off its file, by a drift or otherwise; a chronicle left takes it down with the music, over the music's own fall; and one starting takes the place of one still ringing, which goes quickly enough that nothing clicks.
- **Its age.** A stinger is asked for by its moment and the chronicle's age. An age the table names no set for plays none, and its music does not lower, as an age with no playlist is silent.
- **War declared.** Whatever declares it: a move or an attack of the player's gone through its warning, or anything else the banner lands for. The warning gone through keeps its press, the stinger over it. The banner itself stays silent of any sound effect.
- **The settle phase's ending.** Heard as the press that ends the settle phase is taken, over the press's own sound, no key ending it; turn 1's banner lands under it and keeps its sound, and so do the cards drawn.
- **The capstone's landing.** Heard as its window starts to rise. The window closed keeps a window's going. Where the play-out is let go of and the window stands at once, nothing is heard, as today.
- **An ending.** A victory's or a defeat's by the ending's outcome, a chronicle abandoned being a defeat as any other, its warning's press heard first. The save holds no chronicle once it has ended, so no ending screen is ever raised for an ending the player has already met. Where an ending follows a landing's window, the ending's stinger takes the landing's place if it still rings.
- **A play-out let go of** (the game's window resized, a chronicle abandoned mid-turn) leaves a stinger already started playing to its end. A moment skipped before its stinger started is heard as nothing; the ending screen still rises after it and is heard.
- **A chronicle opened past a moment** (continued at war, on a turn, its capstone landed) plays nothing for it: the capstone's window it opens on is a window coming, as today.
- **Where a stinger cannot be played**, the browser unable to decode its file or the player yet to press anything, nothing is played and the music does not lower. At Music 0% no stinger is played; at Sound effects 0% every stinger is.
- **Mute in background** holds a stinger with the rest of the game's sound and lets it go on from where it was.
- **Streamer mode** changes nothing: none of the five makers claims videos, and each stinger plays under it.
- The five files new to the store, prepared at the intake, copied in as they are and never encoded again; the licence record as above, which gives Credits three lines more under Music, after Preston Peak's.

Out: a stinger of the meta's screens and their music, the meta's line's; a set of its own for a later age, that age's content; a stinger on a turn, a deal, the city settled, an achievement, each a sound effect already; a pause of the piece under a stinger; a setting of its own for the stingers.

Reconcile, each chosen by the user (2026-12-17):

- A stinger goes through the table every sound goes through, the four differences above being what its row or its door takes.
- The music's fades stay apart from the stinger's: the chronicle's rise and fall keep their lengths, and the lowering has its own, shorter, so that a stinger's first note lands with its moment.
- A stinger taken down as a chronicle is left falls over the music's own fall, one fall for both.
- A stinger starts with its flourish, as every sound effect does, so a play-out let go of ahead of it gives nothing, the ending aside.
- Credits lists the three Freesound makers under Music, a stinger being music, InspectorJ's line in the form its page asks for; Primeval's two themes ride Preston Peak's standing line.
- Streamer mode leaves every stinger playing.

**Traps:**

- The five files stand prepared in `.playwright/stingers/prepared/`, under `freesound/` and `primeval/` as the store names them: Ogg Vorbis at quality 6, each peaking at -0.9 dBFS, none opening on silence, all stereo; 2165 ms and 50 KB, 3448 ms and 61 KB, 4985 ms and 96 KB, 6838 ms and 157 KB, 11060 ms and 214 KB, in the table's order. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\`, and `prepare.txt` holds its measures. `.playwright/` is not tracked: the files reach the repository only through the store.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- The Credits window reads the `- **Credit:**` lines of the record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, an entry may hold several credit lines, a line may hold words around its address, and any other link or bare address on a line is refused, which is why `www.jshaw.co.uk` is written with no scheme. The address of Taira Komori's page holds `%20`.
- **The music's gains.** A piece plays through a gain of its own, made as the piece starts and dropped as it ends, into one bus that follows the Music setting (`src/ui/music.ts`). The chronicle's rise, its fall and Streamer mode's fall all ramp the piece's gain, each cancelling what was scheduled on it. A lowering held on the piece's gain would be cancelled by them and lost at the next piece, which would then start whole in an ending's silence. What a chronicle opened next hears must be whole again, whatever lowering the last one left standing.
- **The clock of the lowering.** The game's loop sleeps while the tab is hidden, so no scene's timer or tween runs then, and with Mute in background on, the manager suspends its context on the window's blur, which holds a stinger in flight and every ramp scheduled on that context together (`docs/PHASER.md`, _Sound_: "The game's loop sleeps…", "Sound stops whenever the window loses focus…", "`pauseOnBlur` set false…"). A lowering timed by a page timer or a scene's would come apart from its stinger across a blur; one scheduled on the context's own clock stays with it. The music's element is paused by hand on the blur and is a separate matter.
- **A sound of the manager's.** `playSound` hands the manager's `play` a key and keeps nothing of what it started (`src/ui/sounds.ts`), which serves a sound effect, played to its end. A stinger has to be taken down mid-flight and to follow the Music slider while it rings. `docs/PHASER.md` holds no line on stopping a sound or changing its loudness while it plays: Phaser's own pages are read first (`node_modules/phaser/skills/`), then its source, and the fact goes to the page.
- **The Music setting.** The bus follows the slider as it moves (`onSoundSetting` in `src/ui/music.ts`); a sound of the manager's does not go through the bus. `playSound` reads Sound effects' loudness and nothing else, and returns before playing at 0%.
- **The press's sound.** A press's sound waits for the instant of the press to be over and is played ahead of the next sound played in that instant (`pressHeardAs` and `playWaiting` in `src/ui/sounds.ts`): a stinger started in the instant of its press is heard after the press only if it goes through the same waiting. `playInPlaceOfPress` silences the press and is never a stinger's door.
- **The first press.** `playSound` drops what is due before the player's first press. Every stinger follows a press, but a chronicle the address opens can be ended or let go of by a spec's own questions: the same rule holds a stinger.
- **War declared's banner** lands through the turn's banner's own landing with a flag, not through the stage that plays the turn's sound (`src/ui/chronicle-scene.ts`, `src/ui/turn-banner.ts`): it is silent today on purpose, and stays so of sound effects.
- **The landing's window** is raised by two roads in `src/ui/overlay.ts`: the play-out reaching it, where it rises, and a play-out let go of, where it is raised and stood whole in the same call. The stinger belongs to the first alone.
- **The ending screen** is raised by two roads too, the play-out's last stage and the screen standing on a chronicle that has ended after a let-go; both rise, and both are heard. A chronicle abandoned goes through a play-out of its own, started after the one in flight is let go of.
- A chronicle left goes through one function that makes the music fall (`src/ui/screen-change.ts`); the music's rise is asked as the chronicle's scene opens.
- At the fastest Animation speed, which every spec opens on, war declared's banner and the landing's rise are over long before their stingers: nothing waits on a stinger, and a spec never waits one out to go on.
- `e2e/sound.spec.ts` records what the manager's `play` is asked for, by its key, and names each key through the table (`recorded` and `soundOf`). A stinger started another way is in no list until the helper hears it; the helper is widened in `e2e/`, never the game shaped for it (`DOGMAS.md` _Testing_). Its exact lists that change: the war warning gone through, today "its press alone"; the end of turn the capstone lands on, today nothing as the window rises; the chronicle abandoned mid-turn, today the warning's press alone. The landing let go of under the turn's banner stays as it is, and proves that corner. Each stays exact, never loosened, and a title that says "heard as nothing" of a moment now heard is rewritten.
- The music's gains are closures no spec reaches. What a spec can read of the lowering is the implementer's to find, through a helper of `e2e/`'s own; Chromium's context runs on its own clock under Playwright's held clock.
- The suite asserts the console logs nothing: a console line this brings is red everywhere; a red one is reported, not retried.
- `.playwright/stingers/shots/*.json`, untracked and on this machine alone, hold when each moment starts in five films of the real game at the designed speed: war's banner 32 ms after the warning's press; the settle phase's play-out 16 ms after its press, turn 1's banner 16 ms later; the landing's window whole 352 ms after it starts to rise; the ending screen up 672 ms after a victory's press and 1232 ms after a defeat's, whole 1184 ms later.

**Plan:**

1. The store: the three files into `freesound/` and the two into `primeval/`, committed and pushed there. The licence record's entry rewritten and the new one added in the game's repository. Leaves Credits naming the makers, and nothing new heard.
2. The table holds the five stingers, by age, and a stinger can be played: as loud as Music says, at its file's pitch, one taking another's place, nothing before the first press or at Music 0%. Leaves nothing new heard in play.
3. The music lowers under a stinger and comes back by its end, stays down after an ending's, and is whole again at the next chronicle; a chronicle left takes the stinger down with the music. The lowering's times held by a Vitest test of what is pure in them. Leaves the mechanism whole, unheard.
4. The five moments ask for their stingers: war declared's banner, the settle phase's ending, the landing's window rising, the ending screen rising. Leaves the line heard.
5. `e2e/sound.spec.ts`, `docs/INTERFACE.md`, `docs/PHASER.md`, the board line and this file deleted.

About 300 to 400 lines changed, a third of them the spec's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, its standing lists read again and tests added, each on the game's content and by the real gestures:

- a war warning gone through is heard as its press, then war declared's stinger;
- the settle phase ended is heard as its press, then its stinger, then the turn it opens;
- an end of turn the capstone lands on is heard as the end of turn it is, then the landing's stinger as its window rises; closed, as a window going;
- the window of a landing let go of stands with nothing more heard, as today;
- the play that ends a chronicle in victory is heard as what it plays, then a victory's stinger, and the end of turn that ends one in defeat as the end of turn it is, then a defeat's;
- a chronicle abandoned mid-turn is heard as the warning's press, then a defeat's stinger;
- a chronicle opened at war, past its settle phase, is heard as no stinger;
- with Music at 0% a moment is heard as its sound effects alone, and with Sound effects at 0% as its stinger alone;
- the music is silent under a stinger, whole again after one that is no ending's, and still silent after an ending's once it has ended.

Every key a test expects is read from the game's own table, and no spec asserts a loudness, a pitch or a length. `e2e/chronicle-screen.ts` already holds what reaches each moment (`besideTheNeutralCity`, `settlingOn`, `beforeTheLanding`, `landed`, `beforeTheFall`), and the filming spec `.playwright/stingers/zz-stingers.spec.ts` the gestures that play each. Where no reading of the music's lowering holds on this machine, the implementer reports it as a deviation with what it tried, and the Vitest test of step 3 stands as that sentence's proof. CI proves on the push every other spec, of which `war-declared.spec.ts`, `settle.spec.ts`, `landing.spec.ts`, `ending.spec.ts` and `credits.spec.ts` walk the changed path most directly.
