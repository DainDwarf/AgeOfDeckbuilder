import Phaser from 'phaser';
import type { PreparedAs } from '../rules/enemies';
import { type BuildingTypeId, CENTRE, type Corner, cornersOf, type TileCoords } from '../rules/map';
import type { Faction } from '../rules/units';
import type { CastSymbol } from './cast';
import type { CityBar, CityBarStock } from './city-bar';
import {
  addText,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  ownBoxOf,
  type Point,
  UI_FONT,
} from './design-space';
import { inMovePoints } from './face';
import { asGlyph, glyphMark } from './glyphs';
import type { HealthBar } from './health-bar';
import { colourOver, css, darkeningOf, LOOK, multiplied, tintedBy, type Wash } from './look';
import {
  BUILDING_PATCH,
  BUILDING_SHEET,
  type BuildingPaintings,
  type BuildingPiece,
  buildingPaintingsOf,
  CANOE,
  CANOE_WIDTH,
  cornerOnLattice,
  DISC_RIM,
  FACE_SHEET,
  latticeAt,
  MARK_EDGE,
  PAINTING,
  paintIn,
  pieceLaying,
  TILE_SIZE,
  UNIT_SHEET,
  unitPaintingOf,
} from './marks';

/** A tile's hexagon on the map's own surface, at `size` about the tile's middle: its corners at `TILE_SIZE`. */
export function hexagonOn(tile: TileCoords, size: number): Point[] {
  const middle = positionOf(tile);
  return cornersOf(tile)
    .map(cornerAt)
    .map(({ x, y }) => ({
      x: middle.x + ((x - middle.x) * size) / TILE_SIZE,
      y: middle.y + ((y - middle.y) * size) / TILE_SIZE,
    }));
}

export const FACTION_COLOURS: Record<Faction, number> = {
  player: LOOK.civilization,
  enemy: LOOK.enemy,
  neutral: LOOK.neutral,
};

/**
 * How far below its tile's middle a unit's painting stands, and how far below the painting's middle
 * his canoe's stands, in the map's units.
 */
const UNIT_DROP = 8;
const CANOE_DROP = 8;

/** How far a unit's painting, its halo and his canoe rise at the top of its bob, in the map's units. */
const BOB_RISE = 3;

/** How far below its tile's middle the mark city mode puts on a held tile stands. */
const HELD_MARK_DROP = 16;

/**
 * A number on its plate: how the number reads, and the plate under it, how tall it is and its room
 * on each side of what stands on it.
 */
export const THRESHOLD_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '12px',
  fontStyle: 'bold',
  color: css(LOOK.thresholdInk),
};
const THRESHOLD_PLATE_HEIGHT = 16;
const THRESHOLD_PLATE_PAD = 4;

/**
 * A prepared unit's badge: how far right of its tile's middle its centre stands, level with it, how
 * wide its disc is, and a side of the square of the glyph on it.
 */
const UNIT_BADGE_OFF = 10;
const UNIT_BADGE_SIZE = 11;
const UNIT_BADGE_GLYPH = 8;

/** How far left of its tile's middle a unit's faction sign stands, level with it: the badge's disc and glyph. */
const UNIT_SIGN_OFF = 5;

/** The dark rim a city's badge and a prepared unit's wear. */
export const BADGE_RIM: Rim = { colour: LOOK.mapOutline, strength: 1, width: MARK_EDGE };

/** How a bar lies, filling upward from its foot or rightward from its left, and how long and wide it is. */
type BarShape = {
  readonly lie: 'upright' | 'flat';
  readonly length: number;
  readonly width: number;
};

/** How round a bar's track's corners are. */
const TRACK_ROUND = 1;

/**
 * A unit's health bar, its middle level with the painting's: its shape, how far left of its tile's
 * middle it stands, and how far under the track's end the middle of the glyph at its foot stands.
 */
const HEALTH_BAR: BarShape = { lie: 'upright', length: 18, width: 2.5 };
const BAR_OFF = 12;
const BAR_FOOT = 1.5;

