import { store, stored } from './storage';

/** How loud the sound effects are played, in hundredths of each one's own loudness. */
export const LOUDNESSES = [0, 25, 50, 75, 100] as const;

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

/** The loudness a press moves that one to, 100% going back to 0%. */
export function loudnessAfter(loudness: Loudness): Loudness {
  return LOUDNESSES[(LOUDNESSES.indexOf(loudness) + 1) % LOUDNESSES.length];
}

/** How loud the sound effects are played, read from the browser the first time it is asked for. */
let loudnessSet: Loudness | undefined;

export function soundEffectsLoudness(): Loudness {
  loudnessSet ??= parseLoudness(stored(SOUND_EFFECTS_ENTRY));
  return loudnessSet;
}

/** The loudness moved on and kept. */
export function pressSoundEffects(): void {
  loudnessSet = loudnessAfter(soundEffectsLoudness());
  store(SOUND_EFFECTS_ENTRY, serialiseLoudness(loudnessSet));
}
