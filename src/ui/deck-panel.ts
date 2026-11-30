import type Phaser from 'phaser';
import {
  type Campaign,
  type CampaignCivilization,
  priceOf,
  unaffordableIn,
} from '../rules/campaign';
import { type CardId, NO_REFUSAL } from '../rules/state';
import { createLitPanel, LIT_PANEL_CORNER } from './answer-plate';
import { CARD_HEIGHT, CARD_RADIUS, createCardFace, dashAlong } from './card-face';
import { CARD_WIDTH } from './card-frames';
import { type CollectionStack, copiesIn, type DeckRows, stacksOf } from './collection-layout';
import {
  type Cell,
  linesOf,
  priceButtonOf,
  signButtonOf,
  spanOf,
  stackOf,
} from './collection-stack';
import { addText, type Box, ownBoxOf, UI_FONT } from './design-space';
import { cardFaceAtStart, type Face, kindLabel } from './face';
import { glyphOf } from './glyphs';
import { css, darkeningOf, LOOK } from './look';
import type { Filled, Held, Landing } from './panel';
import { type Inspecting, type Laying, type Reactions, reactionsOf } from './stack';
import { cardName, type TextKey, text } from './text';

const SECTION_TOP = 6;
const UNDER_SECTION = 10;
const DECK_GAP = 16;
const COUNT_GAP = 12;

const ROW_HEIGHT = 30;
const ROWS_APART = 4;
const ROW_PAD = 10;
const COSTS_WIDTH = 46;
const ROW_GAP = 8;
const COPIES_WIDTH = 30;
const CHIP = 7.8;
const CHIP_MARGIN = 2;
const COST_GAP = 3;

const CITY_MARGIN = 4;
const CITY_EDGE = 2;
const CITY_EDGE_OFF = 2;

const EMPTY_PAD = 10;

const SECTION_SIZE = 13;
const SECTION_STYLE = {
  fontFamily: UI_FONT,
  fontSize: `${SECTION_SIZE}px`,
  color: css(LOOK.deckCounts),
  letterSpacing: 0.1 * SECTION_SIZE,
};
const COUNT_STYLE = {
  fontFamily: UI_FONT,
  fontSize: `${SECTION_SIZE}px`,
  color: css(LOOK.deckCounts),
};
const INK = css(LOOK.charcoalInk);
const COST_STYLE = { fontFamily: UI_FONT, fontSize: '13px', fontStyle: 'bold', color: INK };
const NAME_STYLE = { fontFamily: UI_FONT, fontSize: '14px', fontStyle: 'bold', color: INK };
const KIND_SIZE = 11;
const KIND_STYLE = {
  fontFamily: UI_FONT,
  fontSize: `${KIND_SIZE}px`,
  color: INK,
  letterSpacing: 0.12 * KIND_SIZE,
};

/**
 * What a row reacts to: the pointer on it lights it where it lights, the right click shows its card
 * large, and it raises nothing small.
 */
function rowReactionsOf(
  face: Face,
  veil: Phaser.GameObjects.Rectangle | undefined,
  { large }: Inspecting,
): Reactions {
  return {
    point(at) {
      veil?.setVisible(at !== undefined);
    },
    rests() {
      return false;
    },
    inspect() {
      large.show(face);
    },
  };
}

/** A row laid: its container, and the veil that lights it under the pointer. */
type Row = {
  readonly root: Phaser.GameObjects.Container;
  readonly veil: Phaser.GameObjects.Rectangle;
};

/**
 * One card as a row in the box, on a plate of its own at an answer's rim: its cost, its name, its
 * kind and the copies the section holds, where it counts them.
 */
