import type Phaser from 'phaser';
import type { CastSymbol } from './cast';
import { addText, ownBoxOf, type SizedStyle } from './design-space';
import type { AnswerReading } from './face';
import { referenceName } from './text';
import { layOutRun, type Reference, type Run } from './text-run';

/**
 * A name a rules entry draws, or a mark at the foot of a face's window, which a face carries in its
 * data as `names`: what it names, the reading of the text it stands in, and its box.
 */
export type Name = {
  readonly reference: Reference;
  readonly reading: AnswerReading;
  /** Its middle, about the origin of the container it is drawn in. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  /** The run's line height, or the mark's. */
  readonly height: number;
};

/** Where a name stands on the surface its face is drawn on: its middle, and its line's two edges. */
export type Spot = { readonly x: number; readonly top: number; readonly bottom: number };

/**
 * Of the names drawn in the container, the one lying under a point of the surface it is drawn on,
 * and nothing where none does.
 */
export function namedAt(
  container: Phaser.GameObjects.Container,
  names: readonly Name[],
  x: number,
  y: number,
): Name | undefined {
  const local = container.getLocalPoint(x, y);
  return names.find(
    (name) =>
      Math.abs(local.x - name.x) <= name.width / 2 && Math.abs(local.y - name.y) <= name.height / 2,
  );
}

/** Where a name drawn in the container stands on the surface the container is drawn on. */
export function spotOn(container: Phaser.GameObjects.Container, name: Name): Spot {
  const matrix = container.getWorldTransformMatrix();
  const top = matrix.transformPoint(name.x, name.y - name.height / 2);
  const bottom = matrix.transformPoint(name.x, name.y + name.height / 2);
  return { x: (top.x + bottom.x) / 2, top: top.y, bottom: bottom.y };
}

/** A glyph a run marks, a side of its square, as a share of the run's type. */
export const GLYPH_SHARE = 2 / 3;

/**
 * A label drawn as a run, the run its entry was last laid out as, and how tall another entry would
 * stand laid out as the label lays out its own.
 */
export type RunLabel = {
  readonly label: Phaser.GameObjects.Text;
  readonly run: Run;
  heightOf(entry: string): number;
};

/**
 * An entry drawn in that style as a run wrapped at that width, its glyphs `GLYPH_SHARE` of its type:
 * the label leaves room for the glyphs, which are the caller's to draw.
 */
export function addRun(
  scene: Phaser.Scene,
  entry: string,
  style: SizedStyle,
  width: number,
): RunLabel {
  const size = Number.parseFloat(style.fontSize);
  const laidOut = (content: string, context: CanvasRenderingContext2D): Run => {
    const measure = (drawn: string): number => context.measureText(drawn).width;
    return layOutRun(
      content,
      measure,
      { width, glyph: GLYPH_SHARE * size, bearing: size / 4, space: measure(' ') },
      referenceName,
    );
  };
  // Phaser runs the callback from inside updateText, on a context whose font it has just synced.
  let run!: Run;
  const label = addText(scene, 0, 0, entry, {
    ...style,
    wordWrap: {
      callback: (content, textObject) => {
        run = laidOut(content, textObject.context);
        return run.content.split('\n');
      },
    },
  });
  return {
    label,
    get run() {
      return run;
    },
    heightOf(other: string): number {
      const { ascent, descent } = label.getTextMetrics();
      const lines = laidOut(other, label.context).widths.length;
      return lines * (ascent + descent) + (lines - 1) * label.lineSpacing;
    },
  };
}

/** How far apart the tops of a run's lines stand in its label. */
export function linePitchOf({ label, run }: Pick<RunLabel, 'label' | 'run'>): number {
  return (ownBoxOf(label).height + label.lineSpacing) / run.widths.length;
}

/**
 * Where a run's glyphs and names stand about its label's own space, its lines each centred on the
 * label's middle or each starting at its left edge: each glyph's symbol and middle and the left edge
 * of the number written against it, and each name's box, the reading handed carried by every name.
 */
export function runMarksOf(
  { label, run }: Pick<RunLabel, 'label' | 'run'>,
  reading: AnswerReading,
  lines: 'centred' | 'from the left',
): {
  glyphs: {
    readonly symbol: CastSymbol;
    readonly x: number;
    readonly y: number;
    readonly number?: { readonly reads: string; readonly left: number };
  }[];
  names: Name[];
} {
  const own = ownBoxOf(label);
  const pitch = linePitchOf({ label, run });
  const middleOf = (line: number): number => own.y + line * pitch + (pitch - label.lineSpacing) / 2;
  const centreOf = (line: number): number => {
    switch (lines) {
      case 'centred':
        return own.x + own.width / 2;
      case 'from the left':
        return own.x + run.widths[line] / 2;
    }
  };
  return {
    glyphs: run.glyphs.map(({ symbol, x, line, number }) => ({
      symbol,
      x: centreOf(line) + x,
      y: middleOf(line),
      number:
        number === undefined
          ? undefined
          : { reads: number.reads, left: centreOf(line) + number.from },
    })),
    names: run.names.map(({ reference, from, to, line }) => ({
      reference,
      reading,
      x: centreOf(line) + (from + to) / 2,
      y: middleOf(line),
      width: to - from,
      height: pitch,
    })),
  };
}
