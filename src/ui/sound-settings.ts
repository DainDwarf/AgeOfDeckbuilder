import { serialiseSwitch, store, stored, switchKept } from './storage';

/** What is heard that a slider sets the loudness of. */
export type Heard = 'music' | 'sound-effects';

/** A setting of the Sound window a press turns on or off. */
export type Switched = 'mute-in-background' | 'streamer-mode';

/** Every setting of the Sound window. */
export type SoundSetting = Heard | Switched;

/** How loud a kind of what is heard is played, in hundredths of each file's own loudness. */
export const LOUDNESSES = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
] as const;

type Loudness = (typeof LOUDNESSES)[number];

/** Where the browser keeps each setting, apart from what the Controls window's Default puts back. */
export const SOUND_ENTRIES: Record<SoundSetting, string> = {
  music: 'age-of-deckbuilder.music',
  'sound-effects': 'age-of-deckbuilder.sound-effects',
  'mute-in-background': 'age-of-deckbuilder.mute-in-background',
  'streamer-mode': 'age-of-deckbuilder.streamer-mode',
};

/** What a switched setting reads until the player first turns it. */
const UNTURNED: Record<Switched, boolean> = {
  'mute-in-background': true,
  'streamer-mode': false,
};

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

/** Whether the setting is on, as kept: what it reads until turned where nothing kept reads on or off. */
export function switchedOf(setting: Switched, kept: string | null): boolean {
  return switchKept(kept, UNTURNED[setting]);
}

/** Each setting as it stands, read from the browser the first time it is asked for. */
const loudnessesRead: Partial<Record<Heard, Loudness>> = {};
const switchesRead: Partial<Record<Switched, boolean>> = {};

/** Who hears a setting change. */
const hearers = new Set<(setting: SoundSetting) => void>();

function told(setting: SoundSetting): void {
  for (const hear of [...hearers]) hear(setting);
}

/** How loud that kind of what is heard is played. */
export function loudnessOf(heard: Heard): Loudness {
  loudnessesRead[heard] ??= parseLoudness(stored(SOUND_ENTRIES[heard]));
  return loudnessesRead[heard];
}

/** The loudness set and kept. */
export function setLoudness(heard: Heard, loudness: Loudness): void {
  loudnessesRead[heard] = loudness;
  store(SOUND_ENTRIES[heard], serialiseLoudness(loudness));
  told(heard);
}

/** Whether the setting is on. */
export function switchedOn(setting: Switched): boolean {
  switchesRead[setting] ??= switchedOf(setting, stored(SOUND_ENTRIES[setting]));
  return switchesRead[setting];
}

/** The setting turned to what it does not read, and kept. */
export function pressSwitched(setting: Switched): void {
  const on = !switchedOn(setting);
  switchesRead[setting] = on;
  store(SOUND_ENTRIES[setting], serialiseSwitch(on));
  told(setting);
}

/** `hear` told of every setting changed from now on. */
export function onSoundSetting(hear: (setting: SoundSetting) => void): void {
  hearers.add(hear);
}
