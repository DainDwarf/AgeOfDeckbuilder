import { expect, test } from 'vitest';
import { apply } from '../rules/chronicle';
import {
  besideTheNeutral,
  builtOn,
  CATALOGUE,
  CITY,
  cityOf,
  field,
  NEUTRAL_TILE,
  NO_GROWTH,
  onlyStocks,
  SHRINE,
} from '../rules/fixtures';
import { sameTile, type Terrain } from '../rules/map';
import { terrainKind } from '../rules/map-kinds';
import { RESOURCES } from '../rules/resources';
import { type Group, walked } from '../rules/stages';
import type { Chronicle } from '../rules/state';
import { climbedAfter, riseStrengthAt, yieldGapsIn, yieldRiseOf } from './yield-rise';

/** The income group ending the turn on the chronicle raises. */
function incomeGroup(chronicle: Chronicle): Group {
  for (const stage of walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))) {
    if (stage.kind === 'group' && stage.name === 'income') return stage;
  }
  throw new Error('ending the turn raises no income');
}

/** One resource to each point a tile of that terrain yields, in the resource bar's order. */
function owedOn(terrain: Terrain): string[] {
  const { yields } = terrainKind(CATALOGUE, terrain);
  return RESOURCES.flatMap((resource) =>
    Array.from({ length: yields[resource] ?? 0 }, () => resource),
  );
}

test('a tile’s yield taken into the player’s stock raises one glyph to each point it gave, in the resource bar’s order; the upkeep, which carries no tile, raises nothing', () => {
  const second = { q: 1, r: 0 };
  const city = cityOf(['urban', 'plain'], {
    ...NO_GROWTH,
    tiles: builtOn(field(1), SHRINE, [second]),
    resources: onlyStocks({ production: 9, culture: 9 }),
  });

  const income = incomeGroup(city).stages;

  expect(income.map(yieldRiseOf)).toEqual([
    { tile: CITY, owed: owedOn('urban') },
    { tile: second, owed: owedOn('plain') },
    undefined,
  ]);
  expect(owedOn('urban').length).toBeGreaterThan(1);
});

test('a tile yielding to the neutral’s city raises nothing, the player’s stock left as it was', () => {
  const income = incomeGroup(besideTheNeutral()).stages;
  const theirs = income.filter(
    (stage) =>
      stage.kind === 'change' &&
      stage.name === 'stock' &&
      stage.tile !== undefined &&
      sameTile(stage.tile, NEUTRAL_TILE),
  );

  expect(theirs).toHaveLength(1);
  expect(theirs.map(yieldRiseOf)).toEqual([undefined]);
});

test('a rise stands whole through six tenths of its length, then fades evenly to nothing', () => {
  expect(riseStrengthAt(0)).toBe(1);
  expect(riseStrengthAt(0.6)).toBe(1);
  expect(riseStrengthAt(0.8)).toBeCloseTo(0.5);
  expect(riseStrengthAt(1)).toBe(0);
});

test('the tiles of a climb are heard 200 cents apart from the sound’s own pitch up to the seventh, an octave over the first, and every tile after it at the seventh’s pitch', () => {
  const heard = Array.from({ length: 9 }, (_, before) => climbedAfter(before));

  expect(heard).toEqual([0, 200, 400, 600, 800, 1000, 1200, 1200, 1200]);
});

test('in an income of three tiles and an upkeep each tile holds a gap after it and the upkeep none; with no upkeep, the last tile holds none', () => {
  const tiles = ['urban', 'plain', 'plain'] as const;
  const shrine = { q: 2, r: 0 };
  const paying = incomeGroup(
    cityOf([...tiles], {
      ...NO_GROWTH,
      tiles: builtOn(field(2), SHRINE, [shrine]),
      resources: onlyStocks({ production: 9, culture: 9 }),
    }),
  );
  const free = incomeGroup(cityOf([...tiles], NO_GROWTH));

  const gaps = (income: Group): boolean[] => {
    const gapped = yieldGapsIn(income);
    return income.stages.map((stage) => gapped.has(stage));
  };

  expect(paying.stages.map((stage) => yieldRiseOf(stage) !== undefined)).toEqual([
    true,
    true,
    true,
    false,
  ]);
  expect(gaps(paying)).toEqual([true, true, true, false]);
  expect(gaps(free)).toEqual([true, true, false]);
});
