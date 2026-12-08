/**
 * Where the campaign screen stands the technology tree and a medallion's reading. Horizontally
 * everything is measured from the tree's left end, vertically from the top of the room it stands in.
 */

import { available } from '../rules/campaign';
import { type Catalogue, technologyOf, victoryTechnologyOf } from '../rules/catalogue';
import { colourOver } from './look';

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

/**
 * How wide the wash out of a ground is, centred on where the ground ends: one age's colour into the
 * next's, and one painting into the next.
 */
export const WASH = 180;

/** How far either side of a border the ages' colours rise toward their strongest on it. */
const RISE = 180;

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

  const width = grounds[grounds.length - 1].to + LEAD;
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
    width,
    least,
    most,
    opening: stopped({ least, most }, opening),
  };
}

/** How wide a link is drawn, and how far its corners are rounded at most. */
export const LINK_WEIGHT = 3;
const LINK_CORNER = 8;
/** How many steps a link's corner is drawn in. */
const CORNER_STEPS = 6;

/** The way a link is drawn through its corners, each rounded as far as the corner and half its sides allow. */
export function linkPath(points: readonly Point[]): Point[] {
  const [first, ...rest] = points;
  const path: Point[] = [first];
  for (const [at, corner] of rest.slice(0, -1).entries()) {
    const before = points[at];
    const after = rest[at + 1];
    const toward = (to: Point): Point => {
      const length = Math.hypot(to.x - corner.x, to.y - corner.y);
      return { x: (to.x - corner.x) / length, y: (to.y - corner.y) / length };
    };
    const radius = Math.min(
      LINK_CORNER,
      Math.hypot(before.x - corner.x, before.y - corner.y) / 2,
      Math.hypot(after.x - corner.x, after.y - corner.y) / 2,
    );
    const into = toward(before);
    const out = toward(after);
    const enter = { x: corner.x + into.x * radius, y: corner.y + into.y * radius };
    const leave = { x: corner.x + out.x * radius, y: corner.y + out.y * radius };
    path.push(enter);
    for (let step = 1; step <= CORNER_STEPS; step++) {
      const t = step / CORNER_STEPS;
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      path.push({
        x: a * enter.x + b * corner.x + c * leave.x,
        y: a * enter.y + b * corner.y + c * leave.y,
      });
    }
  }
  path.push(points[points.length - 1]);
  return path;
}

/** Where the tree stands moved to that point: stopped at whichever end it would pass. */
export function stopped(tree: Pick<Tree, 'least' | 'most'>, at: number): number {
  return Math.min(Math.max(at, tree.least), tree.most);
}

/** The window's two edges across, measured from the room's left edge. */
export type Edges = { readonly left: number; readonly right: number };

/**
 * The tree's two ends as far as the window shows them: its left edge with the tree at its left stop,
 * and its right edge with the tree at its right stop.
 */
function reachOf(tree: Tree, edges: Edges): { from: number; to: number } {
  return { from: tree.least + edges.left, to: tree.most + edges.right };
}

/**
 * A stretch of a painting's box, drawn whole or fading in across it over the painting before, from
 * nothing at its left end to whole at its right.
 */
export type Strip = { readonly from: number; readonly to: number; readonly fades: boolean };

/** Where a painting stands across the tree: its box's two ends, and the strips it is drawn in, left to right. */
export type PaintingAcross = {
  readonly from: number;
  readonly to: number;
  readonly strips: readonly Strip[];
};

/**
 * Each age's painting across the tree in the order of history, then the age to come's: half a wash
 * either side of its ground, the first and the last on to as far as the window shows the tree.
 */
export function paintingsAcross(tree: Tree, edges: Edges): PaintingAcross[] {
  const reach = reachOf(tree, edges);
  const borders = tree.grounds.map(({ to }) => to);
  const ends = [...borders.map((border) => border + WASH / 2), reach.to];
  return ends.map((to, at) => {
    if (at === 0) return { from: reach.from, to, strips: [{ from: reach.from, to, fades: false }] };
    const from = borders[at - 1] - WASH / 2;
    const whole = borders[at - 1] + WASH / 2;
    return {
      from,
      to,
      strips: [
        { from, to: whole, fades: true },
        { from: whole, to, fades: false },
      ],
    };
  });
}

/** A point of the ages' colours across the tree; from one point to the next both run in a straight line. */
export type ColourStop = {
  readonly at: number;
  readonly colour: number;
  readonly strength: number;
};

/**
 * The colours the grounds wear: each age's by its id and the age to come's, at their strength over a
 * ground's body and on a border.
 */
export type GroundColours = {
  readonly of: (age: string) => number;
  readonly toCome: number;
  readonly body: number;
  readonly border: number;
};

/**
 * The ages' colours across the tree as far as the window shows it, each washing into the next across
 * a border's wash, at the body's strength but within a rise of a border, where it peaks on the border.
 */
export function coloursAcross(tree: Tree, edges: Edges, colours: GroundColours): ColourStop[] {
  const reach = reachOf(tree, edges);
  const borders = tree.grounds.map(({ to }) => to);
  const worn = [...tree.grounds.map(({ age }) => colours.of(age)), colours.toCome];
  const colourAt = (x: number): number => {
    for (const [at, border] of borders.entries()) {
      if (x <= border - WASH / 2) return worn[at];
      if (x < border + WASH / 2) {
        return colourOver(worn[at + 1], worn[at], (x - border + WASH / 2) / WASH);
      }
    }
    return worn[worn.length - 1];
  };
  const strengthAt = (x: number): number =>
    Math.max(
      colours.body,
      ...borders.map(
        (border) =>
          colours.border - ((colours.border - colours.body) * Math.abs(x - border)) / RISE,
      ),
    );
  const turns = borders.flatMap((border) => [
    border - RISE,
    border - WASH / 2,
    border,
    border + WASH / 2,
    border + RISE,
  ]);
  const points = [reach.from, ...turns.filter((x) => x > reach.from && x < reach.to), reach.to];
  return [...new Set(points)]
    .sort((one, other) => one - other)
    .map((at) => ({ at, colour: colourAt(at), strength: strengthAt(at) }));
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
