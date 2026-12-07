import Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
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
import { lineAt, litAt, paintLine } from './flourish';
import { LOOK } from './look';
import { sceneCanvas } from './map-fade';
import { placeReadAbout, positionOf } from './map-marks';
import { mapHexagon } from './map-own-marks';
import { TILE_SIZE, TILE_WIDTH } from './marks';
import { type Pool, poolOf } from './pool';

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
    glintsAt(start, progress).forEach((glint, at) => {
      glints[at]
        .setPosition(x + glint.x, y + glint.y)
        .setDisplaySize(glint.width, glint.width)
        .setRotation(glint.turn)
        .setAlpha(glint.strength)
        .setVisible(glint.strength > 0);
    });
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
  const lights = poolOf(layer, () =>
    scene.add
      .image(0, 0, '__DEFAULT')
      .setTint(LOOK.builtLight)
      .setTintMode(Phaser.TintModes.FILL)
      .setBlendMode(Phaser.BlendModes.ADD),
  );
  on.add(layer);
  return { layer, lights, puffs };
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
  lights.hide();
  const copies = lit.map((painting) => asCopyOf(lights.take(), painting));
  layer.setName(`built-flourish-${tileKey(tile)}`).setVisible(true);
  return (progress) => {
    const light = builtLightAt(progress);
    for (const copy of copies) copy.setAlpha(light).setVisible(light > 0);
    puffsAt(progress, TILE_WIDTH).forEach((puff, at) => {
      puffs[at]
        .setPosition(foot.x + puff.x, foot.y + puff.y)
        .setDisplaySize(puff.width, puff.width)
        .setRotation(puff.turn)
        .setAlpha(puff.strength)
        .setVisible(puff.strength > 0);
    });
  };
}
