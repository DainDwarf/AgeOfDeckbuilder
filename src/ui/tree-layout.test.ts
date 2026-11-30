import { expect, test } from 'vitest';
import {
  type Achievement,
  ageOf,
  type Catalogue,
  catalogued,
  technologyOf,
} from '../rules/catalogue';
import { AGE, CATALOGUE, QUIET } from '../rules/fixtures';
import {
  layOutTree,
  type Medallion,
  PITCH,
  type Point,
  ROUND,
  ROW,
  readingAt,
  stopped,
  type Tree,
} from './tree-layout';

const EARLY = AGE;
const LATE = QUIET;

const FIRE = 'PH_Fire';
const POTTERY = 'PH_Pottery';
const WEAVING = 'PH_Weaving';
const KILN = 'PH_Kiln';
const DOOR = 'PH_Door';
const WHEEL = 'PH_Wheel';
const BRONZE = 'PH_Bronze';
const IRON = 'PH_Iron';

const ROOM = { width: 800, height: 600, margin: 24 };

/** The achievement that earns the technology in `TREE`. */
function earnerOf(technology: string): string {
  return `PH_Earns_${technology}`;
}

/**
 * Two ages of the fixture's, the first holding a technology needing one a column back and one two
 * columns back past a medallion, and its victory's, which unlocks the second age; the second a chain,
 * and its victory's, needing the chain's first.
 */
const TREE: Catalogue = (() => {
  const earning = (ids: readonly string[]): Readonly<Record<string, Achievement>> =>
    Object.fromEntries(
      ids.map((technology) => [
        earnerOf(technology),
        { count: () => 0, need: 1, technology, influence: 1 },
      ]),
    );
  return catalogued({
    ...CATALOGUE,
    technologies: {
      [FIRE]: { needs: [], unlocks: { cards: {} } },
      [POTTERY]: { needs: [FIRE], unlocks: { cards: {} } },
      [WEAVING]: { needs: [], unlocks: { cards: {} } },
      [KILN]: { needs: [FIRE, POTTERY], unlocks: { cards: {} } },
      [DOOR]: { needs: [], unlocks: { cards: {} } },
      [WHEEL]: { needs: [DOOR], unlocks: { cards: {} } },
      [BRONZE]: { needs: [WHEEL], unlocks: { cards: {} } },
      [IRON]: { needs: [WHEEL], unlocks: { cards: {} } },
    },
    ages: {
      [EARLY]: {
        ...ageOf(CATALOGUE, EARLY),
        achievements: earning([FIRE, POTTERY, WEAVING, KILN, DOOR]),
        victory: earnerOf(DOOR),
      },
      [LATE]: {
        ...ageOf(CATALOGUE, LATE),
        achievements: earning([WHEEL, BRONZE, IRON]),
        victory: earnerOf(IRON),
      },
    },
  });
})();

/** `TREE` with the first age's victory technology needing one of its age's first column. */
const DOOR_NEEDING: Catalogue = catalogued({
  ...TREE,
  technologies: { ...TREE.technologies, [DOOR]: { needs: [WEAVING], unlocks: { cards: {} } } },
});

const EVERY = Object.keys(TREE.technologies);

function laid(learned: readonly string[] = [], room = ROOM): Tree {
  return layOutTree(TREE, learned, room);
}

function medallionOf(tree: Tree, technology: string): Medallion {
  const medallion = tree.medallions.find((each) => each.technology === technology);
  if (medallion === undefined) throw new Error(`${technology} stands on no medallion`);
  return medallion;
}

/** The middle of a medallion's round. */
function roundOf(medallion: Medallion): Point {
  return { x: medallion.x, y: medallion.y + ROUND / 2 };
}

/** A medallion's share of its column: its row, as wide as the column stands from its neighbours. */
type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

function boxOf(medallion: Medallion): Box {
  return { x: medallion.x - PITCH / 2, y: medallion.y, width: PITCH, height: ROW };
}

/** Whether the segment runs through the inside of the box, its edges not counted. */
function through(a: Point, b: Point, box: Box): boolean {
  let enters = 0;
  let leaves = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sides: [number, number][] = [
    [-dx, a.x - box.x],
    [dx, box.x + box.width - a.x],
    [-dy, a.y - box.y],
    [dy, box.y + box.height - a.y],
  ];
  for (const [toward, room] of sides) {
    if (toward === 0) {
      if (room <= 0) return false;
      continue;
    }
    const at = room / toward;
    if (toward < 0) enters = Math.max(enters, at);
    else leaves = Math.min(leaves, at);
  }
  return leaves - enters > 1e-9;
}

