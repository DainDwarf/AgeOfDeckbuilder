import { CENTRE, type TileCoords } from '../src/rules/map';
import type { Point } from '../src/ui/design-space';

/** Where the map's lattice stands: the middles of its middle tile and of the tiles one step from it along q and along r. */
export type Lattice = { readonly middle: Point; readonly alongQ: Point; readonly alongR: Point };

/** A box on the page: its top left corner, its width and its height. */
export type PageBox = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type Side = 'left' | 'top' | 'right' | 'bottom';

/** A place in steps of the lattice along q and along r. */
type Steps = { readonly q: number; readonly r: number };

/** A tile's hexagon in steps about its middle: where each of these stays within one either way. */
const HEXAGON: readonly ((at: Steps) => number)[] = [
  ({ q, r }) => 2 * q + r,
  ({ q, r }) => q + 2 * r,
  ({ q, r }) => q - r,
];

// Two tiles' stretches of a side meet on the edge between them, each worked out from its own middle,
// and stand a rounding apart there.
const SEAM = 1e-9;

// Only the sides are read: a map is dealt as a whole disc (`discAround`, `src/rules/map.ts`), which
// holds no hole a box's inside could reach while its sides stand on the map.
/**
 * The sides of the box that pass over a place no tile of the map stands on, each tile standing on its
 * own hexagon of the lattice: none for a box the map covers.
 */
export function sidesOffTheMap(
  tiles: readonly TileCoords[],
  lattice: Lattice,
  box: PageBox,
): Side[] {
  const steps = stepsOn(lattice);
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  const topLeft = steps({ x: box.x, y: box.y });
  const topRight = steps({ x: right, y: box.y });
  const bottomRight = steps({ x: right, y: bottom });
  const bottomLeft = steps({ x: box.x, y: bottom });
  const sides: readonly [Side, Steps, Steps][] = [
    ['left', bottomLeft, topLeft],
    ['top', topLeft, topRight],
    ['right', topRight, bottomRight],
    ['bottom', bottomRight, bottomLeft],
  ];
  return sides.filter(([, from, to]) => !covered(tiles, from, to)).map(([side]) => side);
}

/**
 * A box about the map's middle tile, in whole map units: where its top left corner stands from the
 * tile's middle, its width and its height.
 */
export type MapCut = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/**
 * A picture's cut about the map's middle tile: as many map units as the picture shows, `mapUnitsPerPixel`
 * of them to each of its pixels.
 */
export function cutAboutMiddle(
  picture: { readonly width: number; readonly height: number },
  mapUnitsPerPixel: number,
): MapCut {
  const width = Math.round(picture.width * mapUnitsPerPixel);
  const height = Math.round(picture.height * mapUnitsPerPixel);
  return { x: Math.round(-width / 2), y: Math.round(-height / 2), width, height };
}

/**
 * The cut's box on the page, in whole pixels of the page: the map's middle tile standing at `middle`,
 * and a map unit being `unit` pixels of the page across.
 */
export function cutOnPage(cut: MapCut, middle: Point, unit: number): PageBox {
  // Chromium cuts a clip's size to whole pixels of the page before it scales it to the density, so a
  // box of 819.05 by 380.95 comes out 3440 by 1596, and one of 819 by 381 comes out 3440 by 1600.
  const x = Math.round(middle.x + cut.x * unit);
  const y = Math.round(middle.y + cut.y * unit);
  return { x, y, width: Math.round(cut.width * unit), height: Math.round(cut.height * unit) };
}

/** Where a place on the page stands in steps of the lattice about its middle tile. */
function stepsOn({ middle, alongQ, alongR }: Lattice): (at: Point) => Steps {
  const q = { x: alongQ.x - middle.x, y: alongQ.y - middle.y };
  const r = { x: alongR.x - middle.x, y: alongR.y - middle.y };
  const across = q.x * r.y - q.y * r.x;
  return ({ x, y }) => {
    const dx = x - middle.x;
    const dy = y - middle.y;
    return { q: (dx * r.y - dy * r.x) / across, r: (q.x * dy - q.y * dx) / across };
  };
}

/** Whether the tiles' hexagons cover the whole line from one place to the other. */
function covered(tiles: readonly TileCoords[], from: Steps, to: Steps): boolean {
  const stretches = tiles
    .map((tile) => stretchOver(tile, from, to))
    .filter((stretch) => stretch !== undefined)
    .sort((one, other) => one[0] - other[0]);
  let reached = 0;
  for (const [start, end] of stretches) {
    if (start > reached + SEAM) return false;
    reached = Math.max(reached, end);
  }
  return reached >= 1 - SEAM;
}

/**
 * The stretch of the line from one place to the other that the tile's hexagon holds, as the share of
 * the way along it where the stretch starts and where it ends; nothing where the hexagon holds none.
 */
function stretchOver(
  tile: TileCoords,
  from: Steps,
  to: Steps,
): readonly [number, number] | undefined {
  const off = { q: from.q - (tile.q - CENTRE.q), r: from.r - (tile.r - CENTRE.r) };
  const way = { q: to.q - from.q, r: to.r - from.r };
  let start = 0;
  let end = 1;
  for (const read of HEXAGON) {
    const at = read(off);
    const along = read(way);
    if (along === 0) {
      if (Math.abs(at) > 1) return undefined;
      continue;
    }
    const one = (-1 - at) / along;
    const other = (1 - at) / along;
    start = Math.max(start, Math.min(one, other));
    end = Math.min(end, Math.max(one, other));
  }
  return start <= end ? [start, end] : undefined;
}
