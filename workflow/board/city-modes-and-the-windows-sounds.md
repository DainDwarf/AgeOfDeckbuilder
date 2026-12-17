# City mode's and the windows' sounds

**Line:** **City mode's and the windows' sounds** — city mode is heard as its change starts, coming and going, the menu and a browse as each comes and goes, and a card shown large as each rises and is taken down, five sounds through the game's one table of sounds; a press that brings or takes one of them away is heard as that alone, a key is heard as what it brings or takes away, and what is taken down on the way to something else is heard as nothing; the five prepared files stand in the store with their entries in the licence record, Credits names their makers, `npm run check`, `npm test` and `npm run lint` pass and `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`.

**Spec:** `docs/INTERFACE.md`, _What is heard_.

In the paragraph on a press, the sentence "A button that reacts to nothing is not heard, and neither is a key, whatever it does." comes to read:

"A button that reacts to nothing is not heard, and neither is a key, but for what it brings or takes away."

A paragraph added after it, before the one on combat:

"**City mode and a window are heard as they come and as they go**, each a sound effect, whatever brings them or takes them away: a press, a key or the game itself. City mode coming is one sound, heard as its change starts, after the pan where the map pans first, and city mode going is that sound lower, heard as it starts to go; turned again before its change has played, it is heard again at each turn, and left before its change has started, it is heard as nothing, coming or going. The menu is heard as it rises over a screen and as it falls back onto it, whichever of its windows rises first, a warning and the window a refused save raises as any other; a browse is heard as the menu is. A card shown large is another sound, the same coming and going: each card that rises onto the stack is heard, and each one taken down. A press that brings or takes away any of them is heard as that alone, in place of the button's own sound. A step from one window of the menu to another brings and takes away nothing: it is heard as the button it is, and as nothing where no button takes it. What is taken down on the way to something else is heard as nothing, the press that does it heard as the button it is: a window of the menu whose press goes through, city mode under the end of the turn, and whatever falls with what it stood over. A deal's window minimized or brought back is no window coming or going. Each is pitched and played to its end as combat's sounds are."

No player-facing text but Credits', which reads the licence record. In the record, `public/assets/LICENSES.md`, an entry is added after Kenney's RPG Audio and Freesound's comes to read, both written out whole:

```
## Kenney's Interface Sounds

- **What:** two sound effects in `store/kenney-interface-sounds/`, Kenney's licence file beside them: `maximize_008` and `minimize_008`. Each is changed from his file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis again.
- **From:** Kenney Vleugels, <https://kenney.nl/assets/interface-sounds>, Interface Sounds 1.0, the Ogg files as released.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Support us by crediting Kenney or www.kenney.nl (this is not mandatory)". No credit is required; the Credits window gives one.
- **Credit:** Sound effects: Kenney, [kenney.nl](https://kenney.nl)

## Freesound

- **What:** twelve sound effects in `store/freesound/`, each a recording its maker gave to Freesound, its number there in its name: `whoosh-427823`, Kinoton's; `male-death-345456`, Artmasterrich's; `tom-roll-556196`, Soothsayer Orchestra's; `post-in-ground-179728`, wjoojoo's; `wood-on-concrete-194693`, kingsrow's; `shovel-560957`, Bricklover's; `jacket-flap-494797`, brandondelehoy's; `war-cry-521832`, joelcarrsound's; `backpack-drop-584441`, BenjaminNelan's; `air-burst-9257` and `air-burst-low-9257`, both burnttoys's one recording; and `page-turn-484968`, SpaceJoe's. Each is changed from its maker's file: the silence it opens on cut, its loudness changed, encoded to Ogg Vorbis; `air-burst-low-9257` is slowed besides, which lowers it.
- **From:** <https://freesound.org/people/Kinoton/sounds/427823/>, given on 2018-05-09; <https://freesound.org/people/Artmasterrich/sounds/345456/>, given on 2016-05-08; <https://freesound.org/people/SOOTHSAYER_ORCHESTRA/sounds/556196/>, given on 2021-01-31; the WAV file of each as downloaded on 2026-12-16. <https://freesound.org/people/wjoojoo/sounds/179728/>, given on 2013-03-03; <https://freesound.org/people/kingsrow/sounds/194693/>, given on 2013-07-17; <https://freesound.org/people/Bricklover/sounds/560957/>, given on 2021-02-28; <https://freesound.org/people/brandondelehoy/sounds/494797/>, given on 2019-11-24; <https://freesound.org/people/joelcarrsound/sounds/521832/>, given on 2020-06-11; <https://freesound.org/people/BenjaminNelan/sounds/584441/>, given on 2021-08-23; <https://freesound.org/people/burnttoys/sounds/9257/>, given on 2005-10-31; <https://freesound.org/people/SpaceJoe/sounds/484968/>, given on 2019-09-15; the file of each as its maker gave it, a FLAC, an MP3 and six WAV files, as downloaded on 2026-12-17.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as each sound's page has it: "Creative Commons 0". No credit is required; the Credits window gives one. Each was given before 2022 and its page says how it was recorded, which is what shows that no generative model made it.
- **Credit:** Sound effects: Kinoton, Artmasterrich, Soothsayer Orchestra, wjoojoo, kingsrow, Bricklover, brandondelehoy, joelcarrsound, BenjaminNelan, burnttoys and SpaceJoe, [freesound.org](https://freesound.org)
```

