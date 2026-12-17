import type { TileCoords } from '../rules/map';
import { RESOURCES, type Resource } from '../rules/resources';
import type { Group, Stage } from '../rules/stages';
import type { Point } from './design-space';

/**
 * A yield rising from a tile: a side of a glyph's square, how far the glyphs rise, how long the rise
 * lasts at the designed speed, and how long after one tile's yield the next is taken at income.
 */
export const YIELD_RISE = { glyph: 14, lift: 14, length: 1200, gap: 160 } as const;

/** How far into a rise its glyphs stand at their full strength, as a share of its length. */
const WHOLE_UNTIL = 0.6;

/** How many glyphs a row of a tile's yield holds. */
const ROW = 4;

/** A yield rising from a tile: the tile, and one resource to each point it gave, in the resource bar's order. */
export type YieldRise = { readonly tile: TileCoords; readonly owed: readonly Resource[] };

/**
 * The yield a stage raises: a `stock` change carrying a tile, one resource to each point it added to
 * the player's stock; nothing for any other stage, and nothing for one that added nothing there.
 */
export function yieldRiseOf(stage: Stage): YieldRise | undefined {
  if (stage.kind !== 'change' || stage.name !== 'stock' || stage.tile === undefined) {
    return undefined;
  }
  const { before, chronicle, tile } = stage;
  const owed = RESOURCES.flatMap((resource) =>
    Array.from(
      { length: chronicle.resources[resource] - before.resources[resource] },
      () => resource,
    ),
  );
  return owed.length === 0 ? undefined : { tile, owed };
}

/**
 * The stages of an income that hold a gap after them: each that raises a yield where a later stage
 * of that income moves the player's stock or population.
 */
export function yieldGapsIn(income: Group): ReadonlySet<Stage> {
  const gapped = new Set<Stage>();
  let followed = false;
  for (const stage of [...income.stages].reverse()) {
    if (followed && yieldRiseOf(stage) !== undefined) gapped.add(stage);
    followed ||= movesThePlayersCity(stage);
  }
  return gapped;
}

/** Whether a stage moves the player's stock or population. */
function movesThePlayersCity({ before, chronicle }: Stage): boolean {
  return (
    before.population !== chronicle.population ||
    RESOURCES.some((resource) => before.resources[resource] !== chronicle.resources[resource])
  );
}

/** How far up a tile of a climb is heard over the one before it, in cents. */
const CLIMB_STEP = 200;

/** How far over the first tile of a climb the top is heard, in cents: an octave. */
const CLIMB_TOP = 1200;

/** How far over the first tile of a climb the one `before` tiles came before is heard, in cents. */
export function climbedAfter(before: number): number {
  return Math.min(before * CLIMB_STEP, CLIMB_TOP);
}

/** How strong a rise's glyphs stand at a share of its length. */
export function riseStrengthAt(progress: number): number {
  return progress <= WHOLE_UNTIL ? 1 : (1 - progress) / (1 - WHOLE_UNTIL);
}

/**
 * That many glyphs `side` units a side laid about a tile's middle: where each stands off it, in the
 * order handed, touching, four to a row, a tile of more taking a row more under the first, each row
 * centred across on the middle and the rows together on it; and how wide and tall they stand.
 */
export function yieldGlyphsLaid(
  count: number,
  side: number,
): {
  readonly places: readonly Point[];
  readonly width: number;
  readonly height: number;
} {
  const rows = Math.ceil(count / ROW);
  const places = Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / ROW);
    const inRow = Math.min(ROW, count - row * ROW);
    return { x: ((index % ROW) - (inRow - 1) / 2) * side, y: (row - (rows - 1) / 2) * side };
  });
  return { places, width: Math.min(count, ROW) * side, height: rows * side };
}
