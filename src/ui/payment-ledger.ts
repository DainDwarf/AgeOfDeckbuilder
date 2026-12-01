import type Phaser from 'phaser';
import { type Campaign, type HeldCopies, type Payment, paidAbandoned } from '../rules/campaign';
import { achievementOf, type Catalogue } from '../rules/catalogue';
import type { Chronicle } from '../rules/state';
import { inCollectionOrder } from './collection-layout';
import { addText, DESIGN_WIDTH, type SizedStyle } from './design-space';
import { crossingLine, faintRule } from './drawn-lines';
import { css, LOOK } from './look';
import { chipAt } from './resource-bar';
import { cardName, technologyName, text } from './text';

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
 * One row of the ledger: what it reads, the influence it reads, and whether it was kept to an ending
 * that did not pay it.
 */
export type LedgerRow = CountedLine & { readonly influence: number; readonly unpaid: boolean };

/**
 * An influence card a ledger row reads: its copies, the influence they carry, and, on a chronicle
 * that has ended, whether that ending paid it.
 */
export type LedgerCard = HeldCopies & { readonly influence: number } & (
    | { readonly ended: false }
    | { readonly ended: true; readonly paid: boolean }
  );

/**
 * The ledger's rows: one per achievement of the age reached, then one per influence card kept that
 * carries influence, in the collection's order.
 */
export function ledgerRowsOf(
  catalogue: Catalogue,
  age: string,
  achievements: readonly string[],
  cards: readonly LedgerCard[],
): LedgerRow[] {
  const reached = achievements.map((id): LedgerRow => {
    const { technology, influence } = achievementOf(catalogue, age, id);
    const achievement = technologyName(technology);
    return { reads: text('achievement.reached', { achievement }), influence, unpaid: false };
  });
  const carrying = cards.filter(({ influence }) => influence > 0);
  const kept = inCollectionOrder(catalogue, carrying, cardName).map(
    (card): LedgerRow => ({
      reads: cardName(card.id),
      copies: card.copies,
      influence: card.influence,
      unpaid: card.ended && !card.paid,
    }),
  );
  return [...reached, ...kept];
}

/** The ledger of a payment as it reads: its rows, and the influence paid in all. */
export type PaymentLedger = { readonly rows: readonly LedgerRow[]; readonly influence: number };

/** The ledger of what a chronicle of the age paid. */
export function paymentLedgerOf(
  catalogue: Catalogue,
  age: string,
  payment: Payment,
): PaymentLedger {
  const cards = payment.cards.map((card) => ({ ...card, ended: true as const }));
  return {
    rows: ledgerRowsOf(catalogue, age, payment.achievements, cards),
    influence: payment.influence,
  };
}

/** The ledger of what abandoning the chronicle in progress pays into the campaign. */
export function abandonLedgerOf(
  catalogue: Catalogue,
  campaign: Campaign,
  chronicle: Chronicle,
): PaymentLedger {
  return paymentLedgerOf(catalogue, chronicle.age, paidAbandoned(catalogue, campaign, chronicle));
}

/**
 * How a payment's ledger is drawn where it stands: the type and the ink of its words, and how tall a
 * row stands.
 */
export type PaymentLedgerLook = { readonly style: SizedStyle; readonly pitch: number };

/** A game object that stands at a place of its own. */
export type Positioned = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;

/**
 * The payment's ledger centred across the design space from `top` down, its objects named after
 * `name`: its rows, each with its influence at its end where it reads any, a row kept unpaid greyed
 * and crossed out end to end, then the influence paid in all, under a rule where a row stands over it.
 */
export function drawPaymentLedger(
  scene: Phaser.Scene,
  { rows, influence }: PaymentLedger,
  { style, pitch }: PaymentLedgerLook,
  name: string,
  top: number,
): { parts: Positioned[]; totalMiddle: number; totalBottom: number } {
  const width = 340;
  const left = (DESIGN_WIDTH - width) / 2;
  const right = left + width;
  const unpaid = { ...style, color: css(LOOK.unpaidInk) };
  const bold = { ...style, fontStyle: 'bold' };
  const glyph = (x: number, y: number): Phaser.GameObjects.Container =>
    chipAt(scene, { x, y }, 'influence');
  const parts: Positioned[] = [];
  let y = top + pitch / 2;
  rows.forEach((row, at) => {
    const ink = row.unpaid ? unpaid : style;
    const line = laidLine(scene, row, ink, `${name}-row-${at}`);
    line.place(left, y - line.height / 2);
    parts.push(...line.parts);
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
  });
  if (rows.length > 0) {
    parts.push(faintRule(scene, left, y - pitch / 2 + 4, width));
    y += 0.4 * pitch;
  }
  const total = addText(scene, left + 22, y, text('label.influence'), bold)
    .setOrigin(0, 0.5)
    .setName(`${name}-total-label`);
  parts.push(
    glyph(left + 7, y),
    total,
    addText(scene, right, y, String(influence), bold).setOrigin(1, 0.5).setName(`${name}-total`),
  );
  return { parts, totalMiddle: y, totalBottom: y + total.height / 2 };
}
