import type Phaser from 'phaser';
import {
  type Campaign,
  type CampaignCivilization,
  priceOf,
  unaffordableIn,
} from '../rules/campaign';
import { type CardId, NO_REFUSAL } from '../rules/state';
import { createLitPanel, LIT_PANEL_CORNER } from './answer-plate';
import { CARD_HEIGHT, CARD_RADIUS, createCardFace } from './card-face';
import { CARD_WIDTH } from './card-frames';
import { type CollectionStack, copiesIn, type DeckRows, stacksOf } from './collection-layout';
import {
  type Cell,
  type InLine,
  keptIn,
  type LineButton,
  type LinePrice,
  type LineSign,
  linesOf,
  type PricedStack,
  priceButtonOf,
  type Reading,
  signButtonOf,
  spanOf,
  stackOf,
} from './collection-stack';
import { addText, type Box, ownBoxOf, UI_FONT } from './design-space';
import { dashedBox } from './drawn-lines';
import { cardFaceAtStart, type Face, kindLabel } from './face';
import { glyphOf } from './glyphs';
import { css, darkeningOf, LOOK } from './look';
import type { Filled, Held, Landing } from './panel';
import { type Inspecting, type Laying, type Reactions, reactionsAround } from './stack';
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

/** What a civilization counts: its cards, and its settle cards with the city section's card among them. */
type Counts = { readonly cards: number; readonly settle: number };

/** What a panel laid once stands as it now reads: the things in it that react, and where its last line ends. */
type Stands = Omit<Filled, 'parts'>;

/**
 * What a row reacts to: the pointer on it lights it where it lights, the right click shows its card
 * large as it now reads, and it raises nothing small.
 */
