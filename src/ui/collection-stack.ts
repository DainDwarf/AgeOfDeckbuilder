import type Phaser from 'phaser';
import { NO_REFUSAL, type Refusal } from '../rules/state';
import {
  addFront,
  CARD_HEIGHT,
  CARD_RISE,
  type CardFace,
  createCardFace,
  frontAt,
} from './card-face';
import { CARD_WIDTH } from './card-frames';
import { createDrawnButton, type DrawnButton } from './chrome';
import type { CollectionStack } from './collection-layout';
import { addText, type Box, ownBoxOf, UI_FONT } from './design-space';
import { cardFaceAtStart, type Face } from './face';
import { css, dimmedTo, LOOK, type Tone, untoned } from './look';
import type { Filled, Held } from './panel';
import { chipAt, READING_GLYPH } from './resource-bar';
import { type Laying, type Reactions, reactionsOf } from './stack';
import { text } from './text';

const UNDER_MOST = 3;
const UNDER_STEP = 4;
const UNDER_REACH = UNDER_MOST * UNDER_STEP;
const STACKS_APART = 10;
const LINES_APART = 18;
const COPIES_GAP = 6;
const LINE_HEIGHT = 22;
const CHIP_TO_PRICE = 11;
const BUY_PAD = 3;

const COPIES_STYLE = { fontFamily: UI_FONT, fontSize: '14px', color: css(LOOK.deckCounts) };
const BUTTON_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '13px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};
const GREYED_BUTTON_STYLE = { ...BUTTON_STYLE, color: css(LOOK.greyedButtonInk) };

/** What a stack reads under it, and whether it stands dimmed. */
export type Reading = { readonly reads: string; readonly dimmed: boolean };

/** What a cell of a line draws, the things in it that react, and where it ends. */
export type Drawn = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly held: readonly Held[];
  readonly bottom: number;
};

/** A cell of a line, drawn from the left and the top handed. */
export type Cell = (at: { readonly left: number; readonly top: number }) => Drawn;

/** What a button on a reading line reacts to: the pointer on it, and no rest and no right click. */
function buttonReactionsOf(button: DrawnButton): Reactions {
  return {
    point(at) {
      button.point(at !== undefined);
    },
    rests() {
      return false;
    },
    inspect() {},
  };
}

/** How wide this many stacks stand side by side. */
export function spanOf(across: number): number {
  return across * (CARD_WIDTH + UNDER_REACH) + (across - 1) * STACKS_APART;
}

/**
 * The cells of stacks, `across` to a line from the left and under the top handed by the room a card's
 * rising parts take, each line under the foot of the one before.
 */
export function linesOf(
  cells: readonly Cell[],
  { left, top, across }: { left: number; top: number; across: number },
): Filled {
  const parts: Phaser.GameObjects.GameObject[] = [];
  const held: Held[] = [];
  let lineTop = top + CARD_RISE;
  let foot = top;
  for (let from = 0; from < cells.length; from += across) {
    for (const [column, cell] of cells.slice(from, from + across).entries()) {
      const drawn = cell({
        left: left + column * (CARD_WIDTH + UNDER_REACH + STACKS_APART),
        top: lineTop,
      });
      parts.push(...drawn.parts);
      held.push(...drawn.held);
      foot = Math.max(foot, drawn.bottom);
    }
    lineTop = foot + LINES_APART;
  }
  return { parts, held, foot };
}

/** A stack laid: its container, its face's reactions where its cards stand, its reading line, and its foot. */
export type LaidStack = {
  /** What a piece laid on the stack joins. */
  readonly root: Phaser.GameObjects.Container;
  readonly face: Held;
  /** What the stack reads, standing at the reading line's left end. */
  readonly reading: Phaser.GameObjects.Text;
  /** The reading line's top and middle, and its two ends, the front card's. */
  readonly line: {
    readonly top: number;
    readonly middle: number;
    readonly left: number;
    readonly right: number;
  };
  readonly bottom: number;
};

/**
 * A stack's cards laid: the cards under its face, its face drawn and its box, the box they cover
 * together, whether they lie under a point of the surface they are drawn on, and where a stack of the
 * most copies would end, whatever this one holds.
 */
export type StackedCards = {
  readonly unders: readonly Phaser.GameObjects.Image[];
  readonly card: CardFace;
  readonly shown: Face;
  readonly face: Box;
  readonly box: Box;
  liesUnder(x: number, y: number): boolean;
  readonly foot: number;
};

/**
 * A stack of the face's copies from the left and the top handed, drawn refused as named and named
 * `name`: a card under its face for each copy past the first, three at most, stepped right and down.
 */
