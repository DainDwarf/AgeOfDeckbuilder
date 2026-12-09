import Phaser from 'phaser';
import type { Point } from './border-loops';
import { drawParticles, lineAt, lineReach, paintLine } from './flourish';
import { goldLight } from './learned-flourish';
import { LOOK } from './look';
import { sceneCanvas } from './map-fade';
import {
  CHECK_MARK_STAMP,
  ROW_GLINT_STARS,
  ROW_LINE,
  rowGlintsAt,
  rowPaths,
  stampAt,
} from './row-flourish';
import { drawStampLight, placeStampLight, type StampLight, stampLightMark } from './war-stamps';

/** How many pixels of the line's canvas make a unit, and how far past the row the line reaches. */
const LINE_PIXELS = 2;
const REACH = lineReach(ROW_LINE);

/**
 * The flourish over an achievement's row, made once and played again: a group of its own; the line of
 * light, an image of a canvas of its own; the glints; and the stamp's light round the check mark.
 */
export type RowFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly line: Phaser.GameObjects.Image;
  readonly canvas: Phaser.Textures.CanvasTexture;
  readonly glints: readonly Phaser.GameObjects.Image[];
  readonly light: StampLight;
};

/**
 * A row's flourish marks standing in the group handed, hidden, in influence's gold, its line's canvas
 * under that key holding a row that wide and at most that tall.
 */
export function rowFlourishMark(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  key: string,
  { width, height }: { readonly width: number; readonly height: number },
): RowFlourishMark {
  const canvas = sceneCanvas(
    scene,
    key,
    (width + 2 * REACH) * LINE_PIXELS,
    (height + 2 * REACH) * LINE_PIXELS,
  );
  const line = scene.add
    .image(0, 0, key)
    .setOrigin(0)
    .setScale(1 / LINE_PIXELS)
    .setBlendMode(Phaser.BlendModes.ADD);
  const glints = ROW_GLINT_STARS.map((star) => goldLight(scene, star));
  const light = stampLightMark(scene);
  const layer = scene.add.layer([line, ...glints, light.flare, light.ring]).setVisible(false);
  on.add(layer);
  return { layer, line, canvas, glints, light };
}

/**
 * Where a row's flourish draws at a moment: the row's top left corner where it stands, how wide and
 * tall it stands, the check mark's middle about that corner, and whether anything of it is drawn.
 */
export type RowFlourishAt = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly stamp: Point;
  readonly shown: boolean;
};

/** A row's flourish marks named `name`, drawing nothing yet; and the way to draw them at a share of the flourish. */
export function showRowFlourish(
  mark: RowFlourishMark,
  name: string,
): (progress: number, at: RowFlourishAt) => void {
  const { layer, line, canvas, glints, light } = mark;
  layer.setName(name).setVisible(true);
  const lining = {
    pixels: LINE_PIXELS,
    origin: { x: REACH * LINE_PIXELS, y: REACH * LINE_PIXELS },
  };
  let painted: { drawn: number; width: number; height: number } | undefined;
  return (progress, { x, y, width, height, stamp, shown }) => {
    layer.setVisible(shown);
    const paths = rowPaths(width, height);
    const { drawn, strength } = lineAt(progress);
    if (painted?.drawn !== drawn || painted.width !== width || painted.height !== height) {
      painted = { drawn, width, height };
      paintLine(canvas, lining, ROW_LINE, paths, drawn, LOOK.influence);
    }
    line.setPosition(x - REACH, y - REACH).setAlpha(strength);
    drawParticles(glints, { x, y }, rowGlintsAt(paths, progress));
    placeStampLight(light, x + stamp.x, y + stamp.y);
    drawStampLight(light, stampAt(progress, CHECK_MARK_STAMP), 1, LOOK.influence);
  };
}
