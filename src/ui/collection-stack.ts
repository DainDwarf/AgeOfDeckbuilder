import type Phaser from 'phaser';
import { type CardId, NO_REFUSAL, type Refusal } from '../rules/state';
import {
  addFront,
  CARD_HEIGHT,
  CARD_RISE,
  type CardFace,
  createCardFace,
  frontAt,
  toneFront,
} from './card-face';
import { CARD_WIDTH } from './card-frames';
import { createDrawnButton, type DrawnButton } from './chrome';
import { addText, type Box, inked, ownBoxOf, UI_FONT } from './design-space';
import { type CardFront, cardFaceAtStart, type Face } from './face';
import { asGlyph, type GlyphPaint } from './glyphs';
import { css, dimmedTo, LOOK, type Tone, untoned } from './look';
import type { Held } from './panel';
import { chipAt, READING_GLYPH } from './resource-bar';
import { type Laying, lightingReactions, type Reactions, reactionsAround } from './stack';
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

/** The type a button's words on a reading line are set in, in the ink of a live button or a greyed one. */
function buttonStyle(live: boolean) {
  return { fontFamily: UI_FONT, fontSize: '13px', fontStyle: 'bold', color: css(buttonInk(live)) };
}

function buttonInk(live: boolean): number {
  return live ? LOOK.metalInk : LOOK.greyedButtonInk;
}

/** How a price's glyph is drawn on a live button, in influence's colours, or on a greyed one. */
function chipPaint(live: boolean): GlyphPaint {
  return live ? {} : { colour: LOOK.greyedButtonInk };
}

/** What a stack reads under it, and whether it stands dimmed. */
export type Reading = { readonly reads: string; readonly dimmed: boolean };

/** What a cell of a line stands: the things in it that react, and where it ends. */
export type InLine = { readonly held: readonly Held[]; readonly bottom: number };

/** A cell of a line, stood from the left and the top handed. */
export type Cell<Laid extends InLine = InLine> = (at: {
  readonly left: number;
  readonly top: number;
}) => Laid;

/** How wide this many stacks stand side by side. */
export function spanOf(across: number): number {
  return across * (CARD_WIDTH + UNDER_REACH) + (across - 1) * STACKS_APART;
}

/**
 * The cells of stacks, `across` to a line from the left and under the top handed by the room a card's
 * rising parts take, each line under the foot of the one before: what each stood, in order, the
 * things in them that react, and where the last line ends.
 */
export function linesOf<Laid extends InLine>(
  cells: readonly Cell<Laid>[],
  { left, top, across }: { left: number; top: number; across: number },
): { readonly laid: readonly Laid[]; readonly held: readonly Held[]; readonly foot: number } {
  const laid: Laid[] = [];
  let lineTop = top + CARD_RISE;
  let foot = top;
  for (let from = 0; from < cells.length; from += across) {
    for (const [column, cell] of cells.slice(from, from + across).entries()) {
      const stood = cell({
        left: left + column * (CARD_WIDTH + UNDER_REACH + STACKS_APART),
        top: lineTop,
      });
      laid.push(stood);
      foot = Math.max(foot, stood.bottom);
    }
    lineTop = foot + LINES_APART;
  }
  return { laid, held: laid.flatMap(({ held }) => held), foot };
}

/** How many cards stand under the face of a stack of this many copies. */
function undersOf(copies: number): number {
  return Math.max(0, Math.min(copies - 1, UNDER_MOST));
}

/** The first `under` cards under a stack's face stood stepped right and down from its top left, the first furthest. */
function standUnders(
  unders: readonly Phaser.GameObjects.Image[],
  under: number,
  left: number,
  top: number,
): void {
  for (const [at, drawn] of unders.slice(0, under).entries()) {
    const step = (under - at) * UNDER_STEP;
    drawn.setPosition(left + step, top + step);
  }
}