function rowOf(
  scene: Phaser.Scene,
  face: Face,
  copies: number | undefined,
  { x, y, width }: Box,
  name: string,
): Row {
  const middle = ROW_HEIGHT / 2;
  const plate = createLitPanel(scene, darkeningOf(0));
  plate.stand({ x: 0, y: 0, width, height: ROW_HEIGHT });
  const costs: Phaser.GameObjects.GameObject[] = [];
  let at = ROW_PAD;
  for (const { resource, amount } of face.costs) {
    costs.push(
      glyphOf(scene, resource, Math.SQRT2 * CHIP).setPosition(at + CHIP_MARGIN + CHIP / 2, middle),
    );
    at += CHIP + 2 * CHIP_MARGIN + COST_GAP;
    const value = addText(scene, at, middle, String(amount), COST_STYLE).setOrigin(0, 0.5);
    costs.push(value);
    at += value.width + COST_GAP;
  }
  const named = addText(
    scene,
    ROW_PAD + COSTS_WIDTH + ROW_GAP,
    middle,
    face.name,
    NAME_STYLE,
  ).setOrigin(0, 0.5);
  const kind = addText(
    scene,
    width - ROW_PAD - COPIES_WIDTH - ROW_GAP,
    middle,
    kindLabel(face.kind).toUpperCase(),
    KIND_STYLE,
  )
    .setOrigin(1, 0.5)
    .setAlpha(LOOK.deckRowFaint);
  const counted =
    copies === undefined
      ? []
      : [
          addText(
            scene,
            width - ROW_PAD,
            middle,
            text('collection.row-copies', { copies }),
            NAME_STYLE,
          )
            .setOrigin(1, 0.5)
            .setAlpha(LOOK.deckRowFaint)
            .setName(`${name}-copies`),
        ];
  return {
    root: scene.add
      .container(x, y, [plate.panel, plate.veil, ...costs, named, kind, ...counted])
      .setName(name)
      .setData('card', face.id),
    veil: plate.veil,
  };
}

/** A section's word from the left and the top handed, and the count of its cards on its line, unplaced sideways. */
function sectionOf(
  scene: Phaser.Scene,
  word: TextKey,
  cards: number,
  { left, top }: { left: number; top: number },
  name: string,
): { label: Phaser.GameObjects.Text; count: Phaser.GameObjects.Text; bottom: number } {
  const label = addText(scene, left, top, text(word).toUpperCase(), SECTION_STYLE).setName(name);
  const count = addText(scene, 0, top, text('collection.cards', { cards }), COUNT_STYLE).setName(
    `${name}-count`,
  );
  return { label, count, bottom: top + Math.max(label.height, count.height) };
}

/** The pale edge around the city section's card, round the box, its corners rounded as the corner handed or a card's. */
export function cityEdgeOf(
  scene: Phaser.Scene,
  box: Box,
  corner = CARD_RADIUS,
): Phaser.GameObjects.Graphics {
  const off = CITY_EDGE_OFF + CITY_EDGE / 2;
  return scene.add
    .graphics()
    .lineStyle(CITY_EDGE, LOOK.cityRowEdge)
    .strokeRoundedRect(
      box.x - off,
      box.y - off,
      box.width + 2 * off,
      box.height + 2 * off,
      corner + off,
    );
}

/** The dashed box from the top handed, between the left and the right, saying the deck holds no card. */
function emptyDeckOf(
  scene: Phaser.Scene,
  { left, right, top }: { left: number; right: number; top: number },
  name: string,
): { parts: Phaser.GameObjects.GameObject[]; bottom: number } {
  const empty = addText(
    scene,
    left + 1 + EMPTY_PAD,
    top + 1 + EMPTY_PAD,
    text('collection.empty-deck'),
    COUNT_STYLE,
  ).setName(name);
  const bottom = empty.y + empty.height + EMPTY_PAD + 1;
  const edge = scene.add.graphics().lineStyle(1, LOOK.emptyEdge);
  dashAlong(edge, [
    { x: left + 0.5, y: top + 0.5 },
    { x: right - 0.5, y: top + 0.5 },
    { x: right - 0.5, y: bottom - 0.5 },
    { x: left + 0.5, y: bottom - 0.5 },
    { x: left + 0.5, y: top + 0.5 },
  ]);
  return { parts: [edge, empty], bottom };
}

/**
 * The civilization's panel of the deck editing mode, from the top handed, between the left and the
 * right handed: its settle section under its word and count, the city section's card at its head in
 * a pale edge, then its deck under its word and count, or the sentence that says it holds no card.
 */
