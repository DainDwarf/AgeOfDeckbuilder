# The Sound window's sliders

**Line:** The Sound window's sliders — the Sound window's Sound effects row is a slider of the kit's, dragged, setting the loudness by steps of 5% and heard once as it is let go; `e2e/sound.spec.ts` proves it. Doc-impact: `docs/INTERFACE.md`, `docs/PRESSES.md`, `docs/LOOK.md`.

**Spec:** the mockup the user approved whole, "All as starred is good", is https://claude.ai/artifact/5yK2s5zrMxbfQ14Q2kgKis, its source in `.playwright/sound-sliders/`; its picks, `form=kit; fill=gold; number=right; step=5; lands=down; heardLetGo=on; heardSteps=off; sound=switch; lit=on; length=200; thick=8; handle=22; strength=80`. The pages, each sentence written out:

- `docs/INTERFACE.md` _The menu_, the Sound paragraph, replaced whole: "**Sound** lists **Sound effects**, a row whose slider sets how loud the sound effects are, from 0% to 100% by steps of 5%, the row reading the loudness at its right end. The handle is dragged along its track, and a press anywhere on the slider brings the handle under the pointer as it lands ([`PRESSES.md`](PRESSES.md)). At 0% no sound effect is heard. A change takes at once, at each step the handle passes, and the loudness is kept in the browser from one launch to the next; until the player first moves the slider it reads 50%. **Back** closes the window as it does Controls."
- `docs/INTERFACE.md` _What is heard_, after the sentence on a button that reacts to nothing: "A slider is heard once as it is let go, as a thing turned is, at the loudness it then stands on, wherever the pointer is by then and whether or not its handle moved; a window closed under a slider still held is heard as nothing."
- `docs/PRESSES.md` _The presses_, the paragraph "The screen reacts to a press as it is let go or as its drag starts, never as it lands": "Two things react to a press as it lands" becomes "Three things react to a press as it lands", and the list gains, after the button's pressed look: "and a slider's handle comes under the pointer, followed from there with no travel waited for".
- `docs/PRESSES.md`, the closed hand's list gains "a slider's handle", and the open hand's list gains "a slider".
- `docs/PRESSES.md`, the paragraph "A thing dragged follows the pointer until its press is let go", after the sentence on the card lifted out of the hand: "A slider's handle follows the pointer along its track alone, stopping at the track's ends however far past them the pointer goes, and let go it stands where it was dragged: it has no home to come back to."
- `docs/LOOK.md` _The chrome_, a new paragraph after **A well**: "**A slider** is the kit's: a thin dark track with a round silver handle on it, the handle never passing the track's ends. The track is filled in gold from its start to the handle's middle, a flat fill of the game's inside the track's rim, the kit painting no gold one. Under the pointer, and for as long as it is held, the handle is lighter as a pile's round is. In a window of the menu a slider stands where a row's well does, its row's reading at the row's right end, in a well's type, on the charcoal."

No player-facing sentence is added: the row's word and its `{loudness}%` reading are the entries that stand.

**Doc-impact:** `docs/INTERFACE.md`, `docs/PRESSES.md`, `docs/LOOK.md`.

**Scope:** In: the Sound effects row alone. Out: Music's row and Mute in background, the music line's; Graphics' rows, which stay wells a press steps; the wheel and the keys, which move no slider; any new sound.

Decided here:

- The stepping press goes whole, and the wrap from 100% to 0% with it: nothing steps any more.
- 21 loudnesses, 0% to 100% by 5. A loudness kept by today's build is one of them and opens as kept; anything else kept reads 50%, as today.
- A press anywhere on the slider, on its track as on its handle, takes as it lands. On the handle the handle keeps the place under the pointer it was taken by; on the track the handle's middle comes under the pointer. No travel is waited for: the drag slack does not apply.
- While held the handle follows the pointer's place along the track wherever the pointer goes on the screen, off the row and past the track's ends, where it stands at 0% or 100%.
- The loudness takes, and is kept in the browser, at each step the handle passes, never at let go alone.
- Heard once at let go, as the switch's sound, at the loudness then standing, wherever the pointer is by then, on the canvas or off it, and whether or not the handle moved; at 0% that is nothing. Nothing is heard as the press lands or at a step passed.
- The window closed by the back key under a held slider leaves the loudness where it was dragged and is heard as nothing.
- A second button pressed while the slider is held leaves the hold standing, as `docs/PRESSES.md` says of any hold; a right click on the slider alone does nothing.
- The handle is lighter under the pointer and through the hold.

The reconcile, each chosen by the user ("go"):