test('a technology stands one column after the furthest technology it needs, a column’s pitch further right', () => {
  const tree = laid();

  expect(medallionOf(tree, POTTERY).column).toBe(medallionOf(tree, FIRE).column + 1);
  expect(medallionOf(tree, KILN).column).toBe(medallionOf(tree, POTTERY).column + 1);
  expect(medallionOf(tree, WHEEL).column).toBe(medallionOf(tree, DOOR).column + 1);
  expect(medallionOf(tree, BRONZE).column).toBe(medallionOf(tree, WHEEL).column + 1);
  expect(medallionOf(tree, WEAVING).column).toBe(medallionOf(tree, FIRE).column);
  expect(medallionOf(tree, KILN).x - medallionOf(tree, POTTERY).x).toBe(PITCH);
});

test('each age is a ground in the order of history, a technology stands on its age’s ground, and the age’s victory technology on the border at its ground’s right end', () => {
  const tree = laid();
  const [early, late] = tree.grounds;

  expect(tree.grounds.map(({ age }) => age)).toEqual([EARLY, LATE]);
  expect(early.from).toBe(0);
  expect(early.to).toBe(late.from);
  expect(medallionOf(tree, DOOR).x).toBe(early.to);
  expect(medallionOf(tree, IRON).x).toBe(late.to);
  for (const technology of [FIRE, POTTERY, WEAVING, KILN]) {
    const { x } = boxOf(medallionOf(tree, technology));
    expect(x).toBeGreaterThan(early.from);
    expect(x + PITCH).toBeLessThan(early.to);
  }
  for (const technology of [WHEEL, BRONZE]) {
    const { x } = boxOf(medallionOf(tree, technology));
    expect(x).toBeGreaterThanOrEqual(late.from);
    expect(x + PITCH).toBeLessThanOrEqual(late.to);
  }
});

test('an age’s victory technology stands in the column after every other technology of its age, whatever it needs, and the tree’s right end stands as far past it as the first column stands off the left end', () => {
  const tree = layOutTree(DOOR_NEEDING, [], ROOM);
  const iron = medallionOf(tree, IRON);

  expect(medallionOf(tree, DOOR).column).toBe(medallionOf(tree, KILN).column + 1);
  expect(medallionOf(tree, BRONZE).column).toBe(medallionOf(tree, WHEEL).column + 1);
  expect(iron.column).toBe(medallionOf(tree, BRONZE).column + 1);
  expect(tree.width - iron.x).toBe(medallionOf(tree, FIRE).x);
});

test('no link runs to a victory technology, whatever it needs', () => {
  const { links } = layOutTree(DOOR_NEEDING, [], ROOM);

  expect(technologyOf(DOOR_NEEDING, IRON).needs).toEqual([WHEEL]);
  expect(links.filter(({ to }) => to === DOOR || to === IRON)).toEqual([]);
  expect(links.some(({ from }) => from === DOOR)).toBe(true);
});

test('every column is centred on the room’s middle, its technologies in the content’s order', () => {
  const tree = laid();
  const columns = new Set(tree.medallions.map(({ column }) => column));

  for (const column of columns) {
    const standing = tree.medallions.filter((medallion) => medallion.column === column);
    const top = Math.min(...standing.map(({ y }) => y));
    const bottom = Math.max(...standing.map(({ y }) => y + ROW));
    expect((top + bottom) / 2).toBe(ROOM.height / 2);
  }
  expect(medallionOf(tree, FIRE).y).toBeLessThan(medallionOf(tree, WEAVING).y);
});

test('a technology learned is learned, one needing none that is not is available, and one needing one not learned is unknown', () => {
  const tree = laid([FIRE]);
  const states = Object.fromEntries(
    tree.medallions.map(({ technology, state }) => [technology, state]),
  );

  expect(states).toEqual({
    [FIRE]: 'learned',
    [POTTERY]: 'available',
    [WEAVING]: 'available',
    [KILN]: 'unknown',
    [DOOR]: 'available',
    [WHEEL]: 'unknown',
    [BRONZE]: 'unknown',
    [IRON]: 'unknown',
  });
});

test('a link runs from a technology to each one that needs it, from a learned technology or not, and an unknown technology’s among them', () => {
  const tree = laid([FIRE]);
  const links = tree.links.map(({ from, to, learned }) => ({ from, to, learned }));

  expect(links).toHaveLength(5);
  expect(links).toEqual(
    expect.arrayContaining([
      { from: FIRE, to: POTTERY, learned: true },
      { from: FIRE, to: KILN, learned: true },
      { from: POTTERY, to: KILN, learned: false },
      { from: DOOR, to: WHEEL, learned: false },
      { from: WHEEL, to: BRONZE, learned: false },
    ]),
  );
});

