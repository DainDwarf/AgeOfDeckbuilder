import Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
import type { CityFaction } from '../rules/state';
import type { Faction } from '../rules/units';
import {
  BLOW,
  BLOW_BITS,
  BLOW_FILES,
  type BlowMark,
  blowGlintAt,
  SLASH_BOX,
  slashAt,
  streakAt,
} from './blow-flourish';
import {
  FLOURISH_LINE,
  FLOURISH_LIT,
  flourishPaths,
  GLINT_STARS,
  glintsAt,
  LINE_REACH,
} from './border-flourish';
import type { Point } from './border-loops';
import { builtLightAt, PUFFS, puffsAt } from './built-flourish';
import {
  CAPTURE_FLAG,
  CAPTURE_GLINT_STARS,
  captureGlintsAt,
  captureStampAt,
} from './capture-flourish';
import { type Box, cutTexts } from './design-space';
import { drawParticles, GLINT_FILES, lineAt, litAt, paintLine } from './flourish';
import { glyphOf } from './glyphs';
import { growColourOf, growFlourishAt, takenFlourishAt, unitMadeGlintAt } from './grow-flourish';
import {
  type Bits,
  bitsAt,
  KILLED_BITS,
  KILLED_SKULL,
  killedSkullAt,
  SMOKE_PUFFS,
  smokeAt,
} from './killed-flourish';
import { LOOK } from './look';
import { sceneCanvas } from './map-fade';
import { BADGE_RIM, drawPill, placeReadAbout, positionOf, unitStandsAt } from './map-marks';
import { badgeNumber, mapHexagon } from './map-own-marks';
import { TILE_SIZE, TILE_WIDTH } from './marks';
import { type Pool, poolOf } from './pool';
import { FLARE_FILE } from './row-flourish';
import {
  drawRingedStamp,
  drawStampedGlyph,
  drawStampLight,
  type RingedStampMark,
  ringedStampMark,
  ringedStampOn,
} from './war-stamps';

/** How many pixels of the line's canvas make a unit. */
const LINE_PIXELS = 4;

/**
 * The flourish of a tile entering a border, made once and played again: a group of its own; the tile
 * lit, laid and added; the line of light, an image of a canvas of its own; and the glints.
 */
export type BorderFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly lit: readonly [Phaser.GameObjects.Polygon, Phaser.GameObjects.Polygon];
  readonly line: Phaser.GameObjects.Image;
  readonly canvas: Phaser.Textures.CanvasTexture;
  readonly glints: readonly Phaser.GameObjects.Image[];
};

/** A border flourish's marks standing in the group handed, hidden, its line's canvas under that key. */
export function borderFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  key: string,
): BorderFlourishMark {
  const canvas = sceneCanvas(scene, key, 2 * LINE_REACH * LINE_PIXELS);
  const hexagon = (): Phaser.GameObjects.Polygon =>
    scene.add.polygon(0, 0, mapHexagon(TILE_SIZE * FLOURISH_LIT));
  const lit = [hexagon(), hexagon().setBlendMode(Phaser.BlendModes.ADD)] as const;
  const line = scene.add
    .image(0, 0, key)
    .setScale(1 / LINE_PIXELS)
    .setBlendMode(Phaser.BlendModes.ADD);
  const glints = GLINT_STARS.map((star) =>
    scene.add.image(0, 0, star).setBlendMode(Phaser.BlendModes.ADD),
  );
  // The depth alone keeps a tile's light over a build's flourish whose marks were made after it.
  const layer = scene.add
    .layer([...lit, line, ...glints])
    .setVisible(false)
    .setDepth(1);
  on.add(layer);
  return { layer, lit, line, canvas, glints };
}

/**
 * A border flourish's marks made to stand on a tile, named for it, in a colour, from the corner at
 * `start`, drawing nothing yet; and the way to draw them at a share of the flourish.
 */
