import Phaser from 'phaser';
import type { Point } from './border-loops';
import { lineAt, lineReach, paintLine } from './flourish';
import { LOOK } from './look';
import { sceneCanvas } from './map-fade';
import {
  CHECK_MARK_STAMP,
  FLARE_FILE,
  ROW_GLINT_STARS,
  ROW_LINE,
  rowGlintsAt,
  rowPaths,
  stampAt,
} from './row-flourish';

/** How many pixels of the line's canvas make a unit, and how far past the row the line reaches. */
const LINE_PIXELS = 2;
const REACH = lineReach(ROW_LINE);

/**
 * The flourish over an achievement's row, made once and played again: a group of its own; the line of
 * light, an image of a canvas of its own; the glints; the ring round the check mark; and the flare.
 */
export type RowFlourishMark = {
  readonly layer: Phaser.GameObjects.Layer;
  readonly line: Phaser.GameObjects.Image;
  readonly canvas: Phaser.Textures.CanvasTexture;
  readonly glints: readonly Phaser.GameObjects.Image[];
  readonly ring: Phaser.GameObjects.Arc;
  readonly flare: Phaser.GameObjects.Image;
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
  const glints = ROW_GLINT_STARS.map((star) =>
    scene.add.image(0, 0, star).setTint(LOOK.influence).setBlendMode(Phaser.BlendModes.ADD),
  );
  const flare = scene.add
    .image(0, 0, FLARE_FILE.key)
    .setTint(LOOK.influence)
    .setBlendMode(Phaser.BlendModes.ADD);
  const ring = scene.add.circle(0, 0, 1).setBlendMode(Phaser.BlendModes.ADD);
  const layer = scene.add.layer([line, ...glints, flare, ring]).setVisible(false);
  on.add(layer);
  return { layer, line, canvas, glints, ring, flare };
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
  const { layer, line, canvas, glints, ring, flare } = mark;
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
    rowGlintsAt(paths, progress).forEach((glint, at) => {
      glints[at]
        .setPosition(x + glint.x, y + glint.y)
        .setDisplaySize(glint.width, glint.width)
        .setRotation(glint.turn)
        .setAlpha(glint.strength)
        .setVisible(glint.strength > 0);
    });
    const stamped = stampAt(progress, CHECK_MARK_STAMP);
    ring
      .setPosition(x + stamp.x, y + stamp.y)
      .setRadius(stamped.ring.radius)
      .setStrokeStyle(stamped.ring.width, LOOK.influence, stamped.ring.strength)
      .setVisible(stamped.ring.strength > 0);
    flare
      .setPosition(x + stamp.x, y + stamp.y)
      .setDisplaySize(stamped.flare.width, stamped.flare.width)
      .setAlpha(stamped.flare.strength)
      .setVisible(stamped.flare.strength > 0);
  };
}
