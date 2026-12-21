import {
  ARMS,
  type Corner,
  cornerKey,
  cornersOf,
  type FeatureId,
  type ImprovementId,
  type River,
  type Tile,
  type TileCoords,
} from '../rules/map';
import { featureKind, type MapContent } from '../rules/map-kinds';
import { ARMS_ICONS, GOODS_ICONS } from './art-box';
import { EVERY_GLYPH_FILE } from './cast';
import type { Point } from './design-space';
import { grownOf, haloOf } from './fade';
import { css, cssWash, LOOK, type Wash } from './look';
import { aroundPicture, type Made, type Picture, roomFor, type Sheet, washed } from './sheet';

/** What a feature's tile wears beside its icon: a herd of its animal, his pond, or its painting tinted. */
export type FeatureDress =
  | { readonly kind: 'herd' }
  | { readonly kind: 'pond' }
  | { readonly kind: 'tint'; readonly wash: Wash; readonly composite: GlobalCompositeOperation };

/** His resource icon each feature wears, by its file's name in his pack, and what its tile wears beside it. */
const FEATURE_LOOKS: Readonly<
  Record<string, { readonly icon: string; readonly dress: FeatureDress }>
> = {
  fertile: {
    icon: 'tobacco',
    dress: { kind: 'tint', wash: LOOK.fertileTint, composite: 'overlay' },
  },
  deer: { icon: 'deer', dress: { kind: 'herd' } },
  cattle: { icon: 'cow', dress: { kind: 'herd' } },
  flint: { icon: 'limestone', dress: { kind: 'tint', wash: LOOK.flintTint, composite: 'color' } },
  oasis: { icon: 'water', dress: { kind: 'pond' } },
};

/** How many copies of its animal a herd's tile carries. */
export const HERD_COPIES = 3;

/** How wide a copy of a herd's animal is, and how far across and down from the middle each may lie. */
export const HERD_WIDTH = 8;
const HERD_SPREAD = { x: 16, y: 5 };

/** How far down his painting of a herd's animal its feet stand, as a share of its height: the point it grazes about. */
export const HERD_FOOT = 0.92;

/** A copy of a herd's animal on its tile: its middle about the tile's, and whether it is flipped. */
export type HerdCopy = { readonly x: number; readonly y: number; readonly flipped: boolean };

/** The copies of its animal a herd lays on the tile at that place, each `HERD_WIDTH` wide. */
export function herdOn({ q, r }: TileCoords): HerdCopy[] {
  return Array.from({ length: HERD_COPIES }, (_, copy) => {
    const across = pickOf(q * 7 + copy, r * 13 + 3 * copy, 1000) / 1000;
    const down = pickOf(r * 11 + 5 * copy, q * 3 + copy, 1000) / 1000;
    return {
      x: (across * 2 - 1) * HERD_SPREAD.x,
      y: (down * 2 - 1) * HERD_SPREAD.y,
      flipped: pickOf(q + copy, r - copy, 2) === 1,
    };
  });
}

/** How wide a feature's icon stands, in the map's units. */
export const ICON_WIDTH = 14;

/** How far above a tile's middle the row of its feature and its improvements stands. */
export const ROW_RISE = 15;

/** The disc under an icon of a tile's row, and its rim, in the map's units. */
export const DISC_RADIUS = 9;
export const DISC_RIM = 1;

/** What a disc of a tile's row is painted in: its fill, and its rim. */
export type DiscLook = { readonly fill: Wash; readonly rim: Wash };

/** The disc a feature's icon stands on: dark, with a pale rim. */
export const FEATURE_DISC: DiscLook = { fill: LOOK.featureDisc, rim: LOOK.featureDiscRim };

/** The disc an improvement's icon stands on: pale, in the stone everything worked is, with a dark rim. */
export const IMPROVEMENT_DISC: DiscLook = {
  fill: { colour: LOOK.workedStone, strength: LOOK.improvementDisc },
  rim: { colour: LOOK.mapOutline, strength: LOOK.improvementDiscRim },
};

/** How far apart two discs of a tile's row stand, centre to centre, a unit between them, in the map's units. */
export const DISC_PITCH = 2 * DISC_RADIUS + 1;

/** How wide his file is, how tall, and how far down it the middle of his hexagon lies, in his pixels. */
export const PAINTING = { width: 256, height: 384, middle: 256 };

export const TILE_SIZE = 24;

/** A tile's width on the map, across its two upright edges. */
export const TILE_WIDTH = Math.sqrt(3) * TILE_SIZE;

/** How much the map's lattice is squashed down: rows three quarters of a tile's width apart (docs/LOOK-MAP.md). */
export const SQUASH = 0.75 / (Math.sqrt(3) / 2);

/** How much wider than its tile a face is drawn, so no seam of the page shows between neighbours. */
const FACE_OVERLAP = 1.04;

/** How much smaller than his file anything painted beside his tile is drawn: a tile's width to his. */
export const PAINTED_SCALE = TILE_WIDTH / PAINTING.width;

/** How much smaller than his file a face is drawn, and anything painted at his tile's scale. */
export const FACE_SCALE = PAINTED_SCALE * FACE_OVERLAP;

/** Where a tile's middle stands on the map's lattice about the middle of the tile at its centre. */
export function latticeAt({ q, r }: TileCoords): Point {
  return { x: TILE_WIDTH * (q + r / 2), y: 1.5 * TILE_SIZE * SQUASH * r };
}

/** Where a corner of the tile lattice stands about the middle of the tile at the map's centre. */
export function cornerOnLattice({ x, y }: Corner): Point {
  return { x: (x * TILE_WIDTH) / 2, y: ((y * TILE_SIZE) / 2) * SQUASH };
}

/** What a feature looks like; a feature with no icon is refused. */
function featureLookOf(feature: string): { readonly icon: string; readonly dress: FeatureDress } {
  return drawn(FEATURE_LOOKS, feature, 'no icon is drawn for the feature');
}

/**
 * David Baumgart's paintings of each terrain: his pack's folder, the stem his files' names start
 * with, how many he painted.
 */
const TERRAIN_FACES: Readonly<
  Record<string, { readonly pack: string; readonly stem: string; readonly count: number }>
