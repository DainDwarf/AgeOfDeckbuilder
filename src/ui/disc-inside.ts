import type { Box, Point } from './design-space';

/** How many bands of the inside one box over it spans: each band a row's upright edges, or the zigzag between two rows. */
// Few and wide: under software drawing each piece laid round a box costs about what a narrower box spares.
const BANDS_A_BOX = 12;

/** A run of hexagons side by side along one row: across from its left edge to its right one, and its upright edges' span down. */
type Row = { left: number; right: number; top: number; bottom: number };

/**
 * Boxes on whole units wholly over these upright hexagons laid in rows, top to bottom and touching,
 * each over a few bands of each row's longest run side by side.
 */
export function insideBoxes(hexagons: readonly (readonly Point[])[]): Box[] {
  if (hexagons.length === 0) return [];
  const spans = hexagons.map((corners) => {
    const xs = corners.map(({ x }) => x);
    const left = Math.min(...xs);
    const upright = corners.filter(({ x }) => x - left < 1e-6).map(({ y }) => y);
    return {
      left,
      right: Math.max(...xs),
      top: Math.min(...upright),
      bottom: Math.max(...upright),
    };
  });
  const width = spans[0].right - spans[0].left;
  const byRow = new Map<number, typeof spans>();
  for (const span of spans) {
    const key = Math.round(span.top);
    byRow.set(key, [...(byRow.get(key) ?? []), span]);
  }
  const rows: Row[] = [...byRow.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, row]) =>
      longestRun(
        row.sort((a, b) => a.left - b.left),
        width,
      ),
    );

  const bands: Row[] = rows.flatMap((row, index) => {
    const next = rows[index + 1];
    if (next === undefined) return [row];
    const between = {
      left: Math.max(row.left, next.left) + width / 2,
      right: Math.min(row.right, next.right) - width / 2,
      top: row.bottom,
      bottom: next.top,
    };
    return [row, between];
  });

  const edges: number[] = [];
  for (let at = 0; at < bands.length; at += BANDS_A_BOX) {
    edges.push(at === 0 ? Math.ceil(bands[at].top) : Math.round(bands[at].top));
  }
  edges.push(Math.floor(bands[bands.length - 1].bottom));
  return edges.slice(1).map((under, index) => {
    const y = edges[index];
    const touched = bands.filter(({ top, bottom }) => bottom > y && top < under);
    const x = Math.ceil(Math.max(...touched.map(({ left }) => left)));
    const right = Math.floor(Math.min(...touched.map(({ right }) => right)));
    return { x, y, width: Math.max(0, right - x), height: under - y };
  });
}

/** The longest run of these hexagons, ordered across, that stand side by side. */
function longestRun(row: readonly Row[], width: number): Row {
  const runs: Row[][] = [];
  for (const span of row) {
    const run = runs[runs.length - 1];
    const last = run?.[run.length - 1];
    if (last !== undefined && Math.abs(span.left - last.right) < width / 100) run.push(span);
    else runs.push([span]);
  }
  const longest = runs.reduce((most, run) => (run.length > most.length ? run : most));
  const [first, last] = [longest[0], longest[longest.length - 1]];
  return { left: first.left, right: last.right, top: first.top, bottom: first.bottom };
}

/**
 * The box cut on whole units to what of it stands within `reach` of these hexagons' boxes, if anything
 * does.
 */
export function boxNear(
  box: Box,
  hexagons: readonly (readonly Point[])[],
  reach: number,
): Box | undefined {
  const near = hexagons
    .map((corners) => {
      const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)];
      return {
        left: Math.min(...xs),
        right: Math.max(...xs),
        top: Math.min(...ys),
        bottom: Math.max(...ys),
      };
    })
    .filter(({ top, bottom }) => bottom + reach > box.y && top - reach < box.y + box.height);
  if (near.length === 0) return undefined;
  const x = Math.max(box.x, Math.floor(Math.min(...near.map(({ left }) => left)) - reach));
  const right = Math.min(
    box.x + box.width,
    Math.ceil(Math.max(...near.map(({ right: edge }) => edge)) + reach),
  );
  return right > x ? { x, y: box.y, width: right - x, height: box.height } : undefined;
}

/**
 * What of the box stands beyond these boxes laid top to bottom and touching: the box whole beyond
 * none, and else over the first, left and right of each, under the last, each piece empty where
 * nothing of it stands.
 */
export function beyondBoxes(box: Box, boxes: readonly Box[]): Box[] {
  if (boxes.length === 0) return [{ ...box }];
  const [right, foot] = [box.x + box.width, box.y + box.height];
  const cut = (left: number, top: number, until: number, under: number): Box => {
    const [x, y] = [Math.max(left, box.x), Math.max(top, box.y)];
    return {
      x,
      y,
      width: Math.max(0, Math.min(until, right) - x),
      height: Math.max(0, Math.min(under, foot) - y),
    };
  };
  const first = boxes[0];
  const last = boxes[boxes.length - 1];
  return [
    cut(-Infinity, -Infinity, Infinity, first?.y ?? Infinity),
    ...boxes.flatMap(({ x, y, width, height }) => [
      cut(-Infinity, y, x, y + height),
      cut(x + width, y, Infinity, y + height),
    ]),
    cut(-Infinity, last === undefined ? Infinity : last.y + last.height, Infinity, Infinity),
  ];
}