**Doc-impact:** `docs/INTERFACE.md` (_What is heard_). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- The five sounds, their numbers the look's and in the code alone:

  | Sound | Heard as | File in the store | Table loudness | Drift |
  | --- | --- | --- | --- | --- |
  | City mode coming | its change starts to come in | `freesound/air-burst-9257.ogg` | 0.6 | 300 cents either way |
  | City mode going | its change starts to go | `freesound/air-burst-low-9257.ogg` | 0.6 | 300 |
  | The menu or a browse coming | the menu rises with no window of it standing, or a browse is raised | `kenney-interface-sounds/maximize_008.ogg` | 0.6 | 300 |
  | The menu or a browse going | the menu falls back onto the screen from the window that rose first, or a browse is closed | `kenney-interface-sounds/minimize_008.ogg` | 0.6 | 300 |
  | A card shown large | a card rises onto the stack, and one is taken down | `freesound/page-turn-484968.ogg` | 1 | 300 |

- Each is heard through the game's one table and its one door, at its table loudness times the Sound effects setting, its pitch drawn afresh at each play, one file a sound. The standing sounds keep their files and their numbers. City mode's going is a file of its own, the coming's recording prepared lower: no sound of the table is played off its pitch but by the drift.
- **The same on every screen**, the meta's among them: nothing here is the chronicle's alone.
- **City mode.** Its coming is heard as the change starts: at once where the city's border is in view, as the pan ends where the map pans first. Its going is heard as it starts to go. Whatever turns it is heard alike: the city key, a click on the city's tile, the resource bar's two readings, the back key, the panel's Close. Turned again while its change plays, it is heard at each turn, a sound still sounding left to play to its end. Left while the pan still runs, before the change started, it is heard as nothing, coming or going. Where nothing comes nothing is heard: the city key with no city, during a play-out, and a reading pressed with city mode already standing.
- **The menu.** Heard as coming where a window of it rises with none standing, whichever window it is: the menu's first window by the Menu button or by the back key with nothing left to walk back, a window the main menu raises on its own, the launch warning, a war warning, and the window a refused save raises, over the menu or not. Heard as going where the window that rose first is stepped back from, off the screen: by the back key, a mouse key bound to it, a press beside the window, or a Back button on that window. The refused save's window is heard as going where it is taken down.
- **A step inside the menu** brings and takes away nothing: from one window to another by a button it is heard as the button's press, as today, the warnings that rise inside the menu among them; by the back key or a press beside the window it is heard as nothing, as today. One Back button is both: going where its window rose first, a step where it did not.
- **A browse.** Heard as coming where a browse is raised, by either click on a pile and wherever a screen of the meta raises one; heard as going where it is closed, by the back key or a press beside it. It shares the menu's two sounds.
- **A card shown large.** Each card that rises onto the stack is heard, the first and every one raised over it, wherever it is shown large from and whatever raises it: a right click on a card or on a name, the key that shows the selected card large. Each one taken down is heard, by a press on its scrim or the back key. One sound both ways, at one pitch but for the drift. A press that raises no card is heard as nothing.
- **A press that brings or takes away** city mode, the menu, a browse or a card shown large is heard as that alone: the button's own sound is left out, on the Menu button, a pile, the main menu's buttons that raise a window, the panel's Close, a Back button that takes the menu off the screen, and any other button that does one of these. A press that was heard as nothing and brings one is heard as what it brings.
- **Taken down on the way to something else: nothing**, and the press heard as the button it is. The menu's Main menu; a warning's press gone through, of war, of the launch, of an abandon, an import or a clear; End turn pressed in city mode; a change of screen taking the menu down; and the cards shown large and whatever else falls at once with what it stood over.
- **Unheard, as today:** a tutorial, a small card, a tooltip, what the infopanel shows of a selection. A deal's window minimized or brought back keeps the switch.
- The five files, prepared at the intake, copied into the store as they are and never encoded again, Kenney's licence file beside his two; the licence record's entry added and Freesound's rewritten as above, which gives Credits two makers more on its Freesound line and no new line.