/**
 * The glyph standing at a health bar's foot, and a side of its square: the skull where the attack
 * read on it would kill, the heart anywhere else.
 */
type BarGlyph = { readonly symbol: CastSymbol; readonly square: number };

const HEART: BarGlyph = { symbol: 'health', square: 6 };
const SKULL: BarGlyph = { symbol: 'killed', square: 8 };

/** A threshold's bar: how long and how thick it is drawn, lying flat. */
export type ThresholdBarSize = { readonly length: number; readonly width: number };

export function positionOf(tile: TileCoords): Point {
  const { x, y } = latticeAt(tile);
  return { x: DESIGN_WIDTH / 2 + x, y: DESIGN_HEIGHT / 2 + y };
}

/** Where a unit's painting stands on a tile: below its middle. */
export function unitStandsAt(tile: TileCoords): Point {
  const { x, y } = positionOf(tile);
  return { x, y: y + UNIT_DROP };
}

/** Where the mark city mode puts on a held tile lies: below the middle of that tile. */
export function heldMarkAt(tile: TileCoords): Point {
  const { x, y } = positionOf(tile);
  return { x, y: y + HELD_MARK_DROP };
}

/**
 * What darkens a tile's paintings: nothing, the fog, or city mode's dark of a held tile nobody is
 * assigned to, at how far the mode stands on that tile, from over nothing to 1.
 */
export type TileDark = 'clear' | 'fog' | { readonly unassigned: number };

/** The tint a tile's dark multiplies its paintings by, and nothing on a tile nothing darkens. */
function darkTint(dark: TileDark): number | undefined {
  if (typeof dark === 'object') return colourOver(LOOK.unassigned, UNDARKENED, dark.unassigned);
  switch (dark) {
    case 'clear':
      return undefined;
    case 'fog':
      return LOOK.fog;
  }
}

/** The dark of a mark the fog alone darkens, in fog or in sight. */
export function fogDark(inFog: boolean): TileDark {
  return inFog ? 'fog' : 'clear';
}

/** A colour of a mark as its tile shows it: darkened by the tint of the tile's dark. */
export function darkened(colour: number, dark: TileDark): number {
  const tint = darkTint(dark);
  return tint === undefined ? colour : multiplied(colour, tint);
}

// A Shape carries no tint (docs/PHASER.md): a shape is darkened through its colours, by `darkened`.
/** An image of the map darkened by the tint of its tile's dark, and its tint cleared where nothing darkens it. */
export function asDarkened(
  image: Phaser.GameObjects.Image,
  dark: TileDark,
): Phaser.GameObjects.Image {
  const tint = darkTint(dark);
  return tint === undefined ? image.clearTint() : image.setTint(tint);
}

/** The face of a tile, held about the middle of his hexagon, with no terrain on it yet. */
export function tileFace(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, FACE_SHEET.key).setOrigin(0.5, PAINTING.middle / PAINTING.height);
}

// The scale is set here and `asPainted` resets it to one: a patch is painted before it is placed.
/** An image of the buildings sheet made to draw a building's patch about its own middle, darkened by its tile's dark. */
export function asBuildingPatch(
  image: Phaser.GameObjects.Image,
  dark: TileDark,
): Phaser.GameObjects.Image {
  return asDarkened(
    image
      .setTexture(BUILDING_SHEET.key, BUILDING_PATCH.frame)
      .setOrigin(0.5, 0.5)
      .setScale(BUILDING_PATCH.scale)
      .setFlipX(false),
    dark,
  );
}

/**
 * An image of the buildings sheet made to draw one piece of a building, the file `pick` picks among
 * its files, at its place about its parent's point: a painting of his whole tile at a face's scale,
 * his hexagon's middle on that point, and any other at its size about its own middle.
 */
function asPiece(
  image: Phaser.GameObjects.Image,
  { files, size, x, y }: BuildingPiece,
  pick: (files: readonly string[]) => string,
  dark: TileDark,
): Phaser.GameObjects.Image {
  const { scale, down } = pieceLaying(size);
  return asDarkened(
    image
      .setTexture(BUILDING_SHEET.key, pick(files))
      .setOrigin(0.5, down)
      .setScale(scale)
      .setFlipX(false)
      .setPosition(x, y)
      .setAlpha(1)
      .setVisible(true),
    dark,
  );
}