/** Whether a stack's face, or one of the cards under it handed, lies under a point of the surface. */
function stackAt(
  card: CardFace,
  unders: readonly Phaser.GameObjects.Image[],
  front: CardFront,
  x: number,
  y: number,
): boolean {
  return card.cardAt(x, y) || unders.some((drawn) => frontAt(drawn, front, x, y));
}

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
  const under = undersOf(copies);
  const unders = Array.from({ length: under }, () => addFront(scene, shown.front, tone));
  standUnders(unders, under, left, top);
  const card = createCardFace(scene, shown, refusal, { tone });
  card.root.setPosition(left + CARD_WIDTH / 2, top + CARD_HEIGHT).setName(name);
  const reach = under * UNDER_STEP;
  return {
    unders,
    card,
    shown,
    face: { x: left, y: top, width: CARD_WIDTH, height: CARD_HEIGHT },
    box: { x: left, y: top, width: CARD_WIDTH + reach, height: CARD_HEIGHT + reach },
    liesUnder: (x, y) => stackAt(card, unders, shown.front, x, y),
    foot: top + CARD_HEIGHT + UNDER_REACH,
  };
}

/** A stack's face's box, in the stack's own room. */
const FACE: Box = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT };

/**
 * A stack laid once, its top left at its container's origin: it holds and reads what it is handed
 * again, and stands wherever it is stood.
 */
export type LaidStack = {
  readonly id: CardId;
  /** What a piece laid on the stack joins. */
  readonly root: Phaser.GameObjects.Container;
  /** Its top card, its top left at the stack's. */
  readonly top: CardFace;
  /** A face of its top card as it now shows, made apart from the stack, about the card's bottom centre. */
  copyTop(): CardFace;
  /** What the stack reads, standing at the reading line's left end. */
  readonly reading: Phaser.GameObjects.Text;
  /** The reading line's top and middle, and its two ends, the front card's, in the stack's own room. */
  readonly line: {
    readonly top: number;
    readonly middle: number;
    readonly left: number;
    readonly right: number;
  };
  /** Where the stack ends, in its own room. */
  readonly bottom: number;
  /** The stack holding that many copies, its faces drawn under the city section handed, reading as handed. */
  read(of: {
    readonly copies: number;
    readonly city: string | undefined;
    readonly reading: Reading;
  }): void;
  /** The stack's top left stood at that point. */
  stand(left: number, top: number): void;
  /** A box of the stack's own room where the stack now stands. */
  placed(box: Box): Box;
  /** Its face's reactions where its cards now stand. */
  face(): Held;
};

/**
 * One stack of the card, its parts named from `name`, holding the copies handed and reading under its
 * cards as handed, its faces drawn under the city section handed, where it stands in one.
 */
export function stackOf(
  { scene, catalogue, inspecting }: Laying,
  {
    id,
    name,
    ...first
  }: {
    readonly id: CardId;
    readonly name: string;
    readonly copies: number;
    readonly city: string | undefined;
    readonly reading: Reading;
  },
): LaidStack {
  let { city } = first;
  let shown = cardFaceAtStart(catalogue, id, city);
  let { dimmed } = first.reading;
  const toneOf = (): Tone => (dimmed ? dimmedTo(LOOK.whollyHeld) : untoned);
  const card = createCardFace(scene, shown, NO_REFUSAL, { tone: toneOf() });
  card.root.setPosition(CARD_WIDTH / 2, CARD_HEIGHT).setName(`${name}-card-${id}`);
  const lineTop = CARD_HEIGHT + UNDER_REACH + COPIES_GAP;
  const middle = lineTop + LINE_HEIGHT / 2;
  const count = addText(scene, 0, middle, first.reading.reads, COPIES_STYLE)
    .setOrigin(0, 0.5)
    .setName(`${name}-card-${id}-copies`);
  const root = scene.add
    .container(0, 0, [card.root, count])
    .setName(`${name}-stack-${id}`)
    .setData('dimmed', dimmed);

  const unders: Phaser.GameObjects.Image[] = [];
  let under = 0;
  const hold = (copies: number): void => {
    const next = undersOf(copies);
    if (next === under) return;
    under = next;
    for (let made = unders.length; made < under; made++) {
      const drawn = addFront(scene, shown.front, toneOf());
      root.addAt(drawn, made);
      unders.push(drawn);
    }
    for (const [at, drawn] of unders.entries()) drawn.setVisible(at < under);
    standUnders(unders, under, 0, 0);
  };
  hold(first.copies);

  const reactions = reactionsAround(card, inspecting, () => {
    inspecting.large.show(shown);
  });
  const placed = ({ x, y, width, height }: Box): Box => ({
    x: x + root.x,
    y: y + root.y,
    width,
    height,
  });

  return {
    id,
    root,
    top: card,
    copyTop: () => createCardFace(scene, shown, NO_REFUSAL, { tone: toneOf() }),
    reading: count,
    line: { top: lineTop, middle, left: 0, right: CARD_WIDTH },
    bottom: lineTop + LINE_HEIGHT,
    read(of) {
      const cityMoved = of.city !== city;
      const toneMoved = of.reading.dimmed !== dimmed;
      if (cityMoved) {
        city = of.city;
        shown = cardFaceAtStart(catalogue, id, city);
      }
      if (toneMoved) {
        dimmed = of.reading.dimmed;
        root.setData('dimmed', dimmed);
        for (const drawn of unders) toneFront(drawn, toneOf());
      }
      if (cityMoved || toneMoved) card.read(shown, NO_REFUSAL, toneOf());
      hold(of.copies);
      count.setText(of.reading.reads);
    },
    stand(left, top) {
      if (root.x !== left || root.y !== top) root.setPosition(left, top);
    },
    placed,
    face: () => ({
      box: placed(FACE),
      liesUnder: (x, y) => stackAt(card, unders.slice(0, under), shown.front, x, y),
      reactions,
    }),
  };
}