test('a link runs square from the middle of a round’s right side to the middle of the next round’s left side, turning only between two columns, around whatever medallion stands in its way', () => {
  const tree = laid();
  const fire = medallionOf(tree, FIRE);
  const kiln = medallionOf(tree, KILN);
  const straight = {
    from: { x: fire.x + ROUND / 2, y: roundOf(fire).y },
    to: { x: kiln.x - ROUND / 2, y: roundOf(kiln).y },
  };
  expect(through(straight.from, straight.to, boxOf(medallionOf(tree, POTTERY)))).toBe(true);

  for (const link of tree.links) {
    const from = medallionOf(tree, link.from);
    const to = medallionOf(tree, link.to);
    expect(link.points[0]).toEqual({ x: from.x + ROUND / 2, y: roundOf(from).y });
    expect(link.points.at(-1)).toEqual({ x: to.x - ROUND / 2, y: roundOf(to).y });
    const others = tree.medallions.filter(
      ({ technology }) => technology !== link.from && technology !== link.to,
    );
    for (const [at, point] of link.points.slice(1).entries()) {
      const before = link.points[at];
      expect(before.x === point.x || before.y === point.y).toBe(true);
      if (before.x === point.x) expect((point.x - from.x - PITCH / 2) % PITCH).toBe(0);
      for (const medallion of others) expect(through(before, point, boxOf(medallion))).toBe(false);
    }
  }
});

test('the ground of the age after the last fills the tree to its right end, and the room beyond it where the room is wider than the tree', () => {
  const tree = laid();
  expect(tree.width).toBeGreaterThan(ROOM.width);
  expect(tree.toComeEnd).toBe(tree.width);

  const whole = laid([], { ...ROOM, width: tree.width + 100 });
  expect(whole.toComeEnd).toBe(tree.width + 100);
  expect(whole.toCome).toBeLessThan(whole.width);
});

test('the tree stops at its ends, and a tree the room holds whole does not move and stands from the room’s left edge', () => {
  const tree = laid();
  expect(tree.width).toBeGreaterThan(ROOM.width);
  expect(stopped(tree, -100)).toBe(0);
  expect(stopped(tree, tree.width)).toBe(tree.width - ROOM.width);

  const whole = laid([], { ...ROOM, width: tree.width + 100 });
  expect(whole.least).toBe(0);
  expect(whole.most).toBe(0);
  expect(whole.opening).toBe(0);
  for (const at of [-100, 0, 100, tree.width]) expect(stopped(whole, at)).toBe(0);
});

test('the screen opens with the available technologies centred in the room, from the leftmost of them where it cannot hold them all, and on the right end where none is available', () => {
  const alone = laid([FIRE, POTTERY, WEAVING, KILN, DOOR]);
  expect(alone.medallions.filter(({ state }) => state === 'available')).toEqual([
    medallionOf(alone, WHEEL),
  ]);
  expect(medallionOf(alone, WHEEL).x - alone.opening).toBe(ROOM.width / 2);

  const narrow = { ...ROOM, width: 500 };
  const spread = laid([], narrow);
  const availableMedallions = spread.medallions.filter(({ state }) => state === 'available');
  const left = Math.min(...availableMedallions.map(({ x }) => x - ROUND / 2));
  const right = Math.max(...availableMedallions.map(({ x }) => x + ROUND / 2));
  expect(right - left).toBeGreaterThan(narrow.width);
  expect(left - spread.opening).toBe(narrow.margin);

  const done = laid(EVERY);
  expect(done.medallions.some(({ state }) => state === 'available')).toBe(false);
  expect(done.opening).toBe(done.most);
});

const READING = { width: 236, height: 120 };

test('a reading stands right of its round, level with its middle, and left of it where the room’s right edge would cut it', () => {
  const round = { x: 300, y: 200 };
  const right = readingAt(round, READING, ROOM);
  expect(right.x).toBeGreaterThan(round.x + ROUND / 2);
  expect(right.y + READING.height / 2).toBe(round.y);

  const nearEdge = { x: ROOM.width - 150, y: 200 };
  const left = readingAt(nearEdge, READING, ROOM);
  expect(left.x + READING.width).toBeLessThan(nearEdge.x - ROUND / 2);
  expect(left.y + READING.height / 2).toBe(nearEdge.y);
  expect(right.x - (round.x + ROUND / 2)).toBe(nearEdge.x - ROUND / 2 - (left.x + READING.width));
});

test('a reading is kept inside the room’s top and foot', () => {
  const high = readingAt({ x: 300, y: 10 }, READING, ROOM);
  const low = readingAt({ x: 300, y: ROOM.height - 10 }, READING, ROOM);
  expect(high.y).toBeGreaterThan(0);
  expect(low.y + READING.height).toBeLessThan(ROOM.height);
  expect(high.y).toBe(ROOM.height - (low.y + READING.height));
});
