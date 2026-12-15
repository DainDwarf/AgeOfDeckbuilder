# The early ages' music

**Line:** The early ages' music — a chronicle of the Nomadic Age or of the Stone Age plays the playlist the two share, eight pieces prepared in the store, one after another, each fetched as its turn comes and never at the boot; the Sound window lists Music, Sound effects, Mute in background and Streamer mode, each kept in the browser; Credits names the music's two makers; `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`, `docs/PHASER.md`, `docs/ASSET-SOURCES.md`.

**Spec:** the page the user listened on and picked from is https://claude.ai/artifact/7VfkEVq4aEPoijdFV2cQug, its source in `.playwright/early-music/` (`index.html` holds a working player of every rule below); its picks, `gap=4; fadeIn=2; fadeOut=1; loops=3; tailFade=3; own=100; evened=on; order=shuffled; back=next; follows=live; letGo=switch; muteOpens=on; muted=paused`. The pages, each sentence written out:

- `docs/INTERFACE.md` _The menu_, the Sound paragraph, replaced whole: "**Sound** lists four rows. **Music** and **Sound effects** are each a row whose slider sets how loud its kind is heard, from 0% to 100% by steps of 5%, the row reading the loudness at its right end. The handle is dragged along its track, and a press anywhere on the slider brings the handle under the pointer as it lands ([`PRESSES.md`](PRESSES.md)). At 0% nothing of that kind is heard. A change takes at once, at each step the handle passes, the music following the handle as it is dragged, and each loudness is kept in the browser from one launch to the next; until the player first moves a slider it reads 50%. **Mute in background** is a row a press turns on or off, on until the player turns it: on, nothing is heard while the game's window is not in front, and the music goes on from where it stopped once it is; off, the game is heard wherever its window stands. **Streamer mode** is a row a press turns on or off, off until the player turns it: on, the music leaves out every piece a video or a stream may be claimed for. Both are kept in the browser as the loudnesses are. **Back** closes the window as it does Controls."
- `docs/INTERFACE.md` _What is heard_, a new paragraph after the first: "**A chronicle's music is its age's playlist**, which ages may share: its pieces play one after another in an order drawn afresh each time round, no piece twice running, a short silence between two. The music rises as the chronicle's screen opens, plays on through its ending and falls as the chronicle is left; the chronicle opened next starts on another piece. A piece is fetched as its turn comes, never before the game opens. Under Streamer mode a piece a video may be claimed for is left out: one playing as the mode is turned on falls, and the next that is not follows it after the silence; an age whose playlist holds no other is silent. At a Music loudness of 0% the playlist runs on unheard. Where the game opens on a chronicle, the music starts at the player's first press, the browser playing nothing before it."
- `docs/INTERFACE.md` _What is heard_, the slider's sentence gains its second half: "A slider is heard once as it is let go, as a thing turned is, Sound effects' at the loudness it then stands on and Music's at the loudness Sound effects reads, wherever the pointer is by then and whether or not its handle moved; a window closed under a slider still held, or the game's window leaving the front while it is held, is heard as nothing."
- `docs/PHASER.md` _Sound_, new bullets for what the delivery reads in Phaser's source and proves, each with its file and lines as that section's bullets have them: that the music is no sound of the manager's, which decodes a file whole before it plays (a piece of seven minutes is about 150 MB decoded and takes 1 to 3 s), and how it is played instead; what `pauseOnBlur` set false leaves running, and whether the manager reacts to the tab being hidden apart from the window's blur; that a context suspended does not stop a media element feeding it, which runs on unheard until it is paused itself; that the game's loop sleeps while the tab is hidden, so nothing of the music's clock rides a scene's update, a timer event or a tween; that a media element's `play` is refused before the page's first press, as a rejected promise.
- `docs/ASSET-SOURCES.md` _Music_: Incompetech's line gains ", and a video that plays a piece of his may be claimed for it: his pieces are left out under Streamer mode"; a new line, "[Primeval](https://ppeak.itch.io/primeval) — Preston Peak's prehistoric loops, his own terms: in a game, credited, never handed out on their own, and no one may register them for claims."