export function stackedCardsOf(
  scene: Phaser.Scene,
  {
    shown,
    copies,
    left,
    top,
    name,
    refusal = NO_REFUSAL,
    tone = untoned,
  }: {
    readonly shown: Face;
    readonly copies: number;
    readonly left: number;
    readonly top: number;
    readonly name: string;
    readonly refusal?: Refusal;
    readonly tone?: Tone;
  },
): StackedCards {
  const under = Math.min(copies - 1, UNDER_MOST);
  const unders = Array.from({ length: under }, (_, at) => {
    const step = (under - at) * UNDER_STEP;
    return addFront(scene, shown.front, tone).setPosition(left + step, top + step);
  });
  const card = createCardFace(scene, shown, refusal, { tone });
  card.root.setPosition(left + CARD_WIDTH / 2, top + CARD_HEIGHT).setName(name);
  const reach = under * UNDER_STEP;
  return {
    unders,
    card,
    shown,
    face: { x: left, y: top, width: CARD_WIDTH, height: CARD_HEIGHT },
    box: { x: left, y: top, width: CARD_WIDTH + reach, height: CARD_HEIGHT + reach },
    liesUnder: (x, y) =>
      card.cardAt(x, y) || unders.some((drawn) => frontAt(drawn, shown.front, x, y)),
    foot: top + CARD_HEIGHT + UNDER_REACH,
  };
}

/**
 * One stack, its parts named from `name`, its reading under its cards, its faces drawn under the city
 * section of the civilization it stands in, where it stands in one.
 */
export function stackOf(
  { scene, catalogue, inspecting }: Laying,
  {
    stack,
    city,
    left,
    top,
    name,
    reading,
  }: {
    readonly stack: CollectionStack;
    readonly city: string | undefined;
    readonly left: number;
    readonly top: number;
    readonly name: string;
    readonly reading: Reading;
  },
): LaidStack {
  const { id } = stack;
  const { unders, card, shown, face, liesUnder, foot } = stackedCardsOf(scene, {
    shown: cardFaceAtStart(catalogue, id, city),
    copies: stack.copies,
    left,
    top,
    name: `${name}-card-${id}`,
    tone: reading.dimmed ? dimmedTo(LOOK.whollyHeld) : undefined,
  });
  const lineTop = foot + COPIES_GAP;
  const middle = lineTop + LINE_HEIGHT / 2;
  const count = addText(scene, left, middle, reading.reads, COPIES_STYLE)
    .setOrigin(0, 0.5)
    .setName(`${name}-card-${id}-copies`);
  return {
    root: scene.add
      .container(0, 0, [...unders, card.root, count])
      .setName(`${name}-stack-${id}`)
      .setData('dimmed', reading.dimmed),
    face: { box: face, liesUnder, reactions: reactionsOf(card, shown, inspecting) },
    reading: count,
    line: { top: lineTop, middle, left, right: left + CARD_WIDTH },
    bottom: lineTop + LINE_HEIGHT,
  };
}

/**
 * A button of the kit's bright silver as wide as the stack's reading line is tall, at the line's left
 * or right end, joining the stack, its parts named from `name`, its sign centred in it: greyed where
 * no press is handed.
 */
export function signButtonOf(
  scene: Phaser.Scene,
  { root, line, bottom }: LaidStack,
  {
    name,
    sign,
    end,
    press,
  }: {
    readonly name: string;
    readonly sign: string;
    readonly end: 'left' | 'right';
    readonly press: (() => void) | undefined;
  },
): Held {
  const side = bottom - line.top;
  const x = ((): number => {
    switch (end) {
      case 'left':
        return line.left;
      case 'right':
        return line.right - side;
    }
  })();
  const button: Box = { x, y: line.top, width: side, height: side };
  const drawn = createDrawnButton(scene, 'silver', button, name, press !== undefined);
  const signed = addText(
    scene,
    x + side / 2,
    line.middle,
    sign,
    press === undefined ? GREYED_BUTTON_STYLE : BUTTON_STYLE,
  )
    .setOrigin(0.5)
    .setName(`${name}-sign`);
  root.add([drawn.face, signed]);
  return { box: button, reactions: buttonReactionsOf(drawn), press };
}

/**
 * The price as a button of the kit's bright silver on the stack's reading line at its right end,
 * joining the stack, its parts named from `name`: greyed where no buy is handed, and a press on it
 * runs the buy.
 */
export function priceButtonOf(
  scene: Phaser.Scene,
  { root, line, bottom }: LaidStack,
  {
    name,
    price,
    buy,
  }: { readonly name: string; readonly price: number; readonly buy: (() => void) | undefined },
): Held {
  const priced = addText(
    scene,
    0,
    line.middle,
    text('collection.price', { price }),
    buy === undefined ? GREYED_BUTTON_STYLE : BUTTON_STYLE,
  )
    .setOrigin(1, 0.5)
    .setName(`${name}-price`);
  const unplaced = ownBoxOf(priced);
  priced.setX(line.right - BUY_PAD - (unplaced.x + unplaced.width));
  const chip = chipAt(
    scene,
    { x: ownBoxOf(priced).x - CHIP_TO_PRICE, y: line.middle },
    'influence',
    buy === undefined ? { colour: LOOK.greyedButtonInk } : {},
  ).setName(`${name}-price-chip`);
  const buyLeft = chip.x - READING_GLYPH / 2 - BUY_PAD;
  const button: Box = {
    x: buyLeft,
    y: line.top,
    width: line.right - buyLeft,
    height: bottom - line.top,
  };
  const drawn = createDrawnButton(scene, 'silver', button, `${name}-buy`, buy !== undefined);
  root.add([drawn.face, chip, priced]);
  return { box: button, reactions: buttonReactionsOf(drawn), press: buy };
}