> = {
  plain: { pack: 'hex-basic-terrain-set', stem: 'hexPlains', count: 4 },
  forest: { pack: 'hex-basic-terrain-set', stem: 'hexForestBroadleaf', count: 4 },
  hills: { pack: 'hex-basic-terrain-set', stem: 'hexHighlands', count: 4 },
  mountain: { pack: 'hex-basic-terrain-set', stem: 'hexMountain', count: 4 },
  desert: { pack: 'hex-basic-terrain-set', stem: 'hexDesertDunes', count: 4 },
  coast: { pack: 'hex-rivers-coasts-and-seas', stem: 'hexLake', count: 4 },
  ocean: { pack: 'hex-rivers-coasts-and-seas', stem: 'hexOceanCalm', count: 4 },
};

/** The files that many of his paintings of one stem are, numbered from nought, under the assets folder. */
function numberedFiles(folder: string, stem: string, count: number): string[] {
  return Array.from(
    { length: count },
    (_, at) => `store/${folder}/${stem}${String(at).padStart(2, '0')}.png`,
  );
}

/** The files a terrain's paintings are, under the assets folder; a terrain with none is refused. */
export function paintingsOf(terrain: string): string[] {
  const { pack, stem, count } = drawn(TERRAIN_FACES, terrain, 'no painting faces the terrain');
  return numberedFiles(`${pack}/Tiles`, stem, count);
}

// His coast files name their edges north-west, north-east, east, south-east, south-west, west, one
// character each: the places of those edges in the order `neighbours` walks them.
const SHORE_EDGES: readonly number[] = [2, 1, 0, 5, 4, 3];

/** The two files his coast along the edges a mask names is painted in, under the assets folder. */
function shoreFiles(mask: string): string[] {
  return ['00', '01'].map(
    (painting) => `store/hex-rivers-coasts-and-seas/Coasts/hexCoast${mask}-${painting}.png`,
  );
}

/**
 * The paintings of the shore along the edges of a water tile that meet land, each edge read in the
 * order `neighbours` walks them; none where no edge does.
 */
export function shorePaintingsOf(land: readonly boolean[]): string[] {
  const mask = SHORE_EDGES.map((edge) => (land[edge] ? '1' : '0')).join('');
  return mask.includes('1') ? shoreFiles(mask) : [];
}

/** His four voids, under the assets folder. */
export const VOIDS: readonly string[] = numberedFiles('hex-basic-terrain-set/Tiles', 'hexVoid', 4);

/** His clearings of a terrain, each by its file under the assets folder. */
const CLEARINGS: Readonly<Record<string, readonly string[]>> = {
  forest: numberedFiles('hex-medieval-fantasy-locations/Tiles', 'hexForestBroadleafClearing', 2),
};

/** His clearings of a terrain; none where he painted none. */
export function clearingsOf(terrain: string): readonly string[] {
  return Object.hasOwn(CLEARINGS, terrain) ? CLEARINGS[terrain] : [];
}

/** The painting a tile's face wears, and the sheet that holds it. */
export type FacePainting = { readonly sheet: string; readonly painting: string };

/**
 * The painting a tile's face wears, picked by its place on the disc: his clearing of its terrain
 * under a building or an improvement that clears it, where he painted any, else his painting of it;
 * tinted where the feature on it tints it.
 */
export function facePaintingOn(
  {
    terrain,
    feature,
    building,
    improvements,
  }: Pick<Tile, 'terrain' | 'feature' | 'building' | 'improvements'>,
  coord: TileCoords,
): FacePainting {
  const cleared =
    building !== undefined || improvements.some(clearsItsTile) ? clearingsOf(terrain) : [];
  const painting = paintingOn(cleared.length > 0 ? cleared : paintingsOf(terrain), coord);
  if (feature !== undefined && featureDressOf(feature).kind === 'tint') {
    return { sheet: FEATURE_SHEET_KEY, painting: tintedName(painting, feature) };
  }
  return { sheet: FACE_SHEET.key, painting };
}

/** The sheet every terrain's paintings, every shore's, his voids and his clearings are drawn into. */
export const FACE_SHEET: Sheet = {
  key: 'faces',
  files: [
    ...Object.keys(TERRAIN_FACES).flatMap(paintingsOf),
    ...Array.from({ length: 2 ** SHORE_EDGES.length - 1 }, (_, at) =>
      shoreFiles((at + 1).toString(2).padStart(SHORE_EDGES.length, '0')),
    ).flat(),
    ...VOIDS,
    ...Object.values(CLEARINGS).flat(),
  ],
  side: 4096,
  rowGap: 16,
};

/**
 * One painting a building is drawn with: his files, one picked by the tile's place; its size against
 * the size he painted it at beside his tile, or his whole tile; its middle about the tile's; and on
 * the piece a building smokes from, the roof the smoke rises out of in each file, in his pixels.
 */
export type BuildingPiece = {
  readonly files: readonly string[];
  readonly size: number | 'tile';
  readonly x: number;
  readonly y: number;
  readonly roofs?: Readonly<Record<string, Point>>;
};

/**
 * How a building's piece or an improvement's painting is laid about its place: his whole tile at a
 * face's scale, his hexagon's middle on that place, and any other at its size about its own middle;
 * how far down his file that place lies is a share of the file's height.
 */
export function pieceLaying(size: BuildingPiece['size']): {
  readonly scale: number;
  readonly down: number;
} {
  return size === 'tile'
    ? { scale: FACE_SCALE, down: PAINTING.middle / PAINTING.height }
    : { scale: size * PAINTED_SCALE, down: 0.5 };
}

/**
 * A building drawn as his paintings: whether they lie on the patch, the pieces, back first, and
 * whether they leave an improvement's painting room beside them.
 */
export type BuildingPaintings = {
  readonly patch: boolean;
  readonly pieces: readonly BuildingPiece[];
  readonly leavesRoom?: true;
};

const LOCATIONS = 'store/hex-medieval-fantasy-locations/Decor';

/** One piece of one file. */
function piece(file: string, size: number | 'tile', x: number, y: number): BuildingPiece {
  return { files: [file], size, x, y };
}

/** One piece of one file the building smokes from, out of that roof. */
function smokingPiece(
  file: string,
  size: number | 'tile',
  x: number,
  y: number,
  roof: Point,
): BuildingPiece {
  return { ...piece(file, size, x, y), roofs: { [file]: roof } };
}

const YURT = `${LOCATIONS}/houseYurt00.png`;
const FURS = `${GOODS_ICONS}/furs.png`;
const IVORY = `${GOODS_ICONS}/ivory.png`;
const CAVE_MOUTH = `${LOCATIONS}/undergroundPassage00.png`;
const TALL_BARROW = `${LOCATIONS}/barrow00.png`;
const LOW_BARROW = `${LOCATIONS}/barrow01.png`;
const DOCK = 'store/hex-rivers-coasts-and-seas/Decor/dockE00.png';
const NET = 'store/ancient-icons/fishing_net.png';
const ROCKS = numberedFiles('hex-basic-terrain-set/Decor', 'rocks', 4);

