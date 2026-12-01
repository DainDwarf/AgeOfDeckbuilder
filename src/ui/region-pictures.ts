/**
 * How many pixels wide and tall every region's picture is, and how many map units one of its pixels
 * shows, its middle on the map's middle tile.
 */
export const REGION_PICTURE = { width: 1330, height: 666, mapUnitsPerPixel: 0.5 } as const;

/** Each region's picture, by the region's name: its key, and its file under the assets folder. */
export const REGION_PICTURES: Readonly<
  Record<string, { readonly key: string; readonly file: string }>
> = {
  temperate: { key: 'region-picture-temperate', file: 'store/regions/temperate.jpg' },
  archipelago: { key: 'region-picture-archipelago', file: 'store/regions/archipelago.jpg' },
};