export function showBorderFlourish(
  mark: BorderFlourishMark,
  tile: TileCoords,
  colour: number,
  start: number,
): (progress: number) => void {
  const { layer, lit, line, canvas, glints } = mark;
  const { x, y } = positionOf(tile);
  for (const part of [...lit, line]) part.setPosition(x, y);
  for (const glint of glints) glint.setTint(colour);
  layer.setName(`flourish-${tileKey(tile)}`).setVisible(true);
  const paths = flourishPaths(start);
  const lining = {
    pixels: LINE_PIXELS,
    origin: { x: canvas.width / 2, y: canvas.height / 2 },
  };
  let painted: number | undefined;
  return (progress) => {
    const { laid, added } = litAt(progress);
    lit[0].setFillStyle(colour, laid);
    lit[1].setFillStyle(colour, added);
    const { drawn, strength } = lineAt(progress);
    if (drawn !== painted) {
      painted = drawn;
      paintLine(canvas, lining, FLOURISH_LINE, paths, drawn, colour);
    }
    line.setAlpha(strength);
    drawParticles(glints, { x, y }, glintsAt(start, progress));
  };
}

/**
 * The flourish of a building built, made once and played again: a group of its own, the copies of
 * the paintings it lights, and the dust's puffs over them.
 */
export type BuiltFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly lights: Pool<Phaser.GameObjects.Image>;
  readonly puffs: readonly Phaser.GameObjects.Image[];
};

/** A built flourish's marks standing in the group handed, hidden. */
export function builtFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): BuiltFlourishMark {
  // The depth alone keeps the dust over the copies the pool adds after it.
  const puffs = PUFFS.map((puff) => scene.add.image(0, 0, puff).setTint(LOOK.dust).setDepth(1));
  const layer = scene.add.layer(puffs).setVisible(false);
  on.add(layer);
  return { layer, lights: copiesIn(scene, layer, BUILT_LIGHT), puffs };
}

/** How a flourish's copies of paintings are filled whole: in a colour, added as light or drawn over. */
type CopiesFill = { readonly colour: number; readonly added: boolean };

/** The pale light a build's light lights copies of paintings in, added. */
const BUILT_LIGHT: CopiesFill = { colour: LOOK.builtLight, added: true };

/** A picture standing in the scene in the pale light of a building built, added. */
function builtLit(scene: Phaser.Scene, key: string): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, key).setTint(LOOK.builtLight).setBlendMode(Phaser.BlendModes.ADD);
}

/** The copies of paintings a flourish lights, in the group handed, each filled whole as handed. */
function copiesIn(
  scene: Phaser.Scene,
  layer: Phaser.GameObjects.Layer,
  { colour, added }: CopiesFill,
): Pool<Phaser.GameObjects.Image> {
  return poolOf(layer, () =>
    scene.add
      .image(0, 0, '__DEFAULT')
      .setTint(colour)
      .setTintMode(Phaser.TintModes.FILL)
      .setBlendMode(added ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL),
  );
}

/** A copy of each painting handed at rest, from the pool; and the way to draw them lit at a share of a flourish. */
function paintingsLit(
  lights: Pool<Phaser.GameObjects.Image>,
  lit: readonly Phaser.GameObjects.Image[],
): (progress: number) => void {
  lights.hide();
  const copies = lit.map((painting) => asCopyOf(lights.take(), painting));
  return (progress) => {
    const light = builtLightAt(progress);
    for (const copy of copies) copy.setAlpha(light).setVisible(light > 0);
  };
}

/**
 * The flourish of a unit killed, made once and played again: a group of its own, standing in the
 * group it was made in; the smoke's puffs, the bits over them, and the skull over both.
 */
export type KilledFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly smoke: readonly Phaser.GameObjects.Image[];
  readonly bits: readonly Phaser.GameObjects.Image[];
  readonly skull: Phaser.GameObjects.Container;
};

/** The images bits are thrown as, in the heart's colour. */
function bitsOf(scene: Phaser.Scene, { dirts }: Bits): Phaser.GameObjects.Image[] {
  return dirts.map((dirt) => scene.add.image(0, 0, dirt).setTint(LOOK.heart));
}