/**
 * A container read as a building's pieces, back first, each the file `pick` picks among its own, and
 * the patch under them where `patch` asks for it, darkened by its tile's dark: an image is added where
 * it holds too few, and the ones left over are hidden.
 */
export function asPieces(
  on: Phaser.GameObjects.Container,
  { pieces }: BuildingPaintings,
  patch: boolean,
  pick: (files: readonly string[]) => string,
  dark: TileDark,
): Phaser.GameObjects.Container {
  const under = patch ? 1 : 0;
  const count = under + pieces.length;
  while (on.length < count) on.add(on.scene.add.image(0, 0, BUILDING_SHEET.key));
  (on.list as Phaser.GameObjects.Image[]).forEach((image, at) => {
    if (at >= count) image.setVisible(false);
    else if (at < under)
      asBuildingPatch(image, dark).setPosition(0, 0).setAlpha(1).setVisible(true);
    else asPiece(image, pieces[at - under], pick, dark);
  });
  return on;
}

/**
 * Where the roof a container read as a building's pieces, no patch under them, smokes from stands
 * about the container's parent, read off the file its piece wears; nothing for one giving no smoke.
 */
export function roofOf(
  on: Phaser.GameObjects.Container,
  { pieces }: BuildingPaintings,
): Point | undefined {
  for (const [at, { roofs }] of pieces.entries()) {
    const image = on.list[at] as Phaser.GameObjects.Image;
    const roof = roofs?.[image.frame.name];
    if (roof === undefined) continue;
    return {
      x: on.x + image.x + (roof.x - image.displayOriginX) * image.scaleX,
      y: on.y + image.y + (roof.y - image.displayOriginY) * image.scaleY,
    };
  }
  return undefined;
}

/**
 * The box an image's paint fills about its container's own point, whatever the container stands in:
 * by the pixels he painted and not by its file.
 */
function paintBox(image: Phaser.GameObjects.Image): Phaser.Geom.Rectangle {
  const paint = paintIn(image.frame.name) ?? {
    x: 0,
    y: 0,
    width: image.frame.width,
    height: image.frame.height,
  };
  return new Phaser.Geom.Rectangle(
    image.x + (paint.x - image.displayOriginX) * image.scaleX,
    image.y + (paint.y - image.displayOriginY) * image.scaleY,
    paint.width * image.scaleX,
    paint.height * image.scaleY,
  );
}

/**
 * Where on the map the point an image's place is read about stands: the place of the container it
 * stands in, unscaled and unturned, or the map's own origin.
 */
export function placeReadAbout(image: Phaser.GameObjects.Image): Point {
  // Typed as always there, and null outside a container (`GameObject.js:120`).
  const parent = image.parentContainer as Phaser.GameObjects.Container | null;
  return parent === null ? { x: 0, y: 0 } : { x: parent.x, y: parent.y };
}

/** The box the paint of these images fills on the map, each read about `placeReadAbout`; nothing for none. */
export function paintedBoxOf(
  images: readonly Phaser.GameObjects.Image[],
): Phaser.Geom.Rectangle | undefined {
  if (images.length === 0) return undefined;
  return images
    .map((image) => {
      const box = paintBox(image);
      const about = placeReadAbout(image);
      return box.setPosition(box.x + about.x, box.y + about.y);
    })
    .reduce((union, one) => Phaser.Geom.Rectangle.Union(union, one, union));
}

/**
 * A container read as a building off the map: its pieces in their arrangement, a village as the first
 * of his four, the patch among them, their paint centred on the container's own point; and the box
 * that paint fills about it.
 */