The player-facing sentences, in the text table: the three rows' names, **Music**, **Mute in background**, **Streamer mode**. Music's reading is Sound effects' `{loudness}%`; the two wells read the **On** and **Off** that stand.

The licence record, `public/assets/LICENSES.md`, two entries after Kenney's UI Audio, written out:

```
## Kevin MacLeod's music

- **What:** five pieces in `store/kevin-macleod/`: _Black Bird_, _Firesong_, _Lotus_, _Rite of Passage_ and _The Sky of our Ancestors_. Each is changed from his file: re-encoded to Ogg Vorbis, the silence at its two ends cut, its loudness lowered.
- **From:** Kevin MacLeod, <https://incompetech.com/music/royalty-free/>, each piece's page by its ISRC there, USUAN1100599, USUAN1100598, USUAN1900019, USUAN1100829 and USUAN1700056; released from 2009 to 2019, the mp3 files as downloaded on 2026-12-15.
- **Licence:** CC BY 4.0, <https://creativecommons.org/licenses/by/4.0/>, as each piece's page has it: "Licensed under Creative Commons: By Attribution 4.0 License". Credit is required: each title, his name, his site, the licence, and that the files were changed, which this entry says. A video that plays his music may be claimed for it: the game leaves his pieces out under Streamer mode.
- **Credit:** Music: Kevin MacLeod, [incompetech.com](https://incompetech.com): "Black Bird", "Firesong", "Lotus", "Rite of Passage" and "The Sky of our Ancestors", CC BY 4.0

## Primeval

- **What:** three pieces of Preston Peak's pack in `store/primeval/`: _Bony Village_, _Encountering the Beasts_ and _Exploring Pangaea_. Each is changed from his file: its loop laid three times end to end and faded over its last seconds, re-encoded to Ogg Vorbis, its loudness changed.
- **From:** Preston Peak, <https://ppeak.itch.io/primeval>, the pack's WAV files as downloaded on 2026-12-15.
- **Licence:** his own terms, as the pack's page has them: a commercial game may use the music, edited, looped and cut, and ship it as a part of the game; never resold, sublicensed or handed out as audio files on their own, and never registered with a system that claims videos. The page says "No AI was used in the creation of this music pack." Credit is asked: "Music by Preston Peak". The files sit in the store, never in this repository.
- **Credit:** Music: Preston Peak, [ppeak.itch.io](https://ppeak.itch.io/primeval)
```

**Doc-impact:** `docs/INTERFACE.md`, `docs/PHASER.md`, `docs/ASSET-SOURCES.md`.

**Scope:** In: the playlist the Nomadic Age and the Stone Age share and its player; the Sound window's three new rows; the eight files in the store with their two licence entries, which give Credits its Music heading. Out: the meta's music, its own line, the meta staying silent; any stinger, and the music lowering under one; the Primeval pack's stingers and sound effects, which the user set aside; the pieces jotted for the Bronze Age; the email asking Kevin MacLeod to whitelist the game, the user's to send; the rule that every asset sits in the store, the next line's.

**One dogma is departed from, on the user's word:** Kevin MacLeod's files are CC BY and `DOGMAS.md` _Stack_ sends such a pack to the public repository. The user: "all music then go in the store. It's ok if it contradicts the dogma for a single line, we'll modify the dogma on next line". The dogma is left as it reads; the next board line rewrites it.

The playlist, each piece with the makers' name and whether a video may be claimed for it:

| File in the store | Piece | Claimed |
| --- | --- | --- |
| `kevin-macleod/black-bird.ogg` | Black Bird | yes |
| `kevin-macleod/firesong.ogg` | Firesong | yes |
| `kevin-macleod/lotus.ogg` | Lotus | yes |
| `kevin-macleod/rite-of-passage.ogg` | Rite of Passage | yes |
| `kevin-macleod/the-sky-of-our-ancestors.ogg` | The Sky of our Ancestors | yes |
| `primeval/bony-village.ogg` | Bony Village | no |
| `primeval/encountering-the-beasts.ogg` | Encountering the Beasts | no |
| `primeval/exploring-pangaea.ogg` | Exploring Pangaea | no |

Decided here:

