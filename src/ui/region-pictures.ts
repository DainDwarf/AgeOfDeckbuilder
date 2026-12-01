import type { Catalogue } from '../rules/catalogue';
import { PANEL_PICTURE } from './launch-layout';
import { TILE_SIZE } from './marks';
import type { Made, Sheet } from './sheet';

/**
 * How many pixels wide and tall every region's picture is, and how many map units one of its pixels
 * shows, its middle on the map's middle tile.
 */
export const REGION_PICTURE = { width: 1330, height: 666, mapUnitsPerPixel: 0.5 } as const;

/** Each region's picture, by the region's name: its file under the assets folder. */
const REGION_PICTURES: Readonly<Record<string, { readonly file: string }>> = {
  temperate: { file: 'store/regions/temperate.jpg' },
  archipelago: { file: 'store/regions/archipelago.jpg' },
};

/** The key of the sheet the launch screen's region pictures are painted into. */
export const REGION_SHEET_KEY = 'region-pictures';

/** How many pixels a unit of a region's round and of the panel's picture is painted across. */
export const REGION_PIXELS = 2;

/** How many tiles across a region's round shows, about its picture's middle. */
const ROUND_TILES = 8;

/** How many pixels across a region's round is painted, near `REGION_PIXELS` to a unit inside the selected one's rim. */
export const ROUND_PIXELS = 256;

/** A region's picture; a region with none is refused. */
export function regionPictureOf(region: string): { readonly file: string } {
  if (!Object.hasOwn(REGION_PICTURES, region)) {
    throw new Error(`no picture stands for the region ${region}`);
  }
  return REGION_PICTURES[region];
}

/** The frames of the region sheet a region's round and its panel's picture stand in. */
export function regionFramesOf(region: string): { readonly round: string; readonly panel: string } {
  return { round: `round-${region}`, panel: `panel-${region}` };
}

/** A region's round: a square about its picture's middle, `ROUND_TILES` across, painted round. */
function roundMade(region: string): Made {
  const { file } = regionPictureOf(region);
  const side = ROUND_PIXELS;
  const cut = (ROUND_TILES * Math.sqrt(3) * TILE_SIZE) / REGION_PICTURE.mapUnitsPerPixel;
  return {
    frame: regionFramesOf(region).round,
    width: side,
    height: side,
    paint: (context, paintingIn) => {
      const from = paintingIn(REGION_SHEET_KEY, file);
      context.beginPath();
      context.arc(side / 2, side / 2, side / 2, 0, 2 * Math.PI);
      context.clip();
      context.drawImage(
        from.canvas,
        from.x + (from.width - cut) / 2,
        from.y + (from.height - cut) / 2,
        cut,
        cut,
        0,
        0,
        side,
        side,
      );
    },
  };
}

/** A region's picture at the panel's head: its whole width, about its middle, its corners rounded. */
function panelMade(region: string): Made {
  const { file } = regionPictureOf(region);
  const { width, height, radius } = PANEL_PICTURE;
  const wide = width * REGION_PIXELS;
  const tall = height * REGION_PIXELS;
  return {
    frame: regionFramesOf(region).panel,
    width: wide,
    height: tall,
    paint: (context, paintingIn) => {
      const from = paintingIn(REGION_SHEET_KEY, file);
      const cut = (from.width * tall) / wide;
      context.beginPath();
      context.roundRect(0, 0, wide, tall, radius * REGION_PIXELS);
      context.clip();
      context.drawImage(
        from.canvas,
        from.x,
        from.y + (from.height - cut) / 2,
        from.width,
        cut,
        0,
        0,
        wide,
        tall,
      );
    },
  };
}

/**
 * The sheet each region's round and panel's picture is painted into, off its picture; a region of
 * the catalogue with no picture is refused.
 */
export function regionSheet(catalogue: Catalogue): Sheet {
  const regions = [
    ...new Set(Object.values(catalogue.ages).flatMap(({ regions }) => Object.keys(regions))),
  ];
  return {
    key: REGION_SHEET_KEY,
    files: regions.map((region) => regionPictureOf(region).file),
    made: [...regions.map(panelMade), ...regions.map(roundMade)],
    side: 2048,
    rowGap: 8,
    columnGap: 8,
  };
}
