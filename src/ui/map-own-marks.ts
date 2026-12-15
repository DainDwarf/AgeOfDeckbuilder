import type Phaser from 'phaser';
import {
  CENTRE,
  edgesAlong,
  type FeatureId,
  type ImprovementId,
  neighbours,
  type River,
  type Tile,
  type TileCoords,
  type TilesBeside,
  tileKey,
  water,
} from '../rules/map';
import type { MapContent } from '../rules/map-kinds';
import { RESOURCES, type Resource, type Resources } from '../rules/resources';
import type { CityFaction, Cost } from '../rules/state';
import type { Faction } from '../rules/units';
import type { CastSymbol } from './cast';
import type { CityBar, CityBarStock } from './city-bar';
import { addText, type Box, corners, cutTexts, ownBoxOf, UI_FONT } from './design-space';
import { asGlyph, glyphMark, glyphOf, outlinedAsGlyphs } from './glyphs';
import { atSpot, type HerdPose } from './herd-walk';
import { css, LOOK, type Tone } from './look';
import {
  asDarkened,
  asThresholdBar,
  BADGE_RIM,
  darkened,
  drawPill,
  drawPlate,
  FACTION_COLOURS,
  heldMarkAt,
  hexagonOn,
  type PlatedNumber,
  platedNumber,
  positionOf,
  THRESHOLD_STYLE,
  type ThresholdBarSize,
  type TileDark,
  thresholdBarMarker,
  unitBadgeOf,
  unitHealthBarOf,
} from './map-marks';
import {
  DISC_RADIUS,
  DISC_RIM,
  type DiscLook,
  type DiscPicture,
  discWornOn,
  ditchLaying,
  FACE_SCALE,
  FACE_SHEET,
  FEATURE_DISC,
  FEATURE_SHEET_KEY,
  facePaintingOn,
  featureDressOf,
  featureIconOf,
  GLYPH_SHEET,
  HERD_FOOT,
  HERD_WIDTH,
  herdOn,
  leavesRoom,
  liesOf,
  MARK_EDGE,
  paintingOn,
  pieceLaying,
  pondOn,
  RIVER_SHEET,
  SITE_POINTER,
  shorePaintingsOf,
  VOIDS,
  YIELD_PATCH,
} from './marks';
import { type Pool, poolOf } from './pool';
import { text } from './text';
import { YIELD_RISE, yieldGlyphsLaid } from './yield-rise';

/** A hexagon as the map draws it, squashed with the lattice, as a polygon's points. */
export function mapHexagon(size: number): number[] {
  return corners(hexagonOn(CENTRE, size).flatMap(({ x, y }) => [x, y]));
}

const CITY_COLOURS: Record<CityFaction, number> = {
  player: LOOK.civilization,
  neutral: LOOK.neutral,
};

const CITY_BADGE_INKS: Record<CityFaction, number> = {
  player: LOOK.civilizationCityBadgeInk,
  neutral: LOOK.neutralCityBadgeInk,
};

/**
 * A tile's yield glyphs: a side of a glyph's square, and how far the patch under them reaches past
 * them on every side.
 */
const YIELD_GLYPH = 8;
const YIELD_PATCH_ROOM = 6;

/** The mark city mode puts on a held tile: a side of its glyph's square, and how wide its disc is. */
const HELD_MARK_GLYPH = 10;
const HELD_MARK_DISC = 14;

/** The culture threshold on a tile: the glyph beside the number, and its gap. */
const THRESHOLD_GLYPH = 8;
const THRESHOLD_GAP = 3;

/** The gap after a sign set before glyphs: an aimed card's plate's plus sign, a population taken's minus sign. */
const SIGN_GAP = 2;

/**
 * A sign that wide and glyphs that wide after it, the gap between, centred together on the point they
 * are laid about: how far off it the sign's middle and the glyphs' start stand, and the pair's width.
 */
function afterSign(
  sign: number,
  glyphs: number,
): { readonly sign: number; readonly glyphs: number; readonly width: number } {
  const width = sign + SIGN_GAP + glyphs;
  return { sign: (sign - width) / 2, glyphs: sign + SIGN_GAP - width / 2, width };
}