/** A button on a stack's reading line, joining the stack. */
export type LineButton = {
  /** Its box in the stack's own room. */
  box(): Box;
  /** What the panel holds of it where the stack now stands, a press on it running what it was last handed. */
  held(): Held;
  /** Shown, or hidden where it stands. */
  show(on: boolean): void;
};

/** A button bearing a sign, greyed while it is handed no press. */
export type LineSign = LineButton & { read(press: (() => void) | undefined): void };

/** A button bearing a price, greyed while it is handed no buy, a press on it running the buy on it. */
export type LinePrice = LineButton & {
  read(price: number, buy: ((price: LinePrice) => void) | undefined): void;
  /** Taking no press and wearing no look under the pointer while it waits, standing in its look. */
  wait(on: boolean): void;
};

/** A stack and the price under it. */
export type PricedStack = { readonly stack: LaidStack; readonly price: LinePrice };

/** What a waiting price reacts with: nothing. */
const WAITING: Reactions = { point: () => {}, rests: () => false, inspect: () => {} };

/** What a button on a stack's reading line drawn as these parts holds of itself, its box and its press as they now stand. */
function lineButtonOf(
  { placed }: LaidStack,
  drawn: DrawnButton,
  parts: readonly (Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible)[],
  { box, press }: { readonly box: () => Box; readonly press: () => (() => void) | undefined },
): LineButton {
  const reactions = lightingReactions((on) => drawn.point(on));
  let shown = true;
  return {
    box,
    held: () => ({ box: placed(box()), reactions, press: press(), sound: 'press' }),
    show(on) {
      if (on === shown) return;
      shown = on;
      for (const part of parts) part.setVisible(on);
    },
  };
}

/**
 * A button of the kit's bright silver as wide as the stack's reading line is tall, at the line's left
 * or right end, joining the stack, its parts named from `name`, its sign centred in it: greyed where
 * no press is handed.
 */
export function signButtonOf(
  scene: Phaser.Scene,
  stack: LaidStack,
  {
    name,
    sign,
    end,
    press: first,
  }: {
    readonly name: string;
    readonly sign: string;
    readonly end: 'left' | 'right';
    readonly press: (() => void) | undefined;
  },
): LineSign {
  const { root, line, bottom } = stack;
  const side = bottom - line.top;
  const x = ((): number => {
    switch (end) {
      case 'left':
        return line.left;
      case 'right':
        return line.right - side;
    }
  })();
  const box: Box = { x, y: line.top, width: side, height: side };
  let press = first;
  const drawn = createDrawnButton(scene, 'silver', box, name, press !== undefined);
  const signed = addText(scene, x + side / 2, line.middle, sign, buttonStyle(press !== undefined))
    .setOrigin(0.5)
    .setName(`${name}-sign`);
  root.add([drawn.face, signed]);
  const button = lineButtonOf(stack, drawn, [drawn.face, signed], {
    box: () => box,
    press: () => press,
  });
  return {
    box: button.box,
    held: button.held,
    show: button.show,
    read(next) {
      press = next;
      const live = press !== undefined;
      drawn.live(live);
      inked(signed, buttonInk(live));
    },
  };
}

