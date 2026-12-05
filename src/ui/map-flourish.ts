import Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
import {
  drawnTo,
  FLOURISH_LINE,
  FLOURISH_LIT,
  flourishPaths,
  GLINT_STARS,
  glintsAt,
  LINE_REACH,
  lineAt,
  litAt,
} from './border-flourish';
import type { Point } from './border-loops';
import { css } from './look';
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

/** The two paths of the line painted on its canvas in a colour, each drawn out to that share of it. */
function paintLine(
  canvas: Phaser.Textures.CanvasTexture,
  paths: readonly (readonly Point[])[],
  drawn: number,
  colour: number,
): void {
  const context = canvas.getContext();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(LINE_PIXELS, 0, 0, LINE_PIXELS, canvas.width / 2, canvas.height / 2);
  context.globalCompositeOperation = 'lighter';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = css(colour);
  context.shadowColor = css(colour);
  const strokes = [
    { width: FLOURISH_LINE.glow, blur: FLOURISH_LINE.blur, strength: FLOURISH_LINE.glowStrength },
    { width: FLOURISH_LINE.core, blur: 0, strength: FLOURISH_LINE.coreStrength },
  ];
  for (const { width, blur, strength } of strokes) {
    context.lineWidth = width;
    // A shadow's blur is in the canvas's own pixels, whatever the transform.
    context.shadowBlur = blur * LINE_PIXELS;
    context.globalAlpha = strength;
    for (const path of paths) {
      const [from, ...to] = drawnTo(path, drawn);
      context.beginPath();
      context.moveTo(from.x, from.y);
      for (const { x, y } of to) context.lineTo(x, y);
      context.stroke();
    }
  }
  canvas.refresh();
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
  let painted: number | undefined;
  return (progress) => {
    const { laid, added } = litAt(progress);
    lit[0].setFillStyle(colour, laid);
    lit[1].setFillStyle(colour, added);
    const { drawn, strength } = lineAt(progress);
    if (drawn !== painted) {
      painted = drawn;
      paintLine(canvas, paths, drawn, colour);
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