const STANDING_STONES = piece(`${LOCATIONS}/standingStones.png`, 'tile', 0, 0);

const VILLAGES = numberedFiles('hex-medieval-fantasy-locations/Decor', 'villageThatched', 4);

/** His thatched village, one of his four picked by the tile's place, smoking from its back hut. */
const VILLAGE: BuildingPaintings = {
  patch: false,
  pieces: [
    {
      files: VILLAGES,
      size: 'tile',
      x: 0,
      y: 0,
      roofs: {
        [VILLAGES[0]]: { x: 150, y: 136 },
        [VILLAGES[1]]: { x: 110, y: 128 },
        [VILLAGES[2]]: { x: 128, y: 130 },
        [VILLAGES[3]]: { x: 150, y: 138 },
      },
    },
  ],
};

const PAINTED_CAVE: BuildingPaintings = { patch: false, pieces: [piece(CAVE_MOUTH, 0.9, 0, -2.3)] };

const OLD_CAIRN: BuildingPaintings = {
  patch: false,
  pieces: [piece(TALL_BARROW, 1.5, 6.5, -4.9), piece(LOW_BARROW, 1.7, -4.5, 2.9)],
};

const BEAST_BONES: BuildingPaintings = { patch: false, pieces: [piece(IVORY, 0.9, 0, -1)] };

/** Every building's paintings. */
const BUILDING_PAINTINGS: Readonly<Record<string, BuildingPaintings>> = {
  hearth: {
    patch: false,
    pieces: [
      smokingPiece(YURT, 1.05, 0.5, -6.7, { x: 50, y: 7 }),
      piece(YURT, 0.95, -8.3, 3.2),
      piece(YURT, 1, 8.3, 4.4),
    ],
  },
  village: VILLAGE,
  'neutral-village': VILLAGE,
  shelter: {
    patch: false,
    pieces: [piece(`${LOCATIONS}/houseLonghouse00.png`, 1.45, 0, -2.5)],
    leavesRoom: true,
  },
  farm: {
    patch: false,
    pieces: [
      piece(`${LOCATIONS}/granaryThatched00.png`, 2, 3, -9.5),
      piece(`${LOCATIONS}/field00.png`, 1.2, -5.5, 4.5),
    ],
    leavesRoom: true,
  },
  tannery: {
    patch: false,
    pieces: [piece(`${LOCATIONS}/foresterShed00.png`, 1.4, 0, -6), piece(FURS, 0.65, -6.4, 6)],
    leavesRoom: true,
  },
  megalith: {
    patch: false,
    pieces: [piece(`${LOCATIONS}/barrow03.png`, 2.2, 0, -3)],
    leavesRoom: true,
  },
  fishery: {
    patch: false,
    pieces: [piece(DOCK, 1.6, -0.5, -3), piece(NET, 0.7, -1, 2)],
  },
  foundations: {
    patch: true,
    pieces: [
      piece(ROCKS[0], 1.8, 5.5, -8.5),
      piece(ROCKS[1], 1.8, -8, 0.5),
      piece(ROCKS[3], 1.8, 6.5, 5.5),
    ],
  },
  'great-stones': { patch: true, pieces: [STANDING_STONES] },
  monument: {
    patch: true,
    pieces: [STANDING_STONES, piece(`${LOCATIONS}/obelisk00.png`, 1.53, 0.3, -14.7)],
  },
  camp: {
    patch: false,
    pieces: [smokingPiece(`${LOCATIONS}/banditCamp00.png`, 1.15, 0, -1.9, { x: 104, y: 14 })],
  },
  'stone-camp': {
    patch: false,
    pieces: [
      smokingPiece(`${LOCATIONS}/strongholdThatched00.png`, 'tile', 0, 0, { x: 146, y: 142 }),
    ],
  },
  'painted-cave': PAINTED_CAVE,
  'stone-painted-cave': PAINTED_CAVE,
  'old-cairn': OLD_CAIRN,
  'stone-old-cairn': OLD_CAIRN,
  'beast-bones': BEAST_BONES,
  'stone-beast-bones': BEAST_BONES,
};

/** His canoe, which an embarked unit stands in, under the assets folder. */
export const CANOE = 'store/hex-rivers-coasts-and-seas/Decor/canoe00.png';

/** How many of the map's units wide his canoe is drawn, under a unit and as a unit's painting alike. */
export const CANOE_WIDTH = 30;

/** How many of his pixels wide an arms icon is, and how many of the map's units it is drawn at a size of one. */
const ARMS_PIXELS = 128;
const UNIT_WIDTH = 18;

/** How deep a unit's halo fades out from its painting's outline, and how wide the dark line between them is, in the map's units. */
const HALO_DEPTH = 4;
const DARK_LINE = 0.25;

/**
 * His picture a unit kind is drawn as: its file, how many of his pixels wide and tall it is, how many
 * of the map's units wide it is drawn, and where his paint lies in it, in his pixels.
 */
type UnitPicture = {
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly unitsWide: number;
  readonly ink: Box;
};

/** His arms icon in that file, drawn at a size against `UNIT_WIDTH`, his paint lying in it as `ink` says. */
function armsIcon(file: string, size: number, ink: Box): UnitPicture {
  const width = ARMS_PIXELS;
  return { file: `${ARMS_ICONS}/${file}`, width, height: width, unitsWide: UNIT_WIDTH * size, ink };
}

const UNIT_PICTURES: Readonly<Record<string, UnitPicture>> = {
  worker: armsIcon('mallet.png', 1, { x: 25, y: 21, width: 82, height: 93 }),
  warrior: armsIcon('spiked_club.png', 1, { x: 8, y: 8, width: 113, height: 114 }),
  scout: armsIcon('shoes_leather.png', 1, { x: 7, y: 16, width: 112, height: 97 }),
  archer: armsIcon('shortbow.png', 1.1, { x: 35, y: 1, width: 57, height: 126 }),
  leader: armsIcon('decorative_axe.png', 1.15, { x: 3, y: 1, width: 121, height: 124 }),
  raft: {
    file: CANOE,
    width: 82,
    height: 57,
    unitsWide: CANOE_WIDTH,
    ink: { x: 0, y: 0, width: 82, height: 57 },
  },
};