export function deckPanelOf(
  { scene, catalogue, inspecting }: Laying,
  {
    city,
    deck,
    counts,
    remove,
    landing,
  }: {
    readonly city: CampaignCivilization['city'];
    readonly deck: DeckRows;
    readonly counts: { readonly cards: number; readonly settle: number };
    readonly remove: (card: CardId) => void;
    readonly landing: Landing;
  },
  { left, right, top }: { readonly left: number; readonly right: number; readonly top: number },
): Filled {
  const parts: Phaser.GameObjects.GameObject[] = [];
  const held: Held[] = [];
  const width = right - left;

  const section = (word: TextKey, cards: number, from: number, name: string): number => {
    const { label, count, bottom } = sectionOf(scene, word, cards, { left, top: from }, name);
    count.setOrigin(1, 0).setX(right);
    parts.push(label, count);
    return bottom;
  };

  const row = (
    face: Face,
    copies: number | undefined,
    box: Box,
    name: string,
    press?: () => void,
  ): void => {
    const { root, veil } = rowOf(scene, face, copies, box, name);
    parts.push(root);
    held.push({
      box,
      reactions: rowReactionsOf(face, press === undefined ? undefined : veil, inspecting),
      press,
      carry: { copy: () => rowOf(scene, face, copies, box, 'carried-card').root, ...landing },
    });
  };

  const rows = (stacks: readonly CollectionStack[], from: number): number => {
    let y = from;
    for (const [at, { id, copies }] of stacks.entries()) {
      if (at > 0) y += ROWS_APART;
      row(
        cardFaceAtStart(catalogue, id, city.building),
        copies,
        { x: left, y, width, height: ROW_HEIGHT },
        `deck-row-${id}`,
        () => remove(id),
      );
      y += ROW_HEIGHT;
    }
    return y;
  };

  let y = section('collection.settle', counts.settle, top + SECTION_TOP, 'deck-section-settle');
  const cityTop = y + UNDER_SECTION + CITY_MARGIN;
  const cityBox = { x: left, y: cityTop, width, height: ROW_HEIGHT };
  parts.push(cityEdgeOf(scene, cityBox, LIT_PANEL_CORNER));
  row(cardFaceAtStart(catalogue, city.card.id, city.building), undefined, cityBox, 'deck-city');
  y = cityTop + ROW_HEIGHT + CITY_MARGIN;
  if (deck.settle.length > 0) y = rows(deck.settle, y + ROWS_APART);

  y = section('collection.deck', counts.cards, y + DECK_GAP, 'deck-section-cards') + UNDER_SECTION;
  if (deck.cards.length > 0) return { parts, held, foot: rows(deck.cards, y) };

  const empty = emptyDeckOf(scene, { left, right, top: y }, 'deck-empty');
  parts.push(...empty.parts);
  return { parts, held, foot: empty.bottom };
}

/** What the buttons under a stack of the civilization mode run on its card. */
export type CopyMoves = {
  readonly remove: (card: CardId) => void;
  readonly add: (card: CardId) => void;
  /** Buys a copy and adds it. */
  readonly buy: (card: CardId) => void;
};

/**
 * A card of the civilization's deck as a stack of the civilization mode, reading its copies held over
 * the copies `owned` holds, between its two buttons.
 */