/** A killed flourish's marks standing in the group handed, hidden: the smoke in the dust's colour, the bits in the heart's. */
export function killedFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): KilledFlourishMark {
  const smoke = SMOKE_PUFFS.map((puff) => scene.add.image(0, 0, puff).setTint(LOOK.dust));
  const bits = bitsOf(scene, KILLED_BITS);
  const skull = glyphOf(scene, 'killed', KILLED_SKULL * TILE_WIDTH);
  const layer = scene.add.layer([...smoke, ...bits, skull]).setVisible(false);
  on.add(layer);
  return { layer, smoke, bits, skull };
}

/** A flourish's group shown under that name, over every flourish playing beside it. */
function shownOnTop(layer: Phaser.GameObjects.Layer, name: string): void {
  // A Layer sorts by depth only when a sort is queued (`src/gameobjects/layer/Layer.js:296-304`),
  // and a border flourish's depth stands it over this one.
  layer.displayList.bringToTop(layer);
  layer.displayList.queueDepthSort();
  layer.setName(name).setVisible(true);
}

/**
 * A killed flourish's marks made to stand where a unit killed on a tile stood, about its painting's
 * middle, named for it and over every killed flourish playing, drawing nothing yet; and the way to
 * draw them at a share of it.
 */
export function showKilledFlourish(
  mark: KilledFlourishMark,
  tile: TileCoords,
): (progress: number) => void {
  const { layer, smoke, bits, skull } = mark;
  const about = unitStandsAt(tile);
  skull.setPosition(about.x, about.y);
  shownOnTop(layer, `killed-flourish-${tileKey(tile)}`);
  return (progress) => {
    drawParticles(smoke, about, smokeAt(progress, TILE_WIDTH));
    drawParticles(bits, about, bitsAt(KILLED_BITS, progress, TILE_WIDTH));
    drawStampedGlyph(skull, killedSkullAt(progress));
  };
}

/**
 * The flourish of a capture, made once and played again: a group of its own, standing in the group
 * it was made in; the dust's puffs, and over them the flag's stamp, the glints standing in it between
 * its ring and the flag.
 */
export type CaptureFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly puffs: readonly Phaser.GameObjects.Image[];
  readonly glints: readonly Phaser.GameObjects.Image[];
  readonly stamp: RingedStampMark;
};

/** A capture flourish's marks standing in the group handed, hidden: the dust in its colour, the glints added. */
export function captureFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): CaptureFlourishMark {
  const puffs = PUFFS.map((puff) => scene.add.image(0, 0, puff).setTint(LOOK.dust));
  const glints = CAPTURE_GLINT_STARS.map((star) =>
    scene.add.image(0, 0, star).setBlendMode(Phaser.BlendModes.ADD),
  );
  const stamp = ringedStampMark(scene, glints);
  const layer = scene.add.layer([...puffs, stamp.root]).setVisible(false);
  on.add(layer);
  return { layer, puffs, glints, stamp };
}

/**
 * A capture flourish's marks made to stand on a tile captured, named for it and over every flourish
 * playing, in the colour of the faction capturing it, the dust about `foot`, drawing nothing yet;
 * and the way to draw them at a share of it.
 */
export function showCaptureFlourish(
  mark: CaptureFlourishMark,
  tile: TileCoords,
  by: Faction,
  foot: Point,
): (progress: number) => void {
  const { layer, puffs, glints, stamp } = mark;
  const key = tileKey(tile);
  const colour = growColourOf(by);
  ringedStampOn(stamp, `capture-flag-${key}`, tile, CAPTURE_FLAG, colour);
  for (const glint of glints) glint.setTint(colour);
  // The glints stand in the flag's stamp, which is raised over the tile's middle they rise off.
  const middle = { x: 0, y: CAPTURE_FLAG.raised * TILE_WIDTH };
  shownOnTop(layer, `capture-flourish-${key}`);
  return (progress) => {
    drawParticles(puffs, foot, puffsAt(progress, TILE_WIDTH));
    drawParticles(glints, middle, captureGlintsAt(progress, TILE_WIDTH));
    drawRingedStamp(stamp, captureStampAt(progress), TILE_WIDTH, colour);
  };
}

/**
 * The flourish of a blow, made once and played again: a group of its own; the bits, the slash and
 * the streak over them, each laid twice, and the glint over all.
 */