/** How many of his pixels one of the map's units is in a unit kind's painting. */
function pixelsToTheUnit({ width, unitsWide }: UnitPicture): number {
  return width / unitsWide;
}

const UNIT_SHEET_KEY = 'units';

/** His picture a unit kind is drawn as, as a picture of the units sheet. */
function unitPictureIn(picture: UnitPicture): Picture {
  const { file, width, height } = picture;
  return { sheet: UNIT_SHEET_KEY, file, width, height, pixels: pixelsToTheUnit(picture) };
}

/** The frame of the units sheet a unit kind's painting stands in, the dark line round it. */
function linedName(file: string): string {
  return `${file}#lined`;
}

/** The frame of the units sheet a unit kind's halo stands in, white for a tint to colour. */
function haloName(file: string): string {
  return `${file}#halo`;
}

/** A unit kind's painting over the dark line round it: his outline grown by the line, in the map's outline colour. */
function linedFrame(picture: UnitPicture): Made {
  return aroundPicture(
    unitPictureIn(picture),
    linedName(picture.file),
    DARK_LINE,
    (on, alpha, pixels, painting) => {
      const { width, height } = on.canvas;
      washed(on, LOOK.mapOutline, grownOf(alpha, width, height, DARK_LINE * pixels));
      painting();
    },
  );
}

/** A unit kind's halo, in white: the fade out from his outline, painted once for every faction's tint. */
function haloFrame(picture: UnitPicture): Made {
  return aroundPicture(
    unitPictureIn(picture),
    haloName(picture.file),
    2.5 * HALO_DEPTH,
    (on, alpha, pixels) => {
      const { width, height } = on.canvas;
      washed(on, 0xffffff, haloOf(alpha, width, height, LOOK.unitHalo, HALO_DEPTH * pixels));
    },
  );
}

/** How wide the dark edge round a bar's track and round a badge's disc is, in the units it is drawn in. */
export const MARK_EDGE = 0.5;

/**
 * The sheet his pictures a unit kind is drawn as are drawn into, his canoe, and each kind's painting
 * lined and its halo.
 */
export const UNIT_SHEET: Sheet = {
  key: UNIT_SHEET_KEY,
  files: [...new Set([...Object.values(UNIT_PICTURES).map(({ file }) => file), CANOE])],
  made: [
    ...Object.values(UNIT_PICTURES).map(linedFrame),
    ...Object.values(UNIT_PICTURES).map(haloFrame),
  ],
  side: 1024,
};

/** How many pixels a side a glyph is rasterised at: past what it covers at the closest zoom. */
export const GLYPH_PIXELS = 128;

/**
 * A patch that wide and tall from its top-left corner: an ellipse in the wash at its strength out to
 * six tenths of its radius, then falling evenly to nothing at its rim.
 */
function paintPatch(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  { colour, strength }: Wash,
): void {
  const rgba = (alpha: number): string => cssWash({ colour, strength: alpha });
  context.translate(width / 2, height / 2);
  context.scale(1, height / width);
  const wash = context.createRadialGradient(0, 0, 0, 0, 0, width / 2);
  wash.addColorStop(0, rgba(strength));
  wash.addColorStop(0.6, rgba(strength));
  wash.addColorStop(1, rgba(0));
  context.fillStyle = wash;
  context.beginPath();
  context.arc(0, 0, width / 2, 0, 2 * Math.PI);
  context.fill();
}

/** The frame of the glyphs sheet the patch under a tile's yield glyphs is drawn from, and its side in pixels. */
export const YIELD_PATCH = { frame: 'yield-patch', side: 128 };

/**
 * A site's pointer: how far either side of the disc's lowest point its rim leaves the disc, in
 * radians, and how far under the disc its tip stands.
 */
const POINTER_LEAVES = 0.62;
const POINTER_TIP = 5;

/** How many pixels of the pointer's frame make a unit. */
const POINTER_PIXELS = 8;

/**
 * The frame of the glyphs sheet a site's pointer is drawn from, its middle on the frame's: its name,
 * its size in pixels, room left past the rim on every side, and how many of them make a unit.
 */
export const SITE_POINTER = {
  frame: 'site-pointer',
  width: 2 * roomFor(DISC_RADIUS + DISC_RIM / 2, POINTER_PIXELS),
  height: 2 * roomFor(DISC_RADIUS + POINTER_TIP + DISC_RIM / 2, POINTER_PIXELS),
  pixels: POINTER_PIXELS,
};

/**
 * A site's pointer from the frame's top-left corner: the feature's disc, its dark with its pale rim,
 * drawn out under itself into a point, the corners its rim turns rounded.
 */
function paintPointer(context: CanvasRenderingContext2D): void {
  const { width, height, pixels } = SITE_POINTER;
  const lowest = Math.PI / 2;
  context.translate(width / 2, height / 2);
  context.scale(pixels, pixels);
  context.beginPath();
  context.arc(0, 0, DISC_RADIUS, lowest + POINTER_LEAVES, lowest - POINTER_LEAVES);
  context.lineTo(0, DISC_RADIUS + POINTER_TIP);
  context.closePath();
  paintDisc(context, FEATURE_DISC);
}

/** The path the context holds painted as a disc in its look: its fill, its rim, the rim's corners rounded. */
export function paintDisc(context: CanvasRenderingContext2D, { fill, rim }: DiscLook): void {
  context.globalAlpha = fill.strength;
  context.fillStyle = css(fill.colour);
  context.fill();
  context.globalAlpha = rim.strength;
  context.strokeStyle = css(rim.colour);
  context.lineWidth = DISC_RIM;
  context.lineJoin = 'round';
  context.stroke();
  context.globalAlpha = 1;
}

// Every (symbol, square) outline asked for in play is packed into this one sheet, and a full one throws mid-play.
/**
 * The sheet every symbol's glyph is drawn into, white, the yield glyphs' patch and a site's pointer;
 * the outlines are painted into it as they are asked for.
 */
export const GLYPH_SHEET: Sheet = {
  key: 'glyphs',
  files: [],
  rasterised: { files: EVERY_GLYPH_FILE, side: GLYPH_PIXELS },
  made: [
    {
      frame: YIELD_PATCH.frame,
      width: YIELD_PATCH.side,
      height: YIELD_PATCH.side,
      paint: (context) => paintPatch(context, YIELD_PATCH.side, YIELD_PATCH.side, LOOK.yieldPatch),
    },
    {
      frame: SITE_POINTER.frame,
      width: SITE_POINTER.width,
      height: SITE_POINTER.height,
      paint: paintPointer,
    },
  ],
  side: 2048,
  paintedLater: true,
};