/** A city's badge: how tall it is, the pad on each side of its number, and how the number reads. */
const CITY_BADGE_HEIGHT = 14;
const CITY_BADGE_PAD = 3;
const CITY_BADGE_STYLE = { fontFamily: UI_FONT, fontSize: '11px', fontStyle: 'bold' };

/** A side of the square of the glyph on the faction sign a city's own tile and a camp's wear. */
const TILE_SIGN_GLYPH = 10;

/** How far above its tile's middle a site's pointer's middle stands, and a side of the square of the sign on it. */
const POINTER_RISE = 34;
const SITE_SIGN_GLYPH = 13;

/**
 * A city's bars, centred across on its tile's middle: their size, and how far below that middle
 * each one's middle stands.
 */
const CITY_BAR: ThresholdBarSize = { length: 22, width: 3 };
const CITY_BAR_DROP: Record<CityBarStock, number> = { food: 11, culture: 15 };

/** How far below its tile's middle a city's badge stands: level with the middle of the two bars. */
const CITY_BADGE_DROP = (CITY_BAR_DROP.food + CITY_BAR_DROP.culture) / 2;

/**
 * What the map draws a tile's things as: a picture, one polygon, a feature's disc, or a unit's mark,
 * a container of them.
 */
export type Mark =
  | Phaser.GameObjects.Image
  | Phaser.GameObjects.Polygon
  | Phaser.GameObjects.Arc
  | Phaser.GameObjects.Container;

/** What each tile of the disc keeps from the chronicle's open, shown as the tile stands. */
export type TileObjects = {
  /** His void, standing while the map does not draw the tile. */
  readonly void: Phaser.GameObjects.Image;
  readonly face: Phaser.GameObjects.Image;
  readonly shore: Phaser.GameObjects.Image;
  readonly feature: Phaser.GameObjects.Image;
  readonly featureDisc: Phaser.GameObjects.Arc;
};

/** What a glyph's colours go through on a tile: `darkened` by the tile's dark. */
function darkTone(dark: TileDark): Tone {
  return (colour) => darkened(colour, dark);
}

// The scale is set here and `asPainted` resets it to one: a face is painted before it wears anything.
/**
 * A face made to wear a painting of a sheet at the width of a tile, darkened by its tile's dark,
 * whatever it wore before.
 */
export function wearing(
  face: Phaser.GameObjects.Image,
  sheet: string,
  painting: string,
  dark: TileDark,
): Phaser.GameObjects.Image {
  return asDarkened(face.setTexture(sheet, painting).setScale(FACE_SCALE), dark);
}

/** A face made to wear the painting its tile wears, darkened by its tile's dark. */
export function asTerrain(
  face: Phaser.GameObjects.Image,
  tile: Pick<Tile, 'terrain' | 'feature' | 'building' | 'improvements'>,
  coord: TileCoords,
  dark: TileDark,
): Phaser.GameObjects.Image {
  const { sheet, painting } = facePaintingOn(tile, coord);
  return wearing(face, sheet, painting, dark);
}

/** A face made to wear the one of his voids its tile's place on the disc picks. */
export function asVoid(
  face: Phaser.GameObjects.Image,
  coord: TileCoords,
): Phaser.GameObjects.Image {
  return wearing(face, FACE_SHEET.key, paintingOn(VOIDS, coord), 'clear');
}

/**
 * The shore a tile wears over its face, read off the faces drawn beside it: his coast along every
 * edge of a water face where a face of land is drawn, the one of his two its place on the disc picks,
 * and none where the face is not water or no land is drawn beside it.
 */
export function shoreOn(
  catalogue: MapContent,
  faces: TilesBeside,
  coord: TileCoords,
): string | undefined {
  const face = faces(coord);
  if (face === undefined || !water(catalogue, face.terrain)) return undefined;
  const paintings = shorePaintingsOf(
    neighbours(coord).map((beside) => {
      const drawn = faces(beside);
      return drawn !== undefined && !water(catalogue, drawn.terrain);
    }),
  );
  return paintings.length === 0 ? undefined : paintingOn(paintings, coord);
}