Out: a deal's window rising, an event's as a reward's, the capstone's window and its landing, and an achievement reached, the windows' and the ledger's line's, with whether the press that raises one keeps its sound; the ending screen and war declared itself, the stingers' line's; a hover, a selection and a tutorial, turned down at the cut; a pair of its own for the menu, the button's click under a window's sound, city mode heard at the press ahead of its pan, a going of its own recording for city mode, each turned down on the page.

Reconcile, each chosen by the user (2026-12-17):

- The five go through the table and the door as they are: the same drift, the same setting, the same silence where the browser plays none.
- The menu's, the browse's and city mode's stand at the press's loudness, 0.6, a card shown large at the full of its file, picked by ear on the page.
- A deal's window minimized or brought back keeps the switch: it is no window coming or going.
- On the main menu a window raised on its own is a window coming, heard alone, and the back key or a Back on it a window going; the same Back is a press wherever it only steps back inside the menu.
- The war warning and the launch warning rise over the screen and are heard as the menu coming; the abandon, import and clear warnings rise inside the menu and stay steps.
- A card shown large is heard as a card wherever it is shown from: the hand, a browse, a deal's window, the capstone's, the ending screen, a screen of the meta.
- A civilization's browse on the launch screen is heard as a browse.
- Nothing is heard where nothing comes.
- A press that takes one down on the way to something else is heard as the button it is, so the going's sound always means a step back out and never rings on a commit.
- Credits gains no line: Kenney's third pack joins his line, the two makers Freesound's.

**Traps:**

- The five files stand prepared in `.playwright/window-sounds/prepared/`, under `freesound/` and `kenney-interface-sounds/`, Kenney's `License.txt` of that pack beside his two: Ogg Vorbis at quality 6, each measured after its preparation at a peak of -1.0 dBFS with no silence at its start, 6 to 17 KB a file, 56 KB together. `prepare.mjs` beside them makes them again from `C:\Users\daind\OneDrive\Bureau\Bought Assets\` (`Freesound\`, `Kenney Sounds\Interface Sounds\`), through the ffmpeg winget installed (`Gyan.FFmpeg`; a shell opened before the install does not have it on its path). `.playwright/` is not tracked: the files reach the repository only through the store. `kenney-interface-sounds/` is a new folder of the store.
- The store is a submodule at `public/assets/store/`, and its commit is pushed there before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line): a pointer ahead of the store's push is red on CI.
- The Credits window reads the `- **Credit:**` lines of the licence record in its order (`src/ui/credits.ts`): what stands before the first `: ` is the heading, a credit written exactly as another joins its line, and a line that holds a bracket or `://` outside a link to an https address throws. Kenney's new entry carries his sound effects' credit to the letter and so adds no line; Freesound's line changes. A Vitest file beside it and `e2e/credits.spec.ts` read the record and may hold the line as it stood.
- `src/ui/sounds.ts` is the one table and the one door (`playSound`).
- A click is heard through one place, `onClick` in `src/ui/pointer.ts`: it reads the sound of the thing pressed before the thing does what it does, and plays it after. A button that brings or takes away a window is one that must come out of it unheard as a button, and what it brings heard once; a Back button is going or a step by what stood when it was pressed, read before its press changes it. A right click, a click on the map, a key and a press on a scrim go through no sound today.
- The menu is one scene that never stops, `src/ui/menu-scene.ts`, and every window of it stands and falls through it: it knows which window rose while none stood, and its one way of taking everything down is shared by the step back off the screen, a warning gone through, a change of screen covering the screen and a screen rising. Only the first of the four is the menu going. The window a refused save raises stands on a scrim of its own beside it, raised by the save and by no press.
- A browse is not the kit it stands on. `standBrowser` in `src/ui/browse.ts` is the kit every thing on the scrim stands through, a deal's window, the capstone's, a tutorial, the ending screen and the meta's screens among them, and its raise and its close are theirs too: the sound belongs where a browse is raised and where a browse is closed, and nowhere a window of another kind rises or falls. On the chronicle the overlay holds what stands (`src/ui/overlay.ts`); the meta's screens stand theirs through `standBrowse`. A pile's browse may be raised while a deal's window stands minimized.
- The cards shown large are one stack on a scrim of its own, `standLarge` in `src/ui/stack.ts`: a card shown, a card named over it, the newest taken down, and all taken down at once with what stands beneath, which is the one that is heard as nothing. The newest card is named `inspection` and the ones under it `inspection-<n>`.
- City mode is turned from one place of `src/ui/chronicle-scene.ts` and its change played by `src/ui/city-mode-change.ts`: a turn in asks the map for a pan and starts the change at once where there is none, as the pan ends where there is one; a turn out stops a pan still running and carries every part from where it stands, which is nowhere when the change never started. End turn leaves city mode before it plays its command. A turn asked for with no city, or while a command plays out, turns nothing.
- City mode's change and a window's rise keep the wall clock's pace whatever the Animation speed, and a sound is never sped. The pitch's draw is the screen's own randomness, in `src/ui/`: it never touches the rules' seeded generator.
- From this line on every spec that raises the menu, browses a pile, shows a card large or turns city mode plays a sound, in headless Chromium, on CI's runners with no sound card. The suite asserts the console logs nothing: a console line this brings is red everywhere, the push's run is the proof, and a red one is reported, not retried.
- `e2e/sound.spec.ts` records the key handed to the game's sound manager (`recordSounds`, `soundsPlayed`) and holds exact lists. Its standing test of a press on a button raises Settings from the main menu and closes it by the back key, holding the press for the first and nothing for the second: both change with this line, and its title's "a key" with them. Every other standing list is read again, never loosened to a list that holds anything.
- A tutorial stands over a chronicle opened on a campaign that has not seen it and takes the press meant for the screen: a planted chronicle rides a campaign that has seen every tutorial (`tutoredCampaign`, `tutoredAs` in `e2e/chronicle-screen.ts`). City mode's coming is known to be missed by `cityModeChanged` now and then.
- `.playwright/window-sounds/zz-window-sounds.spec.ts`, untracked and on this machine alone, is the throwaway spec the intake filmed the five sequences with, each by real presses: city mode by its key and after a pan, the menu with a step into Credits and back, a pile's browse with two cards shown large over it, and three cards of the hand. It is a map of how each moment is reached and of the names met (`menu-button`, `menu-credits`, `credits-back`, `draw-pile`, `browse-card-<n>`, `city-mode-close`, `hand-<n>`; the menu's first window and Settings hold no Back), not a spec to copy: it plays a persona for a score of turns to find its chronicle and films under a held clock, which a test never does.
- The boot fetches and decodes every sound of the table before the game: five files and 56 KB more. The deliverable's rung measures the boot; nothing here is to defer them.

