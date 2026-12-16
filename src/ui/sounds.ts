import type Phaser from 'phaser';
import { assetAt } from './sheet';
import { loudnessOf } from './sound-settings';

/** A sound of the game, by its name. */
export type SoundName = 'press' | 'switch';

/**
 * Every sound of the game: its file, its own loudness as a share of the file's, and how far each play's
 * pitch strays from the file's at most, in cents either way.
 */
const SOUNDS: Readonly<
  Record<SoundName, { readonly file: string; readonly loudness: number; readonly drift: number }>
> = {
  press: { file: 'store/kenney-ui-audio/mouseclick1.ogg', loudness: 0.6, drift: 300 },
  switch: { file: 'store/kenney-ui-audio/switch4.ogg', loudness: 0.6, drift: 300 },
};

/** The sounds decoded, by name; one the browser cannot play is missing. */
export type SoundsDecoded = ReadonlyMap<SoundName, AudioBuffer>;

/** The rate the sounds are decoded at; a decoded sound plays in any context, at any rate. */
const DECODED_AT = 48000;

/**
 * Every sound's file fetched and decoded, never handed to the game, for `takeSounds` to hand it: a
 * file that cannot be fetched rejects, and one the browser cannot decode is missing.
 */
export async function decodedSounds(): Promise<SoundsDecoded> {
  const decoded = new Map<SoundName, AudioBuffer>();
  if (typeof OfflineAudioContext === 'undefined') return decoded;
  const decoder = new OfflineAudioContext({ length: 1, sampleRate: DECODED_AT });
  const names = Object.keys(SOUNDS) as SoundName[];
  await Promise.all(
    names.map(async (name) => {
      const { file } = SOUNDS[name];
      const response = await fetch(assetAt(file));
      if (!response.ok) throw new Error(`the sound ${file} could not be fetched`);
      const buffer = await decoder
        .decodeAudioData(await response.arrayBuffer())
        .catch(() => undefined);
      if (buffer !== undefined) decoded.set(name, buffer);
    }),
  );
  return decoded;
}

/** Every sound decoded held by the game under its name, for `playSound` to play. */
export function takeSounds(game: Phaser.Game, decoded: SoundsDecoded): void {
  for (const [name, buffer] of decoded) game.cache.audio.add(name, buffer);
}

/**
 * The sound played once at its own loudness times the Sound effects setting's, its pitch drawn afresh;
 * nothing where the setting stands at 0% or the browser could not decode the sound's file.
 */
export function playSound(game: Phaser.Game, name: SoundName): void {
  const setting = loudnessOf('sound-effects');
  // Phaser throws on a key its audio cache does not hold (docs/PHASER.md).
  if (setting === 0 || !game.cache.audio.exists(name)) return;
  const { loudness, drift } = SOUNDS[name];
  game.sound.play(name, {
    volume: (loudness * setting) / 100,
    detune: drift * (2 * Math.random() - 1),
  });
}