/** The name of the container a building's pieces stand in on the tile of that key. */
export function buildingStandsAs(key: string): string {
  return `building-pieces-${key}`;
}

// The scale is set here and `asPainted` resets it to one: an icon is painted before it wears its file.
/**
 * An image of the features sheet made to draw an icon of a tile's row: its frame, that wide, darkened
 * by its tile's dark.
 */
export function asIcon(
  image: Phaser.GameObjects.Image,
  icon: string,
  width: number,
  dark: TileDark,
): Phaser.GameObjects.Image {
  return asDarkened(image.setTexture(FEATURE_SHEET_KEY, icon).setDisplaySize(width, width), dark);
}

/** The disc an icon of a tile's row stands on, with nothing painted on it yet. */
export function rowDisc(scene: Phaser.Scene): Phaser.GameObjects.Arc {
  return scene.add.circle(0, 0, DISC_RADIUS);
}

/** A `rowDisc` made to stand under an icon, in its look with its rim, darkened by its tile's dark. */
export function asRowDisc(
  disc: Phaser.GameObjects.Arc,
  { fill, rim }: DiscLook,
  dark: TileDark,
): Phaser.GameObjects.Arc {
  return disc
    .setFillStyle(darkened(fill.colour, dark), fill.strength)
    .setStrokeStyle(DISC_RIM, darkened(rim.colour, dark), rim.strength);
}

// The map paints every lying mark on images of one pool, each over another's last use: a paint sets
// every property any of them sets, the origin and the turn a herd's animal stands at included.
/**
 * One mark a feature or an improvement lays on its tile's ground: its name, and the way to paint it
 * on what it is drawn on, an image of the features sheet unless said, darkened by its tile's dark.
 */
type Lying<T extends Mark = Phaser.GameObjects.Image> = {
  readonly name: string;
  paint(mark: T, dark: TileDark): T;
};

/** How far below its middle an animal of a herd stands on its feet, in the map's units. */
const HERD_FOOT_DROP = (HERD_FOOT - 0.5) * HERD_WIDTH;

/**
 * An image a herd's animal is painted on, held at its feet, set where the animal stands on the tile
 * at that place, mirrored and turned as it is.
 */
export function asPosed(
  image: Phaser.GameObjects.Image,
  coord: TileCoords,
  { x, y, flipped, turn }: HerdPose,
): Phaser.GameObjects.Image {
  const middle = positionOf(coord);
  return image
    .setPosition(middle.x + x, middle.y + y + HERD_FOOT_DROP)
    .setFlipX(flipped)
    .setRotation(turn);
}

/** What a feature lays on its tile's ground: copies of its animal at their spots, or his pond, or nothing. */
export function lyingOf(feature: FeatureId, coord: TileCoords): Lying[] {
  const key = tileKey(coord);
  const { x, y } = positionOf(coord);
  const dress = featureDressOf(feature);
  switch (dress.kind) {
    case 'herd':
      return herdOn(coord).map((laid, copy) => {
        const name = `herd-${key}-${copy}`;
        return {
          name,
          paint: (image, dark) =>
            asPosed(
              asDarkened(image, dark)
                .setTexture(FEATURE_SHEET_KEY, featureIconOf(feature))
                .setDisplaySize(HERD_WIDTH, HERD_WIDTH)
                .setOrigin(0.5, HERD_FOOT),
              coord,
              atSpot(laid),
            ).setName(name),
        };
      });
    case 'pond': {
      const name = `pond-${key}`;
      return [
        {
          name,
          paint: (image, dark) =>
            asDarkened(image, dark)
              .setTexture(FEATURE_SHEET_KEY, pondOn(coord))
              .setOrigin(0.5)
              .setScale(FACE_SCALE)
              .setFlipX(false)
              .setRotation(0)
              .setPosition(x, y)
              .setName(name),
        },
      ];
    }
    case 'tint':
      return [];
  }
}