function civilizationStackOf(
  laying: Laying,
  {
    owned,
    city,
    campaign,
    moves,
  }: {
    readonly owned: readonly CollectionStack[];
    readonly city: string;
    readonly campaign: Campaign;
    readonly moves: CopyMoves;
  },
  row: CollectionStack,
): Cell {
  const { scene, catalogue } = laying;
  return ({ left, top }) => {
    const { id, copies: held } = row;
    const copies = copiesIn(owned, id);
    const name = `civilization-card-${id}`;
    const laid = stackOf(laying, {
      stack: row,
      city,
      left,
      top,
      name: 'civilization',
      reading: { reads: text('collection.held-of-owned', { held, copies }), dimmed: held === 0 },
    });
    const remove = signButtonOf(scene, laid, {
      name: `${name}-remove`,
      sign: text('collection.remove-copy'),
      end: 'left',
      press: held > 0 ? () => moves.remove(id) : undefined,
    });
    const more =
      held < copies
        ? signButtonOf(scene, laid, {
            name: `${name}-add`,
            sign: text('collection.add-copy'),
            end: 'right',
            press: () => moves.add(id),
          })
        : priceButtonOf(scene, laid, {
            name,
            price: priceOf(catalogue, campaign, id),
            buy: unaffordableIn(catalogue, campaign, id) ? undefined : () => moves.buy(id),
          });
    laid.reading.setOrigin(0.5).setX((remove.box.x + remove.box.width + more.box.x) / 2);
    return { parts: [laid.root], held: [laid.face, remove, more], bottom: laid.bottom };
  };
}

/** The city section's card as a face alone in its pale edge. */
function cityCellOf(
  { scene, catalogue, inspecting }: Laying,
  city: CampaignCivilization['city'],
): Cell {
  return ({ left: x, top: y }) => {
    const shown = cardFaceAtStart(catalogue, city.card.id, city.building);
    const card = createCardFace(scene, shown, NO_REFUSAL);
    const box = { x, y, width: CARD_WIDTH, height: CARD_HEIGHT };
    card.root.setPosition(x + CARD_WIDTH / 2, y + box.height).setName('civilization-city');
    return {
      parts: [cityEdgeOf(scene, box), card.root],
      held: [{ box, liesUnder: card.cardAt, reactions: reactionsOf(card, shown, inspecting) }],
      bottom: y + box.height + CITY_EDGE_OFF + CITY_EDGE,
    };
  };
}

/**
 * The civilization's panel of the civilization mode, a block `across` stacks wide from the left and
 * the top handed: each section under its word, its count beside it, each card a stack reading its
 * copies held over owned between its two buttons, the city section's card a face alone at the head.
 */
export function civilizationPanelOf(
  laying: Laying,
  {
    city,
    deck,
    counts,
    campaign,
    moves,
  }: {
    readonly city: CampaignCivilization['city'];
    readonly deck: DeckRows;
    readonly counts: { readonly cards: number; readonly settle: number };
    readonly campaign: Campaign;
    readonly moves: CopyMoves;
  },
  { left, top, across }: { readonly left: number; readonly top: number; readonly across: number },
): Filled {
  const { scene, catalogue } = laying;
  const parts: Phaser.GameObjects.GameObject[] = [];
  const held: Held[] = [];
  const right = left + spanOf(across);

  const section = (word: TextKey, cards: number, from: number, name: string): number => {
    const { label, count, bottom } = sectionOf(scene, word, cards, { left, top: from }, name);
    const end = ownBoxOf(label);
    count.setX(count.x + end.x + end.width + COUNT_GAP - ownBoxOf(count).x);
    parts.push(label, count);
    return bottom + UNDER_SECTION;
  };

  const owned = stacksOf(catalogue, campaign.collection, cardName);
  const stack = (row: CollectionStack): Cell =>
    civilizationStackOf(laying, { owned, city: city.building, campaign, moves }, row);

  const lines = (cells: readonly Cell[], from: number): number => {
    const laid = linesOf(cells, { left, top: from, across });
    parts.push(...laid.parts);
    held.push(...laid.held);
    return laid.foot;
  };

  let y = section(
    'collection.settle',
    counts.settle,
    top + SECTION_TOP,
    'civilization-section-settle',
  );
  y = lines([cityCellOf(laying, city), ...deck.settle.map(stack)], y);
  y = section('collection.deck', counts.cards, y + DECK_GAP, 'civilization-section-cards');
  if (deck.cards.length > 0) return { parts, held, foot: lines(deck.cards.map(stack), y) };

  const empty = emptyDeckOf(scene, { left, right, top: y }, 'civilization-empty');
  parts.push(...empty.parts);
  return { parts, held, foot: empty.bottom };
}
