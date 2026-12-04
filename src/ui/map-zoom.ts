/** How far the map's zoom goes and what it opens on, read off the frame the map is held in. */

import type { Box } from './design-space';
import { TILE_SIZE } from './marks';

/** How close the map comes, on top of the factor the design space renders at. */
export const CLOSEST_ZOOM = 5;

/** How many tiles round the map's middle tile the frame holds as the chronicle screen opens. */
export const OPENED_RADIUS = 8;

/** What one notch of zoom multiplies the zoom by. */
export const ZOOM_PER_NOTCH = 1.3;

/** The room round the whole region at the furthest the map goes, on each side: half a tile's width. */
const ROOM = (Math.sqrt(3) * TILE_SIZE) / 2;

/** A box of the map's own space, by its four sides. */
export type MapBox = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
};

/** The closest zoom that holds the whole box inside the frame. */
export function fitting(box: MapBox, frame: Box): number {
  return Math.min(frame.width / (box.right - box.left), frame.height / (box.bottom - box.top));
}

/**
 * The zoom brought inside what the frame allows the region: out no further than holds the whole of
 * it with its room round it, in no closer than the closest.
 */
export function allowedZoom(zoom: number, region: MapBox, frame: Box): number {
  const roomy = {
    left: region.left - ROOM,
    right: region.right + ROOM,
    top: region.top - ROOM,
    bottom: region.bottom + ROOM,
  };
  return Math.min(Math.max(zoom, fitting(roomy, frame)), CLOSEST_ZOOM);
}
