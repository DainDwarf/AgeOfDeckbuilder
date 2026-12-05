import { CENTRE, cornersOf, neighbours, type TileCoords } from '../rules/map';
import type { Point } from './border-loops';
import {
  drawnTo,
  FLOURISH,
  type FlourishLine,
  GLINT_FILES,
  type GlintAt,
  glintShare,
  glintTurn,
  lineReach,
  scatter,
} from './flourish';
import { cornerOnLattice, latticeAt, TILE_SIZE } from './marks';

/** A tile's width on the map, every measure of the flourish a share of it. */
const WIDE = Math.sqrt(3) * TILE_SIZE;

/** The line of light, in the map's units. */
export const FLOURISH_LINE: FlourishLine = {
  core: 0.03 * WIDE,
  glow: 0.07 * WIDE,
  blur: 0.13 * WIDE,
};

/** How large the tile lit stands against its tile. */
export const FLOURISH_LIT = 0.97;

/** The star each glint is, round the edge from the corner a flourish starts at: the two in turn. */
export const GLINT_STARS: readonly string[] = Array.from(
  { length: 10 },
  (_, at) => GLINT_FILES[at % GLINT_FILES.length].key,
);

/** A tile's corners about its middle, in the order its faces turn. */
const CORNERS: readonly Point[] = cornersOf(CENTRE).map(cornerOnLattice);

/** How far from a tile's middle the line of light reaches across or down: its corners, the glow and its blur. */
export const LINE_REACH =
  Math.max(...CORNERS.flatMap(({ x, y }) => [Math.abs(x), Math.abs(y)])) + lineReach(FLOURISH_LINE);

/**
 * Where a flourish starts round a tile entering a border: the place, among its corners, of the one
 * farthest along the mean of the ways to the tiles beside it the border held before; of two as far,
 * the first from the lower right corner on.
 */
export function flourishStart(tile: TileCoords, heldBefore: (tile: TileCoords) => boolean): number {
  const from = { x: 0, y: 0 };
  for (const beside of neighbours(tile)) {
    if (!heldBefore(beside)) continue;
    const way = latticeAt({ q: beside.q - tile.q, r: beside.r - tile.r });
    from.x += way.x;
    from.y += way.y;
  }
  let start = 1;
  let farthest = -Infinity;
  for (let step = 0; step < CORNERS.length; step++) {
    const at = (1 + step) % CORNERS.length;
    const along = CORNERS[at].x * from.x + CORNERS[at].y * from.y;
    if (along > farthest) {
      farthest = along;
      start = at;
    }
  }
  return start;
}

/** The corner that many steps round a tile from the corner at `start`, either way. */
function cornerFrom(start: number, steps: number): Point {
  return CORNERS[(((start + steps) % CORNERS.length) + CORNERS.length) % CORNERS.length];
}

/** The two paths the line runs round a tile from the corner at `start` to the opposite one, one each way. */
export function flourishPaths(start: number): readonly [Point[], Point[]] {
  const half = (way: 1 | -1): Point[] =>
    [0, 1, 2, 3].map((steps) => cornerFrom(start, way * steps));
  return [half(1), half(-1)];
}

/**
 * The glints at a share of a flourish starting at the corner at `start`, in `GLINT_STARS`' order: set
 * evenly round the whole edge from that corner, each farther from the corner round the nearer way
 * playing later.
 */
export function glintsAt(start: number, progress: number): GlintAt[] {
  const loop = [0, 1, 2, 3, 4, 5, 6].map((steps) => cornerFrom(start, steps));
  return GLINT_STARS.map((_, at) => {
    const share = (at + 0.5) / GLINT_STARS.length;
    const own = glintShare(progress, Math.min(share, 1 - share) * 2);
    const { x, y } = drawnTo(loop, share).at(-1) as Point;
    return {
      x,
      y,
      width: WIDE * (0.42 + 0.2 * scatter(at)) * own,
      strength: FLOURISH.strength * own,
      turn: glintTurn(at),
    };
  });
}