- Lighter under the pointer: through the standing one, the round veil a pile's round wears, at the look's own strength.
- Heard at let go wherever the pointer is, against a press dragged off its button heard as nothing: they stay apart, the slider's drag being the act.
- A city's bar and the slider's fill: they stay apart. The fill's gold is an entry of its own in the look, named for its meaning, at the gold's value, `0xd9a441`.
- A browse's scrollbar and the slider: they stay apart.
- The row's label and its reading: through the standing ones, the label where a Graphics row's stands and in its type, the reading in a well's type and through the entry that stands, right-aligned at the row's right end.
- The kept loudness: through the standing entry of the browser, its set of loudnesses widened.
- The hands: through the standing ones, the open hand over the slider and the closed hand from the landing until the left button is held no more.

The look's measures, in units, as the page drew them: the track 200 long and 8 thick, its right end standing left of the row's right end by the width of `100%` in the reading's type plus 10; the handle's disc 22 across, its middle travelling from half a handle inside the track's left end to half a handle inside its right end; the fill at 0.8 strength, inside the track by a fifth of its thickness on each side, from the track's start to the handle's middle, none at 0%; what a press lands on, the track's length and 4 more at each end, the row's height.

**Traps:**

- The kit's `slider_track.png` and `slider_handle.png` are not in the store: they sit in `C:\Users\daind\OneDrive\Bureau\Bought Assets\DRStudios\uiforge-metal-ui-kit\png\2x\`. The store is a submodule, and its commit is pushed before the pointer moves on `main` (`DOGMAS.md` _Stack_, the licence record's line). The kit's entry in `public/assets/LICENSES.md` covers them as it stands.
- The track's file is 680 by 48, the track opaque from 10 to 669 across and 10 to 37 down, its ends rounded; the handle's is 104 by 104, its disc opaque from 9 to 94. Each is fitted by its own piece inside its shadow, as every piece of the kit is.
- The `chrome` sheet throws where it has no room left for a file (`src/ui/sheet.ts`).
- `docs/PHASER.md` _Press, drag and release_: Phaser's drag starts on the primary button alone, past its threshold, and ends at any button's release, so a hold that takes as it lands and outlives a second button's click reads the scene's own presses and moves; a release off the canvas and a lost focus are handed by what `src/ui/pointer.ts` already holds for them. _The pointer across scenes_ and _What the pointer is over_ for the menu's scene standing over a screen.
- The slider is heard by its own let-go: a sound also declared on what it reacts as (`Pointing.sound`) would be heard twice wherever the let-go is a click.
- The menu's scene never shuts down: whatever the row hangs on the scene's input goes when the row goes, as the Fullscreen row's listeners do.
- A window of the menu stands about the middle of the screen through its root's place, moved at every change of window: the pointer is read in the row's own space.
- A game object is made once and changed in place (`DOGMAS.md` _Stack_): the handle, the fill, the veil and the reading move through their setters as the loudness changes.
- `e2e/sound.spec.ts` and `src/ui/sound-effects.test.ts` hold the stepping rule this line takes away, `loudnessAfter` among their imports: those assertions go with the rule, which is this line's settled design and no weakening.
- `docs/PHASER.md` _Under a Playwright spec_: a mouse step costs 115 to 230 ms under SwiftShader, so the spec's drag is a few steps; a spec rests before it presses what just rose.

**Plan:**

1. The store: the kit's two files in beside its others, committed and pushed there. Leaves the game unchanged.
2. The loudness's rule, pure, in `src/ui/sound-effects.ts` with its Vitest file: the 21 loudnesses, the kept one read and written, the loudness a place along the track stands for, and the loudness set and kept; the stepping gone. Leaves the row still to be drawn.
3. The kit's two pieces on the `chrome` sheet (`src/ui/chrome-kit.ts`), the slider as a thing of the chrome beside the wells (`src/ui/chrome.ts`), the fill's entry in `src/ui/look.ts`. Leaves a slider any window can stand.
4. The Sound effects row as that slider in `src/ui/menu.ts`: the handle, the fill and the reading following the loudness, the hands, the veil, the sound at let go. Leaves the window as the page drew it.
5. `e2e/sound.spec.ts`, its second test rewritten on the slider, and the three pages.

**Verify:** `npm run check`, `npm test`, `npm run lint`. The proof is `npx playwright test e2e/sound.spec.ts -x`: Sound lists the Sound effects row reading 50% until its slider is moved; a press on the track reads the loudness of that place before it is let go, nothing heard yet, and let go it is heard once as the switch; dragged past the track's start it reads 0% and is heard as nothing; a reload opens on the loudness kept. Every loudness the spec expects is read from the rule in `src/ui/sound-effects.ts`, never a literal. CI proves `e2e/tutorial.spec.ts`, which walks Settings' list, and the rest of the suite.