export type BlowFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly bits: readonly Phaser.GameObjects.Image[];
  readonly slash: readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  readonly streak: readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  readonly glint: Phaser.GameObjects.Image;
};

/** A blow flourish's marks standing in the group handed, hidden: the bits in the heart's colour, the light in a building built's. */
export function blowFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): BlowFlourishMark {
  const bits = bitsOf(scene, BLOW_BITS);
  const slashed = (): Phaser.GameObjects.Image =>
    builtLit(scene, BLOW_FILES.slash.key).setOrigin(SLASH_BOX.x, SLASH_BOX.y);
  const slash = [slashed(), slashed()] as const;
  const streak = [
    builtLit(scene, BLOW_FILES.streak.key),
    builtLit(scene, BLOW_FILES.streak.key),
  ] as const;
  const glint = builtLit(scene, BLOW_FILES.glint.key);
  const layer = scene.add.layer([...bits, ...slash, ...streak, glint]).setVisible(false);
  on.add(layer);
  return { layer, bits, slash, streak, glint };
}

/**
 * A blow flourish's marks made to stand on the unit attacked on `target`, about its painting's middle,
 * named for its tile, its mark lying along the line from `from`, drawing nothing yet; and the way to
 * draw them at a share of the bits' length.
 */
export function showBlowFlourish(
  mark: BlowFlourishMark,
  from: TileCoords,
  target: TileCoords,
  blow: BlowMark,
): (progress: number) => void {
  const { layer, bits, slash, streak, glint } = mark;
  const about = unitStandsAt(target);
  const [start, end] = [positionOf(from), positionOf(target)];
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  for (const image of [...slash, ...streak]) image.setVisible(false);
  layer.setName(`blow-flourish-${tileKey(target)}`).setVisible(true);
  const lay = blowLaying(mark, blow, about, angle);
  return (progress) => {
    const light = (progress * BLOW.bits) / BLOW.light;
    drawParticles(bits, about, bitsAt(BLOW_BITS, progress, TILE_WIDTH));
    lay(light);
    drawParticles([glint], about, [blowGlintAt(blow, light, TILE_WIDTH)]);
  };
}

/**
 * The way to lay a blow's mark landing at `about` along a line at that angle at a share of the
 * blow's light, each of its two draws as a particle.
 */
function blowLaying(
  { slash, streak }: BlowFlourishMark,
  blow: BlowMark,
  about: Point,
  angle: number,
): (light: number) => void {
  switch (blow) {
    case 'slash':
      return (light) => {
        const { size, strength } = slashAt(light, TILE_WIDTH);
        const laid = { x: 0, y: 0, width: size, turn: angle };
        drawParticles(slash, about, [
          { ...laid, strength },
          { ...laid, strength: strength / 2 },
        ]);
      };
    case 'streak':
      return (light) => {
        const { short, size, strength } = streakAt(light, TILE_WIDTH);
        const laid = {
          x: -Math.cos(angle) * short,
          y: -Math.sin(angle) * short,
          width: size,
          strength,
          turn: angle + Math.PI / 2,
        };
        drawParticles(streak, about, [laid, laid]);
      };
  }
}

/** An image made a copy of a painting's own shape where it stands on the map, read about `placeReadAbout`. */
function asCopyOf(
  copy: Phaser.GameObjects.Image,
  painting: Phaser.GameObjects.Image,
): Phaser.GameObjects.Image {
  const about = placeReadAbout(painting);
  return copy
    .setTexture(painting.texture.key, painting.frame.name)
    .setOrigin(painting.originX, painting.originY)
    .setScale(painting.scaleX, painting.scaleY)
    .setRotation(painting.rotation)
    .setFlip(painting.flipX, painting.flipY)
    .setPosition(about.x + painting.x, about.y + painting.y);
}

/**
 * A built flourish's marks made to stand on a tile, named for it: a copy of each painting handed, at
 * rest, and the dust about `foot`, drawing nothing yet; and the way to draw them at a share of it.
 */
