import type { StingerName } from './sounds';

/** A moment a chronicle's stinger marks. */
export type StingerMoment =
  | 'war-declared'
  | 'settle-phase-ended'
  | 'capstone-landed'
  | 'victory'
  | 'defeat';

/** The stingers of an age, one to each moment. */
type Stingers = Readonly<Record<StingerMoment, StingerName>>;

const EARLY_AGES: Stingers = {
  'war-declared': 'early-ages-war-declared',
  'settle-phase-ended': 'early-ages-settle-phase-ended',
  'capstone-landed': 'early-ages-capstone-landed',
  victory: 'early-ages-victory',
  defeat: 'early-ages-defeat',
};

/** Each age's stingers, by the age's id. */
export const STINGERS: Readonly<Record<string, Stingers>> = {
  nomadic: EARLY_AGES,
  stone: EARLY_AGES,
};

/** The stinger that marks the moment in the age, and none where the table names no stingers for it. */
export function stingerOf(age: string, moment: StingerMoment): StingerName | undefined {
  return STINGERS[age]?.[moment];
}

/** A share of its own loudness the music stands at, `at` seconds after a stinger's moment. */
export type LoweredAt = { readonly at: number; readonly to: number };

/**
 * How long the music takes to fall under a stinger, how long before the stinger's end it starts back,
 * and how long it takes to come back whole, in seconds.
 */
const FALLS = 0.3;
const BACK_AHEAD = 0.5;
const BACK = 1.5;

/**
 * The points the music goes straight between, from wherever it stood, at a moment whose stinger ends
 * `end` seconds after it starts, or is not heard where no `end` is given; nothing where it stays as
 * it was.
 */
export function loweredUnder(
  moment: StingerMoment,
  end: number | undefined,
): readonly LoweredAt[] | undefined {
  const fallen = { at: FALLS, to: 0 };
  switch (moment) {
    case 'war-declared':
    case 'settle-phase-ended':
    case 'capstone-landed': {
      if (end === undefined) return undefined;
      const startsBack = end - BACK_AHEAD;
      return [fallen, { at: startsBack, to: 0 }, { at: startsBack + BACK, to: 1 }];
    }
    case 'victory':
    case 'defeat':
      return [fallen];
  }
}
