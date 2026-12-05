import { CENTRE, cornersOf, neighbours, type TileCoords } from '../rules/map';
import type { Point } from './border-loops';
import { cornerOnLattice, latticeAt, TILE_SIZE } from './marks';
import type { WholeFile } from './sheet';

/** The flourish of a tile entering a border: how long it lasts at the designed speed, and how strong it plays. */
export const BORDER_FLOURISH = { length: 700, strength: 0.8 } as const;

/** A tile's width on the map, every measure of the flourish a share of it. */
const WIDE = Math.sqrt(3) * TILE_SIZE;

/**
 * The line of light, in the map's units: how wide its core is and how strong it stands, how wide the
 * glow under it is and how strong it stands, and how far the glow is blurred.
 */
export const FLOURISH_LINE = {
  core: 0.03 * WIDE,
  coreStrength: BORDER_FLOURISH.strength,
  glow: 0.07 * WIDE,
  glowStrength: 0.45 * BORDER_FLOURISH.strength,
  blur: 0.13 * WIDE,
} as const;

/** How large the tile lit stands against its tile. */
export const FLOURISH_LIT = 0.97;

/** How far into a flourish its line is drawn whole and stands at its full strength, as a share of its length. */
const LINE_DRAWN = 0.6;

/** How far into a flourish the tile lit stands at its full strength, as a share of its length. */
const LIT_RISE = 0.2;

/** How far into its own play a glint stands at its full size and strength, as a share of it. */
const GLINT_RISE = 0.4;

/** How long a glint plays, as a share of the flourish. */
const GLINT_LENGTH = 0.5;

/** Kenney's two stars, each a texture of its own whole. */
export const GLINT_FILES: readonly WholeFile[] = [
  { key: 'glint-star-06', file: 'kenney-particle-pack/star_06.png' },
  { key: 'glint-star-01', file: 'kenney-particle-pack/star_01.png' },
];

/** The star each glint is, round the edge from the corner a flourish starts at: the two in turn. */
export const GLINT_STARS: readonly string[] = Array.from(
  { length: 10 },
  (_, at) => GLINT_FILES[at % GLINT_FILES.length].key,
);

/** A tile's corners about its middle, in the order its faces turn. */
const CORNERS: readonly Point[] = cornersOf(CENTRE).map(cornerOnLattice);

/** How far from a tile's middle the line of light reaches across or down: its corners, the glow and its blur. */
export const LINE_REACH =
  Math.max(...CORNERS.flatMap(({ x, y }) => [Math.abs(x), Math.abs(y)])) +
  FLOURISH_LINE.glow / 2 +
  1.5 * FLOURISH_LINE.blur;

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

/** A path drawn out to that share of its length: its corners up to there, then the point it reaches. */
export function drawnTo(path: readonly Point[], share: number): Point[] {
  const lengths = path
    .slice(1)
    .map((corner, at) => Math.hypot(corner.x - path[at].x, corner.y - path[at].y));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  const drawn = [path[0]];
  for (const [at, length] of lengths.entries()) {
    const [from, to] = [path[at], path[at + 1]];
    if (left <= length) {
      const part = left / length;
      drawn.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
      break;
    }
    drawn.push(to);
    left -= length;
  }
  return drawn;
}

/** A share eased out of its start: `1 − (1 − v)²`, held to between 0 and 1. */
function easedOut(share: number): number {
  return 1 - (1 - Math.min(1, Math.max(0, share))) ** 2;
}

/** A rise from nothing to 1 over the first `rise` of a span and an even fall to nothing after, nothing outside it. */
function bell(share: number, rise: number): number {
  if (share <= 0 || share >= 1) return 0;
  return share < rise ? share / rise : 1 - (share - rise) / (1 - rise);
}

/** The line at a share of the flourish: how much of each path is drawn, and how strong it stands against its own. */
export function lineAt(progress: number): { readonly drawn: number; readonly strength: number } {
  return {
    drawn: easedOut(progress / LINE_DRAWN),
    strength: progress < LINE_DRAWN ? 1 : 1 - (progress - LINE_DRAWN) / (1 - LINE_DRAWN),
  };
}

/** The tile lit at a share of the flourish: the strength it is laid at, and the strength it is added at as light. */
export function litAt(progress: number): { readonly laid: number; readonly added: number } {
  const strength = BORDER_FLOURISH.strength * bell(progress, LIT_RISE);
  return { laid: strength * 0.5, added: strength * 0.25 };
}

/** One fixed scatter, between 0 and 1, so every flourish plays alike. */
function scatter(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A glint at a moment: where it stands about its tile's middle, how wide, how strong, and its turn. */
export type GlintAt = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly strength: number;
  readonly turn: number;
};

/**
 * The glints at a share of a flourish starting at the corner at `start`, in `GLINT_STARS`' order: set
 * evenly round the whole edge from that corner, each playing over half the flourish, from later the
 * farther it stands from the corner round the nearer way.
 */
export function glintsAt(start: number, progress: number): GlintAt[] {
  const loop = [0, 1, 2, 3, 4, 5, 6].map((steps) => cornerFrom(start, steps));
  return GLINT_STARS.map((_, at) => {
    const share = (at + 0.5) / GLINT_STARS.length;
    const far = Math.min(share, 1 - share) * 2;
    const own = bell((progress - (1 - GLINT_LENGTH) * far) / GLINT_LENGTH, GLINT_RISE);
    const { x, y } = drawnTo(loop, share).at(-1) as Point;
    return {
      x,
      y,
      width: WIDE * (0.42 + 0.2 * scatter(at)) * own,
      strength: BORDER_FLOURISH.strength * own,
      turn: 0.4 * scatter(at + 3),
    };
  });
}
