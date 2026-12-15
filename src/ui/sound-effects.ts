import { store, stored } from './storage';

/** How loud the sound effects are played, in hundredths of each one's own loudness. */
export const LOUDNESSES = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
] as const;

type Loudness = (typeof LOUDNESSES)[number];

/** Where the browser keeps the loudness, apart from what the Controls window's Default puts back. */
const SOUND_EFFECTS_ENTRY = 'age-of-deckbuilder.sound-effects';

/** The loudness kept: whatever is not one of the loudnesses stands at 50%. */
export function parseLoudness(stored: string | null): Loudness {
  return LOUDNESSES.find((loudness) => String(loudness) === stored) ?? 50;
}

export function serialiseLoudness(loudness: Loudness): string {
  return String(loudness);
}

/**
 * The loudness a place along a slider stands for, `share` of the way from its start to its end: the
 * nearest, 0% before the start and 100% past the end.
 */
export function loudnessAt(share: number): Loudness {
  const along = Math.min(1, Math.max(0, share));
  return LOUDNESSES[Math.round(along * (LOUDNESSES.length - 1))];
}

/** How loud the sound effects are played, read from the browser the first time it is asked for. */
let loudnessSet: Loudness | undefined;

export function soundEffectsLoudness(): Loudness {
  loudnessSet ??= parseLoudness(stored(SOUND_EFFECTS_ENTRY));
  return loudnessSet;
}

/** The loudness set and kept. */
export function setSoundEffectsLoudness(loudness: Loudness): void {
  loudnessSet = loudness;
  store(SOUND_EFFECTS_ENTRY, serialiseLoudness(loudness));
}