function rowReactionsOf(
  face: () => Face,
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
      large.show(face());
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
 * kind, and what is handed `beside` them, from its left.
 */
function rowOf(
  scene: Phaser.Scene,
  face: Face,
  { x, y, width }: Box,
  name: string,
  beside: readonly Phaser.GameObjects.GameObject[],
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
  return {
    root: scene.add
      .container(x, y, [plate.panel, plate.veil, ...costs, named, kind, ...beside])
      .setName(name)
      .setData('card', face.id),
    veil: plate.veil,
  };
}

/** A row of the deck as `rowOf` lays it, reading the copies the section holds at its right end. */
function countedRowOf(
  scene: Phaser.Scene,
  face: Face,
  copies: number,
  box: Box,
  name: string,
): Row & { readonly copies: Phaser.GameObjects.Text } {
  const counted = addText(
    scene,
    box.width - ROW_PAD,
    ROW_HEIGHT / 2,
    text('collection.row-copies', { copies }),
    NAME_STYLE,
  )
    .setOrigin(1, 0.5)
    .setAlpha(LOOK.deckRowFaint)
    .setName(`${name}-copies`);
  return { ...rowOf(scene, face, box, name, [counted]), copies: counted };
}

/** A section's word and the count of its cards, its word from the left handed, the count unplaced sideways. */
type Section = {
  readonly label: Phaser.GameObjects.Text;
  readonly count: Phaser.GameObjects.Text;
  /** How tall the line of the word and the count stands. */
  readonly height: number;
  /** The word and the count on a line from that top. */
  stand(top: number): void;
  /** The count reading that many cards. */
  read(cards: number): void;
};

function sectionOf(
  scene: Phaser.Scene,
  word: TextKey,
  cards: number,
  left: number,
  name: string,
): Section {
  const counting = (held: number): string => text('collection.cards', { cards: held });
  const label = addText(scene, left, 0, text(word).toUpperCase(), SECTION_STYLE).setName(name);
  const count = addText(scene, 0, 0, counting(cards), COUNT_STYLE).setName(`${name}-count`);
  return {
    label,
    count,
    height: Math.max(label.height, count.height),
    stand(top) {
      if (label.y === top) return;
      label.setY(top);
      count.setY(top);
    },
    read(held) {
      count.setText(counting(held));
    },
  };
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

/** A panel's dashed box saying the deck holds no card, between the left and the right handed. */
type EmptyDeck = {
  /** Shown from the top handed, made in its panel the first time it stands: where it ends. */
  stand(top: number): number;
  hide(): void;
};

function emptyDeckIn(
  scene: Phaser.Scene,
  holder: Phaser.GameObjects.Container,
  { left, right }: { readonly left: number; readonly right: number },
  name: string,
): EmptyDeck {
  let made: { readonly root: Phaser.GameObjects.Container; readonly height: number } | undefined;
  const make = (): { readonly root: Phaser.GameObjects.Container; readonly height: number } => {
    const empty = addText(
      scene,
      left + 1 + EMPTY_PAD,
      1 + EMPTY_PAD,
      text('collection.empty-deck'),
      COUNT_STYLE,
    ).setName(name);
    const height = empty.y + empty.height + EMPTY_PAD + 1;
    const edge = dashedBox(
      scene,
      { x: left, y: 0, width: right - left, height },
      1,
      LOOK.emptyEdge,
    );
    const root = scene.add.container(0, 0, [edge, empty]);
    holder.add(root);
    return { root, height };
  };
  return {
    stand(top) {
      made ??= make();
      if (!made.root.visible) made.root.setVisible(true);
      if (made.root.y !== top) made.root.setY(top);
      return top + made.height;
    },
    hide() {
      if (made?.root.visible === true) made.root.setVisible(false);
    },
  };
}

/** What the civilization's panel of the deck editing mode reads. */
export type DeckReading = {
  readonly city: CampaignCivilization['city'];
  readonly deck: DeckRows;
  readonly counts: Counts;
  /** What a press on a row of the deck runs on its card. */
  readonly remove: (card: CardId) => void;
  /** Where a row carried off the panel lands. */
  readonly landing: Landing;
};

/** The civilization's panel of the deck editing mode, laid once: it stands as it reads whenever it is read. */
export type DeckPanel = { read(of: DeckReading): Stands };

/**
 * The civilization's panel of the deck editing mode in the container handed, between the left and the
 * right from the top, made reading as `first` reads: its settle section, the city section's card at
 * its head in a pale edge, then its deck, or the sentence that says it holds no card.
 */
export function createDeckPanel(
  { scene, catalogue, inspecting }: Laying,
  holder: Phaser.GameObjects.Container,
  { left, right, top }: { readonly left: number; readonly right: number; readonly top: number },
  first: DeckReading,
): DeckPanel {
  const width = right - left;
  let { city } = first;
  const faceOf = (card: CardId): Face => cardFaceAtStart(catalogue, card, city.building);

  const section = (word: TextKey, cards: number, name: string): Section => {
    const made = sectionOf(scene, word, cards, left, name);
    made.count.setOrigin(1, 0).setX(right);
    holder.add([made.label, made.count]);
    return made;
  };
  const settle = section('collection.settle', first.counts.settle, 'deck-section-settle');
  settle.stand(top + SECTION_TOP);
  const cityTop = top + SECTION_TOP + settle.height + UNDER_SECTION + CITY_MARGIN;
  const cityBox = { x: left, y: cityTop, width, height: ROW_HEIGHT };
  holder.add(cityEdgeOf(scene, cityBox, LIT_PANEL_CORNER));
  const cityRows = keptIn<Row & { readonly reactions: Reactions }>(holder);
  const rows = keptIn<Row & { readonly copies: Phaser.GameObjects.Text; reactions: Reactions }>(
    holder,
  );
  const cards = section('collection.deck', first.counts.cards, 'deck-section-cards');
  const empty = emptyDeckIn(scene, holder, { left, right }, 'deck-empty');

  return {
    read(of) {
      ({ city } = of);
      const { deck, counts, remove, landing } = of;
      const held: Held[] = [];
      settle.read(counts.settle);
      const cityCard = city.card.id;
      const [cityRow] = cityRows([cityCard], () => {
        const row = rowOf(scene, faceOf(cityCard), cityBox, 'deck-city', []);
        return { ...row, reactions: rowReactionsOf(() => faceOf(cityCard), undefined, inspecting) };
      });
      held.push({ box: cityBox, reactions: cityRow.reactions });

      const standing = [...deck.settle, ...deck.cards];
      const laid = rows(
        standing.map(({ id }) => id),
        (at) => {
          const { id, copies } = standing[at];
          const row = countedRowOf(
            scene,
            faceOf(id),
            copies,
            { x: left, y: 0, width, height: ROW_HEIGHT },
            `deck-row-${id}`,
          );
          return { ...row, reactions: rowReactionsOf(() => faceOf(id), row.veil, inspecting) };
        },
      );
      const standRows = (from: number, at: number, until: number): number => {
        let y = from;
        for (let place = at; place < until; place++) {
          if (place > at) y += ROWS_APART;
          const { id, copies } = standing[place];
          const row = laid[place];
          row.copies.setText(text('collection.row-copies', { copies }));
          if (row.root.y !== y) row.root.setY(y);
          const box = { x: left, y, width, height: ROW_HEIGHT };
          held.push({
            box,
            reactions: row.reactions,
            press: () => remove(id),
            carry: {
              copy: () => countedRowOf(scene, faceOf(id), copies, box, 'carried-card').root,
              ...landing,
            },
          });
          y += ROW_HEIGHT;
        }
        return y;
      };

      let y = cityTop + ROW_HEIGHT + CITY_MARGIN;
      if (deck.settle.length > 0) y = standRows(y + ROWS_APART, 0, deck.settle.length);
      cards.stand(y + DECK_GAP);
      cards.read(counts.cards);
      y += DECK_GAP + cards.height + UNDER_SECTION;
      if (deck.cards.length > 0) {
        empty.hide();
        return { held, foot: standRows(y, deck.settle.length, standing.length) };
      }
      return { held, foot: empty.stand(y) };
    },
  };
}

/** What the buttons under a stack of the civilization mode run on its card. */
export type CopyMoves = {
  readonly remove: (card: CardId) => void;
  readonly add: (card: CardId) => void;
  /** Buys a copy and adds it, through the price pressed under its stack. */
  readonly buy: (card: CardId, priced: PricedStack) => void;
};

/** What a stack of the civilization mode reads: the copies the deck holds, the copies owned, under the city section, on the campaign. */
type CopiesRead = {
  readonly held: number;
  readonly owned: number;
  readonly city: string;
  readonly campaign: Campaign;
  readonly moves: CopyMoves;
};

/** A stack of the civilization mode, laid once, reading again whatever it is handed. */
type CivilizationStack = {
  readonly root: Phaser.GameObjects.Container;
  /** Where it ends, in its own room. */
  readonly bottom: number;
  /** Its top left stood at that point. */
  stand(left: number, top: number): void;
  /** It reading as handed: the things of it that react, where it now stands. */
  read(of: CopiesRead): readonly Held[];
};

/**
 * A card of the civilization's deck as a stack of the civilization mode, reading its copies held over
 * the copies owned between its two buttons, the right one adding while a copy owned is free and
 * reading the card's price once none is.
 */
function civilizationStackOf(laying: Laying, id: CardId, first: CopiesRead): CivilizationStack {
  const { scene, catalogue } = laying;
  const name = `civilization-card-${id}`;
  const readingOf = ({ held, owned }: CopiesRead): Reading => ({
    reads: text('collection.held-of-owned', { held, copies: owned }),
    dimmed: held === 0,
  });
  const removing = ({ held, moves }: CopiesRead): (() => void) | undefined =>
    held > 0 ? () => moves.remove(id) : undefined;
  const stack = stackOf(laying, {
    id,
    name: 'civilization',
    copies: first.held,
    city: first.city,
    reading: readingOf(first),
  });
  stack.reading.setOrigin(0.5);
  const remove = signButtonOf(scene, stack, {
    name: `${name}-remove`,
    sign: text('collection.remove-copy'),
    end: 'left',
    press: removing(first),
  });
  let add: LineSign | undefined;
  let price: LinePrice | undefined;

  /** The right button as the copies read: shown, made the first time it is, and the other hidden. */
  const moreOf = (of: CopiesRead): LineButton => {
    const { held, owned, campaign, moves } = of;
    if (held < owned) {
      price?.show(false);
      const press = (): void => moves.add(id);
      if (add === undefined) {
        add = signButtonOf(scene, stack, {
          name: `${name}-add`,
          sign: text('collection.add-copy'),
          end: 'right',
          press,
        });
      } else {
        add.show(true);
        add.read(press);
      }
      return add;
    }
    add?.show(false);
    const cost = priceOf(catalogue, campaign, id);
    const buy = unaffordableIn(catalogue, campaign, id)
      ? undefined
      : (pressed: LinePrice) => moves.buy(id, { stack, price: pressed });
    if (price === undefined) price = priceButtonOf(scene, stack, { name, price: cost, buy });
    else {
      price.show(true);
      price.read(cost, buy);
    }
    return price;
  };

  return {
    root: stack.root,
    bottom: stack.bottom,
    stand: stack.stand,
    read(of) {
      stack.read({ copies: of.held, city: of.city, reading: readingOf(of) });
      remove.read(removing(of));
      const more = moreOf(of);
      const less = remove.box();
      const middle = (less.x + less.width + more.box().x) / 2;
      if (stack.reading.x !== middle) stack.reading.setX(middle);
      return [stack.face(), remove.held(), more.held()];
    },
  };
}

/** The city section's card as a face alone in its pale edge, laid once, reading whichever city it is handed. */
type CityCell = {
  readonly root: Phaser.GameObjects.Container;
  read(city: CampaignCivilization['city']): void;
  readonly cell: Cell;
};

function cityCellOf(
  { scene, catalogue, inspecting }: Laying,
  first: CampaignCivilization['city'],
): CityCell {
  const faceOf = ({ card, building }: CampaignCivilization['city']): Face =>
    cardFaceAtStart(catalogue, card.id, building);
  let city = first;
  let shown = faceOf(city);
  const box = { x: 0, y: 0, width: CARD_WIDTH, height: CARD_HEIGHT };
  const card = createCardFace(scene, shown, NO_REFUSAL);
  card.root.setPosition(CARD_WIDTH / 2, CARD_HEIGHT).setName('civilization-city');
  const root = scene.add.container(0, 0, [cityEdgeOf(scene, box), card.root]);
  const reactions = reactionsAround(card, inspecting, () => {
    inspecting.large.show(shown);
  });
  return {
    root,
    read(next) {
      if (next.card.id === city.card.id && next.building === city.building) return;
      city = next;
      shown = faceOf(city);
      card.read(shown, NO_REFUSAL);
    },
    cell: ({ left, top }): InLine => {
      if (root.x !== left || root.y !== top) root.setPosition(left, top);
      return {
        held: [{ box: { ...box, x: left, y: top }, liesUnder: card.cardAt, reactions }],
        bottom: top + box.height + CITY_EDGE_OFF + CITY_EDGE,
      };
    },
  };
}

/** What the civilization's panel of the civilization mode reads. */
export type CivilizationReading = {
  readonly city: CampaignCivilization['city'];
  /** The rows that stand, each reading the copies the deck now holds. */
  readonly deck: DeckRows;
  readonly counts: Counts;
  readonly campaign: Campaign;
  readonly moves: CopyMoves;
};

/** The civilization's panel of the civilization mode, laid once: it stands as it reads whenever it is read. */
export type CivilizationPanel = { read(of: CivilizationReading): Stands };

/**
 * The civilization's panel of the civilization mode in the container handed, `across` stacks wide
 * from the left and the top, made reading as `first` reads: each section under its word, its count
 * beside it, the city section's card a face alone at the settle section's head.
 */
export function createCivilizationPanel(
  laying: Laying,
  holder: Phaser.GameObjects.Container,
  { left, top, across }: { readonly left: number; readonly top: number; readonly across: number },
  first: CivilizationReading,
): CivilizationPanel {
  const { scene, catalogue } = laying;
  const right = left + spanOf(across);

  const section = (word: TextKey, cards: number, name: string): Section => {
    const made = sectionOf(scene, word, cards, left, name);
    const end = ownBoxOf(made.label);
    made.count.setX(end.x + end.width + COUNT_GAP - ownBoxOf(made.count).x);
    holder.add([made.label, made.count]);
    return made;
  };
  const settle = section('collection.settle', first.counts.settle, 'civilization-section-settle');
  settle.stand(top + SECTION_TOP);
  const city = cityCellOf(laying, first.city);
  holder.add(city.root);
  const stacks = keptIn<CivilizationStack>(holder);
  const cards = section('collection.deck', first.counts.cards, 'civilization-section-cards');
  const empty = emptyDeckIn(scene, holder, { left, right }, 'civilization-empty');

  return {
    read({ city: standing, deck, counts, campaign, moves }) {
      settle.read(counts.settle);
      city.read(standing);
      const owned = stacksOf(catalogue, campaign.collection, cardName);
      const copiesOf = (row: CollectionStack): CopiesRead => ({
        held: row.copies,
        owned: copiesIn(owned, row.id),
        city: standing.building,
        campaign,
        moves,
      });
      const rows = [...deck.settle, ...deck.cards];
      const laid = stacks(
        rows.map(({ id }) => id),
        (at) => civilizationStackOf(laying, rows[at].id, copiesOf(rows[at])),
      );
      const cellOf =
        (at: number): Cell =>
        ({ left: x, top: y }) => {
          const stack = laid[at];
          stack.stand(x, y);
          return { held: stack.read(copiesOf(rows[at])), bottom: y + stack.bottom };
        };
      const lines = (cells: readonly Cell[], from: number): Stands =>
        linesOf(cells, { left, top: from, across });

      const settled = lines(
        [city.cell, ...deck.settle.map((_, at) => cellOf(at))],
        top + SECTION_TOP + settle.height + UNDER_SECTION,
      );
      cards.stand(settled.foot + DECK_GAP);
      cards.read(counts.cards);
      const y = settled.foot + DECK_GAP + cards.height + UNDER_SECTION;
      if (deck.cards.length > 0) {
        empty.hide();
        const dealt = lines(
          deck.cards.map((_, at) => cellOf(deck.settle.length + at)),
          y,
        );
        return { held: [...settled.held, ...dealt.held], foot: dealt.foot };
      }
      return { held: settled.held, foot: empty.stand(y) };
    },
  };
}