export function showBuiltFlourish(
  mark: BuiltFlourishMark,
  tile: TileCoords,
  lit: readonly Phaser.GameObjects.Image[],
  foot: Point,
): (progress: number) => void {
  const { layer, lights, puffs } = mark;
  const lighting = paintingsLit(lights, lit);
  layer.setName(`built-flourish-${tileKey(tile)}`).setVisible(true);
  return (progress) => {
    lighting(progress);
    drawParticles(puffs, foot, puffsAt(progress, TILE_WIDTH));
  };
}

/**
 * What a city's flourish lays on its building, made once and played again: a group of its own and
 * the copies it lights, the light a city growing lays or the red of a population taken.
 */
export type BuildingLitMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly lights: Pool<Phaser.GameObjects.Image>;
};

/** A building's flourish's marks standing in the group handed, hidden, its copies filled as handed. */
function buildingLitMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  fill: CopiesFill,
): BuildingLitMark {
  const layer = scene.add.layer().setVisible(false);
  on.add(layer);
  return { layer, lights: copiesIn(scene, layer, fill) };
}

/** A growth's light's marks standing in the group handed, hidden. */
export function growLightMark(scene: Phaser.Scene, on: Phaser.GameObjects.Layer): BuildingLitMark {
  return buildingLitMark(scene, on, BUILT_LIGHT);
}

/** A population taken's red on its city's building standing in the group handed, hidden: drawn over, not added. */
export function takenRedMark(scene: Phaser.Scene, on: Phaser.GameObjects.Layer): BuildingLitMark {
  return buildingLitMark(scene, on, { colour: LOOK.takenPastNothing, added: false });
}

/**
 * A building's flourish made to stand on a city's tile under that name: a copy of each of its
 * building's paintings handed, at rest, drawing nothing yet; and the way to draw them at a share of
 * the flourish.
 */
export function showBuildingLit(
  mark: BuildingLitMark,
  name: string,
  building: readonly Phaser.GameObjects.Image[],
): (progress: number) => void {
  const lighting = paintingsLit(mark.lights, building);
  mark.layer.setName(name).setVisible(true);
  return lighting;
}

/** A city's badge as the map draws it standing on its tile: the box it stands in, and its number. */
export type StandingBadge = { readonly box: Box; readonly number: Phaser.GameObjects.Text };

/**
 * The flourish of a city growing round its badge, made once and played again: a group of its own;
 * the flare, the ring over it, the badge's shape lit, and a copy of its number over all.
 */
export type GrowFlourishMark = BadgeLit & {
  readonly layer: Phaser.GameObjects.Layer;
  readonly flare: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Arc;
};

/** A growth flourish's marks standing in the group handed, hidden, its light added to what it passes over. */
export function growFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): GrowFlourishMark {
  const flare = scene.add.image(0, 0, FLARE_FILE.key).setBlendMode(Phaser.BlendModes.ADD);
  const ring = scene.add.circle(0, 0, 1).setBlendMode(Phaser.BlendModes.ADD);
  const pill = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
  const number = badgeNumber(scene);
  const layer = scene.add.layer([flare, ring, pill, number]).setVisible(false);
  on.add(layer);
  return { layer, flare, ring, lit: { pill, width: undefined }, number };
}

/** A badge's own shape a flourish lights and a copy of its number over it, with the width the shape is drawn at. */
type BadgeLit = {
  readonly lit: { readonly pill: Phaser.GameObjects.Graphics; width: number | undefined };
  readonly number: Phaser.GameObjects.Text;
};

/**
 * A badge's shape lit in a colour and a copy of its number over it, made to stand on a badge as it
 * stands on its tile, drawing nothing yet; and the way to draw them at a size and a strength, the
 * number gone for good once `standing` answers the badge off its tile or reading another.
 */
function badgeLit(
  { lit, number: copy }: BadgeLit,
  { box, number }: StandingBadge,
  colour: number,
  standing: () => StandingBadge | undefined,
): (scale: number, strength: number) => void {
  copy.setPosition(box.x + box.width / 2, box.y + box.height / 2);
  lit.pill.setPosition(copy.x, copy.y);
  // Drawn again whatever its width: a mark played before may have drawn that width in another colour.
  lit.width = undefined;
  drawPill(lit, box.width, box.height, { colour, strength: 1 }, { ...BADGE_RIM, colour });
  const read = number.text;
  copy.setText(read).setColor(number.style.color);
  cutTexts([copy], number.style.resolution);
  let reading = true;
  return (scale, strength) => {
    lit.pill
      .setScale(scale)
      .setAlpha(strength)
      .setVisible(strength > 0);
    // An arrival, a population taken or city mode's flight moves the badge from under a copy still lit.
    reading &&= standing()?.number.text === read;
    copy.setScale(scale).setVisible(reading && strength > 0);
  };
}

