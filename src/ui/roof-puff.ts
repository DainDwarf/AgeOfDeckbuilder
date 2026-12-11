import type { ParticleAt } from './flourish';

/** How long a puff of a roof's smoke lives, in seconds. */
export const PUFF_LIFE = 4;

/** How long a roof waits between two puffs, in seconds. */
const GAP = 1 / 0.8;

/** How far a puff's birth strays from its turn's time either way, as a share of the gap. */
const STRAY = 0.175;

/** How long a roof smokes before its column stands whole, at the longest, in seconds. */
export const WHOLE_COLUMN = PUFF_LIFE + (1 + 2 * STRAY) * GAP;

/**
 * A puff a roof gave: when it was born on the smoke's clock, in seconds, how many the roof gave before
 * it, and its own draws: where it starts across the roof, its waver's phase, its size against the
 * others', and the way it is turned as it starts, in radians.
 */
export type Puff = {
  readonly born: number;
  readonly before: number;
  readonly across: number;
  readonly phase: number;
  readonly size: number;
  readonly turn: number;
};

/** The next puff a roof gives: the time of its turn and the time it is born. */
type Due = { readonly turn: number; readonly born: number };

/**
 * A roof's smoke: the puffs it gave still rising, how many it has given, and its next puff; none due
 * while it gives no smoke.
 */
export type RoofSmoke = {
  readonly puffs: readonly Puff[];
  readonly given: number;
  readonly due: Due | undefined;
};

/** A roof that has never smoked. */
export const UNLIT: RoofSmoke = { puffs: [], given: 0, due: undefined };

function dueAt(turn: number, random: () => number): Due {
  return { turn, born: turn + STRAY * GAP * (2 * random() - 1) };
}

function bornAt(born: number, given: number, random: () => number): Puff {
  return {
    born,
    before: given,
    across: 1.5 * (random() - 0.5),
    phase: random(),
    size: 0.8 + 0.4 * random(),
    turn: 2 * Math.PI * random(),
  };
}

/**
 * The roof's smoke gone on to `now`: while `since` names a time, a puff born at each turn, the first
 * turn falling on a beat of the roof's own after `since` where it gave no smoke; while it names none,
 * none born; and each puff gone once its life has passed.
 */
export function roofSmokedOn(
  smoke: RoofSmoke,
  now: number,
  since: number | undefined,
  random: () => number,
): RoofSmoke {
  const puffs = [...smoke.puffs];
  let { given, due } = smoke;
  if (since === undefined) due = undefined;
  else {
    due ??= dueAt(since + (STRAY + random()) * GAP, random);
    while (due.born <= now) {
      puffs.push(bornAt(due.born, given, random));
      given += 1;
      due = dueAt(due.turn + GAP, random);
    }
  }
  return { puffs: puffs.filter(({ born }) => now - born < PUFF_LIFE), given, due };
}

/** How far into its life a puff stands then, from 0 as it is born to 1 as it is gone. */
export function puffShare({ born }: Puff, now: number): number {
  return (now - born) / PUFF_LIFE;
}

/**
 * A puff at a share of its life, about its roof in the map's units: rising, slowing as it climbs,
 * drifting east and wavering, widening and turning; quickly in and thinning to nothing.
 */
export function roofPuffAt({ across, phase, size, turn }: Puff, share: number): ParticleAt {
  return {
    x: across + 8 * share ** 1.6 + 1.5 * share * Math.sin(2 * Math.PI * (1.3 * share + phase)),
    y: -30 * (1 - (1 - share) ** 1.6),
    width: (8 + 16 * Math.sqrt(share)) * size,
    strength: share < 0.15 ? (0.9 * share) / 0.15 : 0.9 * ((1 - share) / 0.85) ** 1.3,
    turn: turn + ((40 * Math.PI) / 180) * share,
  };
}