export function asBuildingAlone(
  on: Phaser.GameObjects.Container,
  building: BuildingTypeId,
): Phaser.Geom.Rectangle {
  const paintings = buildingPaintingsOf(building);
  asPieces(on, paintings, paintings.patch, ([first]) => first, 'clear');
  const shown = (on.list as Phaser.GameObjects.Image[]).filter((image) => image.visible);
  const box = shown
    .map(paintBox)
    .reduce((union, one) => Phaser.Geom.Rectangle.Union(union, one, union));
  const { centerX, centerY } = box;
  for (const image of shown) image.setPosition(image.x - centerX, image.y - centerY);
  return box.setTo(box.x - centerX, box.y - centerY, box.width, box.height);
}

/** What a unit's mark is darkened by: nothing, the fog, or the dim of a unit of the player's. */
export type UnitShade = 'clear' | 'fog' | 'dimmed';

/** The tint that darkens nothing: a clear shade's, and a disc's drawn as the map draws one on a panel. */
export const UNDARKENED = 0xffffff;

/** The tint a shade multiplies a unit's images by, and the colours of its shapes. */
function shadeTint(shade: UnitShade): number {
  switch (shade) {
    case 'clear':
      return UNDARKENED;
    case 'fog':
      return LOOK.fog;
    case 'dimmed':
      return darkeningOf(LOOK.unitDim);
  }
}

/**
 * A unit's mark with nothing drawn on it yet: his canoe, its halo, its painting, its faction sign's
 * disc and glyph, its badge's disc and glyph, and its health bar, bottom first.
 */
export function unitMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [
    scene.add.image(0, 0, UNIT_SHEET.key, CANOE),
    scene.add.image(0, 0, UNIT_SHEET.key),
    scene.add.image(0, 0, UNIT_SHEET.key),
    ...unitDiscMarker(scene, UNIT_BADGE_SIZE),
    ...unitDiscMarker(scene, UNIT_BADGE_SIZE),
    healthBarMarker(scene),
  ]);
}

/** A unit's badge or its faction sign drawing nothing yet, a disc that wide and the glyph on it, about its middle. */
export function unitDiscMarker(
  scene: Phaser.Scene,
  across: number,
): [Phaser.GameObjects.Arc, Phaser.GameObjects.Container] {
  return [scene.add.circle(0, 0, across / 2), glyphMark(scene)];
}

/** A width and a height laid along a bar and across it. */
function laidAs(
  lie: BarShape['lie'],
  along: number,
  across: number,
): { width: number; height: number } {
  switch (lie) {
    case 'upright':
      return { width: across, height: along };
    case 'flat':
      return { width: along, height: across };
  }
}

/**
 * A bar with nothing drawn on it yet, about its middle, of no shape until `asBar` gives it one: its
 * track, its ground the whole bar long, the part filled from its start, the part past that, and
 * whatever stands over them, bottom first.
 */
function barMarker(
  scene: Phaser.Scene,
  over: Phaser.GameObjects.GameObject[] = [],
): Phaser.GameObjects.Container {
  const part = (): Phaser.GameObjects.Rectangle => scene.add.rectangle(0, 0, 1, 1);
  return scene.add.container(0, 0, [
    part().setRounded(TRACK_ROUND),
    part(),
    part(),
    part(),
    ...over,
  ]);
}

/** One part of a bar: its colour at its strength, and how much of the bar's length it covers. */
type BarPart = Wash & { readonly share: number };

/**
 * A part of a bar made to cover its share of the bar's length from `from` on, a share counted from
 * the bar's start, its foot or its left, and hidden where it covers none.
 */
function asBarPart(
  part: Phaser.GameObjects.Rectangle,
  { lie, length, width }: BarShape,
  from: number,
  { colour, strength, share }: BarPart,
): Phaser.GameObjects.Rectangle {
  const size = laidAs(lie, share * length, width);
  const start = from * length - length / 2;
  sized(part, size)
    .setFillStyle(colour, strength)
    .setVisible(share > 0);
  switch (lie) {
    case 'upright':
      return part.setOrigin(0.5, 1).setPosition(0, -start);
    case 'flat':
      return part.setOrigin(0, 0.5).setPosition(start, 0);
  }
}

