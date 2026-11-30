/**
 * Where the campaign screen stands the technology tree and a medallion's reading. Horizontally
 * everything is measured from the tree's left end, vertically from the top of the room it stands in.
 */

import { available } from '../rules/campaign';
import { type Catalogue, technologyOf, victoryTechnologyOf } from '../rules/catalogue';

/** How wide a medallion's round is. */
export const ROUND = 76;

/** How tall a medallion's row stands: its round, its name and its line. */
export const ROW = 120;
const ROW_GAP = 22;

/** How far one column's middle stands from the next's. */
export const PITCH = 190;

/**
 * How far the first column's middle stands off the tree's left end, and the tree's right end off the
 * last column's middle.
 */
const LEAD = 114;

/** How wide the wash out of a ground is, centred on where the ground ends. */
export const WASH = 180;

export type MedallionState = 'learned' | 'available' | 'unknown';

export type Medallion = {
  readonly technology: string;
  readonly state: MedallionState;
  readonly column: number;
  /** Its middle across, and the top of its row. */
  readonly x: number;
  readonly y: number;
};

export type Point = { readonly x: number; readonly y: number };

/** A link from a technology to one that needs it, drawn through its corners in order. */
export type Link = {
  readonly from: string;
  readonly to: string;
  /** Whether the technology it runs from is learned. */
  readonly learned: boolean;
  readonly points: readonly Point[];
};

/** An age's ground: from the tree's left end or its border with the age before, to its own border. */
export type Ground = { readonly age: string; readonly from: number; readonly to: number };

export type Tree = {
  readonly medallions: readonly Medallion[];
  readonly links: readonly Link[];
  /** In the order of history, each ending in the middle of its age's victory's column. */
  readonly grounds: readonly Ground[];
  /**
   * Where the last ground's wash ends, from which the ground of the age after it runs to the tree's
   * right end, or to the room's where the room is wider than the tree.
   */
  readonly toCome: number;
  readonly toComeEnd: number;
  readonly width: number;
  /** How far the tree may be moved, as the tree's point standing on the room's left edge. */
  readonly least: number;
  readonly most: number;
  /** Where it stands as the screen opens, on the same measure. */
  readonly opening: number;
};

export type Room = {
  readonly width: number;
  readonly height: number;
  /** How far the leftmost available technology opens off the room's left edge, where it must. */
  readonly margin: number;
};

function middleOf(column: number): number {
  return LEAD + column * PITCH;
}

/**
 * Every technology's column: one after the furthest it needs, on the ground of the age whose
 * achievement earns it, and an age's victory technology on the border at its ground's right end,
 * the column after every other of the age's, whatever it needs; and each age's border column.
 */
function columnsOf(catalogue: Catalogue): {
  columns: Map<string, number>;
  borders: number[];
  victories: string[];
} {
  const ageOfTechnology = new Map<string, string>();
  for (const [age, { achievements }] of Object.entries(catalogue.ages)) {
    for (const { technology } of Object.values(achievements)) ageOfTechnology.set(technology, age);
  }

  const columns = new Map<string, number>();
  const borders: number[] = [];
  const victories: string[] = [];
  for (const [at, age] of Object.keys(catalogue.ages).entries()) {
    const victory = victoryTechnologyOf(catalogue, age);
    victories.push(victory);
    const start = at === 0 ? 0 : borders[at - 1] + 1;
    const members = Object.keys(catalogue.technologies).filter(
      (id) => ageOfTechnology.get(id) === age && id !== victory,
    );
    const column = (id: string): number => {
      const known = columns.get(id);
      if (known !== undefined) return known;
      const needs = technologyOf(catalogue, id).needs.map(column);
      const placed = Math.max(start, ...needs.map((need) => need + 1));
      columns.set(id, placed);
      return placed;
    };
    const border = Math.max(start, ...members.map((id) => column(id) + 1));
    columns.set(victory, border);
    borders.push(border);
  }
  return { columns, borders, victories };
}

/**
 * Where a link crosses the column between its two ends: in the gap nearest the straight line, the
 * gaps above and below the column included, and anywhere in a column with no medallion.
 */
function laneThrough(tops: readonly number[], straight: number): number {
  if (tops.length === 0) return straight;
  const lanes = [tops[0] - ROW_GAP / 2, ...tops.map((top) => top + ROW + ROW_GAP / 2)];
  return lanes.reduce((best, lane) =>
    Math.abs(lane - straight) < Math.abs(best - straight) ? lane : best,
  );
}

/** The corners of a path, a corner that turns nowhere left out. */
function cornersOf(points: readonly Point[]): Point[] {
  const kept: Point[] = [];
  for (const point of points) {
    const last = kept.at(-1);
    if (last !== undefined && last.x === point.x && last.y === point.y) continue;
    const before = kept.at(-2);
    if (
      before !== undefined &&
      last !== undefined &&
      ((before.x === last.x && last.x === point.x) || (before.y === last.y && last.y === point.y))
    ) {
      kept[kept.length - 1] = point;
      continue;
    }
    kept.push(point);
  }
  return kept;
}