/**
 * A growth flourish's marks made to stand round the badge of the city of `whose` on its tile, named
 * for it, in that city's colour, drawing nothing yet; and the way to draw them at a share of it, its
 * number gone for good once `standing` answers the badge off its tile or reading another.
 */
export function showGrowFlourish(
  mark: GrowFlourishMark,
  tile: TileCoords,
  whose: CityFaction,
  badge: StandingBadge,
  standing: () => StandingBadge | undefined,
): (progress: number) => void {
  const { layer, flare, ring } = mark;
  const colour = growColourOf(whose);
  const drawBadge = badgeLit(mark, badge, colour, standing);
  for (const part of [flare, ring]) part.setPosition(mark.number.x, mark.number.y);
  layer.setName(`grow-flourish-${tileKey(tile)}`).setVisible(true);
  return (progress) => {
    const { swell, light, ...stamp } = growFlourishAt(progress);
    drawBadge(swell, light);
    drawStampLight(flare, ring, stamp, TILE_WIDTH, colour);
  };
}

/**
 * The glint over a unit made of a population, made once and played again: a group of its own, the
 * flare and the star over it.
 */
export type UnitMadeFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly flare: Phaser.GameObjects.Image;
  readonly star: Phaser.GameObjects.Image;
};

/** A unit made's flourish's marks standing in the group handed, hidden, in a building built's light. */
export function unitMadeFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): UnitMadeFlourishMark {
  const flare = builtLit(scene, FLARE_FILE.key);
  const star = builtLit(scene, GLINT_FILES[0].key);
  const layer = scene.add.layer([flare, star]).setVisible(false);
  on.add(layer);
  return { layer, flare, star };
}

/**
 * A unit made's flourish's marks made to stand on the unit entering on a tile, about its painting's
 * middle, named for it, drawing nothing yet; and the way to draw them at a share of it.
 */
export function showUnitMadeFlourish(
  mark: UnitMadeFlourishMark,
  tile: TileCoords,
): (progress: number) => void {
  const { layer, flare, star } = mark;
  const about = unitStandsAt(tile);
  layer.setName(`unit-made-flourish-${tileKey(tile)}`).setVisible(true);
  return (progress) => {
    drawParticles([flare, star], about, unitMadeGlintAt(progress, TILE_WIDTH));
  };
}

/**
 * The flourish of a population taken on its city's badge, made once and played again: a group of
 * its own, the badge's shape turned red, drawn over what it covers, and a copy of its number over it.
 */
export type TakenFlourishMark = BadgeLit & { readonly layer: Phaser.GameObjects.Layer };

/** A population taken's flourish's marks standing in the group handed, hidden. */
export function takenFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
): TakenFlourishMark {
  const pill = scene.add.graphics();
  const number = badgeNumber(scene);
  const layer = scene.add.layer([pill, number]).setVisible(false);
  on.add(layer);
  return { layer, lit: { pill, width: undefined }, number };
}

/**
 * A population taken's flourish's marks made to stand on the badge of its city on its tile, named for
 * it, drawing nothing yet; and the way to draw them at a share of it, its number gone for good once
 * `standing` answers the badge off its tile or reading another.
 */
export function showTakenFlourish(
  mark: TakenFlourishMark,
  tile: TileCoords,
  badge: StandingBadge,
  standing: () => StandingBadge | undefined,
): (progress: number) => void {
  const drawBadge = badgeLit(mark, badge, LOOK.takenPastNothing, standing);
  mark.layer.setName(`taken-flourish-${tileKey(tile)}`).setVisible(true);
  return (progress) => {
    const { dip, red } = takenFlourishAt(progress);
    drawBadge(dip, red);
  };
}
