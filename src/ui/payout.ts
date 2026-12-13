import type Phaser from 'phaser';
import { type Campaign, type Payment, paidAbandoned } from '../rules/campaign';
import { achievementOf, type Catalogue } from '../rules/catalogue';
import type { Chronicle } from '../rules/state';
import { inCollectionOrder } from './collection-layout';
import { addText, type Box, DESIGN_WIDTH, type SizedStyle } from './design-space';
import { crossingLine, faintRule } from './drawn-lines';
import { css, LOOK } from './look';
import { chipAt } from './resource-bar';
import { achievementReached, cardName, technologyName, text } from './text';

/** A line read, and the copies of a card it names, read after it where they are several. */
export type CountedLine = { readonly reads: string; readonly copies?: number };

/** A counted line laid: its texts, how wide and how tall it stands, and where its top left stands. */
export type LaidLine = {
  readonly parts: readonly Phaser.GameObjects.Text[];
  readonly width: number;
  readonly height: number;
  place(left: number, top: number): void;
};

/** The line laid, named `name`, and its copies, where several, `${name}-copies`. */
export function laidLine(
  scene: Phaser.Scene,
  { reads, copies }: CountedLine,
  style: SizedStyle,
  name: string,
): LaidLine {
  const gap = 8;
  const read = addText(scene, 0, 0, reads, style).setName(name);
  const after =
    copies !== undefined && copies > 1
      ? addText(scene, 0, 0, text('collection.row-copies', { copies }), style).setName(
          `${name}-copies`,
        )
      : undefined;
  return {
    parts: after === undefined ? [read] : [read, after],
    width: read.width + (after === undefined ? 0 : gap + after.width),
    height: read.height,
    place(left, top) {
      read.setPosition(left, top);
      after?.setPosition(left + read.width + gap, top);
    },
  };
}

/**
 * One row of a payout: what it reads, the influence it reads, whether it was kept to an ending that
 * did not pay it, and for an achievement reached the name it reads after its check mark.
 */
export type PayoutRow = CountedLine & {
  readonly influence: number;
  readonly unpaid: boolean;
  readonly achievement?: string;
};

/** The payout of a payment: its rows, and the influence paid in all. */
export type Payout = { readonly rows: readonly PayoutRow[]; readonly influence: number };

/**
 * The payout of a chronicle of the age: a row per achievement reached, then one per
 * influence card kept that carries influence, in the collection's order.
 */
export function payoutOf(catalogue: Catalogue, age: string, payment: Payment): Payout {
  const reached = payment.achievements.map((id): PayoutRow => {
    const { technology, influence } = achievementOf(catalogue, age, id);
    const achievement = technologyName(technology);
    return { reads: achievementReached(achievement).line, achievement, influence, unpaid: false };
  });
  const carrying = payment.cards.filter(({ influence }) => influence > 0);
  const kept = inCollectionOrder(catalogue, carrying, cardName).map(
    (card): PayoutRow => ({
      reads: cardName(card.id),
      copies: card.copies,
      influence: card.influence,
      unpaid: !card.paid,
    }),
  );
  return { rows: [...reached, ...kept], influence: payment.influence };
}

/** The payout of abandoning the chronicle in progress. */
export function abandonPayoutOf(
  catalogue: Catalogue,
  campaign: Campaign,
  chronicle: Chronicle,
): Payout {
  return payoutOf(catalogue, chronicle.age, paidAbandoned(catalogue, campaign, chronicle));
}

/**
 * How a payout is drawn where it stands: the type and the ink of its words, and how tall a row
 * stands.
 */
export type PayoutLook = { readonly style: SizedStyle; readonly pitch: number };

/** A game object that stands at a place of its own. */
export type Positioned = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;

/** A game object that stands at a place of its own, shown or hidden, as strong as it is set. */
export type Shown = Positioned &
  Phaser.GameObjects.Components.AlphaSingle &
  Phaser.GameObjects.Components.Visible;

/** A row of a payout drawn: the row, everything it draws, and the words it reads first. */
export type DrawnPayoutRow = {
  readonly row: PayoutRow;
  readonly parts: readonly Shown[];
  readonly words: Phaser.GameObjects.Text;
};

/**
 * A payout drawn: everything it draws, its rows, the number of the influence paid in all, how far
 * down the total's middle stands, and the box about it all, from its top to the total's foot.
 */
export type DrawnPayout = {
  readonly parts: readonly Positioned[];
  readonly rows: readonly DrawnPayoutRow[];
  readonly total: Phaser.GameObjects.Text;
  readonly totalMiddle: number;
  readonly box: Box;
};

/**
 * The payout centred across the design space from `top` down, its objects named after `name`: its
 * rows, each with its influence at its end where it reads any, a row kept unpaid greyed and crossed
 * out end to end, then the influence paid in all, under a rule where a row stands over it.
 */
export function drawPayout(
  scene: Phaser.Scene,
  { rows, influence }: Payout,
  { style, pitch }: PayoutLook,
  name: string,
  top: number,
): DrawnPayout {
  const width = 340;
  const left = (DESIGN_WIDTH - width) / 2;
  const right = left + width;
  const unpaid = { ...style, color: css(LOOK.unpaidInk) };
  const bold = { ...style, fontStyle: 'bold' };
  const glyph = (x: number, y: number): Phaser.GameObjects.Container =>
    chipAt(scene, { x, y }, 'influence');
  let y = top + pitch / 2;
  const drawnRows = rows.map((row, at): DrawnPayoutRow => {
    const ink = row.unpaid ? unpaid : style;
    const line = laidLine(scene, row, ink, `${name}-row-${at}`);
    line.place(left, y - line.height / 2);
    const parts: Shown[] = [...line.parts];
    if (row.influence > 0) {
      const number = addText(scene, right, y, String(row.influence), ink)
        .setOrigin(1, 0.5)
        .setName(`${name}-row-${at}-influence`);
      parts.push(glyph(number.x - number.width - 18, y), number);
    }
    if (row.unpaid) {
      parts.push(crossingLine(scene, left, y, width).setName(`${name}-row-${at}-crossed`));
    }
    y += pitch;
    return { row, parts, words: line.parts[0] };
  });
  const parts: Positioned[] = drawnRows.flatMap((drawn) => drawn.parts);
  if (rows.length > 0) {
    parts.push(faintRule(scene, left, y - pitch / 2 + 4, width));
    y += 0.4 * pitch;
  }
  const label = addText(scene, left + 22, y, text('label.influence'), bold)
    .setOrigin(0, 0.5)
    .setName(`${name}-total-label`);
  const total = addText(scene, right, y, String(influence), bold)
    .setOrigin(1, 0.5)
    .setName(`${name}-total`);
  parts.push(glyph(left + 7, y), label, total);
  return {
    parts,
    rows: drawnRows,
    total,
    totalMiddle: y,
    box: { x: left, y: top, width, height: y + label.height / 2 - top },
  };
}