/** The names a feature's disc and icon stand under in the row of the tile of that key. */
export function featureMarksOn(key: string): { readonly disc: string; readonly icon: string } {
  return { disc: `feature-disc-${key}`, icon: `feature-${key}` };
}

/**
 * What an improvement stands as in its tile's row on the tile of that key: what its pale disc wears,
 * and the names the disc and what it wears stand under.
 */
type ImprovementMarks = DiscPicture & {
  readonly names: { readonly disc: string; readonly icon: string };
};

/** `feature` is the one its tile carries, whose icon an improvement told on its disc may wear. */
export function improvementMarksOn(
  improvement: ImprovementId,
  feature: FeatureId | undefined,
  key: string,
): ImprovementMarks {
  return {
    ...discWornOn(improvement, feature),
    names: {
      disc: `improvement-disc-${improvement}-${key}`,
      icon: `improvement-${improvement}-${key}`,
    },
  };
}

/**
 * What the improvements of a face lay on its tile's ground: his painting of each one told on a disc,
 * alone on a tile with no building, beside a building that leaves it room, and none under any other
 * building.
 */
export function improvementLyingOf(
  face: Pick<Tile, 'improvements' | 'building'>,
  coord: TileCoords,
): Lying[] {
  const place =
    face.building === undefined ? 'alone' : leavesRoom(face.building) ? 'beside' : undefined;
  if (place === undefined) return [];
  return face.improvements.flatMap((improvement) => {
    const lies = liesOf(improvement);
    if (lies.kind !== 'painting') return [];
    const name = `improvement-painting-${improvement}-${place}-${tileKey(coord)}`;
    const { x, y } = positionOf(coord);
    const at = lies[place];
    const { scale, down } = pieceLaying(at.size);
    return [
      {
        name,
        paint: (image, dark) =>
          asDarkened(image, dark)
            .setTexture(FEATURE_SHEET_KEY, lies.painting)
            .setOrigin(0.5, down)
            .setScale(scale)
            .setFlipX(false)
            .setRotation(0)
            .setPosition(x + at.x, y + at.y)
            .setName(name),
      },
    ];
  });
}

// A motion tweens a mark's `scale`, which Phaser reads as the mean of its two and writes to both
// (`Transform.js:126-136`): a ditch's two scales, one signed, ride on the image in its container.
/** The ditches the improvements of a face run from the river, whatever the tile carries. */
export function ditchesOf(
  face: Pick<Tile, 'improvements'>,
  coord: TileCoords,
  rivers: readonly River[],
): Lying<Phaser.GameObjects.Container>[] {
  const key = tileKey(coord);
  const centre = positionOf(CENTRE);
  return face.improvements.flatMap((improvement) => {
    const lies = liesOf(improvement);
    if (lies.kind !== 'ditches') return [];
    return edgesAlong(rivers, coord).map((edge) => {
      const { at, origin, scale, rotation } = ditchLaying(lies, coord, edge);
      const name = `improvement-ditch-${improvement}-${edge}-${key}`;
      return {
        name,
        paint: (container, dark) => {
          // A mirror by a flip turns the frame about its own middle and moves the paint off the river.
          asDarkened(container.getAt<Phaser.GameObjects.Image>(0), dark)
            .setTexture(RIVER_SHEET.key, lies.file)
            .setOrigin(origin.x, origin.y)
            .setPosition(0, 0)
            .setScale(scale.x, scale.y)
            .setRotation(rotation)
            .setFlip(false, false)
            .setAlpha(1)
            .setVisible(true)
            .setName(`improvement-ditch-paint-${improvement}-${edge}-${key}`);
          return container.setPosition(centre.x + at.x, centre.y + at.y).setName(name);
        },
      };
    });
  });
}

/** What a motion of a `unitMarker` moves: the marker, its badge's disc and glyph, and its health bar. */
export function unitMotionTargets(
  mark: Phaser.GameObjects.Container,
): Phaser.GameObjects.GameObject[] {
  return [mark, ...unitBadgeOf(mark), unitHealthBarOf(mark)];
}

/** The patch under a tile's yield glyphs, at no size until it is shown. */
export function yieldPatch(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, GLYPH_SHEET.key, YIELD_PATCH.frame);
}