/** The rectangle at that size, set only where it stands at another: a rectangle's size rebuilds its path (docs/PHASER.md). */
function sized(
  part: Phaser.GameObjects.Rectangle,
  { width, height }: { width: number; height: number },
): Phaser.GameObjects.Rectangle {
  return part.width === width && part.height === height ? part : part.setSize(width, height);
}

/**
 * A `barMarker` made to show a bar of that shape: its track and its ground in their colours, the part
 * filled from its start, and the part past it.
 */
function asBar(
  bar: Phaser.GameObjects.Container,
  shape: BarShape,
  colours: { readonly track: number; readonly ground: number },
  filled: BarPart,
  past: BarPart,
): Phaser.GameObjects.Container {
  const [track, ground, fill, part] = bar.list as Phaser.GameObjects.Rectangle[];
  const { lie, length, width } = shape;
  sized(track, laidAs(lie, length + 2 * MARK_EDGE, width + 2 * MARK_EDGE)).setFillStyle(
    colours.track,
  );
  sized(ground, laidAs(lie, length, width)).setFillStyle(colours.ground);
  asBarPart(fill, shape, 0, filled);
  asBarPart(part, shape, filled.share, past);
  return bar;
}

/**
 * A unit's health bar with nothing drawn on it yet: the health lost the whole bar long, the health
 * held rising from the bar's foot, the health an attack would remove over it, and the glyph at its
 * foot.
 */
function healthBarMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const foot = HEALTH_BAR.length / 2 + MARK_EDGE + BAR_FOOT;
  return barMarker(scene, [glyphMark(scene).setPosition(0, foot)]).setPosition(-BAR_OFF, UNIT_DROP);
}

/** The faction sign of a `unitMarker`: its disc and its glyph. */
function unitSignOf(
  mark: Phaser.GameObjects.Container,
): [Phaser.GameObjects.Arc, Phaser.GameObjects.Container] {
  const [, , , disc, glyph] = mark.list;
  return [disc as Phaser.GameObjects.Arc, glyph as Phaser.GameObjects.Container];
}

/** The badge of a `unitMarker`: its disc and its glyph. */
export function unitBadgeOf(
  mark: Phaser.GameObjects.Container,
): [Phaser.GameObjects.Arc, Phaser.GameObjects.Container] {
  const [, , , , , disc, glyph] = mark.list;
  return [disc as Phaser.GameObjects.Arc, glyph as Phaser.GameObjects.Container];
}

/** The health bar of a `unitMarker`, its parts in one container. */
export function unitHealthBarOf(mark: Phaser.GameObjects.Container): Phaser.GameObjects.Container {
  return mark.getAt<Phaser.GameObjects.Container>(7);
}

/**
 * The health bar of a `unitMarker` made to show the bar it is handed, darkened by the shade, and
 * hidden where it is handed none.
 */
export function asUnitHealthBar(
  mark: Phaser.GameObjects.Container,
  bar: HealthBar | undefined,
  shade: UnitShade,
): Phaser.GameObjects.Container {
  const worn = unitHealthBarOf(mark)
    .setAlpha(1)
    .setVisible(bar !== undefined);
  if (bar === undefined) return worn;
  const tint = shadeTint(shade);
  asBar(
    worn,
    HEALTH_BAR,
    {
      track: multiplied(LOOK.mapOutline, tint),
      ground: multiplied(LOOK.healthLost, tint),
    },
    { colour: multiplied(LOOK.health, tint), strength: 1, share: bar.held - bar.removed },
    { colour: multiplied(LOOK.attack, tint), strength: 1, share: bar.removed },
  );
  const { symbol, square } = bar.kills ? SKULL : HEART;
  asGlyph(worn.getAt<Phaser.GameObjects.Container>(4), symbol, square, { tone: tintedBy(tint) });
  return worn;
}

