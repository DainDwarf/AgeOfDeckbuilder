import type { TileCoords } from '../rules/map';

/** How long a walk of that many steps takes at the designed speed. */
export function walkLength(steps: number): number {
  return Math.max(350, 175 * steps);
}

/**
 * A value along a walk at a progress from 0 to 1, out of its value at each tile of the walk in turn:
 * every step takes an equal share of the progress, and the value runs straight across it from the one
 * at the tile it leaves to the one at the tile it reaches.
 */
export function alongWalk(values: readonly number[], progress: number): number {
  const steps = values.length - 1;
  const at = progress * steps;
  const step = Math.min(Math.floor(at), steps - 1);
  return values[step] + (values[step + 1] - values[step]) * (at - step);
}

/** The strength a unit is drawn at on each tile of a walk: whole on a tile in sight, none out of it. */
export function strengthsOn(
  path: readonly TileCoords[],
  inSight: (tile: TileCoords) => boolean,
): number[] {
  return path.map((tile) => (inSight(tile) ? 1 : 0));
}
