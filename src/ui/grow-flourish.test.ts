import { expect, test } from 'vitest';
import { apply } from '../rules/chronicle';
import { arrived, growthThreshold, populationTaken } from '../rules/city';
import {
  aimedAt,
  besideTheNeutral,
  CATALOGUE,
  CITY,
  cityOf,
  onlyStocks,
  opening,
  plains,
} from '../rules/fixtures';
import { followed, type Group, grouped, type Stage, walked } from '../rules/stages';
import type { Chronicle } from '../rules/state';
import { builtLightAt } from './built-flourish';
import { FLOURISH } from './flourish';
import {
  ARRIVALS_APART,
  arrivalHold,
  arrivedIn,
  DRAIN,
  drainedAt,
  drainsFood,
  GROW_SWELL,
  growFlourishAt,
  SWELL_LENGTH,
  swellAt,
} from './grow-flourish';
import { stampAt } from './row-flourish';
import { MAP_STAMP } from './war-declared-shape';

/** The first group of that name the walk of the stages meets. */
function groupNamed(stages: readonly Stage[], name: Group['name']): Group {
  for (const stage of walked(stages)) {
    if (stage.kind === 'group' && stage.name === name) return stage;
  }
  throw new Error(`no ${name} group is staged`);
}

/** The stages ending the turn on the chronicle raises. */
function endOfTurn(chronicle: Chronicle): readonly Stage[] {
  return apply(CATALOGUE, chronicle, { type: 'end-turn' });
}

test('as both cities grow at the end of turn, what the player’s growth spends drains the food bar, the neutral’s and the income’s stocks draining nothing, and each population arriving is an arrival in its own city', () => {
  const opened = besideTheNeutral();
  const growing = {
    ...opened,
    resources: { ...opened.resources, food: growthThreshold(opened, 'player') },
  };
  const stages = endOfTurn(growing);
  const grow = groupNamed(stages, 'grow');
  const income = groupNamed(stages, 'income');

  expect(grow.stages.map((stage) => drainsFood(stage, grow))).toEqual([true, false, false, false]);
  expect(grow.stages.map(arrivedIn)).toEqual([undefined, 'player', undefined, 'neutral']);
  expect(income.stages.some((stage) => drainsFood(stage, income))).toBe(false);
});

test('an arrival followed straight after by another to the same city holds the play-out until that one starts, the last its swell’s length, and one followed by an arrival in the other city its swell’s length', () => {
  const opened = besideTheNeutral();
  const [ours] = grouped(
    { name: 'answer' },
    followed(arrived(opened, 'player'), (left) => arrived(left, 'player')),
  ).stages;
  const [both] = grouped(
    { name: 'answer' },
    followed(arrived(opened, 'player'), (left) => arrived(left, 'neutral')),
  ).stages;

  expect(ours.stages.map((stage) => arrivalHold(stage, ours))).toEqual([
    ARRIVALS_APART,
    SWELL_LENGTH,
  ]);
  expect(both.stages.map(arrivedIn)).toEqual(['player', 'neutral']);
  expect(both.stages.map((stage) => arrivalHold(stage, both))).toEqual([
    SWELL_LENGTH,
    SWELL_LENGTH,
  ]);
  expect(ARRIVALS_APART).toBeGreaterThan(SWELL_LENGTH);
});

test('a population taken is no arrival', () => {
  const city = cityOf(['urban', 'plain'], { resources: onlyStocks({}) });
  const taken = populationTaken(city, 'player').stages.at(-1);
  if (taken === undefined) throw new Error('the city has no population to take');

  expect(taken.name).toBe('population');
  expect(arrivedIn(taken)).toBeUndefined();
});

test('a population raised where no city stands yet, as a settle raises its own, is no arrival', () => {
  const launch = opening(plains(3));
  const settling = [...walked(apply(CATALOGUE, launch, aimedAt(launch, CITY)))].filter(
    (stage) => stage.kind === 'change' && stage.name === 'population',
  );
  const [one] = arrived(launch, 'player').stages;

  expect(settling.map(arrivedIn)).toEqual([undefined]);
  expect(one.chronicle.population).toBe(launch.population + 1);
  expect(arrivedIn(one)).toBeUndefined();
});

test('the badge swells to twice its size by 130 ms, eased in and out, and is back at rest by 260 ms', () => {
  expect(swellAt(0)).toBe(1);
  expect(swellAt(GROW_SWELL.each / 2)).toBeCloseTo(1.5);
  expect(swellAt(30)).toBeLessThan(1 + 30 / GROW_SWELL.each);
  expect(swellAt(GROW_SWELL.each)).toBe(GROW_SWELL.to);
  expect(swellAt(195)).toBeCloseTo(swellAt(65));
  expect(swellAt(SWELL_LENGTH)).toBe(1);
  expect(swellAt(SWELL_LENGTH + 100)).toBe(1);
});

test('the food bar drains over 260 ms, eased in and out', () => {
  expect(drainedAt(0)).toBe(0);
  expect(drainedAt(26)).toBeLessThan(0.1);
  expect(drainedAt(DRAIN / 2)).toBeCloseTo(0.5);
  expect(drainedAt(DRAIN)).toBe(1);
});

test('the flourish lights the badge as a building built is lit and opens a ring and a flare round it as a stamp on the map does, the light swelling with the badge', () => {
  for (const progress of [0, 0.1, 0.18, 0.4, 0.75, 1]) {
    const at = growFlourishAt(progress);
    const { ring, flare } = stampAt(progress, MAP_STAMP.sizes);
    expect(at.light).toBe(builtLightAt(progress));
    expect(at.ring).toEqual(ring);
    expect(at.flare).toEqual(flare);
    expect(at.swell).toBe(swellAt(progress * FLOURISH.length));
  }
});
