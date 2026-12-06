import type { Point } from './border-loops';
import {
  bell,
  clampedShare,
  drawnTo,
  easedOut,
  FLOURISH,
  type FlourishLine,
  GLINT_FILES,
  type GlintAt,
  glintShare,
  glintTurn,
  scatter,
} from './flourish';
import type { WholeFile } from './sheet';

/** Kenney's flare, a texture of its own whole. */
export const FLARE_FILE: WholeFile = { key: 'flare-01', file: 'kenney-particle-pack/flare_01.png' };

/** The line of light along an achievement's row, in the ledger's units. */
export const ROW_LINE: FlourishLine = { core: 1.8, glow: 4, blur: 8 };

/** How far inside a row's top, its far end and its foot the line of light runs. */
const LINE_INSET = { top: 2.5, end: 2.5, foot: 1.5 };

/** The star each glint along a row is, in the order `rowGlintsAt` answers them: the two stars two by two. */
export const ROW_GLINT_STARS: readonly string[] = Array.from(
  { length: 8 },
  (_, at) => GLINT_FILES[Math.floor(at / 2) % GLINT_FILES.length].key,
);

/** How long the check mark takes to land, at the designed speed. */
export const CHECK_MARK_LANDING = 220;

/** How long the row takes to close to its name line, at the designed speed. */
const CLOSING = 300;

/** How long the check mark and the name's step right take to come in, at the designed speed. */
const COMING_IN = 150;

/** How long the name takes to turn to the reached ink once the flourish has ended, at the designed speed. */
const INK_TURN = 300;

/** How far into its closing a row's goal and count are gone. */
const FADED_BY = 0.6;

/** How long after its achievement is reached a row comes to rest, at the designed speed. */
export const ROW_AT_REST = FLOURISH.length + INK_TURN;

/**
 * How long a folded ledger's row stays out once the last row on it has come to rest, at the wall
 * clock's pace.
 */
export const OUT_STAY = 800;

/** How far into its flourish a row stands that long after the reach at the designed speed, 1 once it has ended. */
export function flourishShare(elapsed: number): number {
  return clampedShare(elapsed / FLOURISH.length);
}

/** A share eased into and out of its span, held to between 0 and 1. */
function easedInOut(share: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * clampedShare(share)));
}

/**
 * The two paths the line runs along a row that wide and tall, about its top left corner: from the
 * screen's edge along its top and along its foot, each turning down or up its far end to meet at the
 * middle of it.
 */
export function rowPaths(width: number, height: number): readonly [Point[], Point[]] {
  const end = width - LINE_INSET.end;
  const along = (y: number): Point[] => [
    { x: 0, y },
    { x: end, y },
    { x: end, y: height / 2 },
  ];
  return [along(LINE_INSET.top), along(height - LINE_INSET.foot)];
}

/**
 * The glints along a row's two paths at a share of its flourish, in `ROW_GLINT_STARS`' order: two by
 * two, one on each path, set evenly along them from the screen's edge, the farther along playing later.
 */
export function rowGlintsAt(paths: readonly (readonly Point[])[], progress: number): GlintAt[] {
  const pairs = ROW_GLINT_STARS.length / 2;
  return ROW_GLINT_STARS.map((_, at) => {
    const far = (Math.floor(at / 2) + 0.5) / pairs;
    const own = glintShare(progress, far);
    const { x, y } = drawnTo(paths[at % 2], far).at(-1) as Point;
    return {
      x,
      y,
      width: (31 + 15 * scatter(at)) * own,
      strength: FLOURISH.strength * own,
      turn: glintTurn(at),
    };
  });
}

/**
 * A stamp's sizes, in the units of what it is stamped on: its ring's radius as it opens and once
 * opened, the ring's width, and the flare's width at its fullest.
 */
export type StampSizes = {
  readonly ring: { readonly from: number; readonly to: number; readonly width: number };
  readonly flare: number;
};

/** The check mark's stamp, in the ledger's units. */
export const CHECK_MARK_STAMP: StampSizes = { ring: { from: 5, to: 29, width: 1.8 }, flare: 46 };

/**
 * A stamp of those sizes at a share of the flourish, as the check mark is stamped: how large what is
 * stamped stands against its own size; the ring of light opening round it, its radius, width and
 * strength; and the flare under it, its width and strength.
 */
export function stampAt(
  progress: number,
  sizes: StampSizes,
): {
  readonly scale: number;
  readonly ring: { readonly radius: number; readonly width: number; readonly strength: number };
  readonly flare: { readonly width: number; readonly strength: number };
} {
  const opening = progress / 0.7;
  const flash = bell(progress / 0.5, 0.3);
  const { ring } = sizes;
  return {
    scale: 1 + 1.4 * (1 - easedOut((progress * FLOURISH.length) / CHECK_MARK_LANDING)),
    ring: {
      radius: ring.from + (ring.to - ring.from) * easedOut(opening),
      width: ring.width,
      strength: FLOURISH.strength * (1 - clampedShare(opening)) ** 1.5,
    },
    flare: { width: sizes.flare * flash, strength: 0.8 * FLOURISH.strength * flash },
  };
}

/**
 * An achievement's row that long after the reach at the designed speed: its flourish's share, its
 * height from `open` to `reached`, and how far its goal and count have faded, its check mark come in
 * and its name turned to the reached ink.
 */
export function rowChangeAt(
  elapsed: number,
  { open, reached }: { readonly open: number; readonly reached: number },
): {
  readonly progress: number;
  readonly height: number;
  readonly faded: number;
  readonly came: number;
  readonly inked: number;
} {
  const closed = easedInOut(elapsed / CLOSING);
  return {
    progress: flourishShare(elapsed),
    height: open - (open - reached) * closed,
    faded: clampedShare(closed / FADED_BY),
    came: easedOut(elapsed / COMING_IN),
    inked: easedInOut((elapsed - FLOURISH.length) / INK_TURN),
  };
}
