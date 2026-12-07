import type { TileCoords } from '../rules/map';
import type { Change, Group, Stage } from '../rules/stages';
import { CITY_FACTIONS, type CityFaction, cityRows, cityTileOf } from '../rules/state';
import type { Faction } from '../rules/units';
import type { Point } from './border-loops';
import { builtLightAt } from './built-flourish';
import { bell, clampedShare, easedInOut, easedOut, FLOURISH, type ParticleAt } from './flourish';
import { LOOK } from './look';
import { stampAt } from './row-flourish';
import { MAP_STAMP } from './war-declared-shape';

/**
 * The colour a city growing is lit in, and a capture by that faction: the civilization's for the
 * player, the light tone of the neutral's a log line's ring wears, its border's own being too dark
 * to light anything, and the light war declared stamps with for the enemies.
 */
export function growColourOf(whose: Faction): number {
  switch (whose) {
    case 'player':
      return LOOK.civilization;
    case 'neutral':
      return LOOK.logRing.neutral;
    case 'enemy':
      return LOOK.warLight;
  }
}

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

/** The change landing a unit entering on its tile. */
type EnterChange = Change & { readonly tile: TileCoords };

/** The unit entering straight after a stage in the group holding it, and nothing where none does. */
function enteringAfter(stage: Stage, holder: Group | undefined): EnterChange | undefined {
  const stages = holder?.stages ?? [];
  const next = stages[stages.indexOf(stage) + 1];
  return next?.kind === 'change' && next.name === 'enter' ? next : undefined;
}

/**
 * The city standing before a stage that the stage takes down by one population, the stage held by
 * that group, and nothing for any other stage: the population a unit card turns into its unit is
 * none.
 */
export function takenFrom(stage: Stage, holder: Group | undefined): CityFaction | undefined {
  if (enteringAfter(stage, holder) !== undefined) return undefined;
  return movedBy(stage, -1);
}

/** A unit made of a population: the city it was taken from, and the unit's entering. */
export type UnitMade = { readonly whose: CityFaction; readonly entering: EnterChange };

/**
 * The unit a stage held by that group makes of a population, its entering straight after the stage
 * takes the city down by one; nothing for any other stage.
 */
export function unitMadeOf(stage: Stage, holder: Group | undefined): UnitMade | undefined {
  const entering = enteringAfter(stage, holder);
  const whose = entering === undefined ? undefined : movedBy(stage, -1);
  return entering === undefined || whose === undefined ? undefined : { whose, entering };
}

/**
 * A unit made of a population, at the designed speed: how long population's glyph takes to hop from
 * the badge to the unit's place, how long it stays there going into the unit, and how long the glint
 * over the unit plays.
 */
export const UNIT_MADE = { flight: 300, landing: 160, glint: 0.6 * FLOURISH.length } as const;

/**
 * Population's glyph that long into its hop from `from` to `to` at the designed speed: where it
 * stands, how large against a yield rise's glyph, and how strong; at nothing once it has gone into
 * the unit.
 */
export function glyphToUnitAt(
  elapsed: number,
  from: Point,
  to: Point,
): { readonly x: number; readonly y: number; readonly size: number; readonly strength: number } {
  const flown = clampedShare(elapsed / UNIT_MADE.flight);
  const along = easedInOut(flown);
  const high = Math.max(9, 0.3 * Math.hypot(to.x - from.x, to.y - from.y));
  const landed = clampedShare((elapsed - UNIT_MADE.flight) / UNIT_MADE.landing);
  return {
    x: from.x + (to.x - from.x) * along,
    y: from.y + (to.y - from.y) * along - high * Math.sin(Math.PI * along),
    size: (0.55 + 0.45 * easedOut(flown / 0.35)) * (1 - landed / 2),
    strength: Math.min(1, flown / 0.12) * (1 - landed),
  };
}

/**
 * The glint over a unit made of a population at a share of it, about the unit's middle, a tile `wide`
 * units across: the flare, then the star over it.
 */
export function unitMadeGlintAt(progress: number, wide: number): readonly [ParticleAt, ParticleAt] {
  const flash = bell(progress, 0.3);
  return [
    { x: 0, y: 0, width: 0.9 * flash * wide, strength: 0.5 * FLOURISH.strength * flash, turn: 0 },
    {
      x: 0,
      y: 0,
      width: (0.5 + 0.7 * flash) * wide,
      strength: Math.min(1, 1.2 * FLOURISH.strength * flash),
      turn: 0.8 * progress,
    },
  ];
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