/**
 * A tile's yield glyphs from their pool, in their colours or drained to their greys, one to each
 * point in the order handed, laid on the tile's middle; and its patch from its own pool, fitted to
 * them; the patch and the glyphs handed back.
 */
export function showTileYield(
  glyphs: Pool<Phaser.GameObjects.Container>,
  patches: Pool<Phaser.GameObjects.Image>,
  coord: TileCoords,
  owed: readonly Resource[],
  grey: boolean,
): Mark[] {
  const { x, y } = positionOf(coord);
  const { places, width, height } = yieldGlyphsLaid(owed.length, YIELD_GLYPH);
  // The size is a scale, which a take sets back to one.
  const patch = patches
    .take()
    .setDisplaySize(width + 2 * YIELD_PATCH_ROOM, height + 2 * YIELD_PATCH_ROOM)
    .setPosition(x, y)
    .setName(`yield-patch-${tileKey(coord)}`);
  return [
    patch,
    ...owed.map((resource, index) =>
      asGlyph(glyphs.take(), resource, YIELD_GLYPH, { grey })
        .setName(`yield-${resource}`)
        .setPosition(x + places[index].x, y + places[index].y),
    ),
  ];
}

/**
 * A yield rising from a tile: a group of its own, which its strength fades whole, its glyphs, and the
 * minus sign a population taken leaves its glyph behind.
 */
export type YieldRiseMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly glyphs: Pool<Phaser.GameObjects.Container>;
  readonly sign: Phaser.GameObjects.Text;
};

/** What a rise lifts: its glyphs, and the sign where it shows one. */
export type Risen = Phaser.GameObjects.Container | Phaser.GameObjects.Text;

/** A rise's mark standing in the group handed, drawing nothing yet, faded as the camera draws it. */
export function yieldRiseMark(scene: Phaser.Scene, on: Phaser.GameObjects.Layer): YieldRiseMark {
  const sign = outlinedAsGlyphs(
    addText(scene, 0, 0, text('rise.population-taken'), {
      ...THRESHOLD_STYLE,
      color: css(LOOK.takenPastNothing),
    }).setOrigin(0.5, 0.5),
  ).setVisible(false);
  const layer = scene.add.layer([sign]);
  on.add(layer);
  layer.enableFilters();
  return { layer, glyphs: poolOf(layer, () => glyphMark(scene)), sign };
}

/** A rise's mark made to stand on a tile at its full strength, named for it, showing nothing yet. */
function riseOn(mark: YieldRiseMark, coord: TileCoords): void {
  mark.glyphs.hide();
  mark.sign.setVisible(false);
  fadeGlyphs(mark, 1);
  mark.layer.setName(`rise-${tileKey(coord)}`).setVisible(true);
}

/**
 * A rise's mark standing on a tile, named for it: one glyph to each symbol in the order handed, in
 * their colours over their outline, laid on the tile's middle as its yield glyphs are, at their full
 * strength; and those glyphs, in that order.
 */
export function showYieldRise(
  mark: YieldRiseMark,
  coord: TileCoords,
  symbols: readonly CastSymbol[],
): Phaser.GameObjects.Container[] {
  const { glyphs } = mark;
  riseOn(mark, coord);
  const { x, y } = positionOf(coord);
  const { places } = yieldGlyphsLaid(symbols.length, YIELD_RISE.glyph);
  return symbols.map((symbol, index) =>
    asGlyph(glyphs.take(), symbol, YIELD_RISE.glyph).setPosition(
      x + places[index].x,
      y + places[index].y,
    ),
  );
}

/**
 * A rise's mark standing on a tile as population's glyph leaves it, named for it: the glyph in the red
 * of a population taken over its outline, the minus sign before it, the pair centred on the tile's
 * middle, the sign cut at that resolution; and the two, the sign first.
 */