/** An `asFactionDisc` on a unit's mark, at `across` from its tile's middle and level with it. */
function asUnitDisc(
  disc: [Phaser.GameObjects.Arc, Phaser.GameObjects.Container],
  across: number,
  faction: Faction,
  symbol: CastSymbol | undefined,
  tint: number,
): void {
  for (const part of disc) part.setPosition(across, 0).setAlpha(1);
  asFactionDisc(disc, faction, symbol, UNIT_BADGE_GLYPH, tint);
}

/**
 * A `unitDiscMarker` drawn as the map draws a unit's badge and its faction sign: a disc of the
 * faction's colour, its rim as wide a share of it as a badge's, the symbol's glyph on it `glyph`
 * units a side, darkened by the tint; both hidden where no symbol is handed.
 */
export function asFactionDisc(
  [disc, mark]: [Phaser.GameObjects.Arc, Phaser.GameObjects.Container],
  faction: Faction,
  symbol: CastSymbol | undefined,
  glyph: number,
  tint: number,
): void {
  const rim = (BADGE_RIM.width * 2 * disc.radius) / UNIT_BADGE_SIZE;
  disc
    .setFillStyle(multiplied(FACTION_COLOURS[faction], tint))
    .setStrokeStyle(rim, multiplied(BADGE_RIM.colour, tint), BADGE_RIM.strength)
    .setVisible(symbol !== undefined);
  mark.setVisible(symbol !== undefined);
  if (symbol !== undefined) asGlyph(mark, symbol, glyph, { tone: tintedBy(tint), outlined: false });
}

/**
 * How far below a `unitMarker`'s point the middle of its paint stands: its painting's, and in his
 * canoe the middle between the painting's and the canoe's.
 */
export function unitPaintDrop(canoed: boolean): number {
  return UNIT_DROP + (canoed ? CANOE_DROP / 2 : 0);
}

/**
 * A `unitMarker` made to draw a unit: its kind's painting low on its tile in a halo of its faction's
 * colour, in his canoe where `canoed`, its faction's sign where `signed`, the badge of what its
 * prepare lands as, and the health bar it is handed where it is handed one, darkened by the shade.
 */
export function asUnit(
  mark: Phaser.GameObjects.Container,
  type: string,
  faction: Faction,
  canoed: boolean,
  shade: UnitShade,
  prepares: PreparedAs | undefined,
  bar: HealthBar | undefined,
  signed: boolean,
): Phaser.GameObjects.Container {
  const { painting, halo, scale } = unitPaintingOf(type);
  const tint = shadeTint(shade);
  const [canoe, haloImage, paintingImage] = mark.list as Phaser.GameObjects.Image[];
  haloImage
    .setTexture(UNIT_SHEET.key, halo)
    .setScale(scale)
    .setX(0)
    .setTint(multiplied(FACTION_COLOURS[faction], tint));
  canoe
    .setScale(CANOE_WIDTH / canoe.frame.width)
    .setX(0)
    .setTint(tint)
    .setVisible(canoed);
  paintingImage.setTexture(UNIT_SHEET.key, painting).setScale(scale).setX(0).setTint(tint);
  unitBobbed(mark, 0);
  asUnitDisc(unitSignOf(mark), -UNIT_SIGN_OFF, faction, signed ? faction : undefined, tint);
  asUnitDisc(unitBadgeOf(mark), UNIT_BADGE_OFF, faction, prepares, tint);
  asUnitHealthBar(mark, bar, shade);
  return mark;
}

/**
 * A `unitMarker`'s painting, its halo and his canoe standing that high into its bob, from 0 at rest
 * to 1 at its top, the rest of the mark where it stands.
 */
export function unitBobbed(mark: Phaser.GameObjects.Container, height: number): void {
  const [canoe, halo, painting] = mark.list as Phaser.GameObjects.Image[];
  const lift = BOB_RISE * height;
  halo.setY(UNIT_DROP - lift);
  painting.setY(UNIT_DROP - lift);
  canoe.setY(UNIT_DROP + CANOE_DROP - lift);
}

/** A rim round a pill: how wide it is, and its colour at its strength. */
type Rim = Wash & { readonly width: number };