/** How a unit kind is drawn: its painting lined and its halo, frames of the units sheet, each drawn at `scale` about its middle. */
export type UnitPainting = {
  readonly painting: string;
  readonly halo: string;
  readonly scale: number;
};

/** How a unit kind is drawn; a kind with no painting is refused. */
export function unitPaintingOf(type: string): UnitPainting {
  const picture = drawn(UNIT_PICTURES, type, 'no painting is drawn for the unit kind');
  const { file } = picture;
  return { painting: linedName(file), halo: haloName(file), scale: 1 / pixelsToTheUnit(picture) };
}

/** Where his paint and the dark line round it lie in each frame a unit kind's painting stands in, in its pixels. */
const LINED_PAINT: Readonly<Record<string, Box>> = Object.fromEntries(
  Object.values(UNIT_PICTURES).map((picture) => {
    const { file, ink } = picture;
    const pixels = pixelsToTheUnit(picture);
    const shift = roomFor(DARK_LINE, pixels) - DARK_LINE * pixels;
    const grown = 2 * DARK_LINE * pixels;
    return [
      linedName(file),
      { x: ink.x + shift, y: ink.y + shift, width: ink.width + grown, height: ink.height + grown },
    ];
  }),
);

/** A box in a frame's own pixels, from its top-left corner. */
type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/**
 * His deer behind his net, in his deer's pixels: the deer's side and the room about it on each side of
 * the frame; the net's side, and how far its middle lies right of and below the deer's, as shares of
 * the deer's side.
 */
const DEER_IN_NET_OF = { deer: 128, room: 9, net: 0.8, x: -0.04, y: 0.17 };

const DEER_IN_NET_SIDE = DEER_IN_NET_OF.deer + 2 * DEER_IN_NET_OF.room;

/** His deer behind his net, the head showing over it, the deer's middle the frame's: the picture a trapping is told by. */
export const DEER_IN_NET: Made = {
  frame: 'deer-in-net',
  width: DEER_IN_NET_SIDE,
  height: DEER_IN_NET_SIDE,
  paint: (context, paintingIn) => {
    const { deer, net, x, y } = DEER_IN_NET_OF;
    const middle = DEER_IN_NET_SIDE / 2;
    const drawnAt = (
      sheet: string,
      painting: string,
      at: number,
      down: number,
      side: number,
    ): void => {
      const from = paintingIn(sheet, painting);
      context.drawImage(
        from.canvas,
        from.x,
        from.y,
        from.width,
        from.height,
        at - side / 2,
        down - side / 2,
        side,
        side,
      );
    };
    drawnAt(FEATURE_SHEET_KEY, featureIconOf('deer'), middle, middle, deer);
    drawnAt(BUILDING_SHEET.key, NET, middle + x * deer, middle + y * deer, net * deer);
  },
};

const CORRAL = `${LOCATIONS}/corral00_cows.png`;
const CLAY_PIT = `${LOCATIONS}/clayPit01.png`;

/**
 * Where his paint lies in each file a building is drawn with, each painting an improvement lays and
 * each frame a unit kind's painting stands in, in its pixels.
 */
const PAINT: Readonly<Record<string, Box>> = {
  ...LINED_PAINT,
  [YURT]: { x: 1, y: 5, width: 96, height: 76 },
  [`${LOCATIONS}/villageThatched00.png`]: { x: 2, y: 130, width: 250, height: 223 },
  [`${LOCATIONS}/villageThatched01.png`]: { x: 4, y: 121, width: 243, height: 231 },
  [`${LOCATIONS}/villageThatched02.png`]: { x: 4, y: 120, width: 239, height: 249 },
  [`${LOCATIONS}/villageThatched03.png`]: { x: 3, y: 131, width: 240, height: 224 },
  [`${LOCATIONS}/houseLonghouse00.png`]: { x: 2, y: 1, width: 113, height: 99 },
  [`${LOCATIONS}/granaryThatched00.png`]: { x: 1, y: 2, width: 71, height: 66 },
  [`${LOCATIONS}/field00.png`]: { x: 0, y: 3, width: 119, height: 81 },
  [`${LOCATIONS}/foresterShed00.png`]: { x: 6, y: 5, width: 87, height: 60 },
  [FURS]: { x: 0, y: 10, width: 128, height: 114 },
  [`${LOCATIONS}/barrow03.png`]: { x: 4, y: 0, width: 56, height: 50 },
  [DOCK]: { x: 5, y: 0, width: 89, height: 56 },
  [NET]: { x: 3, y: 1, width: 119, height: 126 },
  [ROCKS[0]]: { x: 2, y: 2, width: 62, height: 28 },
  [ROCKS[1]]: { x: 2, y: 1, width: 63, height: 43 },
  [ROCKS[3]]: { x: 2, y: 1, width: 52, height: 41 },
  [`${LOCATIONS}/standingStones.png`]: { x: 8, y: 91, width: 244, height: 262 },
  [`${LOCATIONS}/obelisk00.png`]: { x: 2, y: 0, width: 77, height: 110 },
  [`${LOCATIONS}/banditCamp00.png`]: { x: 0, y: 0, width: 170, height: 176 },
  [`${LOCATIONS}/strongholdThatched00.png`]: { x: 10, y: 120, width: 235, height: 233 },
  [CAVE_MOUTH]: { x: 0, y: 1, width: 226, height: 175 },
  [TALL_BARROW]: { x: 0, y: 0, width: 78, height: 77 },
  [LOW_BARROW]: { x: 0, y: 3, width: 94, height: 58 },
  [IVORY]: { x: 2, y: 1, width: 122, height: 126 },
  [DEER_IN_NET.frame]: { x: 12, y: 9, width: 113, height: 137 },
  [CORRAL]: { x: 1, y: 0, width: 101, height: 88 },
  [CLAY_PIT]: { x: 1, y: 0, width: 238, height: 199 },
};

/** Where his paint lies in a frame drawn off his file, in his pixels; nothing where it fills the frame. */
export function paintIn(frame: string): Box | undefined {
  return Object.hasOwn(PAINT, frame) ? PAINT[frame] : undefined;
}

/** How wide and how tall a building's patch lies, in the map's units, and how many pixels of its frame each is. */
const BUILDING_PATCH_SIZE = { width: 42, height: 30 };
const BUILDING_PATCH_PIXELS = 6;

