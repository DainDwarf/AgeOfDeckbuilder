# The meta's music, changed

**Line:** **The meta's music, changed** — the meta's playlist is five pieces, WOW Sound's _Nightfall_, heard under Streamer mode, and Pixabay's _Royal Baroque_, _The String Movement (Classical)_, _Historical History Documentary Music_ and _History Historical Documentary Music_, left out under it; the five prepared files and WOW Sound's licence stand in the store and the three pieces they replace are gone from it; the licence record holds Pixabay's and WOW Sound's entries, no longer free-stock-music.com's nor Stellardrone's, and Kevin MacLeod's names five pieces again; Credits names the makers; `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: none.

**Spec:** `docs/INTERFACE.md`, _What is heard_, the paragraph "The meta's music is a playlist of its own", as it stands: it names no piece, and no sentence of it changes.

No player-facing text but Credits', which reads the licence record, `public/assets/LICENSES.md`. Its changes:

**Kevin MacLeod's music** comes to read, whole, as it read before _Deliberate Thought_ entered:

```
## Kevin MacLeod's music

- **What:** five pieces in `store/kevin-macleod/`: _Black Bird_, _Firesong_, _Lotus_, _Rite of Passage_ and _The Sky of our Ancestors_. Each is changed from his file: re-encoded to Ogg Vorbis, the silence at its two ends cut, its loudness lowered.
- **From:** Kevin MacLeod, <https://incompetech.com/music/royalty-free/>, each piece's page by its ISRC there, USUAN1100599, USUAN1100598, USUAN1900019, USUAN1100829 and USUAN1700056; released from 2009 to 2019, the mp3 files as downloaded on 2026-12-15.
- **Licence:** CC BY 4.0, <https://creativecommons.org/licenses/by/4.0/>, as each piece's page has it: "Licensed under Creative Commons: By Attribution 4.0 License". Credit is required: each title, his name, his site, the licence, and that the files were changed, which this entry says. A video that plays his music may be claimed for it: the game leaves his pieces out under Streamer mode.
- **Credit:** Music: Kevin MacLeod, [incompetech.com](https://incompetech.com): "Black Bird", "Firesong", "Lotus", "Rite of Passage" and "The Sky of our Ancestors", CC BY 4.0
```

The entries **free-stock-music.com's music** and **Stellardrone's music** are deleted, and these two stand in their place, between Kevin MacLeod's and Primeval's:

```
## Pixabay's music

- **What:** four pieces in `store/pixabay/`: _Royal Baroque_, The_Mountain's; _The String Movement (Classical)_, Monument_Music's; _Historical History Documentary Music_, ViacheslavStarostin's; and _History Historical Documentary Music_, MFCC's. Each is changed from its maker's file: re-encoded to Ogg Vorbis, the silence at its two ends cut, its loudness lowered.
- **From:** <https://pixabay.com/music/main-title-royal-baroque-310099/>, published on 2025-03-07; <https://pixabay.com/music/main-title-the-string-movement-classical-174605/>, published on 2023-11-06; <https://pixabay.com/music/main-title-historical-history-documentary-music-366065/>, published on 2025-06-30; <https://pixabay.com/music/modern-classical-history-historical-documentary-music-351821/>, published on 2025-06-02; the mp3 file of each as downloaded on 2026-12-18.
- **Licence:** the Pixabay Content License, <https://pixabay.com/service/license-summary/>, as each piece's page has it: "Free for use under the Pixabay Content License". A game may use them, commercial or not, changed at will; never sold or handed out "on a Standalone basis". No credit is required; the Credits window gives one. Each page read "Content ID Registered" on 2026-12-18: a video that plays one may be claimed for it, and the game leaves the four out under Streamer mode. Each was published after 2022, so its date shows nothing of how it was made, and no maker says it in words: Pixabay takes music a generative model made under a label its uploader sets, none of the four pages carries one, and each maker's profile names a composer.
- **Credit:** Music: The_Mountain, Monument_Music, ViacheslavStarostin and MFCC, via [Pixabay](https://pixabay.com/music/)

## WOW Sound's music

- **What:** one piece in `store/wow-sound/`, the licence's text beside it: _Nightfall_, of the site's Medieval Music Pack, sold as "MM Nightfall FULL Loop". It is changed from the site's file: its loop laid three times end to end and faded over its last seconds, re-encoded to Ogg Vorbis, its loudness lowered.
- **From:** W.O.W Sound Pte. Ltd., <https://wowsound.com>, the track dated 2019 by its file; the WAV file as bought and downloaded on 2026-12-18.
- **Licence:** the site's Pay-per-track licence, Standard tier, <https://wowsound.com/terms/>, its terms as last revised on 2026-08-31 in `License.pdf`: permanent, for music in the video games of a creator earning under $100K a year, a greater revenue taking the tier above; edited, mixed and processed at will; never handed out as a file on its own nor in a soundtrack or a compilation, never used on Roblox, never given to a system that learns from sound or makes it. No credit is required; the Credits window gives one. The site says "Our tracks are not in Content ID, so there are no YouTube or streaming claims": the game plays it under Streamer mode. The site says it "does not offer AI-generated music or sound effects", and the file dates the track before 2022.
- **Credit:** Music: WOW Sound, [wowsound.com](https://wowsound.com): "Nightfall"
```

**Doc-impact:** none — the playlist is content and the pages name no piece; `docs/ASSET-SOURCES.md` took its entries for Pixabay, WOW Sound and free-stock-music.com at the intake.

**Scope:**

In:

- **The meta's playlist**, five pieces where three stood, standing in the code alone:

  | Piece | File in the store | Under Streamer mode |
  | --- | --- | --- |
  | Nightfall | `wow-sound/nightfall.ogg` | plays |
  | Royal Baroque | `pixabay/royal-baroque.ogg` | left out |
  | The String Movement (Classical) | `pixabay/the-string-movement.ogg` | left out |
  | Historical History Documentary Music | `pixabay/historical-history-documentary-music.ogg` | left out |
  | History Historical Documentary Music | `pixabay/history-historical-documentary-music.ogg` | left out |

- _Sun And Clouds_, _Airglow_ and _Deliberate Thought_ leave the playlist, the store and the licence record, the user's word: "All three leave". The other five pieces of Kevin MacLeod's stay, the early ages' own.
- _Nightfall_ plays with Streamer mode off as with it on, as every piece no video is claimed for does; under Streamer mode the meta plays it again after each silence, as it played _Sun And Clouds_. The user knows and bought it for that.
- The store: the five prepared files and `License.pdf` in, the three files out, `fsm-team/` and `stellardrone/` gone whole.
- The licence record as above, which gives Credits a line for Pixabay's four makers and one for WOW Sound, and takes two lines and one title away.

Out: the playlist's mechanism, Streamer mode, the music's rise and fall, every age's playlist; a piece heard under Streamer mode alone; a licence certificate from Pixabay, which the user's download gave none of and the record does without; `docs/` pages; `workflow/LOOK.md`.

Decided by the user (2026-12-18):

- The four Pixabay pieces enter without a maker's word that no generative model made them: named composers, no label on their pages, taken in good faith. The record says what was read and no more.
- The meta's playlist keeps a piece Streamer mode plays, which is why _Nightfall_ was bought.
- Motion Array's piece is dropped: its plan does not cover a game.

Reconcile, each chosen by the user (2026-12-18):

- The four Pixabay pieces go through the preparation Kevin MacLeod's pieces took: the silence at the two ends cut, the loudness _Lotus_ ships at.
- _Nightfall_, a loop of 77 s, goes through the preparation Primeval's loops took: three times end to end, faded over its last 3 s.
- _Nightfall_ goes through the playlist's standing rule, heard with Streamer mode on or off.

**Traps:**

- The five files and the licence stand prepared under `.playwright/meta-music-changed/prepared/`, in the folders the store names them by, `pixabay/` and `wow-sound/`: Ogg Vorbis at quality 4, each at the loudness _Lotus_ ships at by the measure of `.playwright/meta-music/measure.mjs`; 93.6 s and 1.53 MB, 149.2 s and 2.22 MB, 203.3 s and 2.73 MB, 116.2 s and 1.44 MB, 232.3 s and 2.97 MB, in the order royal-baroque, the-string-movement, historical-history-documentary-music, history-historical-documentary-music, nightfall. They are copied in as they are and never encoded again. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Music\`, and `prepare.txt` holds the measures. `.playwright/` is not tracked: the files reach the repository only through the store.
- **WOW Sound's licence forbids giving its audio to an AI system.** No agent reads, uploads or describes `nightfall.ogg` or the WAV it came from: the file is copied, and measured by ffmpeg where a measure is wanted, nothing else. The invoice beside the WAV carries the user's name and email address and stays out of the store and the record.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI. `pixabay/` and `wow-sound/` are new folders.
- The Credits window reads the `- **Credit:**` lines of the record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, a line holds one link at most and any other link or bare address on it is refused. The makers' names keep their underscores, as a Freesound maker's already does on its line.
- Two of the four titles differ by one word, _Historical History…_ and _History Historical…_, and so do their files' names: each goes with its own maker and its own page as the table and the entry have them.
- A piece's `claimed` says a video may be claimed for it: true on the four, false on _Nightfall_ (`src/ui/playlist.ts`).
- `e2e/sound.spec.ts` reads the playlists from the game's own table and names no piece; its counts under Streamer mode hold with one piece left, as before. It is expected to pass unchanged: a red test is reported with its output, never loosened.
- The suite asserts the console logs nothing: a piece the page asks for and the store does not hold is red there.

**Plan:**

1. The store: `pixabay/` with its four files and `wow-sound/` with its piece and `License.pdf` in; `fsm-team/`, `stellardrone/` and `kevin-macleod/deliberate-thought.ogg` out; committed and pushed there. Leaves the store holding what the game will play, the game still asking for the three.
2. The game's repository: the meta's playlist names the five, the licence record changed as above, the store's pointer moved. Leaves the line heard and Credits naming the makers.
3. The board line and this file deleted.

About 30 lines changed.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, unchanged: the main menu asks for a piece of the meta's playlist, under Streamer mode for none a video may be claimed for, and the meta's music rises again as a chronicle is left. CI proves on the push every other spec, of which `credits.spec.ts`, `boot.spec.ts` and `main-menu.spec.ts` walk the changed path most directly.