export function showPopulationLeaving(
  mark: YieldRiseMark,
  coord: TileCoords,
  resolution: number,
): Risen[] {
  const { glyphs, sign } = mark;
  riseOn(mark, coord);
  cutTexts([sign], resolution);
  const laid = afterSign(ownBoxOf(sign).width, YIELD_RISE.glyph);
  const { x, y } = positionOf(coord);
  const glyph = asGlyph(glyphs.take(), 'population', YIELD_RISE.glyph, {
    colour: LOOK.takenPastNothing,
  }).setPosition(x + laid.glyphs + YIELD_RISE.glyph / 2, y);
  return [sign.setPosition(x + laid.sign, y).setVisible(true), glyph];
}

/**
 * Population's glyph on its way to a unit made of it: a group of its own, which its strength fades
 * whole, and the glyph, in its colour over its outline at a rise's size.
 */
export type GlyphToUnitMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly glyph: Phaser.GameObjects.Container;
};

/** A glyph to a unit's mark standing in the group handed, hidden, faded as the camera draws it. */
export function glyphToUnitMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): GlyphToUnitMark {
  const glyph = glyphOf(scene, 'population', YIELD_RISE.glyph);
  const layer = scene.add.layer([glyph]).setVisible(false);
  on.add(layer);
  layer.enableFilters();
  return { layer, glyph };
}

/**
 * A glyph to a unit's mark made to stand on its way to the unit entering on a tile, named for that
 * tile; and the way to draw it at a place, a size against a rise's glyph and a strength.
 */
export function showGlyphToUnit(
  mark: GlyphToUnitMark,
  coord: TileCoords,
): (at: { x: number; y: number; size: number; strength: number }) => void {
  mark.layer.setName(`glyph-to-unit-${tileKey(coord)}`).setVisible(true);
  return ({ x, y, size, strength }) => {
    mark.glyph.setPosition(x, y).setScale(size);
    fadeGlyphs(mark, strength);
  };
}

/** A mark's glyphs drawn at that strength, each whole: no outline showing through its glyph. */
export function fadeGlyphs(
  { layer }: { readonly layer: Phaser.GameObjects.Layer },
  strength: number,
): void {
  // A Layer's alpha fades each child apart (`LayerWebGLRenderer.js:102`); its filter camera's alpha
  // fades what it composites whole (`renderNodes/Camera.js:317`), at a pass of its own.
  layer.setFiltersForceComposite(strength < 1).filterCamera.setAlpha(strength);
}

/** The mark city mode puts on a held tile: population's glyph, bare, on the feature disc's dark with its pale rim. */
export function heldMark(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [
    asRowDisc(scene.add.circle(0, 0, HELD_MARK_DISC / 2), FEATURE_DISC, 'clear'),
    glyphOf(scene, 'population', HELD_MARK_GLYPH, { outlined: false }),
  ]);
}

/**
 * A `heldMark` made to stand on a held tile: its glyph on its disc where one population is assigned
 * to the tile, and its disc left empty where nobody is.
 */
export function asHeldMark(
  mark: Phaser.GameObjects.Container,
  tile: TileCoords,
  assigned: boolean,
): Phaser.GameObjects.Container {
  const [, glyph] = mark.list as [Phaser.GameObjects.Arc, Phaser.GameObjects.Container];
  glyph.setVisible(assigned);
  const { x, y } = heldMarkAt(tile);
  return mark.setName(assigned ? 'assigned' : `empty-disc-${tileKey(tile)}`).setPosition(x, y);
}

/** What a claim asks for: its number and its resource's own glyph on their plate. */
type ThresholdMark = PlatedNumber & { readonly glyph: Phaser.GameObjects.Container };

export function thresholdMark(scene: Phaser.Scene): ThresholdMark {
  const glyph = glyphMark(scene);
  return { ...platedNumber(scene, 'threshold', [glyph]), glyph };
}

/**
 * What a claim asks for standing on its tile: the threshold as a minus and its number, its
 * resource's own glyph beside it, the pair centred on the tile's middle on the plate, widening
 * about its middle with the number.
 */