/** How wide and how tall a building's patch's frame is, in its pixels. */
const BUILDING_PATCH_WIDTH = BUILDING_PATCH_SIZE.width * BUILDING_PATCH_PIXELS;
const BUILDING_PATCH_HEIGHT = BUILDING_PATCH_SIZE.height * BUILDING_PATCH_PIXELS;

/** A building's patch's frame in the buildings sheet, and the scale that draws it at its size. */
export const BUILDING_PATCH = { frame: 'building-patch', scale: 1 / BUILDING_PATCH_PIXELS };

/** The sheet every painting a building is drawn with, and a building's patch, are drawn into. */
export const BUILDING_SHEET: Sheet = {
  key: 'buildings',
  files: [
    ...new Set(
      Object.values(BUILDING_PAINTINGS).flatMap(({ pieces }) =>
        pieces.flatMap(({ files }) => files),
      ),
    ),
  ],
  made: [
    {
      frame: BUILDING_PATCH.frame,
      width: BUILDING_PATCH_WIDTH,
      height: BUILDING_PATCH_HEIGHT,
      paint: (context) =>
        paintPatch(context, BUILDING_PATCH_WIDTH, BUILDING_PATCH_HEIGHT, LOOK.monumentPatch),
    },
  ],
  side: 2048,
};

/** How many edges his river pieces and his river mouths name, one character of a mask each. */
const RIVER_EDGES = 6;

/**
 * How many paintings he made of each piece a corner of a river wears, by its mask: his edges in the
 * order his coasts name them, every mask whose edges lie two apart.
 */
const RIVER_PIECES: Readonly<Record<string, number>> = {
  '000001': 1,
  '000010': 1,
  '000100': 1,
  '001000': 1,
  '010000': 1,
  '100000': 1,
  '010100': 2,
  '101000': 1,
  '010001': 1,
  '100010': 1,
  '000101': 2,
  '001010': 2,
  '010101': 1,
  '101010': 1,
};

/** How many paintings he made of his river mouth along each edge. */
const MOUTH_PAINTINGS = 2;

/** The mask naming these of his edges, each by its place in the mask. */
function riverMask(edges: ReadonlySet<number>): string {
  return Array.from({ length: RIVER_EDGES }, (_, at) => (edges.has(at) ? '1' : '0')).join('');
}

/** The files that many paintings of one of his river pieces are, under the assets folder. */
function riverFiles(folder: string, stem: string, mask: string, count: number): string[] {
  return Array.from(
    { length: count },
    (_, at) =>
      `store/hex-rivers-coasts-and-seas/${folder}/${stem}${mask}-${String(at).padStart(2, '0')}.png`,
  );
}

/** The paintings of his river piece whose edges are these; edges no piece of his has are refused. */
function riverPaintingsOf(edges: ReadonlySet<number>): string[] {
  const mask = riverMask(edges);
  const count = drawn(RIVER_PIECES, mask, 'no river piece is painted along the edges');
  return riverFiles('Rivers', 'hexRiver', mask, count);
}

/** The paintings of his river mouth along that one of his edges. */
export function mouthPaintingsOf(edge: number): string[] {
  return riverFiles('River Mouths', 'hexRiverMouth', riverMask(new Set([edge])), MOUTH_PAINTINGS);
}

/** His straight river, from his east edge to his west. */
export const STRAIGHT_RIVER: string = riverFiles('Rivers', 'hexRiver', '001001', 1)[0];

/** His river's source piece, running from his hexagon's middle to his east edge. */
const SOURCE_TO_EAST: string = riverFiles('Rivers', 'hexRiver', '001000', 1)[0];

/**
 * How his straight river is cut round: how many of his pixels across, about which of his pixels, and
 * how far it is turned anticlockwise, in degrees.
 */
const RIVER_CUT_OF = { across: 104, x: 128, y: 260, turn: 15 };

/**
 * His straight river cut round and turned, his east end rising: the one picture a river is told by
 * off the map, and the one an irrigation's disc wears.
 */
export const RIVER_CUT: Made = {
  frame: 'river-cut',
  width: RIVER_CUT_OF.across,
  height: RIVER_CUT_OF.across,
  paint: (context, paintingIn) => {
    const { canvas, x, y, width, height } = paintingIn(RIVER_SHEET.key, STRAIGHT_RIVER);
    const radius = RIVER_CUT_OF.across / 2;
    context.beginPath();
    context.arc(radius, radius, radius, 0, 2 * Math.PI);
    context.clip();
    context.translate(radius, radius);
    context.rotate((-RIVER_CUT_OF.turn * Math.PI) / 180);
    context.drawImage(canvas, x, y, width, height, -RIVER_CUT_OF.x, -RIVER_CUT_OF.y, width, height);
  },
};

/** The sheet every river piece, his straight river and every river mouth are drawn into. */
export const RIVER_SHEET: Sheet = {
  key: 'rivers',
  files: [
    ...Object.entries(RIVER_PIECES).flatMap(([mask, count]) =>
      riverFiles('Rivers', 'hexRiver', mask, count),
    ),
    STRAIGHT_RIVER,
    ...Array.from({ length: RIVER_EDGES }, (_, edge) => mouthPaintingsOf(edge)).flat(),
  ],
  side: 2048,
};

/** How much smaller than his file a river's piece is drawn: his leg, the apothem, half an edge. */
export const PIECE_SCALE = TILE_SIZE / PAINTING.width;

/** The arm from a corner to one an edge away, by its place in the rules' list: the place of his edge in his masks. */
export function armOf(from: Corner, to: Corner): number {
  return ARMS.findIndex((arm) => arm.x === to.x - from.x && arm.y === to.y - from.y);
}

/** The one of his river pieces whose edges are these arms that a corner wears, picked by its place. */
export function riverPieceAt(arms: ReadonlySet<number>, corner: Corner): string {
  return paintingAtCorner(riverPaintingsOf(arms), corner);
}

/** Every corner the runs pass, by its key, and the arms they leave it by. */
export function armsAlong(
  runs: readonly River[],
): Map<string, { readonly corner: Corner; readonly arms: ReadonlySet<number> }> {
  const armed = new Map<string, { corner: Corner; arms: Set<number> }>();
  const leaves = (corner: Corner, to: Corner): void => {
    const key = cornerKey(corner);
    const at = armed.get(key) ?? { corner, arms: new Set<number>() };
    at.arms.add(armOf(corner, to));
    armed.set(key, at);
  };
  for (const run of runs) {
    for (let at = 1; at < run.length; at++) {
      leaves(run[at - 1], run[at]);
      leaves(run[at], run[at - 1]);
    }
  }
  return armed;
}

