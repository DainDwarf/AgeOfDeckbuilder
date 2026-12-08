import { expect, test } from 'vitest';
import { type Achievement, ageOf, type Catalogue, catalogued } from '../rules/catalogue';
import { AGE, CATALOGUE, QUIET } from '../rules/fixtures';
import { PAYOUT_ROW } from './ending-shape';
import { ARRIVAL_STEP, arrivedAt, type LearnedPlay, learnedPlayOf } from './learned-shape';
import { layOutTree } from './tree-layout';

const EARLY = AGE;
const LATE = QUIET;

const FIRE = 'PH_Fire';
const WEAVING = 'PH_Weaving';
const POTTERY = 'PH_Pottery';
const KILN = 'PH_Kiln';
const DOOR = 'PH_Door';
const WHEEL = 'PH_Wheel';
const IRON = 'PH_Iron';
const ROOTS = Array.from({ length: 6 }, (_, at) => `PH_Root_${at}`);

/**
 * Two ages of the fixture's: the first holding two technologies needing none, one needing the first
 * of them, one needing both, six more needing none, and its victory's, needing the first; the second a
 * technology needing that victory's, and its own victory's needing it.
 */
const TREE: Catalogue = (() => {
  const earning = (ids: readonly string[]): Readonly<Record<string, Achievement>> =>
    Object.fromEntries(
      ids.map((technology) => [
        `PH_Earns_${technology}`,
        { count: () => 0, need: 1, technology, influence: 1 },
      ]),
    );
  const technology = (needs: readonly string[]) => ({ needs, unlocks: { cards: {} } });
  return catalogued({
    ...CATALOGUE,
    technologies: {
      [FIRE]: technology([]),
      [WEAVING]: technology([]),
      [POTTERY]: technology([FIRE]),
      [KILN]: technology([FIRE, WEAVING]),
      ...Object.fromEntries(ROOTS.map((root) => [root, technology([])])),
      [DOOR]: technology([FIRE]),
      [WHEEL]: technology([DOOR]),
      [IRON]: technology([WHEEL]),
    },
    ages: {
      [EARLY]: {
        ...ageOf(CATALOGUE, EARLY),
        achievements: earning([FIRE, WEAVING, POTTERY, KILN, ...ROOTS, DOOR]),
        victory: `PH_Earns_${DOOR}`,
      },
      [LATE]: {
        ...ageOf(CATALOGUE, LATE),
        achievements: earning([WHEEL, IRON]),
        victory: `PH_Earns_${IRON}`,
      },
    },
  });
})();

const ROOM = { width: 800, height: 600, margin: 24 };

/** The play of learning those technologies, in that order, beside those learned before. */
function played(before: readonly string[], order: readonly string[]): LearnedPlay {
  return learnedPlayOf(
    TREE,
    layOutTree(TREE, before, ROOM),
    layOutTree(TREE, [...before, ...order], ROOM),
    order,
  );
}

function startOf(play: LearnedPlay, technology: string): number {
  const learned = play.learned.find((each) => each.technology === technology);
  if (learned === undefined) throw new Error(`${technology} is not learned in the play`);
  return learned.start;
}

function arrivalOf(play: LearnedPlay, technology: string): number {
  const arrival = play.arrivals.find((each) => each.technology === technology);
  if (arrival === undefined) throw new Error(`${technology} is not made available in the play`);
  return arrival.arrives;
}

/** Where a technology made available stands among those the play makes available. */
function placeOf(play: LearnedPlay, technology: string): number {
  return play.arrivals.findIndex((each) => each.technology === technology);
}

test('technologies learned together start a beat apart in the order learned, the first as the screen stands whole, and a long run of them within the payout rows’ cap, the beat shared evenly', () => {
  const pair = played([], [FIRE, WEAVING]);
  const run = [WEAVING, FIRE, ...ROOTS];
  const long = played([], run);

  expect(pair.learned).toEqual([
    { technology: FIRE, start: 0 },
    { technology: WEAVING, start: PAYOUT_ROW.apart },
  ]);
  expect(run.length).toBeGreaterThan(PAYOUT_ROW.within / PAYOUT_ROW.apart + 1);
  expect(long.learned.map(({ technology }) => technology)).toEqual(run);
  for (const [at, { start }] of long.learned.entries()) {
    expect(start).toBeCloseTo((at * PAYOUT_ROW.within) / (run.length - 1));
  }
});

test('a link turning gold leaves once its technology has started; a technology two learned together make available arrives as the later of their links does, a step after the one before it in the tree; a victory’s technology, which no link reaches, arrives as the links of what it needs do', () => {
  const play = played([], [FIRE, WEAVING]);
  const linksTo = (technology: string) => play.links.filter(({ link }) => link.to === technology);
  const fromFire = play.links.filter(({ link }) => link.from === FIRE);

  for (const { link, leaves, arrives } of play.links) {
    expect(leaves).toBeGreaterThan(startOf(play, link.from));
    expect(arrives).toBeGreaterThan(leaves);
  }
  expect(linksTo(KILN).map(({ link }) => link.from)).toEqual([FIRE, WEAVING]);
  const later = Math.max(...linksTo(KILN).map(({ arrives }) => arrives));
  expect(later).toBe(linksTo(KILN).find(({ link }) => link.from === WEAVING)?.arrives);
  expect(arrivalOf(play, KILN)).toBe(later + ARRIVAL_STEP * placeOf(play, KILN));
  expect(placeOf(play, KILN)).toBeGreaterThan(0);

  expect(linksTo(DOOR)).toEqual([]);
  expect(fromFire.length).toBeGreaterThan(0);
  expect(arrivalOf(play, DOOR)).toBe(fromFire[0].arrives + ARRIVAL_STEP * placeOf(play, DOOR));
  expect(placeOf(play, DOOR)).toBe(play.arrivals.length - 1);
});

test('a technology made available and learned in the same run takes its flourish once it stands whole out of the dark, past the beat after the one before it', () => {
  const play = played([], [FIRE, POTTERY]);
  const arrives = arrivalOf(play, POTTERY);
  const start = startOf(play, POTTERY);

  expect(start).toBeGreaterThan(startOf(play, FIRE) + PAYOUT_ROW.apart);
  expect(arrivedAt(start - arrives).come).toBe(1);
  expect(arrivedAt(start - arrives - 1).come).toBeLessThan(1);
  expect(play.live.get(POTTERY)).toBeGreaterThan(start);
});

test('a technology learned that reaches an age lights that age’s ribbon as its links leave, and one reaching no age the tree holds lights none', () => {
  const door = played([FIRE], [DOOR]);
  const iron = played([FIRE, DOOR, WHEEL], [IRON]);
  const [fromDoor] = door.links;

  expect(fromDoor.link.from).toBe(DOOR);
  expect(door.ribbons).toEqual([{ age: LATE, lit: fromDoor.leaves }]);
  expect(iron.ribbons).toEqual([]);
});