- **A piece is a file played once from its start to its end.** The files are prepared: the silence cut, the loudness evened, each Primeval loop laid three times with its fall. The game loops nothing, evens nothing and gives no piece a loudness of its own: a piece is heard at the file's loudness times the Music setting's, as a sound effect is at its own times Sound effects'.
- **The order:** every piece of the playlist once, in an order drawn at random, then drawn again, the first of a round never the piece that ended the last. A playlist of one piece plays it again after the silence.
- **The silence** between two pieces is 4 s, from one file's end to the next one's start. No piece rises but the first of a chronicle, and none falls but at a leaving or under Streamer mode.
- **A chronicle opens:** its first piece rises from nothing over 2 s as the chronicle's screen opens, whether from the launch, from Continue or at the boot.
- **A chronicle is left**, for the main menu or past its ending for the meta: the music falls to nothing over 1 s from the moment the leaving is taken, then stops, and nothing is kept of where it was. A chronicle opened while that fall still runs cuts it and starts its own piece. The ending screen is the chronicle's still: the music plays on through it, the playlist going on.
- **The fades are the music's own**, 2 s and 1 s whatever Animation speed reads, apart from the change of screen's.
- **An age with no playlist** plays nothing: the table is by age, the two early ages naming the same playlist.
- **Music's slider** goes through Sound effects' slider as it stands: the same track, the same steps, 50% until moved, kept in the browser under an entry of its own. The piece playing follows the loudness at each step the handle passes. Let go, it is heard as the switch at the loudness Sound effects reads, nothing at Sound effects' 0%.
- **At Music 0%** the playlist runs on unheard, pieces fetched and played at nothing: raised, the music is heard at once, mid-piece.
- **Mute in background and Streamer mode** go through Fullscreen's row as it stands: a well reading On or Off, a press turning it, heard as the switch. Mute in background reads On and Streamer mode Off until the player turns them; each is kept in the browser under an entry of its own, taking at the press.
- **Mute in background, On:** what the game does today, all sound stopping when the game's window loses focus, whether or not its tab is hidden, now said by a row. The music is paused there and goes on from where it stopped once the window is in front again; a silence between two pieces that ends meanwhile starts its piece once the window is back. **Off:** music and sound effects are heard wherever the window stands, minimised or hidden as well, the playlist going on from piece to piece.
- **Streamer mode turned on** under a claimed piece: the piece falls over 1 s, then the silence, then a piece that is not claimed. Turned on in a silence, or turned off at any time, it changes nothing heard until the next piece is drawn; the round is drawn again from the pieces then left. Under Streamer mode the early ages play Primeval's three.
- **A piece that cannot be fetched or played** is passed as if it had ended: the silence, then the next. Where the browser plays no sound at all the game is silent and plays on, as today.
- **Where the game opens on a chronicle**, the address asking for it, the first piece starts at the player's first press and rises from there.

The reconcile, each chosen by the user ("The follows and reconciles are good"):

- Music's slider and Sound effects': through the standing one, as it is. One difference, meant: what the let-go is heard at.
- The two new wells and Fullscreen's row: through the standing one, as it is.
- Mute in background and the sound stopping on a lost focus today: they become one, today's rule being the row's On for music and sound effects alike; Off is new.
- The music's fades and the change of screen's: they stay apart, the music still moving once the screen has settled.
- Streamer mode: nothing standing does its job.

Estimated at 500 to 600 lines changed, tests and pages among them.

**Traps:**