/**
 * How a painting of the river sheet is laid: where the point it is held at stands about the middle of
 * the tile at the map's centre, that point in its file as shares of its width and height, its scales
 * along its width and its height, and its turn; scaled before it is turned.
 */
export type RiverLaying = {
  readonly at: Point;
  readonly origin: Point;
  readonly scale: Point;
  readonly rotation: number;
};

/**
 * A painting of a river's corner laid on the corner, held at that point of his file about his
 * hexagon's middle, turned a quarter turn onto the corner lattice and squashed across it as the
 * lattice is.
 */
export function riverPieceLaying(corner: Corner, held: Point): RiverLaying {
  return {
    at: cornerOnLattice(corner),
    origin: { x: 0.5 + held.x / PAINTING.width, y: (PAINTING.middle + held.y) / PAINTING.height },
    scale: { x: PIECE_SCALE * SQUASH, y: PIECE_SCALE / SQUASH },
    rotation: Math.PI / 2,
  };
}

/**
 * A ditch from the river along the edge of a tile at that place, laid into the tile: held in from the
 * edge's middle toward the tile's, pointing at it, rolled and mirrored as the tile's place and the
 * edge's pick.
 */
export function ditchLaying(lies: Ditches, coord: TileCoords, edge: number): RiverLaying {
  const { q, r } = coord;
  const middle = latticeAt(coord);
  const corners = cornersOf(coord).map(cornerOnLattice);
  const from = corners[edge];
  const to = corners[(edge + 1) % corners.length];
  const edgeMiddle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const way = Math.atan2(middle.y - edgeMiddle.y, middle.x - edgeMiddle.x);
  const even = pickOf(q * 17 + edge, r * 23 + 3 * edge + 1, 1001) / 1000;
  const roll = ((even * 2 - 1) * lies.roll * Math.PI) / 180;
  const mirror = pickOf(q * 29 + 5 * edge, r * 31 + edge + 2, 2) === 1 ? -1 : 1;
  return {
    at: {
      x: edgeMiddle.x + Math.cos(way) * lies.inset,
      y: edgeMiddle.y + Math.sin(way) * lies.inset,
    },
    origin: { x: lies.held.x / PAINTING.width, y: lies.held.y / PAINTING.height },
    scale: { x: lies.along, y: mirror * lies.across },
    rotation: way + Math.PI + roll,
  };
}

/** The file of his resource icon a feature wears, under the assets folder; a feature with none is refused. */
export function featureIconOf(feature: string): string {
  return `${GOODS_ICONS}/${featureLookOf(feature).icon}.png`;
}

/** What a feature's tile wears beside its icon; a feature with no icon is refused. */
export function featureDressOf(feature: string): FeatureDress {
  return featureLookOf(feature).dress;
}

/** His four ponds, under the assets folder. */
export const PONDS: readonly string[] = numberedFiles(
  'hex-basic-terrain-set/Decor',
  'decorPond',
  4,
);

/**
 * The one of his ponds the tile at that place lays. The pick is salted apart from the face's: the
 * desert has as many paintings as there are ponds, and an unsalted pick pairs each painting with one
 * pond.
 */
export function pondOn({ q, r }: TileCoords): string {
  return PONDS[pickOf(q * 5 + 1, r * 9 + 7, PONDS.length)];
}

/** Where his painting of an improvement lies: its size against the size he painted it at beside his tile, and its middle about the tile's. */
export type LyingAt = { readonly size: number; readonly x: number; readonly y: number };

/** His painting of an improvement lying on its tile, alone on it and beside a building that leaves it room. */
export type LaidPainting = {
  readonly kind: 'painting';
  readonly painting: string;
  readonly alone: LyingAt;
  readonly beside: LyingAt;
};

/**
 * Ditches from the river into the tile: his file, the point a ditch is held at in his pixels, how far
 * in from its edge's middle that stands, the units to his pixel along it and across, and its roll's
 * reach either way, in degrees.
 */
export type Ditches = {
  readonly kind: 'ditches';
  readonly file: string;
  readonly held: Point;
  readonly inset: number;
  readonly along: number;
  readonly across: number;
  readonly roll: number;
};

/** What an improvement's disc wears, by its frame in the features sheet, and how wide it stands, in the map's units. */
export type DiscPicture = { readonly icon: string; readonly width: number };

/**
 * What an improvement is told by: his icon on a disc of its own, as wide as it says, with his painting
 * or ditches from the river lying on its tile; or its feature's disc turned pale under the feature's
 * icon or a picture of its own, with his painting; and whether its tile wears its terrain's clearing.
 */
export type ImprovementLook = (
  | {
      readonly kind: 'icon';
      readonly icon: string;
      readonly width: number;
      readonly lies: LaidPainting | Ditches;
    }
  | { readonly kind: 'feature'; readonly picture?: DiscPicture; readonly lies: LaidPainting }
) & { readonly clears?: true };

const IMPROVEMENT_LOOKS: Readonly<Record<string, ImprovementLook>> = {
  trapping: {
    kind: 'feature',
    picture: { icon: DEER_IN_NET.frame, width: 16 },
    lies: {
      kind: 'painting',
      painting: DEER_IN_NET.frame,
      alone: { size: 0.75, x: 0, y: 3 },
      beside: { size: 0.5, x: 10, y: 8 },
    },
    clears: true,
  },
  irrigation: {
    kind: 'icon',
    icon: RIVER_CUT.frame,
    width: 17,
    lies: {
      kind: 'ditches',
      file: SOURCE_TO_EAST,
      held: { x: 246, y: 256 },
      inset: 2.5,
      along: 0.1549,
      across: 0.0659,
      roll: 25,
    },
  },
  pasture: {
    kind: 'feature',
    lies: {
      kind: 'painting',
      painting: CORRAL,
      alone: { size: 1.5, x: 0, y: 3 },
      beside: { size: 0.85, x: 10, y: 8 },
    },
  },
  'clay-pit': {
    kind: 'icon',
    icon: `${GOODS_ICONS}/clay.png`,
    width: 14,
    lies: {
      kind: 'painting',
      painting: CLAY_PIT,
      alone: { size: 0.7, x: 0, y: 3 },
      beside: { size: 0.4, x: 10, y: 8 },
    },
  },
};

