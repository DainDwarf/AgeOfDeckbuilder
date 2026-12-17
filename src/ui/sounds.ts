import type Phaser from 'phaser';
import { assetAt } from './sheet';
import { loudnessOf } from './sound-settings';

/** A sound of the game, by its name. */
export type SoundName =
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
  | 'tile-yielded';

/**
 * Every sound of the game: its takes, each a file the game holds under the file's own address, its
 * own loudness as a share of the files', and how far each play's pitch strays from the file's at most,
 * in cents either way.
 */
export const SOUNDS: Readonly<
  Record<
    SoundName,
    { readonly takes: readonly string[]; readonly loudness: number; readonly drift: number }
  >
> = {
  press: { takes: ['store/kenney-ui-audio/mouseclick1.ogg'], loudness: 0.6, drift: 300 },
  switch: { takes: ['store/kenney-ui-audio/switch4.ogg'], loudness: 0.6, drift: 300 },
  'near-blow': {
    takes: ['store/kenney-rpg-audio/knifeSlice.ogg', 'store/kenney-rpg-audio/knifeSlice2.ogg'],
    loudness: 1,
    drift: 300,
  },
  'far-blow': { takes: ['store/freesound/whoosh-427823.ogg'], loudness: 1, drift: 300 },
  'unit-killed': { takes: ['store/freesound/male-death-345456.ogg'], loudness: 1, drift: 300 },
  capture: { takes: ['store/freesound/tom-roll-556196.ogg'], loudness: 1, drift: 300 },
  'building-stamp': {
    takes: ['store/freesound/wood-on-concrete-194693.ogg'],
    loudness: 1,
    drift: 300,
  },
  'improvement-stamp': { takes: ['store/freesound/shovel-560957.ogg'], loudness: 1, drift: 300 },
  'settle-stamp': { takes: ['store/freesound/post-in-ground-179728.ogg'], loudness: 1, drift: 300 },
  'tile-taken': { takes: ['store/freesound/jacket-flap-494797.ogg'], loudness: 1, drift: 300 },
  'unit-entered': { takes: ['store/freesound/war-cry-521832.ogg'], loudness: 1, drift: 300 },
  'population-arrived': {
    takes: ['store/kenney-rpg-audio/dropLeather.ogg'],
    loudness: 1,
    drift: 300,
  },
  'population-killed': {
    takes: ['store/freesound/backpack-drop-584441.ogg'],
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
};

/** The takes decoded, by file; one the browser cannot play is missing. */
export type SoundsDecoded = ReadonlyMap<string, AudioBuffer>;

/** The rate the sounds are decoded at; a decoded sound plays in any context, at any rate. */
const DECODED_AT = 48000;

/**
 * Every take of every sound fetched and decoded, a file several sounds share once, never handed to
 * the game, for `takeSounds` to hand it: a file that cannot be fetched rejects, and one the browser
 * cannot decode is missing.
 */
export async function decodedSounds(): Promise<SoundsDecoded> {
  const decoded = new Map<string, AudioBuffer>();
  if (typeof OfflineAudioContext === 'undefined') return decoded;
  const decoder = new OfflineAudioContext({ length: 1, sampleRate: DECODED_AT });
  const files = new Set(Object.values(SOUNDS).flatMap(({ takes }) => takes));
  await Promise.all(
    [...files].map(async (file) => {
      const response = await fetch(assetAt(file));
      if (!response.ok) throw new Error(`the sound ${file} could not be fetched`);
      const buffer = await decoder
        .decodeAudioData(await response.arrayBuffer())
        .catch(() => undefined);
      if (buffer !== undefined) decoded.set(file, buffer);
    }),
  );
  return decoded;
}

/** Every take decoded held by the game under its file, for `playSound` to play. */
export function takeSounds(game: Phaser.Game, decoded: SoundsDecoded): void {
  for (const [file, buffer] of decoded) game.cache.audio.add(file, buffer);
}

/** A pitch for the sound drawn afresh inside its drift, in cents off its files'. */
export function pitchDrawn(name: SoundName): number {
  return SOUNDS[name].drift * (2 * Math.random() - 1);
}

/**
 * The sound played once at its own loudness times the Sound effects setting's, one of its takes drawn
 * afresh, at the pitch handed or else one drawn for it; nothing where the setting stands at 0% or the
 * browser could not decode the take drawn.
 */
export function playSound(game: Phaser.Game, name: SoundName, pitch = pitchDrawn(name)): void {
  const setting = loudnessOf('sound-effects');
  const { takes, loudness } = SOUNDS[name];
  const take = takes[Math.floor(Math.random() * takes.length)];
  // Phaser throws on a key its audio cache does not hold (docs/PHASER.md).
  if (setting === 0 || !game.cache.audio.exists(take)) return;
  game.sound.play(take, { volume: (loudness * setting) / 100, detune: pitch });
}

/** Whether something has been heard in place of the press being taken. */
let replaced = false;

/** Runs what the press does, then plays its sound, unless `playInPlaceOfPress` was called meanwhile. */
export function pressHeardAs(
  game: Phaser.Game,
  sound: SoundName | undefined,
  act: () => void,
): void {
  replaced = false;
  act();
  if (sound !== undefined && !replaced) playSound(game, sound);
}

/**
 * The sound of what comes or goes played, none where it is heard as nothing, in place of the sound of
 * the press that brings it or takes it away, where a press does.
 */
export function playInPlaceOfPress(game: Phaser.Game, name: SoundName | undefined): void {
  replaced = true;
  if (name !== undefined) playSound(game, name);
}