- The eight files stand prepared in `.playwright/early-music/prepared/q4/` under the names the table gives, 27.1 MB together, each measured after its preparation: Ogg Vorbis at quality 4, between -24.3 and -22.4 LUFS, no peak over -1.6 dBFS, no silence inside, the three loops three times their file's length. They are copied into the store as they are, never encoded again. `prepare.mjs` beside them makes them again from `candidates/`, through the ffmpeg that winget installed (`Gyan.FFmpeg`; a shell opened before the install does not have it on its path). The files they were made from are kept whole in `C:\Users\daind\OneDrive\Bureau\Bought Assets\Music\`.
- The store is a submodule, and its commit is pushed before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line). Its `README.md` says "the files as released": it gains "or as the licence record says they were changed", in the store's own commit.
- The Credits window reads the `- **Credit:**` lines of the licence record (`src/ui/credits.ts`): what stands before the first `: ` is the heading, so the two entries stand under one Music heading, and a line that holds a bracket or `://` outside a link to an https address throws. MacLeod's line is the longest the window has laid and wraps over several rows: the window is looked at on the largest Interface size, and a list that no longer fits the screen is a deviation to report, never a credit shortened.
- CC BY asks for the title, the maker, the source, the licence and a notice of changes. The Credits line and the licence record together are that notice, the record being what the Licences page shows: neither is trimmed.
- Phaser's sound manager is one for the whole game and decodes a file whole (`docs/PHASER.md` _Sound_). Measured at this intake on the pieces' mp3 files: 1.1 to 3.1 s and 57 to 158 MB to decode one piece, against 18 to 124 ms to the first sound where the browser streams it through a media element. A piece is streamed.
- The page's player routes a media element through a Web Audio gain. What it met, each to be read again in the browser and in Phaser's source before it is relied on: a suspended context does not pause an element feeding it; an element's `play` is refused before the page's first press, as a rejected promise, and a rejection left unhandled is a page error the specs' `watch` catches; seeking needs a server that answers range requests, which no rule here asks for.
- The manager suspends its context on the window's blur while `pauseOnBlur` stands (`docs/PHASER.md` _Sound_): Mute in background's Off is that flag down, and its On the flag up with the music paused by the game itself.
- The game's loop sleeps while the tab is hidden. With Mute in background Off the playlist still has to pass from a piece to its silence to the next piece: its clock is the browser's and the audio's own, never a scene's update, a timer event of Phaser's or a tween. A fall or a rise is a ramp of the gain, for the same reason.
- The menu's scene never shuts down and stands over every screen: the Sound window's rows are open over a chronicle with its music playing, and over the main menu with none.
- A kept setting is read from the browser once and held (`src/ui/sound-effects.ts`, `src/ui/storage.ts`); the Controls window's Default puts none of the sound's settings back.
- `e2e/sound.spec.ts` holds a test whose title says "Sound lists the Sound effects row": its assertions on the slider stand, and the window's listing grows.
- Under a spec nothing is heard: what a spec can see is which files the page asks for (`page.waitForRequest` and the requests it has seen), what the rows read, and what the game says of itself. A spec that waits for a piece to end would wait minutes: none does.
- `docs/PHASER.md` _Under a Playwright spec_: a spec rests before it presses what just rose.

**Plan:**

1. The store: the eight files into `kevin-macleod/` and `primeval/`, its README's clause, committed and pushed there. The licence record's two entries in the game's repository. Leaves the Credits window naming the music's makers, and nothing played.
2. The playlist's rules, pure, with their Vitest file: the playlist by age, the round drawn with no piece twice running, what Streamer mode leaves of it; and the three kept settings, Music's loudness, Mute in background and Streamer mode, each read, set and kept as Sound effects' loudness is. Leaves nothing heard.
3. The player: a chronicle's screen opening starts it, its leaving ends it, the pieces streamed one after another with the silence, the rise and the fall, following the Music loudness, Mute in background and Streamer mode as they change. Leaves the music heard at the settings' first values.
4. The Sound window's rows in `src/ui/menu.ts`, in the order Music, Sound effects, Mute in background, Streamer mode, and their three names in `src/ui/text.ts`. Leaves the window as the page drew it.
5. `e2e/sound.spec.ts` and the three pages.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`: Sound lists Music, Sound effects, Mute in background and Streamer mode, reading 50%, 50%, On and Off until the player turns them; Music's slider reads the loudness of the place it is pressed on and is heard as the switch once let go; a press turns each well, heard as the switch, and a reload opens on what was kept; no file of the playlist is asked for at the boot or on the main menu; a chronicle of the Stone Age opened, one file of the playlist is asked for and no second one; with Streamer mode on before the chronicle opens, the file asked for is one of Primeval's. Every piece and loudness the spec expects is read from the game's own tables, never a literal. Vitest holds the round's rule on a fixture playlist: every piece once a round, no piece twice running across rounds, the claimed pieces gone under Streamer mode. CI proves `e2e/tutorial.spec.ts`, which walks Settings' list, every spec that opens a chronicle, where the music now starts, and the rest of the suite.
