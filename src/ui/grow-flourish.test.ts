import { expect, test } from 'vitest';
import { apply } from '../rules/chronicle';
import { arrived, growthThreshold, populationTaken } from '../rules/city';
import {
  aimedAt,
  aimedAtNothing,
  besideTheNeutral,
  CATALOGUE,
  CITY,
  cityOf,
  FOOD,
  field,
  onlyStocks,
  opening,
  plains,
} from '../rules/fixtures';
import { followed, type Group, grouped, type Stage, walked } from '../rules/stages';
import { type Chronicle, withCityRows } from '../rules/state';
import { builtLightAt } from './built-flourish';
import { FLOURISH } from './flourish';
import {
  ARRIVALS_APART,
  arrivalHold,
  arrivedIn,
  DRAIN,
  dipAt,
  drainedAt,
  drainsFood,
  GROW_SWELL,
  glyphToUnitAt,
  growColourOf,
  growFlourishAt,
  SWELL_LENGTH,
  swellAt,
  takenFlourishAt,
  takenFrom,
  takenHold,
  UNIT_MADE,
  unitMadeGlintAt,
  unitMadeOf,
} from './grow-flourish';
import { LOOK } from './look';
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

/** The play of the worker card from a city of two, one of them idle. */
function workerPlayed(): Group {
  const recruiting = cityOf(['urban'], {
    tiles: field(2),
    hand: ['PH_Worker'],
    population: 2,
    resources: FOOD,
  });
  return groupNamed(apply(CATALOGUE, recruiting, aimedAtNothing(recruiting)), 'played');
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

test('a population taken by an answer is taken from its city, an idle one or the last assigned unassigned first, from either city, and the one a unit card turns into its unit is taken from none', () => {
  const idle = cityOf(['urban'], { population: 2, resources: onlyStocks({}) });
  const nobodyIdle = cityOf(['urban', 'plain'], { resources: onlyStocks({}) });
  const [fromIdle] = grouped({ name: 'answer' }, populationTaken(idle, 'player')).stages;
  const [unassigned] = grouped({ name: 'answer' }, populationTaken(nobodyIdle, 'player')).stages;
  const [neutral] = grouped(
    { name: 'answer' },
    populationTaken(besideTheNeutral(), 'neutral'),
  ).stages;
  const play = workerPlayed();
  const from = (group: Group) => group.stages.map((stage) => takenFrom(stage, group));

  expect(from(fromIdle)).toEqual(['player']);
  expect(from(unassigned)).toEqual([undefined, 'player']);
  expect(from(neutral)).toContain('neutral');
  expect(play.stages.map(({ name }) => name)).toContain('population');
  expect(from(play)).not.toContain('player');
});

test('the population a unit card turns into its unit makes that unit of the player’s city, the one the neutral’s city turns into its own makes it of the neutral’s, each with the unit’s entering, and a population taken any other way makes none', () => {
  const play = workerPlayed();
  const neutralRecruiting = withCityRows(besideTheNeutral(), 'neutral', {
    population: 2,
    resources: onlyStocks({ military: 2 }),
  });
  const phase = groupNamed(endOfTurn(neutralRecruiting), 'enemy-phase');
  const [answered] = grouped(
    { name: 'answer' },
    populationTaken(cityOf(['urban'], { population: 2, resources: onlyStocks({}) }), 'player'),
  ).stages;
  const made = (group: Group) =>
    group.stages.flatMap((stage) => {
      const unit = unitMadeOf(stage, group);
      return unit === undefined ? [] : [{ whose: unit.whose, entering: unit.entering.name }];
    });
  const enteringOf = (group: Group) =>
    group.stages.flatMap((stage) => unitMadeOf(stage, group)?.entering ?? []);

  expect(made(play)).toEqual([{ whose: 'player', entering: 'enter' }]);
  expect(enteringOf(play)).toEqual(play.stages.filter(({ name }) => name === 'enter'));
  expect(made(phase)).toEqual([{ whose: 'neutral', entering: 'enter' }]);
  expect(made(answered)).toEqual([]);
});

test('population’s glyph hops from the badge to the unit’s place in 300 ms, eased, lifted off its line at its highest by 9 units or by 0.3 of the way where that is more, coming in from nothing and growing from 0.55 of a rise’s glyph to its size, then stays where it landed 160 ms more, fading to nothing and shrinking to half', () => {
  const badge = { x: 10, y: 20 };
  const near = { x: 10, y: 40 };
  const far = { x: 110, y: 20 };
  const at = (elapsed: number, to = near) => glyphToUnitAt(elapsed, badge, to);
  const expectAt = (
    read: ReturnType<typeof glyphToUnitAt>,
    wanted: ReturnType<typeof glyphToUnitAt>,
  ) => {
    for (const key of ['x', 'y', 'size', 'strength'] as const) {
      expect(read[key]).toBeCloseTo(wanted[key]);
    }
  };

  expectAt(at(0), { ...badge, size: 0.55, strength: 0 });
  expectAt(at(UNIT_MADE.flight / 2), { x: 10, y: 30 - 9, size: 1, strength: 1 });
  expectAt(at(UNIT_MADE.flight / 2, far), { x: 60, y: 20 - 30, size: 1, strength: 1 });
  expect(at(30, far).x - badge.x).toBeLessThan(((far.x - badge.x) * 30) / UNIT_MADE.flight);
  expect(at(0.12 * UNIT_MADE.flight).strength).toBeCloseTo(1);
  expect(at(0.06 * UNIT_MADE.flight).strength).toBeCloseTo(0.5);
  expect(at(0.35 * UNIT_MADE.flight).size).toBeCloseTo(1);
  expect(at(0.175 * UNIT_MADE.flight).size).toBeGreaterThan(0.55 + 0.45 / 2);
  expectAt(at(UNIT_MADE.flight), { ...near, size: 1, strength: 1 });
  expectAt(at(UNIT_MADE.flight + UNIT_MADE.landing / 2), { ...near, size: 0.75, strength: 0.5 });
  expectAt(at(UNIT_MADE.flight + UNIT_MADE.landing), { ...near, size: 0.5, strength: 0 });
});

test('the glint over a unit made of a population flashes over its first 30 % and fades over the rest: a star opening from half a tile to 1.2 tiles wide and turning by 0.8 of a radian, over a flare 0.9 of a tile wide at its fullest, each as strong as the flash', () => {
  const wide = 40;
  const glint = (progress: number) => unitMadeGlintAt(progress, wide);

  for (const progress of [0, 1]) {
    expect(glint(progress).map(({ strength }) => strength)).toEqual([0, 0]);
  }
  const [flare, star] = glint(0.3);
  expect(flare).toMatchObject({ x: 0, y: 0, turn: 0 });
  expect(flare.width).toBeCloseTo(0.9 * wide);
  expect(flare.strength).toBeCloseTo(0.5 * FLOURISH.strength);
  expect(star).toMatchObject({ x: 0, y: 0 });
  expect(star.width).toBeCloseTo(1.2 * wide);
  expect(star.strength).toBeCloseTo(1.2 * FLOURISH.strength);
  expect(star.turn).toBeCloseTo(0.24);
  const [halfFlare, halfStar] = glint(0.15);
  expect(halfFlare.width).toBeCloseTo(0.45 * wide);
  expect(halfStar.width).toBeCloseTo(0.85 * wide);
  expect(halfStar.strength).toBeCloseTo(0.6 * FLOURISH.strength);
  expect(glint(0.65)[1].width).toBeCloseTo(0.85 * wide);
  expect(UNIT_MADE.glint).toBeLessThan(FLOURISH.length);
});

test('a population taken followed anywhere after in its group by another taken from that city holds the play-out until that one starts, the last its dip’s length, one followed by one taken from the other city its dip’s length, and a city’s last the flourish’s length', () => {
  const crowded = cityOf(['urban', 'plain', 'plain'], { resources: onlyStocks({}) });
  const [ours] = grouped(
    { name: 'answer' },
    followed(populationTaken(crowded, 'player'), (left) => populationTaken(left, 'player')),
  ).stages;
  const beside = besideTheNeutral();
  const peopled = followed(arrived(beside, 'player'), (left) => arrived(left, 'neutral')).chronicle;
  const [both] = grouped(
    { name: 'answer' },
    followed(populationTaken(peopled, 'player'), (left) => populationTaken(left, 'neutral')),
  ).stages;
  const [last] = grouped(
    { name: 'answer' },
    populationTaken(cityOf(['urban'], { resources: onlyStocks({}) }), 'player'),
  ).stages;
  const [neutralLast] = grouped({ name: 'answer' }, populationTaken(beside, 'neutral')).stages;
  const holds = (group: Group) =>
    group.stages.flatMap((stage) => {
      const whose = takenFrom(stage, group);
      return whose === undefined ? [] : [takenHold(whose, stage, group)];
    });

  expect(ours.stages.map(({ name }) => name)).toEqual([
    'assigned',
    'population',
    'assigned',
    'population',
  ]);
  expect(holds(ours)).toEqual([ARRIVALS_APART, SWELL_LENGTH]);
  expect(both.stages.map((stage) => takenFrom(stage, both)).filter(Boolean)).toEqual([
    'player',
    'neutral',
  ]);
  expect(holds(both)).toEqual([SWELL_LENGTH, SWELL_LENGTH]);
  expect(last.stages.map(({ name }) => name)).toEqual(['assigned', 'population', 'ended']);
  expect(holds(last)).toEqual([FLOURISH.length]);
  expect(neutralLast.stages.map(({ name }) => name)).toEqual([
    'assigned',
    'population',
    'retiled',
    'neutral-fallen',
  ]);
  expect(holds(neutralLast)).toEqual([FLOURISH.length]);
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

test('as a population is taken the badge dips to half its size by 130 ms, eased in and out, and is back at rest by 260 ms', () => {
  expect(dipAt(0)).toBe(1);
  expect(dipAt(GROW_SWELL.each / 2)).toBeCloseTo(0.75);
  expect(dipAt(30)).toBeGreaterThan(1 - 30 / (2 * GROW_SWELL.each));
  expect(dipAt(GROW_SWELL.each)).toBe(1 / GROW_SWELL.to);
  expect(dipAt(195)).toBeCloseTo(dipAt(65));
  expect(dipAt(SWELL_LENGTH)).toBe(1);
  expect(dipAt(SWELL_LENGTH + 100)).toBe(1);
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

test('a city growing is lit in the civilization’s colour for the player and in the light tone of the neutral’s for the neutral, and a capture by the enemies in the light war declared stamps with', () => {
  expect(growColourOf('player')).toBe(LOOK.civilization);
  expect(growColourOf('neutral')).toBe(LOOK.logRing.neutral);
  expect(growColourOf('enemy')).toBe(LOOK.warLight);
});

test('a population taken’s flourish turns the badge red as strong as a growth lights it, the red dipping with the badge', () => {
  for (const progress of [0, 0.1, 0.18, 0.4, 0.75, 1]) {
    expect(takenFlourishAt(progress)).toEqual({
      dip: dipAt(progress * FLOURISH.length),
      red: growFlourishAt(progress).light,
    });
  }
});
