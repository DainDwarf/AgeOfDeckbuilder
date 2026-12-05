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
import { lineAt, litAt, paintLine } from './flourish';
import { sceneCanvas } from './map-fade';
import { positionOf } from './map-marks';
import { mapHexagon } from './map-own-marks';
import { TILE_SIZE } from './marks';

/** How many pixels of the line's canvas make a unit. */
const LINE_PIXELS = 4;

/**
 * The flourish of a tile entering a border, made once and played again: a group of its own; the tile
 * lit, laid and added; the line of light, an image of a canvas of its own; and the glints.
 */
export type FlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly lit: readonly [Phaser.GameObjects.Polygon, Phaser.GameObjects.Polygon];
  readonly line: Phaser.GameObjects.Image;
  readonly canvas: Phaser.Textures.CanvasTexture;
  readonly glints: readonly Phaser.GameObjects.Image[];
};

/** A flourish's marks standing in the group handed, hidden, its line's canvas under that key. */
export function flourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  key: string,
): FlourishMark {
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
  const layer = scene.add.layer([...lit, line, ...glints]).setVisible(false);
  on.add(layer);
  return { layer, lit, line, canvas, glints };
}

/**
 * A flourish's marks made to stand on a tile, named for it, in a colour, from the corner at `start`,
 * drawing nothing yet; and the way to draw them at a share of the flourish.
 */
export function showFlourish(
  mark: FlourishMark,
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