**Plan:**

1. The store: the five files into `freesound/` and the new `kenney-interface-sounds/`, Kenney's licence file with them, committed and pushed there. The licence record's entry added and Freesound's rewritten in the game's repository. Leaves Credits naming the makers, and nothing new heard.
2. The table gains the five sounds with their numbers. Leaves every sound decoded at the boot, and nothing new heard.
3. City mode heard as its change starts, coming and going. Leaves city mode heard, the panel's Close still heard as a press under it.
4. The menu, a browse and a card shown large heard as they come and go, and not where they are taken down on the way to something else. Leaves every window heard, a button's press still heard under the ones it brings.
5. The button's own sound left out wherever its press brings or takes one away. Leaves the line's rule whole.
6. `e2e/sound.spec.ts`, `docs/INTERFACE.md`, the board line deleted.

About 350 to 550 lines changed, most of them the spec's.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`, its standing test of a press read again and tests added, each on the game's content and by the real gestures:

- the Menu button is heard as the menu coming alone; a step into a window and its Back as two presses; the back key on the first window as the menu going; a press beside the first window as the menu going; and the back key on the bare chronicle screen as the menu coming;
- a window the main menu raises on its own is heard as the menu coming alone and the back key on it as the menu going;
- the menu's Main menu is heard as its press alone;
- a move that declares war is heard as the menu coming alone, its Back as the menu going alone, and the warning gone through as its press alone;
- a pile's press is heard as a browse coming alone; a right click on a card of it and one on a name of that card as a card shown large, twice; the back key three times as a card, a card, then the browse going;
- a right click on a card of the hand is heard as a card shown large and a press beside it as the same sound;
- the city key is heard as city mode coming and again as city mode going; the panel's Close as city mode going alone; End turn pressed in city mode as its press and no going; the city key with no city as nothing; and the city key with the city's border out of view as nothing before the pan ends, then as city mode coming.

Every key a test expects is read from the game's own table. A spec asserts no loudness, no pitch and no length. Where no helper of `e2e/` holds a chronicle for one of them, the implementer builds it through the rules as the helpers beside it do, and reports a case it could not reach rather than dropping it silently: city mode left while its pan still runs is one it may not reach. CI proves on the push every other spec, of which `credits.spec.ts`, `city-mode.spec.ts` and the specs that raise the menu, browse a pile or show a card large walk the changed path most directly.
