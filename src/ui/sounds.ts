import type Phaser from 'phaser';
import type { BootFetches } from './boot-fetches';
import { type Heard, loudnessOf } from './sound-settings';

/** A sound effect of the game, by its name. */
export type SoundEffectName =
  | 'press'
  | 'switch'
  | 'near-blow'
  | 'far-blow'
  | 'unit-killed'
  | 'capture'
  | 'building-stamp'
  | 'improvement-stamp'
  | 'settle-stamp'
  | 'tile-taken'
  | 'unit-entered'
  | 'population-arrived'
  | 'population-killed'
  | 'city-mode-coming'
  | 'city-mode-going'
  | 'window-coming'
  | 'window-going'
  | 'card-shown-large'
  | 'turn-banner-landed'
  | 'discard-pile-shuffled'
  | 'card-drawn'
  | 'tile-yielded'
  | 'deal-rising'
  | 'achievement-reached'
  | 'technology-learned'
  | 'copy-bought'
  | 'card-added'
  | 'card-removed';

/** A stinger of the game, by its name. */
export type StingerName =
  | 'early-ages-war-declared'
  | 'early-ages-settle-phase-ended'
  | 'early-ages-capstone-landed'
  | 'early-ages-victory'
  | 'early-ages-defeat';

/** A sound of the game, by its name. */
export type SoundName = SoundEffectName | StingerName;

/**
 * What the game holds of a sound: its takes, each a file the game holds under the file's own address,
 * and its own loudness as a share of the files'.
 */
type Sound = { readonly takes: readonly string[]; readonly loudness: number };

/**
 * Every sound of the game: a sound effect's `drift` is how far each play's pitch strays from the
 * file's at most, in cents either way, and a stinger's `end` where it ends for the music, in seconds
 * from its start, its file ringing on past it.
 */
export const SOUNDS: Readonly<
  Record<SoundEffectName, Sound & { readonly drift: number }> &
    Record<StingerName, Sound & { readonly end: number }>
> = {
  press: { takes: ['store/kenney-ui-audio/mouseclick1.ogg'], loudness: 0.6, drift: 300 },
  switch: { takes: ['store/kenney-ui-audio/switch4.ogg'], loudness: 0.6, drift: 300 },
  'near-blow': {
    takes: ['store/freesound/metallic-whoosh-240640.ogg'],
    loudness: 1,
    drift: 300,
  },
  'far-blow': { takes: ['store/freesound/bow-and-arrow-511490.ogg'], loudness: 1, drift: 300 },
  'unit-killed': { takes: ['store/freesound/death-grunt-416838.ogg'], loudness: 1, drift: 300 },
  capture: { takes: ['store/freesound/tom-roll-556196.ogg'], loudness: 1, drift: 300 },
  'building-stamp': {
    takes: ['store/freesound/concrete-smash-522099.ogg'],
    loudness: 1,
    drift: 300,
  },
  'improvement-stamp': { takes: ['store/freesound/shoveling-223352.ogg'], loudness: 1, drift: 300 },
  'settle-stamp': { takes: ['store/freesound/post-in-ground-179728.ogg'], loudness: 1, drift: 300 },
  'tile-taken': { takes: ['store/freesound/jacket-flap-494797.ogg'], loudness: 1, drift: 300 },
  'unit-entered': { takes: ['store/freesound/war-cry-521832.ogg'], loudness: 1, drift: 300 },
  'population-arrived': { takes: ['store/freesound/pop-439186.ogg'], loudness: 0.8, drift: 300 },
  'population-killed': {
    takes: ['store/freesound/pain-grunt-515624.ogg'],
    loudness: 1,
    drift: 300,
  },
  'city-mode-coming': { takes: ['store/freesound/air-burst-9257.ogg'], loudness: 0.6, drift: 300 },
  'city-mode-going': {
    takes: ['store/freesound/air-burst-low-9257.ogg'],
    loudness: 0.6,
    drift: 300,
  },
  'window-coming': {
    takes: ['store/kenney-interface-sounds/maximize_008.ogg'],
    loudness: 0.6,
    drift: 300,
  },
  'window-going': {
    takes: ['store/kenney-interface-sounds/minimize_008.ogg'],
    loudness: 0.6,
    drift: 300,
  },
  'card-shown-large': { takes: ['store/freesound/page-turn-484968.ogg'], loudness: 1, drift: 300 },
  'turn-banner-landed': { takes: ['store/freesound/whoosh-427823.ogg'], loudness: 1, drift: 300 },
  'discard-pile-shuffled': {
    takes: ['store/freesound/shuffle-19245.ogg'],
    loudness: 0.6,
    drift: 300,
  },
  'card-drawn': {
    takes: [
      'store/kenney-casino-audio/card-place-1.ogg',
      'store/kenney-casino-audio/card-place-2.ogg',
      'store/kenney-casino-audio/card-place-3.ogg',
      'store/kenney-casino-audio/card-place-4.ogg',
    ],
    loudness: 1,
    drift: 300,
  },
  'tile-yielded': { takes: ['store/freesound/crunch-348112.ogg'], loudness: 1, drift: 300 },
  'deal-rising': { takes: ['store/freesound/rattle-475827.ogg'], loudness: 1, drift: 300 },
  'achievement-reached': {
    takes: ['store/freesound/din-ding-159158.ogg'],
    loudness: 1,
    drift: 300,
  },
  'technology-learned': { takes: ['store/freesound/hint-320181.ogg'], loudness: 1, drift: 300 },
  'copy-bought': { takes: ['store/freesound/coins-512216.ogg'], loudness: 1, drift: 300 },
  'card-added': { takes: ['store/kenney-casino-audio/card-slide-6.ogg'], loudness: 1, drift: 300 },
  'card-removed': {
    takes: ['store/kenney-casino-audio/card-slide-5.ogg'],
    loudness: 1,
    drift: 300,
  },
  'early-ages-war-declared': {
    takes: ['store/freesound/bass-drum-213321.ogg'],
    loudness: 0.75,
    end: 2.164,
  },
  'early-ages-settle-phase-ended': {
    takes: ['store/freesound/native-flute-figure-85794.ogg'],
    loudness: 1,
    end: 2.631,
  },
  'early-ages-capstone-landed': {
    takes: ['store/freesound/didgeridoo-398272.ogg'],
    loudness: 0.75,
    end: 3.693,
  },
  'early-ages-victory': { takes: ['store/primeval/success-theme.ogg'], loudness: 1, end: 4.753 },
  'early-ages-defeat': { takes: ['store/primeval/defeat-theme.ogg'], loudness: 1, end: 7.852 },
};