/**
 * The price as a button of the kit's bright silver on the stack's reading line at its right end, as
 * wide as its glyph, its number and their margins, joining the stack, its parts named from `name`:
 * greyed where no buy is handed, and a press on it runs the buy on it.
 */
export function priceButtonOf(
  scene: Phaser.Scene,
  stack: LaidStack,
  {
    name,
    price: cost,
    buy: first,
  }: {
    readonly name: string;
    readonly price: number;
    readonly buy: ((price: LinePrice) => void) | undefined;
  },
): LinePrice {
  const { root, line, bottom } = stack;
  let buy = first;
  let live = buy !== undefined;
  let waiting = false;
  const priced = addText(
    scene,
    0,
    line.middle,
    text('collection.price', { price: cost }),
    buttonStyle(live),
  )
    .setOrigin(1, 0.5)
    .setName(`${name}-price`);
  const unplaced = ownBoxOf(priced);
  priced.setX(line.right - BUY_PAD - (unplaced.x + unplaced.width));
  const chip = chipAt(scene, { x: 0, y: line.middle }, 'influence', chipPaint(live)).setName(
    `${name}-price-chip`,
  );
  /** The glyph stood left of the number as it now reads, and the button's box round both. */
  const fitted = (): Box => {
    chip.setX(ownBoxOf(priced).x - CHIP_TO_PRICE);
    const buyLeft = chip.x - READING_GLYPH / 2 - BUY_PAD;
    return { x: buyLeft, y: line.top, width: line.right - buyLeft, height: bottom - line.top };
  };
  let box = fitted();
  const drawn = createDrawnButton(scene, 'silver', box, `${name}-buy`, live);
  root.add([drawn.face, chip, priced]);
  const button = lineButtonOf(stack, drawn, [drawn.face, chip, priced], {
    box: () => box,
    press: () => {
      const buying = buy;
      return buying === undefined ? undefined : () => buying(price);
    },
  });
  const price: LinePrice = {
    box: button.box,
    held: () => (waiting ? { box: stack.placed(box), reactions: WAITING } : button.held()),
    show: button.show,
    read(next, buying) {
      buy = buying;
      const reads = text('collection.price', { price: next });
      if (reads !== priced.text) {
        priced.setText(reads);
        box = fitted();
        drawn.place(box);
      }
      if ((buy !== undefined) === live) return;
      live = buy !== undefined;
      drawn.live(live);
      inked(priced, buttonInk(live));
      asGlyph(chip, 'influence', READING_GLYPH, chipPaint(live));
    },
    wait(on) {
      waiting = on;
      if (on) drawn.point(false);
    },
  };
  return price;
}

/**
 * Things of a panel made once each, by card: the things of the cards handed shown, in their order,
 * each made by `make` from its place among them the first time its card is handed, and every other
 * one hidden.
 */
export function keptIn<Kept extends { readonly root: Phaser.GameObjects.Container }>(
  holder: Phaser.GameObjects.Container,
): (cards: readonly CardId[], make: (at: number) => Kept) => readonly Kept[] {
  const kept = new Map<CardId, Kept>();
  return (cards, make) => {
    const shown = cards.map((card, at) => {
      const known = kept.get(card);
      if (known !== undefined) return known;
      const made = make(at);
      holder.add(made.root);
      kept.set(card, made);
      return made;
    });
    for (const thing of kept.values()) {
      const on = shown.includes(thing);
      if (thing.root.visible !== on) thing.root.setVisible(on);
    }
    return shown;
  };
}
