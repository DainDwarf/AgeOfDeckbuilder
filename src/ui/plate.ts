import type Phaser from 'phaser';
import { addRun, GLYPH_SHARE, type Name } from './card-face';
import { ownBoxOf, UI_FONT } from './design-space';
import { glyphOf } from './glyphs';
import { css, LOOK } from './look';

const INK = css(LOOK.ink);
const TEXT_SIZE = 14;
const GLYPH = GLYPH_SHARE * TEXT_SIZE;
export const NAME_STYLE = { fontFamily: UI_FONT, fontSize: '16px', fontStyle: 'bold', color: INK };
export const TEXT_STYLE = { fontFamily: UI_FONT, fontSize: `${TEXT_SIZE}px`, color: INK };

/** A plate's inside: the padding round its lines, and how far apart they stand. */
export const PAD_X = 12;
export const PAD_Y = 8;
export const NAME_LINE = 22;
export const TEXT_LINE = 18;

/** How many lines an entry takes drawn as a run wrapped at that width. */
export function linesOf(scene: Phaser.Scene, entry: string, width: number): number {
  const { label, run } = addRun(scene, entry, TEXT_STYLE, width);
  label.destroy();
  return run.widths.length;
}

/**
 * An entry drawn on the face as a run wrapped at that width in that ink, from the middle of its first
 * line at that point down, its glyphs where the run stands them; the names it answers are the caller's
 * to react.
 */
export function drawRun(
  scene: Phaser.Scene,
  face: Phaser.GameObjects.Container,
  entry: string,
  first: { readonly x: number; readonly y: number },
  width: number,
  ink: number,
): { label: Phaser.GameObjects.Text; lines: number; names: Name[] } {
  const { label, run } = addRun(scene, entry, { ...TEXT_STYLE, color: css(ink) }, width);
  const lines = run.widths.length;
  const pitch = ownBoxOf(label).height / lines;
  const middleOf = (at: number): number => first.y + at * pitch;
  label.setOrigin(0, 0.5).setPosition(first.x, middleOf((lines - 1) / 2));
  face.add(label);
  const { x: start } = ownBoxOf(label);
  const centreOf = (at: number): number => start + run.widths[at] / 2;
  for (const glyph of run.glyphs) {
    face.add(
      glyphOf(scene, glyph.symbol, GLYPH).setPosition(
        centreOf(glyph.line) + glyph.x,
        middleOf(glyph.line),
      ),
    );
  }
  const names = run.names.map(
    ({ reference, from, to, line }): Name => ({
      reference,
      reading: {},
      x: centreOf(line) + (from + to) / 2,
      y: middleOf(line),
      width: to - from,
      height: pitch,
    }),
  );
  return { label, lines, names };
}