/** The frames an improvement's look draws from the features sheet: its icon or its picture, and its painting where it lies on one. */
function improvementFrames(look: ImprovementLook): string[] {
  switch (look.kind) {
    case 'icon':
      return [look.icon, ...paintingsLaid(look.lies)];
    case 'feature':
      return [
        ...(look.picture === undefined ? [] : [look.picture.icon]),
        ...paintingsLaid(look.lies),
      ];
  }
}

/** His painting of what an improvement lays on its tile's ground, and none for ditches, which the river sheet holds. */
function paintingsLaid(lies: LaidPainting | Ditches): string[] {
  switch (lies.kind) {
    case 'painting':
      return [lies.painting];
    case 'ditches':
      return [];
  }
}

/** What an improvement lays on its tile's ground. */
export function liesOf(improvement: string): LaidPainting | Ditches {
  return improvementLookOf(improvement).lies;
}

/** Whether an improvement's tile wears his clearing of its terrain. */
export function clearsItsTile(improvement: string): boolean {
  return improvementLookOf(improvement).clears === true;
}

/** The frame a painting tinted for a feature stands under in the features sheet. */
export function tintedName(painting: string, feature: string): string {
  return `${painting}#${feature}`;
}

export const FEATURE_SHEET_KEY = 'features';

/**
 * The sheet every feature's icon and his ponds are drawn into, every improvement's icon, picture and
 * painting, and the paintings of the terrain each feature with a tint lies on, tinted for it.
 */
export function featureSheet(catalogue: MapContent): Sheet {
  const made = [RIVER_CUT, DEER_IN_NET];
  const frames = new Set([
    ...Object.keys(FEATURE_LOOKS).map(featureIconOf),
    ...PONDS,
    ...Object.values(IMPROVEMENT_LOOKS).flatMap(improvementFrames),
  ]);
  return {
    key: FEATURE_SHEET_KEY,
    files: [...frames].filter((frame) => !made.some((one) => one.frame === frame)),
    made,
    tinted: Object.keys(catalogue.features).flatMap((feature) => {
      const dress = featureDressOf(feature);
      if (dress.kind !== 'tint') return [];
      return paintingsOf(featureKind(catalogue, feature).terrain).map((painting) => ({
        sheet: FACE_SHEET.key,
        painting,
        frame: tintedName(painting, feature),
        wash: dress.wash,
        composite: dress.composite,
      }));
    }),
    side: 2048,
  };
}

/** The one of the paintings a tile wears, picked by its place on the disc alone. */
export function paintingOn(paintings: readonly string[], { q, r }: TileCoords): string {
  return paintings[pickOf(q, r, paintings.length)];
}

/** The one of the paintings a corner of the lattice wears, picked by its place alone, as a tile's is. */
export function paintingAtCorner(paintings: readonly string[], { x, y }: Corner): string {
  return paintings[pickOf(x, y, paintings.length)];
}

/** Which of that many a place picks, by two numbers read off it: the one hash every pick by place goes through. */
export function pickOf(one: number, other: number, count: number): number {
  let hash = Math.imul(one, 0x27d4eb2d) ^ Math.imul(other, 0x165667b1);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % count;
}

/** The colour an age's ground in the technology tree is painted in; an age with no colour is refused. */
export function groundColourOf(age: string): number {
  return drawn(LOOK.ground, age, 'no colour paints the ground of the age');
}

/** His paintings a building is drawn as; a building with none is refused. */
export function buildingPaintingsOf(building: string): BuildingPaintings {
  return drawn(BUILDING_PAINTINGS, building, 'no painting is drawn for the building');
}

/** Whether a building's paintings lie on its patch. */
export function onBuildingPatch(building: string): boolean {
  return buildingPaintingsOf(building).patch;
}

/** Whether a building's paintings leave an improvement's painting room beside them. */
export function leavesRoom(building: string): boolean {
  return buildingPaintingsOf(building).leavesRoom === true;
}

/** What an improvement is told by; an improvement with no look is refused. */
export function improvementLookOf(improvement: string): ImprovementLook {
  return drawn(IMPROVEMENT_LOOKS, improvement, 'no mark is drawn for the improvement');
}

/** Whether an improvement stands on a disc of its own in its tile's row, or its feature's disc tells it. */
function ownDisc(improvement: ImprovementId): boolean {
  switch (improvementLookOf(improvement).kind) {
    case 'icon':
      return true;
    case 'feature':
      return false;
  }
}

/**
 * Where the discs of a face's row stand across its tile, its feature first and its improvements
 * after, in the order the face holds them, the row centred on the tile's middle `x`; an improvement
 * told on its feature's disc stands where the feature does.
 */
export function rowOf(
  face: Pick<Tile, 'feature' | 'improvements'>,
  x: number,
): { feature: number; improvements: number[] } {
  const first = face.feature === undefined ? 0 : 1;
  const owned = face.improvements.map(ownDisc);
  const discs = first + owned.filter((own) => own).length;
  const at = (slot: number): number => x + (slot - (discs - 1) / 2) * DISC_PITCH;
  let taken = first;
  return {
    feature: at(0),
    improvements: owned.map((own) => (own ? at(taken++) : at(0))),
  };
}

/** None on a face carrying a feature whose disc an improvement placed on it tells. */
export function featureToldOn(face: Pick<Tile, 'feature' | 'improvements'>): FeatureId | undefined {
  return face.improvements.every(ownDisc) ? face.feature : undefined;
}

/**
 * What an improvement's pale disc wears on a tile carrying `feature`: its own icon, or for one told on
 * its feature's disc its own picture where it has one, else the feature's icon; one told on a feature
 * its tile does not carry is refused.
 */
export function discWornOn(
  improvement: ImprovementId,
  feature: FeatureId | undefined,
): DiscPicture {
  const look = improvementLookOf(improvement);
  switch (look.kind) {
    case 'icon':
      return { icon: look.icon, width: look.width };
    case 'feature':
      if (look.picture !== undefined) return look.picture;
      if (feature === undefined) {
        throw new Error(
          `the improvement ${improvement} is told on a feature its tile does not carry`,
        );
      }
      return { icon: featureIconOf(feature), width: ICON_WIDTH };
  }
}

/** The entry of one table a key names; a key the table does not hold is refused with the complaint. */
function drawn<T>(table: Readonly<Record<string, T>>, id: string, complaint: string): T {
  if (!Object.hasOwn(table, id)) throw new Error(`${complaint} ${id}`);
  return table[id];
}
