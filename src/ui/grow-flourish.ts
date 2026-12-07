import type { Group, Stage } from '../rules/stages';
import { CITY_FACTIONS, type CityFaction, cityRows, cityTileOf } from '../rules/state';
import { builtLightAt } from './built-flourish';
import { easedInOut, FLOURISH } from './flourish';
import { stampAt } from './row-flourish';
import { MAP_STAMP } from './war-declared-shape';

/**
 * How a city's badge swells as a population arrives: how many times its size it stands at its
 * largest, and how long it takes to get there and as long to come back, at the designed speed.
 */
export const GROW_SWELL = { to: 2, each: 130 } as const;

/** How long the badge's swell lasts, at the designed speed. */
export const SWELL_LENGTH = 2 * GROW_SWELL.each;

/** How long the food bar takes to drain by what a growth spends, at the designed speed. */
export const DRAIN = 260;

/** How long after one arrival's swell starts the next arrival to that city starts, at the designed speed. */
export const ARRIVALS_APART = 400;

/**
 * How large the badge stands against its own size that long into a swell that takes it to `to` of
 * it, at rest outside it.
 */
function swollenAt(elapsed: number, to: number): number {
  const out = elapsed / GROW_SWELL.each;
  return 1 + (to - 1) * easedInOut(out <= 1 ? out : 2 - out);
}

/** How large the badge stands against its own size that long into its swell, at rest outside it. */
export function swellAt(elapsed: number): number {
  return swollenAt(elapsed, GROW_SWELL.to);
}

/**
 * How large the badge stands against its own size that long into its dip as a population is taken,
 * the swell turned over, at rest outside it.
 */
export function dipAt(elapsed: number): number {
  return swollenAt(elapsed, 1 / GROW_SWELL.to);
}

/** How far the food bar has drained that long into its drain, between 0 and 1. */
export function drainedAt(elapsed: number): number {
  return easedInOut(elapsed / DRAIN);
}

/**
 * The city standing before a stage whose population the stage moves by `step`, and nothing for any
 * other stage: a settle's population is none.
 */
function movedBy(stage: Stage, step: 1 | -1): CityFaction | undefined {
  if (stage.kind !== 'change' || stage.name !== 'population') return undefined;
  const { before, chronicle } = stage;
  return CITY_FACTIONS.find((whose) => {
    const was = cityRows(before, whose)?.population;
    return (
      cityTileOf(before, whose) !== undefined &&
      was !== undefined &&
      cityRows(chronicle, whose)?.population === was + step
    );
  });
}

/** The city standing before a stage that the stage takes up by one population, and nothing for any other stage. */
export function arrivedIn(stage: Stage): CityFaction | undefined {
  return movedBy(stage, 1);
}

/**
 * The city standing before a stage that the stage takes down by one population, the stage held by
 * that group, and nothing for any other stage: the population a unit card turns into its unit, its
 * entering straight after it in the group, is none.
 */
export function takenFrom(stage: Stage, holder: Group | undefined): CityFaction | undefined {
  const stages = holder?.stages ?? [];
  const next = stages[stages.indexOf(stage) + 1];
  if (next?.kind === 'change' && next.name === 'enter') return undefined;
  return movedBy(stage, -1);
}

/**
 * How long the play-out holds from the dip of a population taken from the city of `whose` starting:
 * the flourish's length for its last; until the next taken from it starts where one follows anywhere
 * after in the group holding the stage; the dip's end otherwise.
 */
export function takenHold(whose: CityFaction, stage: Stage, holder: Group | undefined): number {
  if (cityRows(stage.chronicle, whose)?.population === 0) return FLOURISH.length;
  const stages = holder?.stages ?? [];
  const after = stages.slice(stages.indexOf(stage) + 1);
  return after.some((next) => takenFrom(next, holder) === whose) ? ARRIVALS_APART : SWELL_LENGTH;
}

/** Whether a stage held by that group is what a growth spends of the player's food. */
export function drainsFood(stage: Stage, holder: Group | undefined): boolean {
  return (
    holder?.name === 'grow' &&
    stage.kind === 'change' &&
    stage.name === 'stock' &&
    stage.chronicle.resources.food < stage.before.resources.food
  );
}

/**
 * How long the play-out holds from an arrival's swell starting, the arrival held by that group: until
 * the next arrival starts where one to that city follows it straight after, its swell's end otherwise.
 */
export function arrivalHold(stage: Stage, holder: Group | undefined): number {
  const whose = arrivedIn(stage);
  const stages = holder?.stages ?? [];
  const next = stages[stages.indexOf(stage) + 1];
  return whose !== undefined && next !== undefined && arrivedIn(next) === whose
    ? ARRIVALS_APART
    : SWELL_LENGTH;
}

/**
 * A city growing's flourish at a share of it, in tile widths: how large the badge stands, how strong
 * its light, and the ring and the flare round it as a stamp on the map opens them.
 */
export function growFlourishAt(progress: number): {
  readonly swell: number;
  readonly light: number;
} & ReturnType<typeof stampAt> {
  return {
    swell: swellAt(progress * FLOURISH.length),
    light: builtLightAt(progress),
    ...stampAt(progress, MAP_STAMP.sizes),
  };
}

/** A population taken's flourish at a share of it: how large the badge stands, and how strong its red. */
export function takenFlourishAt(progress: number): { readonly dip: number; readonly red: number } {
  return { dip: dipAt(progress * FLOURISH.length), red: builtLightAt(progress) };
}
