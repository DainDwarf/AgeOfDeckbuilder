import type { Point } from './design-space';
import {
  bell,
  clampedShare,
  drawnTo,
  easedInOut,
  easedOut,
  FLOURISH,
  type FlourishLine,
  GLINT_FILES,
  glintShare,
  glintTurn,
  landedScale,
  type ParticleAt,
  type StampLanding,
  scatter,
} from './flourish';
import type { WholeFile } from './sheet';

/** Kenney's flare, a texture of its own whole. */
export const FLARE_FILE: WholeFile = {
  key: 'flare-01',
  file: 'store/kenney-particle-pack/flare_01.png',
};

/** Kenney's ring, a texture of its own whole. */
export const RING_FILE: WholeFile = {
  key: 'circle-02',
  file: 'store/kenney-particle-pack/circle_02.png',
};

/** The line of light along an achievement's row, in the ledger's units. */
export const ROW_LINE: FlourishLine = { core: 1.8, glow: 4, blur: 8 };

/** How far inside a row's top, its far end and its foot the line of light runs. */
const LINE_INSET = { top: 2.5, end: 2.5, foot: 1.5 };

/** The star each glint along a row is, in the order `rowGlintsAt` answers them: the two stars two by two. */
export const ROW_GLINT_STARS: readonly string[] = Array.from(
  { length: 8 },
  (_, at) => GLINT_FILES[Math.floor(at / 2) % GLINT_FILES.length].key,
);

/** How the check mark lands, and war's glyph with it. */
export const CHECK_MARK_LANDING: StampLanding = { from: 2.4, length: 220 };

/** How large what lands as the check mark does stands against its own size at a share of the flourish. */
export function checkMarkScale(progress: number): number {
  return landedScale(progress * FLOURISH.length, CHECK_MARK_LANDING);
}

/** How long a row takes to turn between its open reading and its name line, either way, at the designed speed. */
export const ROW_TURN = 300;

/** How long the check mark and the name's step right take to come in, at the designed speed. */
const COMING_IN = 150;

/** How long the name takes to turn to the reached ink once the flourish has ended, at the designed speed. */
const INK_TURN = 300;

/** How far into its closing a row's goal and count are gone. */
const FADED_BY = 0.6;

/** How long after its achievement is reached a row comes to rest, at the designed speed. */
export const ROW_AT_REST = FLOURISH.length + INK_TURN;

/** How far a name has turned to its reached ink that long into its flourish, at the designed speed: from the flourish's end. */
export function nameTurnedAt(elapsed: number): number {
  return easedInOut((elapsed - FLOURISH.length) / INK_TURN);
}

/** How long a subgoal no longer met takes to turn back to its bullet and the pale ink, at the designed speed. */
export const UNCHECKING = INK_TURN;

/**
 * What a check mark lands on that long after it is met at the designed speed, a row's name or a
 * subgoal's line: its flourish's share, how far its check mark has come in, and how far its words
 * have turned to the reached ink.
 */
export function checkedAt(elapsed: number): {
  readonly progress: number;
  readonly came: number;
  readonly inked: number;
} {
  return {
    progress: flourishShare(elapsed),
    came: easedOut(elapsed / COMING_IN),
    inked: nameTurnedAt(elapsed),
  };
}

/**
 * A subgoal's line that long after it is no longer met at the designed speed: how far its check mark
 * still stands over its bullet, and how far its words still stand in the reached ink.
 */
export function uncheckedAt(elapsed: number): { readonly came: number; readonly inked: number } {
  const left = 1 - easedInOut(elapsed / UNCHECKING);
  return { came: left, inked: left };
}

/**
 * How long a folded ledger's row stays out once the last row on it has come to rest, at the wall
 * clock's pace.
 */
export const OUT_STAY = 800;

/** How far into its flourish a row stands that long after the reach at the designed speed, 1 once it has ended. */
export function flourishShare(elapsed: number): number {
  return clampedShare(elapsed / FLOURISH.length);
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
 * The glints along two edges at a share of a row's flourish, `size` times as wide as a row's, in
 * `ROW_GLINT_STARS`' order: two by two, one on each edge, set evenly along them, the farther along
 * playing later; `placeOf` places a glint that far along the first edge, 0, or the second, 1.
 */
export function glintsAlong(
  placeOf: (far: number, edge: number) => Point,
  progress: number,
  size = 1,
): ParticleAt[] {
  const pairs = ROW_GLINT_STARS.length / 2;
  return ROW_GLINT_STARS.map((_, at) => {
    const far = (Math.floor(at / 2) + 0.5) / pairs;
    const own = glintShare(progress, far);
    const { x, y } = placeOf(far, at % 2);
    return {
      x,
      y,
      width: size * (31 + 15 * scatter(at)) * own,
      strength: FLOURISH.strength * own,
      turn: glintTurn(at),
    };
  });
}

/** The glints along a row's two paths at a share of its flourish, from the screen's edge. */
export function rowGlintsAt(paths: readonly (readonly Point[])[], progress: number): ParticleAt[] {
  return glintsAlong((far, edge) => drawnTo(paths[edge], far).at(-1) as Point, progress);
}

/**
 * A stamp's sizes, in the units of what it is stamped on: its ring's radius as it opens and once
 * opened, and the flare's width at its fullest.
 */
export type StampSizes = {
  readonly ring: { readonly from: number; readonly to: number };
  readonly flare: number;
};

/** The check mark's stamp, in the ledger's units. */
export const CHECK_MARK_STAMP: StampSizes = { ring: { from: 5, to: 29 }, flare: 46 };

/**
 * A stamp of those sizes at a share of the flourish, as the check mark is stamped: the ring of light
 * opening round what is stamped, its radius and strength; and the flare under it, its width and
 * strength.
 */
export function stampAt(
  progress: number,
  sizes: StampSizes,
): {
  readonly ring: { readonly radius: number; readonly strength: number };
  readonly flare: { readonly width: number; readonly strength: number };
} {
  const opening = progress / 0.7;
  const flash = bell(progress / 0.5, 0.3);
  const { ring } = sizes;
  return {
    ring: {
      radius: ring.from + (ring.to - ring.from) * easedOut(opening),
      strength: FLOURISH.strength * (1 - clampedShare(opening)) ** 1.5,
    },
    flare: { width: sizes.flare * flash, strength: 0.8 * FLOURISH.strength * flash },
  };
}

/**
 * A row turning between its open reading and its name line, that long into the turn at the designed
 * speed, toward the line or away from it: how far it stands closed, and how far what it reads under its
 * name line has faded.
 */
export function rowTurnAt(
  elapsed: number,
  toward: 'line' | 'open',
): { readonly closed: number; readonly faded: number } {
  const closed = easedInOut(shareTowardLine(clampedShare(elapsed / ROW_TURN), toward));
  return { closed, faded: clampedShare(closed / FADED_BY) };
}

/** A share of a row's turn as the share of the way from its open reading to its name line. */
function shareTowardLine(share: number, toward: 'line' | 'open'): number {
  switch (toward) {
    case 'line':
      return share;
    case 'open':
      return 1 - share;
  }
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
  const { closed, faded } = rowTurnAt(elapsed, 'line');
  return { ...checkedAt(elapsed), height: open - (open - reached) * closed, faded };
}