/**
 * A pill about its graphics' own point, `width` wide and as round at the ends as it is tall, filled
 * and rimmed as given; drawn again only where its width moved.
 */
export function drawPill(
  drawn: { readonly pill: Phaser.GameObjects.Graphics; width: number | undefined },
  width: number,
  height: number,
  fill: Wash,
  rim: Rim,
): void {
  if (width === drawn.width) return;
  drawn.width = width;
  const box = { x: -width / 2, y: -height / 2 };
  const radius = height / 2;
  drawn.pill
    .clear()
    .fillStyle(fill.colour, fill.strength)
    .fillRoundedRect(box.x, box.y, width, height, radius)
    .lineStyle(rim.width, rim.colour, rim.strength)
    .strokeRoundedRect(box.x, box.y, width, height, radius);
}

/**
 * A number on the culture threshold's plate, in one container with whatever else stands on it, and
 * the width the plate is drawn at, none until it is.
 */
export type PlatedNumber = {
  readonly root: Phaser.GameObjects.Container;
  readonly pill: Phaser.GameObjects.Graphics;
  readonly number: Phaser.GameObjects.Text;
  width: number | undefined;
};

/** The plate and its number in a container of that name, hidden, with what else stands on it over them. */
export function platedNumber(
  scene: Phaser.Scene,
  name: string,
  over: Phaser.GameObjects.GameObject[] = [],
): PlatedNumber {
  const pill = scene.add.graphics();
  const number = addText(scene, 0, 0, '', THRESHOLD_STYLE).setOrigin(0.5, 0.5);
  const root = scene.add
    .container(0, 0, [pill, number, ...over])
    .setName(name)
    .setVisible(false);
  return { root, pill, number, width: undefined };
}

/**
 * The plate drawn as the feature disc is round what stands on it, that wide: its room on each side,
 * and never narrower than it is tall.
 */
export function drawPlate(mark: PlatedNumber, inner: number): void {
  const width = Math.max(inner + 2 * THRESHOLD_PLATE_PAD, THRESHOLD_PLATE_HEIGHT);
  drawPill(mark, width, THRESHOLD_PLATE_HEIGHT, LOOK.featureDisc, {
    ...LOOK.featureDiscRim,
    width: DISC_RIM,
  });
}

export function movePointsLeftMark(scene: Phaser.Scene): PlatedNumber {
  return platedNumber(scene, 'path-left');
}

/**
 * The move points a unit would have left at the end of its path, the number alone on the plate,
 * where a unit's painting stands on the landing.
 */
export function showMovePointsLeft(mark: PlatedNumber, coord: TileCoords, left: number): void {
  mark.number.setText(inMovePoints(left));
  drawPlate(mark, ownBoxOf(mark.number).width);
  const at = unitStandsAt(coord);
  mark.root.setPosition(at.x, at.y).setVisible(true);
}

/** A threshold's bar with nothing drawn on it yet, about its middle; `asThresholdBar` sizes it. */
export function thresholdBarMarker(scene: Phaser.Scene): Phaser.GameObjects.Container {
  return barMarker(scene);
}

/**
 * A `thresholdBarMarker` at that size showing the bar of a stock it is handed, in that resource's
 * colour, what the turn would add paler.
 */
export function asThresholdBar(
  mark: Phaser.GameObjects.Container,
  { length, width }: ThresholdBarSize,
  stock: CityBarStock,
  { held, added }: CityBar,
): Phaser.GameObjects.Container {
  const colour = LOOK.reading[stock];
  return asBar(
    mark,
    { lie: 'flat', length, width },
    { track: LOOK.mapOutline, ground: LOOK.thresholdNotMet },
    { colour, strength: 1, share: held },
    { colour, strength: LOOK.addedByTurn, share: added },
  );
}

/** Where a corner of the tile lattice stands on the map's own surface. */
export function cornerAt(corner: Corner): Phaser.Math.Vector2 {
  const middle = positionOf(CENTRE);
  const { x, y } = cornerOnLattice(corner);
  return new Phaser.Math.Vector2(middle.x + x, middle.y + y);
}
