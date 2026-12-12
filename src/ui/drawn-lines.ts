import type Phaser from 'phaser';
import type { Box, Point } from './design-space';
import { LOOK } from './look';

/** The faint rule between two rows: a line of the pale ink that wide, its top left at the point. */
export function faintRule(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
): Phaser.GameObjects.Rectangle {
  return scene.add.rectangle(x, y, width, 1, LOOK.paleInk, LOOK.rowRule).setOrigin(0, 0);
}

/** The line crossing a row out: that wide in the unpaid ink, its left end and its middle at the point. */
export function crossingLine(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
): Phaser.GameObjects.Rectangle {
  return scene.add.rectangle(x, y, width, 2, LOOK.unpaidInk).setOrigin(0, 0.5);
}

/** The path traced on the graphics, open. */
function traced(graphics: Phaser.GameObjects.Graphics, points: readonly Point[]): void {
  // Graphics.strokePoints and fillPoints do this, but their typings refuse plain points for `Vector2[]`.
  const [first, ...rest] = points;
  graphics.beginPath();
  graphics.moveTo(first.x, first.y);
  for (const { x, y } of rest) graphics.lineTo(x, y);
}

/** A path stroked whole in the line style the graphics holds, its turns joined. */
export function strokeAlong(graphics: Phaser.GameObjects.Graphics, points: readonly Point[]): void {
  traced(graphics, points);
  graphics.strokePath();
}

/** The shape the points ring filled in the fill style the graphics holds. */
export function fillAlong(graphics: Phaser.GameObjects.Graphics, points: readonly Point[]): void {
  traced(graphics, points);
  graphics.closePath();
  graphics.fillPath();
}

/** A dashed outline that thick in that colour, drawn just inside the box. */
export function dashedBox(
  scene: Phaser.Scene,
  { x, y, width, height }: Box,
  thickness: number,
  colour: number,
): Phaser.GameObjects.Graphics {
  const off = thickness / 2;
  const outline = scene.add.graphics().lineStyle(thickness, colour);
  dashAlong(outline, [
    { x: x + off, y: y + off },
    { x: x + width - off, y: y + off },
    { x: x + width - off, y: y + height - off },
    { x: x + off, y: y + height - off },
    { x: x + off, y: y + off },
  ]);
  return outline;
}

/** Dashes of six on, five off, stretched so a whole number of them spans the outline. */
function dashAlong(outline: Phaser.GameObjects.Graphics, points: Point[]): void {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    lengths.push(Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y));
    total += lengths[i];
  }
  const step = total / Math.max(1, Math.round(total / 11));
  const on = (step * 6) / 11;

  let travelled = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const at = (t: number): Point => ({
      x: points[i].x + (points[i + 1].x - points[i].x) * t,
      y: points[i].y + (points[i + 1].y - points[i].y) * t,
    });
    let along = 0;
    while (along < lengths[i]) {
      const phase = (travelled + along) % step;
      const until = phase < on ? on - phase : step - phase;
      const next = Math.min(lengths[i], along + until);
      if (phase < on) {
        const from = at(along / lengths[i]);
        const to = at(next / lengths[i]);
        outline.lineBetween(from.x, from.y, to.x, to.y);
      }
      along = next + 1e-6;
    }
    travelled += lengths[i];
  }
}