/** Every take of every sound. */
export const SOUND_TAKES: readonly string[] = Object.values(SOUNDS).flatMap(({ takes }) => takes);

/** The takes decoded, by file; one the browser cannot play is missing. */
export type SoundsDecoded = ReadonlyMap<string, AudioBuffer>;

/** The rate the sounds are decoded at; a decoded sound plays in any context, at any rate. */
const DECODED_AT = 48000;

/**
 * Every take of every sound fetched by the boot and decoded, never handed to the game, for
 * `takeSounds` to hand it: a file that cannot be fetched rejects, and one the browser cannot decode is
 * missing.
 */
export async function decodedSounds(fetches: BootFetches): Promise<SoundsDecoded> {
  const decoded = new Map<string, AudioBuffer>();
  if (typeof OfflineAudioContext === 'undefined') return decoded;
  const decoder = new OfflineAudioContext({ length: 1, sampleRate: DECODED_AT });
  await Promise.all(
    SOUND_TAKES.map(async (file) => {
      const fetched = await fetches.body(file);
      if (fetched === undefined) throw new Error(`the sound ${file} could not be fetched`);
      const buffer = await decoder
        .decodeAudioData(await fetched.arrayBuffer())
        .catch(() => undefined);
      if (buffer !== undefined) decoded.set(file, buffer);
    }),
  );
  return decoded;
}

/** Every take decoded held by the game under its file, for `takeDue` to answer. */
export function takeSounds(game: Phaser.Game, decoded: SoundsDecoded): void {
  for (const [file, buffer] of decoded) game.cache.audio.add(file, buffer);
}

/** A pitch for the sound effect drawn afresh inside its drift, in cents off its files'. */
export function pitchDrawn(name: SoundEffectName): number {
  return SOUNDS[name].drift * (2 * Math.random() - 1);
}

/** Whether the player has pressed anything since the page loaded. */
let pressedOnce = false;

/** The player's first press heard from now on, which `takeDue` answers nothing before. */
export function hearFirstPress(): void {
  const pressed = (event: Event): void => {
    // Escape by its name too: a question Playwright asks the page turns `hasBeenActive` true
    // (docs/PHASER.md).
    if (event instanceof KeyboardEvent && event.key === 'Escape') return;
    if (navigator.userActivation.hasBeenActive) pressedOnce = true;
  };
  // Captured, ahead of Phaser's own listeners: what this very press brings is heard.
  for (const press of ['mousedown', 'touchend', 'keydown']) {
    window.addEventListener(press, pressed, true);
  }
}

/**
 * One of the sound's takes, to be started at once, the sound of the press still waiting played ahead
 * of it; nothing before the player's first press, with the loudness it is heard at on 0%, or for a
 * take the browser could not decode.
 */
export function takeDue(game: Phaser.Game, name: SoundName, heard: Heard): string | undefined {
  playWaiting();
  const { takes } = SOUNDS[name];
  const take = takes[Math.floor(Math.random() * takes.length)];
  // Phaser throws on a key its audio cache does not hold (docs/PHASER.md).
  const heardNow = pressedOnce && loudnessOf(heard) > 0 && game.cache.audio.exists(take);
  return heardNow ? take : undefined;
}

/** The sound effect played once where it is due, at the pitch handed or else one drawn for it. */
export function playSound(
  game: Phaser.Game,
  name: SoundEffectName,
  pitch = pitchDrawn(name),
): void {
  const take = takeDue(game, name, 'sound-effects');
  if (take === undefined) return;
  const volume = (SOUNDS[name].loudness * loudnessOf('sound-effects')) / 100;
  game.sound.play(take, { volume, detune: pitch });
}

/** The sound of the press taken, waiting for the instant of the press to be over. */
let waiting: { readonly game: Phaser.Game; readonly sound: SoundEffectName } | undefined;

/** The sound of the press still waiting played, and nothing where none waits. */
function playWaiting(): void {
  const press = waiting;
  waiting = undefined;
  if (press !== undefined) playSound(press.game, press.sound);
}

/**
 * Runs what the press does, its sound played ahead of the first sound that brings in the same instant,
 * or else as the instant is over, unless `playInPlaceOfPress` is called before it is.
 */
export function pressHeardAs(
  game: Phaser.Game,
  sound: SoundEffectName | undefined,
  act: () => void,
): void {
  playWaiting();
  waiting = sound === undefined ? undefined : { game, sound };
  act();
  // A task and no microtask: a play-out nothing moves in goes through microtasks alone to the deal it
  // raises, which is heard in place of the press.
  window.setTimeout(playWaiting);
}

/**
 * The sound of what comes or goes played, none where it is heard as nothing, in place of the sound of
 * the press that brings it or takes it away, where a press does.
 */
export function playInPlaceOfPress(game: Phaser.Game, name: SoundEffectName | undefined): void {
  waiting = undefined;
  if (name !== undefined) playSound(game, name);
}
