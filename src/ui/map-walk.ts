import type { TileCoords } from '../rules/map';

/** How long a tile's painting takes to change at the designed speed. */
export const PAINTING_CHANGE = 400;

/** How long a walk of that many steps takes at the designed speed. */
export function walkLength(steps: number): number {
  return Math.max(350, 175 * steps);
}

/** The strength a unit is drawn at on each tile of a walk: whole on a tile in sight, none out of it. */
export function strengthsOn(
  path: readonly TileCoords[],
  inSight: (tile: TileCoords) => boolean,
): number[] {
  return path.map((tile) => (inSight(tile) ? 1 : 0));
}