export function layOutTree(catalogue: Catalogue, learned: readonly string[], room: Room): Tree {
  const ages = Object.keys(catalogue.ages);
  const { columns, borders, victories } = columnsOf(catalogue);
  const stateOf = (id: string): MedallionState => {
    if (learned.includes(id)) return 'learned';
    return available(catalogue, id, learned) ? 'available' : 'unknown';
  };

  const byColumn = new Map<number, string[]>();
  for (const id of Object.keys(catalogue.technologies)) {
    const column = columns.get(id);
    if (column === undefined) throw new Error(`the technology ${id} stands in no column`);
    byColumn.set(column, [...(byColumn.get(column) ?? []), id]);
  }
  const topsOf = (column: number): number[] => {
    const ids = byColumn.get(column) ?? [];
    const tall = ids.length * ROW + (ids.length - 1) * ROW_GAP;
    return ids.map((_, row) => room.height / 2 - tall / 2 + row * (ROW + ROW_GAP));
  };

  const medallions: Medallion[] = [];
  const placed = new Map<string, Medallion>();
  for (const [column, ids] of byColumn) {
    const tops = topsOf(column);
    for (const [row, technology] of ids.entries()) {
      const medallion = {
        technology,
        state: stateOf(technology),
        column,
        x: middleOf(column),
        y: tops[row],
      };
      medallions.push(medallion);
      placed.set(technology, medallion);
    }
  }

  const medallionOf = (id: string): Medallion => {
    const medallion = placed.get(id);
    if (medallion === undefined) throw new Error(`the technology ${id} stands on no medallion`);
    return medallion;
  };
  const links: Link[] = [];
  for (const to of medallions) {
    if (victories.includes(to.technology)) continue;
    for (const need of technologyOf(catalogue, to.technology).needs) {
      const from = medallionOf(need);
      const start = { x: from.x + ROUND / 2, y: from.y + ROUND / 2 };
      const end = { x: to.x - ROUND / 2, y: to.y + ROUND / 2 };
      const points: Point[] = [start];
      let level = start.y;
      for (let column = from.column + 1; column < to.column; column++) {
        const along = (middleOf(column) - start.x) / (end.x - start.x);
        const lane = laneThrough(topsOf(column), start.y + along * (end.y - start.y));
        const between = middleOf(column) - PITCH / 2;
        points.push({ x: between, y: level }, { x: between, y: lane });
        level = lane;
      }
      const between = middleOf(to.column) - PITCH / 2;
      points.push({ x: between, y: level }, { x: between, y: end.y }, end);
      links.push({
        from: need,
        to: to.technology,
        learned: from.state === 'learned',
        points: cornersOf(points),
      });
    }
  }

  const grounds = ages.map((age, at) => ({
    age,
    from: at === 0 ? 0 : middleOf(borders[at - 1]),
    to: middleOf(borders[at]),
  }));

  const end = grounds[grounds.length - 1].to;
  const toCome = end + WASH / 2;
  const width = end + LEAD;
  const least = 0;
  const most = Math.max(least, width - room.width);
  const availableMedallions = medallions.filter(({ state }) => state === 'available');
  const opening = (() => {
    if (availableMedallions.length === 0) return most;
    const left = Math.min(...availableMedallions.map(({ x }) => x - ROUND / 2));
    const right = Math.max(...availableMedallions.map(({ x }) => x + ROUND / 2));
    if (right - left > room.width - 2 * room.margin) return left - room.margin;
    return (left + right) / 2 - room.width / 2;
  })();

  return {
    medallions,
    links,
    grounds,
    toCome,
    toComeEnd: Math.max(width, room.width),
    width,
    least,
    most,
    opening: stopped({ least, most }, opening),
  };
}

/** Where the tree stands moved to that point: stopped at whichever end it would pass. */
export function stopped(tree: Pick<Tree, 'least' | 'most'>, at: number): number {
  return Math.min(Math.max(at, tree.least), tree.most);
}

/** How far a reading stands off its round, and how far inside the room's edges it is kept. */
const READING_OFF = 14;
const READING_INSIDE = 8;

/**
 * Where a reading that large stands for a round whose middle is at the point, both measured in the
 * room: right of the round and level with its middle, left of it where the room's right edge would
 * cut it, kept inside the room's top, foot and right edge; its top-left corner.
 */
export function readingAt(
  round: Point,
  reading: { readonly width: number; readonly height: number },
  room: { readonly width: number; readonly height: number },
): Point {
  const right = round.x + ROUND / 2 + READING_OFF;
  const x =
    right + reading.width > room.width - READING_INSIDE
      ? round.x - ROUND / 2 - READING_OFF - reading.width
      : right;
  const highest = READING_INSIDE;
  const lowest = room.height - READING_INSIDE - reading.height;
  const y = Math.min(Math.max(round.y - reading.height / 2, highest), lowest);
  return { x, y };
}
