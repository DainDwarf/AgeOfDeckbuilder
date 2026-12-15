# The interface's sounds

**Line:** **The interface's sounds** — a press on a button is heard, the press's sound or the switch's, every sound of the game going through one table whose loudness the Sound effects row of a Sound window of Settings sets and the browser keeps; `npm run check`, `npm test` and `npm run lint` pass, `e2e/sound.spec.ts` passes, and the pack has its entry in the licence record.

**Spec:** `docs/INTERFACE.md`, two sections.

_The menu_, first paragraph, the sentence on Settings becomes: "**Settings** is where everything the player sets lives, and lists **Controls**, **Graphics**, **Sound** and **Gameplay**."

_The menu_, a paragraph added after Graphics': "**Sound** lists **Sound effects**, a row reading how loud the sound effects are, 0%, 25%, 50%, 75% or 100%, a press moving it to the next and 100% back to 0%. At 0% no sound effect is heard. A change takes at once, the press that made it heard at the loudness it set, and the loudness is kept in the browser from one launch to the next; until the player first presses the row it reads 50%. **Back** closes the window as it does Controls."

_What is heard_, the first paragraph gains a last sentence: "Where the browser cannot play the game's sounds, the game is silent and plays on."

_What is heard_, a paragraph added: "**A press on a button is heard as the press is taken**, as a sound effect, whatever the button is drawn as: one sound where the press turns a thing on, off or to its next value and leaves the screen as it stands, another for every other press, each pitched a little off the last. A button that reacts to nothing is not heard, and neither is a key, whatever it does."

`docs/PHASER.md`, a section **Sound** added: what the pinned package does that a later sound line will meet, each fact read again in the source and cited by file and line. The Traps below name where each was read at the intake.

Player-facing entries, in `src/ui/text.ts`: `Sound`, the window's title and its entry in Settings; `Sound effects`, the row's name; the row's value, a number and `%`, as Interface size reads its own.

The licence record, `public/assets/LICENSES.md`, a section after Kenney's Smoke Particles:

```
## Kenney's UI Audio

- **What:** two sound effects in `kenney-ui-audio/`, Kenney's licence file beside them: `mouseclick1` and `switch4`.
- **From:** Kenney Vleugels, <https://kenney.nl/assets/ui-audio>, the pack its licence file names UI SFX Set, the Ogg files as released.
- **Licence:** CC0 1.0, <http://creativecommons.org/publicdomain/zero/1.0/>, as the pack's `License.txt` has it: "Credit (Kenney or www.kenney.nl) would be nice but is not mandatory." No credit is required; the Credits window gives one.
- **Credit:** Sound effects: Kenney, [kenney.nl](https://kenney.nl)
```

**Doc-impact:** `docs/INTERFACE.md` (_The menu_, _What is heard_), `docs/PHASER.md` (a Sound section). The licence record is `public/assets/LICENSES.md`.

**Scope:**

In:

- The two files, copied from `C:\Users\daind\OneDrive\Bureau\Bought Assets\Kenney Sounds\UI Audio\` (`Audio\mouseclick1.ogg`, `Audio\switch4.ogg`, `License.txt`) into `public/assets/kenney-ui-audio/`, in the repository itself, as Kenney's particle packs are.
- One table every sound of the game is played through: a sound's name, its file, its own loudness, and how far its pitch drifts. This line fills it with two sounds. The later sound lines add theirs to it and play through the same door; nothing else in the tree calls the sound manager to play.
- The two sounds and their numbers, the look's, in the code alone: the **press** is `mouseclick1` and the **switch** is `switch4`; each is heard at its table loudness times the Sound effects setting, linear; each play is pitched by a draw of its own, uniform, up to 300 cents either way. The table loudness of both is 0.6, the user's pick, so at the 50% the game opens on a press is heard at 0.3 of its file: a setting never opens at its loudest, which blasts on many a player's and streamer's setup.
- The Sound effects setting: 0%, 25%, 50%, 75%, 100%, 50% until the player first presses the row, kept in the browser as Animation speed is, under an entry of its own; whatever the browser holds that is none of the five reads as 50%. Controls' Default leaves it alone. The row is a stand-in the next line turns into a slider.
- The Sound window: Graphics' twin, its title, the one row, Back; Settings lists Controls, Graphics, Sound, Gameplay. A press on the row moves the setting, then is heard as the switch at the loudness it set, so the press that sets 0% is silent.
- The switch is heard on: every row of Graphics, Controls' Wheel zoom and Wheel scroll rows, the Sound effects row, the Icons, Faction signs and Hex grid buttons, the ledger's and the log's tabs, the deal window's Minimize.
- The press is heard on every other button: every other button made of the kit's pieces on every screen and window, the main menu's and the menu's, Back and a warning's buttons among them, the navbar's, the Menu button, End turn in each of its three standings, the count of units to act, city mode's Close and its claim button, Launch, the ending screen's button, a tutorial's Next and Got it, the collection screen's buttons; a slot of Controls; a link; a pile, on either click, since either opens its browse.
- A sound is heard where the click is taken, at the release, and never at the press going down: a press dragged off its button is silent.
- Silent: a button that reacts to nothing (greyed, the navbar's button of the standing screen, anything under a scrim); every key, the icons key, the next-unit key and the back key among them, and the key a listening slot takes; the hover, the selection; a card, an answer, a technology, a region, a civilization pile, a tile, a unit; a press on a scrim.
- Where the browser can play neither file, nothing is loaded, nothing is played and nothing throws. This is a state a player reaches (Safari before 18.4 plays no Ogg Vorbis), so the guard is the design's and stays; Chromium cannot prove it, and the report says so.

Out, each with its line on the board: a window coming and going (city mode's and the windows' sounds); Music's row and Mute in background (the early ages' music); the slider (the Sound window's sliders). Sound stops while the game's window is not in front, Phaser's default, left as it is.

The first press after a boot may or may not be heard, the browser unlocking sound on that very press: the user does not mind either way, it is no done-condition, and the report says which it is if the implementer happens to see.

Reconcile, each chosen by the user: the Sound window goes through the menu's windows as they are, and its row through the turned rows as they are; the setting is kept as Animation speed is; the press and the switch are told apart by the rule the spec states; a pile is heard on either click.

**Traps:**

- Phaser's sound, read in `node_modules/phaser/src/sound/` at the intake and to be read again: one manager for the game, `game.sound`, outliving every scene; `play(key, config)` adds a sound that destroys itself once it has played (`BaseSoundManager.js:329-333`); the config takes `volume` and `detune`, in cents (`typedefs/SoundConfig.js:8-10`); a key the cache does not hold throws (`webaudio/WebAudioSound.js:59`); the manager is locked until the browser's first gesture (`webaudio/WebAudioSoundManager.js:103`); it suspends on the game's blur while `pauseOnBlur` stands, its default (`BaseSoundManager.js:109`, `webaudio/WebAudioSoundManager.js:437-443`).
- The loader skips an audio file no address of which the device plays, and warns on the console (`node_modules/phaser/src/loader/filetypes/AudioFile.js:148-155`); what the device plays is `game.device.audio` (`src/device/Audio.js`). The suite asserts the console logs nothing, and Chromium plays Ogg, so no spec meets the warning; an older Safari would log it, which is accepted.
- Every spec of the suite presses buttons, so from this line on sound plays under all of them, in headless Chromium, on CI's runners with no sound card. Any console line this brings is red everywhere: the push's run is the proof, and a red one is reported, not retried.
- A kit button does not take its own click: `createChromeButton` (`src/ui/chrome.ts`) dresses the face and its callers hang the click on it through `onClick` (`src/ui/pointer.ts`); `createDrawnButton` takes no pointer at all, what holds it tells it; the piles are rounds, the rows, the slots and the links are wells (`createPressableWell`, `createLitWell`, `heldWellOn` in `src/ui/menu.ts`). Where the one door for a heard press stands is the implementer's, under the choke-point dogma: not a call at each site.
- A window of the menu is laid again at every step, its buttons destroyed and made again: nothing of a sound may hang on the button pressed.
- The pitch's draw is the screen's own randomness, in `src/ui/`: it never touches the rules' seeded generator.
- Animation speed scales the chronicle screen's tweens and nothing of the sound manager; a sound is never sped up with it.
- The Settings window gains a fourth entry and the Credits window a heading and a line: both grow, and the menu's windows scroll past the screen's height by themselves.
- `public/assets/LICENSES.md` is read by the Credits window in its own order, and by a Vitest file beside `src/ui/credits.ts`: the new section goes after Kenney's Smoke Particles.

**Plan:**

1. The two files and the licence file stand in `public/assets/kenney-ui-audio/`, the record has its section, and Credits reads the new heading.
2. The setting stands as a pure module beside Animation speed's, with its Vitest file: the five values, the next one, what a kept text reads as, 50% for anything else.
3. The table and its door stand, the two files loaded at the boot with the rest and skipped where the device plays none; nothing is heard yet.
4. The Sound window stands in Settings with its row, the texts keyed.
5. The presses are heard: the press and the switch, on the things Scope lists, silent on the rest.
6. `e2e/sound.spec.ts` and whatever helper in `e2e/` reads what the game played; the docs pages; the board line deleted.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof spec is `e2e/sound.spec.ts`, new, run alone (`npx playwright test e2e/sound.spec.ts -x`): on the game's content, a press on a button is heard as the press and a press on a row of Graphics as the switch; a greyed button, a key and a press dragged off its button are heard as nothing; the Sound effects row moves to its next value and is kept across a reload; at 0% a press is heard as nothing. How a spec reads what was played is a helper in `e2e/`, reading the game's own sound manager in the page; nothing under `src/` is kept, named or shaped for it, and a recorder that calls through is no mock. A spec asserts no loudness, no pitch and no length. CI proves on the push every other spec, all of which now play sound: `menu.spec.ts`, `graphics.spec.ts`, `controls.spec.ts`, `credits.spec.ts`, `main-menu.spec.ts`, `buttons.spec.ts`, `window.spec.ts`, `piles.spec.ts` and `browse.spec.ts` walk the changed path most directly.