export function showThreshold(mark: ThresholdMark, coord: TileCoords, cost: Cost): void {
  const { root, number, glyph } = mark;
  number.setText(text('threshold.culture', { culture: cost.amount }));
  asGlyph(glyph, cost.resource, THRESHOLD_GLYPH);
  const own = ownBoxOf(number).width;
  const width = own + THRESHOLD_GAP + THRESHOLD_GLYPH;
  number.setX((own - width) / 2);
  glyph.setX((width - THRESHOLD_GLYPH) / 2);
  drawPlate(mark, width);
  const { x, y } = positionOf(coord);
  root.setPosition(x, y).setVisible(true);
}

/** What a tile would be given by the card being aimed: the plus sign and its glyphs on their plate. */
type GivenPlate = PlatedNumber & { readonly glyphs: Pool<Phaser.GameObjects.Container> };

export function givenPlate(scene: Phaser.Scene): GivenPlate {
  const plate = platedNumber(scene, 'aimed-yield');
  plate.number.setText(text('aim.yield'));
  return { ...plate, glyphs: poolOf(plate.root, () => glyphMark(scene)) };
}

/** What a tile would be given, on its middle: one glyph to each point, in the resource bar's order. */
export function showGiven(
  plate: GivenPlate,
  coord: TileCoords,
  yields: Partial<Resources>,
  already: boolean,
): void {
  const { root, number, glyphs } = plate;
  const owed = RESOURCES.flatMap((resource) =>
    Array<Resource>(yields[resource] ?? 0).fill(resource),
  );
  const laid = afterSign(ownBoxOf(number).width, owed.length * THRESHOLD_GLYPH);
  number.setX(laid.sign);
  glyphs.hide();
  owed.forEach((resource, at) => {
    const left = laid.glyphs + at * THRESHOLD_GLYPH;
    asGlyph(glyphs.take(), resource, THRESHOLD_GLYPH).setX(left + THRESHOLD_GLYPH / 2);
  });
  drawPlate(plate, laid.width);
  const { x, y } = positionOf(coord);
  root
    .setPosition(x, y)
    .setAlpha(already ? LOOK.givenAlready : 1)
    .setVisible(true);
}

/** A city's badge: its pill, its number, and the width the pill is drawn at, none until it is. */
export type PopulationBadge = {
  readonly pill: Phaser.GameObjects.Graphics;
  readonly number: Phaser.GameObjects.Text;
  width: number | undefined;
};

export function populationBadge(scene: Phaser.Scene, whose: CityFaction): PopulationBadge {
  const number = badgeNumber(scene).setColor(css(CITY_BADGE_INKS[whose])).setVisible(false);
  const pill = scene.add.graphics().setData('fill', CITY_COLOURS[whose]).setVisible(false);
  return { pill, number, width: undefined };
}

/** A city's badge's number reading nothing yet, in the badge's style, about its middle. */
export function badgeNumber(scene: Phaser.Scene): Phaser.GameObjects.Text {
  return addText(scene, 0, 0, '', CITY_BADGE_STYLE).setOrigin(0.5, 0.5);
}

/**
 * A city's own tile wearing its population: the number on a pill in that city's colour at the right
 * end of the bars the player's city wears, level with their middle, a disc until the number needs
 * more room, widening to its right; the box the pill stands in handed back.
 */
export function showCityBadge(
  badge: PopulationBadge,
  coord: TileCoords,
  whose: CityFaction,
  population: number,
): Box {
  const { pill, number } = badge;
  const key = tileKey(coord);
  number.setText(String(population)).setName(`population-${key}-number`).setVisible(true);
  const width = Math.max(CITY_BADGE_HEIGHT, ownBoxOf(number).width + 2 * CITY_BADGE_PAD);
  const { x, y } = positionOf(coord);
  const at = { x: x + CITY_BAR.length / 2 + width / 2, y: y + CITY_BADGE_DROP };
  number.setPosition(at.x, at.y);
  pill.setPosition(at.x, at.y).setName(`population-${key}`).setVisible(true);

  drawPill(
    badge,
    width,
    CITY_BADGE_HEIGHT,
    { colour: CITY_COLOURS[whose], strength: 1 },
    BADGE_RIM,
  );
  return {
    x: at.x - width / 2,
    y: at.y - CITY_BADGE_HEIGHT / 2,
    width,
    height: CITY_BADGE_HEIGHT,
  };
}

/** The faction sign a city's own tile or a camp's wears, with nothing drawn on it yet: its disc and its glyph. */
export function tileSignMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [
    scene.add.circle(0, 0, CITY_BADGE_HEIGHT / 2),
    glyphMark(scene),
  ]);
}

/**
 * A city's own tile or a camp's wearing its faction's sign where `signed`, darkened by its tile's
 * dark: a city's badge's disc in the faction's colour, its right edge on the left end of the bars the
 * player's city wears, level with their middle, and the faction's glyph on it.
 */
export function showTileSign(
  mark: Phaser.GameObjects.Container,
  coord: TileCoords,
  faction: Faction,
  dark: TileDark,
  signed: boolean,
): void {
  const [disc, glyph] = mark.list as [Phaser.GameObjects.Arc, Phaser.GameObjects.Container];
  disc
    .setFillStyle(darkened(FACTION_COLOURS[faction], dark))
    .setStrokeStyle(BADGE_RIM.width, darkened(BADGE_RIM.colour, dark), BADGE_RIM.strength);
  asGlyph(glyph, faction, TILE_SIGN_GLYPH, { tone: darkTone(dark), outlined: false });
  const { x, y } = positionOf(coord);
  mark
    .setPosition(x - CITY_BAR.length / 2 - CITY_BADGE_HEIGHT / 2, y + CITY_BADGE_DROP)
    .setName(`faction-sign-${tileKey(coord)}`)
    .setVisible(signed);
}

/** The name a site's pointer stands under on the tile of that key. */
export function sitePointerAs(key: string): string {
  return `site-pointer-${key}`;
}

/** A site's pointer with nothing drawn on it yet: the pointer, then the site's sign. */
export function sitePointerMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [
    scene.add.image(0, 0, GLYPH_SHEET.key, SITE_POINTER.frame).setScale(1 / SITE_POINTER.pixels),
    glyphMark(scene),
  ]);
}

/**
 * A site's tile wearing its pointer above its row, centred across on the tile's middle, and the
 * site's sign on it bare, darkened by its tile's dark.
 */
export function asSitePointer(
  mark: Phaser.GameObjects.Container,
  coord: TileCoords,
  dark: TileDark,
): Phaser.GameObjects.Container {
  darkenSitePointer(mark, dark);
  const { x, y } = positionOf(coord);
  return mark.setPosition(x, y - POINTER_RISE).setName(sitePointerAs(tileKey(coord)));
}

/** A site's pointer and the sign on it darkened by its tile's dark, and nothing else of it touched. */
export function darkenSitePointer(mark: Phaser.GameObjects.Container, dark: TileDark): void {
  const [pointer, sign] = mark.list as [Phaser.GameObjects.Image, Phaser.GameObjects.Container];
  asDarkened(pointer, dark);
  asGlyph(sign, 'site', SITE_SIGN_GLYPH, { tone: darkTone(dark), outlined: false });
}

/** A city's bar with nothing drawn on it yet, hidden. */
export function cityBarMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return thresholdBarMarker(scene).setVisible(false);
}

/**
 * The player's city's bar of a stock standing on its tile, below the middle and centred across it;
 * the box it stands in, its track's rim included, handed back.
 */
export function showCityBar(
  mark: Phaser.GameObjects.Container,
  coord: TileCoords,
  stock: CityBarStock,
  bar: CityBar,
): Box {
  const { x, y } = positionOf(coord);
  const at = { x, y: y + CITY_BAR_DROP[stock] };
  asThresholdBar(mark, CITY_BAR, stock, bar)
    .setPosition(at.x, at.y)
    .setName(`city-bar-${stock}-${tileKey(coord)}`)
    .setVisible(true);
  const width = CITY_BAR.length + 2 * MARK_EDGE;
  const height = CITY_BAR.width + 2 * MARK_EDGE;
  return { x: at.x - width / 2, y: at.y - height / 2, width, height };
}
