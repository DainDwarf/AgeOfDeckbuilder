import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import {
  addedTo,
  bought,
  type Campaign,
  priceOf,
  removedFrom,
  unaffordableIn,
} from '../rules/campaign';
import { NO_REFUSAL } from '../rules/state';
import { type BoughtOn, boughtFlourishes } from './bought-flourish';
import { standBrowse } from './browse';
import { CARD_RISE, createCardFace, createFootBubble } from './card-face';
import { createChromeButton, createChromePanel, PANEL_RIMS, standChromePanel } from './chrome';
import { CLOSE_STYLE } from './city-panel';
import { CLOSE } from './city-panel-layout';
import { createPile, PILE_SPAN, type Pile } from './civilization-pile';
import {
  type CollectionStack,
  countsOf,
  type DeckRows,
  deckRowsOf,
  heldIn,
  SCROLLBAR_ROOM,
  stacksOf,
  standingIn,
} from './collection-layout';
import {
  type Cell,
  keptIn,
  type LaidStack,
  type LinePrice,
  linesOf,
  priceButtonOf,
  type Reading,
  spanOf,
  stackOf,
} from './collection-stack';
import { offerEntries } from './debug-console';
import {
  type CivilizationReading,
  createCivilizationPanel,
  createDeckPanel,
  type DeckReading,
} from './deck-panel';
import {
  addText,
  type Box,
  holdDesignSpace,
  onResize,
  ownBoxOf,
  screenSize,
  stratumOf,
  UI_FONT,
} from './design-space';
import { faintRule } from './drawn-lines';
import { cardFaceAtStart, UNSIGNED } from './face';
import { onScrollKeys, onWheel } from './keys';
import { css, LOOK } from './look';
import { backLeavesForMainMenu } from './main-menu';
import { createMarble } from './marble';
import { MARBLE_REPEAT } from './marble-picture';
import { resetMenu } from './menu-scene';
import { groundBox, groundLayer, ROOM, wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import {
  createCarrier,
  createPanel,
  type Held,
  type Landing,
  type Panel,
  type Surface,
} from './panel';
import { awayUnder, COVERED, onClick } from './pointer';
import { campaignHeld, keepCampaign } from './save-entry';
import { playInPlaceOfPress, type SoundEffectName } from './sounds';
import { type Laying, layingOf } from './stack';
import { cardName, civilizationName, text } from './text';
import {
  type CollectionThings,
  collectionTutorialShown,
  type DeckThings,
  deckTutorialShown,
  tutorIfUnseen,
} from './tutorial';
import { shownAbout } from './tutorial-layout';

/** How far a panel's paper stands inside its share of the room at its sides and foot, and under the navbar's foot. */
const PAPER_IN = 4;
const UNDER_NAVBAR = 6;

/** How tall a panel's head stands, the rule at its foot, and how far inside the paper the rule's ends stand. */
const HEAD = 49;
const RULE_IN = 5;

/** How far under the rule a panel's cards start, and how far inside its paper they stand at its sides and its foot. */
const UNDER_RULE = 2;
const CARDS_IN = 6;

/** How far a word or a button at an end of a head stands from its share's edge. */
const HEAD_END = 24;

const PILES_APART = 22;

/** How far inside the cards' room a row of the deck stands on each side. */
const ROWS_IN = 14;

const WORD_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '18px',
  fontStyle: 'bold',
  color: css(LOOK.charcoalInk),
};

/**
 * The mode the screen stands in, the civilization it shows where it shows one, and in the
 * civilization mode the rows its deck held as the mode opened, which stand until it is left.
 */
type Mode =
  | { readonly shows: 'collection' }
  | { readonly shows: 'deck editing'; readonly civilization: string }
  | { readonly shows: 'civilization'; readonly civilization: string; readonly stood: DeckRows };

type ModeOf<Shows extends Mode['shows']> = Extract<Mode, { readonly shows: Shows }>;

/** How wide the right panel's share of the room stands in a mode, and how many stacks a line of its stacks holds. */
function shapeOf(shows: Mode['shows']): { readonly right: number; readonly across: number } {
  switch (shows) {
    case 'collection':
      return { right: 188, across: 7 };
    case 'deck editing':
      return { right: 400, across: 5 };
    case 'civilization':
      return { right: ROOM.width, across: 8 };
  }
}

/** The sound a deck's change is heard as. */
type DeckChange = Extract<SoundEffectName, 'card-added' | 'card-removed'>;

/** What the collection screen's pieces are laid with, the surface its panels stand on, and what its presses run. */
type Screen = Laying &
  Surface & {
    /** The mode opened, every panel at its top. */
    readonly open: (mode: Mode) => void;
    /**
     * The deck changed by `move`, heard as that change in place of the press that makes it, the
     * campaign kept and the mode standing as it now reads, its panels where they stood.
     */
    readonly edit: (move: (held: Campaign) => Campaign, heard: DeckChange) => void;
    /**
     * The campaign moved by a buy as `edit` moves it, heard as a copy bought alone in place of the
     * press, the copy shown on its stack and the navbar ticking down.
     */
    readonly buy: (move: (held: Campaign) => Campaign, on: BoughtOn) => void;
    /** The browse of the campaign's civilization of that name raised. */
    readonly browse: (civilization: string) => void;
  };

/** What a mode shows and hides as it opens and is left. */
type Showing = { show(on: boolean): void };

/** A mode's view as it stands: what of it shows, its panels in order, and how it stands again at an edit. */
type View = {
  readonly parts: readonly Showing[];
  readonly panels: readonly Panel[];
  /** Stood again as the campaign reads, every panel where it stood. */
  lay(campaign: Campaign): void;
};

/** A mode's view, made the first time the mode opens and kept while the screen stands, keeping the mode it was last opened in. */
type ModeView<Shows extends Mode['shows']> = View & {
  /** Stood as the mode opens, every panel at its top. */
  open(campaign: Campaign, mode: ModeOf<Shows>): void;
};

/** A head shown and hidden whole. */
function showingOf(head: Phaser.GameObjects.Container): Showing {
  return {
    show(on) {
      head.setVisible(on);
    },
  };
}

/**
 * Where a panel stands on its share of the room: the share, its paper, the middle of its head, and
 * the room its cards stand in, where it is cut and scrolls.
 */
type Place = {
  readonly share: Box;
  readonly paper: Box;
  readonly head: number;
  readonly cards: Box;
};

/** The place of a panel whose share of the room starts at `x` and stands `width` wide. */
function placeOn(x: number, width: number): Place {
  const top = ROOM.y + UNDER_NAVBAR;
  const paper = {
    x: x + PAPER_IN,
    y: top,
    width: width - 2 * PAPER_IN,
    height: ROOM.y + ROOM.height - PAPER_IN - top,
  };
  const cardsTop = paper.y + HEAD + UNDER_RULE;
  return {
    share: { ...ROOM, x, width },
    paper,
    head: paper.y + HEAD / 2,
    cards: {
      x: paper.x + CARDS_IN,
      y: cardsTop,
      width: paper.width - 2 * CARDS_IN,
      height: paper.y + paper.height - CARDS_IN - cardsTop,
    },
  };
}

/** A panel's paper, and the faint rule under its head. */
type Paper = {
  readonly paper: Phaser.GameObjects.NineSlice;
  readonly rule: Phaser.GameObjects.Rectangle;
};

/** The panel's paper on its place, and the faint rule under its head, named from the panel's name. */
function paperOf(scene: Phaser.Scene, { paper }: Place, name: string): Paper {
  return {
    paper: standChromePanel(createChromePanel(scene, PANEL_RIMS.strip), paper).setName(
      `${name}-paper`,
    ),
    rule: faintRule(
      scene,
      paper.x + RULE_IN,
      paper.y + HEAD - 1,
      paper.width - 2 * RULE_IN,
    ).setName(`${name}-rule`),
  };
}

/** The paper and its rule laid again on another place. */
function standPaper({ paper, rule }: Paper, { paper: box }: Place): void {
  standChromePanel(paper, box);
  rule.setX(box.x + RULE_IN).setSize(box.width - 2 * RULE_IN, 1);
}

/** A panel cut at its place's cards, holding the containers handed, which what it shows joins, the last over the others. */
function panelOn(
  screen: Screen,
  { cards }: Place,
  name: string,
  holders: readonly Phaser.GameObjects.Container[],
): Panel {
  return createPanel(screen, { name, frame: cards, parts: holders, held: [], foot: cards.y });
}

/** Where a card carried onto a place's side of the room lands, its dashed edge inside its cards, clear of its scrollbar. */
function landingOn({ share, cards }: Place): Landing {
  return { lands: share, edge: { ...cards, width: cards.width - SCROLLBAR_ROOM } };
}

/**
 * A button of a panel's head, as city mode's Close in the bright silver: one end of it at `x`, the
 * button reaching `to` the left or the right of it, its middle at `y`, reacting to a left click.
 */
function modeButtonOf(
  scene: Phaser.Scene,
  label: string,
  { x, y, to }: { x: number; y: number; to: 'left' | 'right' },
  name: string,
  press: () => void,
): Phaser.GameObjects.GameObject[] {
  const words = addText(scene, 0, y, label, CLOSE_STYLE).setOrigin(0.5).setName(`${name}-label`);
  const width = ownBoxOf(words).width + 2 * CLOSE.room;
  const left = to === 'left' ? x - width : x;
  const { face } = createChromeButton(
    scene,
    'silver',
    { x: left, y: y - CLOSE.height / 2, width, height: CLOSE.height },
    name,
  );
  words.setX(left + width / 2);
  onClick(face, press);
  return [face, words];
}

/** A word of a panel's head, its middle at `x` and on the head's middle. */
function wordOf(
  scene: Phaser.Scene,
  label: string,
  x: number,
  { head }: Place,
): Phaser.GameObjects.Text {
  return addText(scene, x, head, label, WORD_STYLE).setOrigin(0.5);
}

/** The places of a mode's two panels side by side, the right one's share `right` wide. */
function sidesOf(right: number): { readonly left: Place; readonly right: Place } {
  const divide = ROOM.x + ROOM.width - right;
  return { left: placeOn(ROOM.x, divide - ROOM.x), right: placeOn(divide, right) };
}

/** What a stack of the collection reacts to a left click with, and where a press held on it lands. */
type StackMoves = {
  readonly pressOf: (stack: CollectionStack) => (() => void) | undefined;
  readonly landing: Landing;
};

/**
 * The collection's side of the screen, which the collection mode and the deck editing mode share: its
 * paper and its word over its panel of stacks.
 */
type CollectionSide = Showing & {
  readonly panel: Panel;
  /** Its paper as it stands. */
  paper(): Box;
  /** The price of its first card, as far as the screen shows it. */
  firstPrice(): Box | undefined;
  /** Stood on the place, its stacks `across` to a line from the next lay. */
  stand(place: Place, across: number): void;
  /**
   * The campaign's collection as stacks, a full line centred in the panel, each reading what
   * `readingOf` says and moving where `moves` are handed, its price a button.
   */
  lay(
    campaign: Campaign,
    readingOf: (stack: CollectionStack) => Reading,
    moves: StackMoves | undefined,
  ): void;
};

/** The collection's side, made on the place handed by the first mode to show it, stood on it by each. */
type SideOn = (place: Place, across: number) => CollectionSide;

/** The collection's side on the place, `across` stacks to a line, in the container handed; a stack is made as its card first enters. */
function collectionSideOf(
  screen: Screen,
  root: Phaser.GameObjects.Container,
  first: { readonly place: Place; readonly across: number },
): CollectionSide {
  const { scene, catalogue } = screen;
  const { share } = first.place;
  const paper = paperOf(scene, first.place, 'collection-panel');
  const word = wordOf(scene, text('collection.collection'), share.x + share.width / 2, first.place);
  root.add([paper.paper, paper.rule, word]);
  const holder = scene.add.container(0, 0);
  const lights = scene.add.container(0, 0);
  const panel = panelOn(screen, first.place, 'collection-panel', [holder, lights]);
  const stacks = keptIn<{
    readonly root: Phaser.GameObjects.Container;
    readonly stack: LaidStack;
    readonly price: LinePrice;
  }>(holder);
  let at = first;
  /** The price of the first card as the last lay laid it, and nothing before the first lay. */
  let firstPrice: LinePrice | undefined;

  return {
    panel,
    paper: () => at.place.paper,
    firstPrice() {
      if (firstPrice === undefined) return undefined;
      const { box } = firstPrice.held();
      return shownAbout(
        [{ ...box, x: box.x + panel.across, y: box.y - panel.offset }],
        screenSize(),
      );
    },
    stand(place, across) {
      if (place === at.place && across === at.across) return;
      at = { place, across };
      standPaper(paper, place);
      word.setX(place.share.x + place.share.width / 2);
    },
    lay(campaign, readingOf, moves) {
      const standing = stacksOf(catalogue, campaign.collection, cardName);
      const buyOf = (stack: LaidStack): ((price: LinePrice) => void) | undefined =>
        unaffordableIn(catalogue, campaign, stack.id)
          ? undefined
          : (price) => {
              screen.buy((held) => bought(catalogue, held, stack.id), { stack, price, lights });
            };
      const laid = stacks(
        standing.map(({ id }) => id),
        (place) => {
          const { id, copies } = standing[place];
          const stack = stackOf(screen, {
            id,
            name: 'collection',
            copies,
            city: undefined,
            reading: readingOf(standing[place]),
          });
          const price = priceButtonOf(scene, stack, {
            name: `collection-card-${id}`,
            price: priceOf(catalogue, campaign, id),
            buy: buyOf(stack),
          });
          return { root: stack.root, stack, price };
        },
      );
      firstPrice = laid.at(0)?.price;
      const cells = standing.map(
        (shown, place): Cell =>
          ({ left, top }) => {
            const { stack, price } = laid[place];
            const { id, copies } = shown;
            stack.stand(left, top);
            stack.read({ copies, city: undefined, reading: readingOf(shown) });
            price.read(priceOf(catalogue, campaign, id), buyOf(stack));
            const face = stack.face();
            const { box } = face;
            const held: Held =
              moves === undefined
                ? face
                : {
                    ...face,
                    press: moves.pressOf(shown),
                    carry: {
                      copy: () =>
                        createCardFace(scene, cardFaceAtStart(catalogue, id, undefined), NO_REFUSAL)
                          .root.setPosition(box.x + box.width / 2, box.y + box.height)
                          .setName('carried-card'),
                      ...moves.landing,
                    },
                  };
            return { held: [held, price.held()], bottom: top + stack.bottom };
          },
      );
      const { cards } = at.place;
      const { held, foot } = linesOf(cells, {
        left: cards.x + (cards.width - spanOf(at.across)) / 2,
        top: cards.y,
        across: at.across,
      });
      panel.place(cards, 0, foot, held);
    },
    show(on) {
      paper.paper.setVisible(on);
      paper.rule.setVisible(on);
      word.setVisible(on);
      panel.show(on);
    },
  };
}

/**
 * The collection mode, on the collection's side: the civilizations on the right under their word, top
 * down under the room a card's rising parts take, each its pile at rest in the middle of the room the
 * scrollbar leaves; a press on a pile opens its civilization, a right click raises its browse.
 */
function collectionViewOf(
  screen: Screen,
  root: Phaser.GameObjects.Container,
  sideOn: SideOn,
  campaign: Campaign,
): ModeView<'collection'> & { readonly things: CollectionThings } {
  const { scene } = screen;
  const { right, across } = shapeOf('collection');
  const sides = sidesOf(right);
  const side = sideOn(sides.left, across);
  const { share, cards } = sides.right;
  const paper = paperOf(scene, sides.right, 'civilizations-panel');
  const head = scene.add
    .container(0, 0, [
      paper.paper,
      paper.rule,
      wordOf(scene, text('collection.civilizations'), share.x + share.width / 2, sides.right),
    ])
    .setName('collection-mode');
  root.add(head);

  const holder = scene.add.container(0, 0);
  const left = cards.x + (cards.width - SCROLLBAR_ROOM - PILE_SPAN) / 2;
  const piles: { readonly id: string; readonly pile: Pile }[] = [];
  let pileTop = cards.y + CARD_RISE;
  for (const [id, owned] of Object.entries(campaign.civilizations)) {
    const name = `collection-civilization-${id}`;
    const pile = createPile(
      scene,
      id,
      owned,
      { left, top: pileTop, stands: 'at rest' },
      name,
      () => {
        screen.browse(id);
      },
    );
    holder.add(scene.add.container(0, 0, [...pile.parts]).setName(name));
    piles.push({ id, pile });
    pileTop = pile.bottom + PILES_APART;
  }
  const panel = panelOn(screen, sides.right, 'civilizations-panel', [holder]);

  const lay = (now: Campaign): void => {
    side.lay(
      now,
      ({ copies }) => ({ reads: text('collection.copies', { copies }), dimmed: false }),
      undefined,
    );
    let foot = cards.y;
    const held = piles.map(({ id, pile }): Held => {
      pile.read(now.civilizations[id]);
      foot = pile.bottom;
      return {
        box: pile.box,
        liesUnder: pile.liesUnder,
        reactions: pile.reactions,
        press: () => {
          screen.open({ shows: 'deck editing', civilization: id });
        },
      };
    });
    panel.place(cards, 0, foot, held);
  };

  return {
    parts: [side, showingOf(head), panel],
    panels: [side.panel, panel],
    open(now) {
      side.stand(sides.left, across);
      lay(now);
      side.panel.toTop();
      panel.toTop();
    },
    lay,
    things: {
      collection: side.paper,
      firstPrice: side.firstPrice,
      civilizations: () => sides.right.paper,
    },
  };
}

/**
 * The deck editing mode, on the collection's side: the civilization being edited beside it, a mode
 * button at each panel's head at its end nearest the other, and the civilization's name at its other end.
 */
function deckEditingViewOf(
  screen: Screen,
  root: Phaser.GameObjects.Container,
  sideOn: SideOn,
  first: ModeOf<'deck editing'>,
  campaign: Campaign,
): ModeView<'deck editing'> & { readonly things: DeckThings } {
  const { scene, catalogue } = screen;
  const { right, across } = shapeOf('deck editing');
  const sides = sidesOf(right);
  const side = sideOn(sides.left, across);
  let mode = first;
  const paper = paperOf(scene, sides.right, 'civilization-panel');
  const back = modeButtonOf(
    scene,
    text('collection.to-collection'),
    { x: sides.left.share.x + sides.left.share.width - HEAD_END, y: sides.left.head, to: 'left' },
    'collection-to-collection',
    () => {
      screen.open({ shows: 'collection' });
    },
  );
  const onward = modeButtonOf(
    scene,
    text('collection.to-civilization'),
    { x: sides.right.share.x + HEAD_END, y: sides.right.head, to: 'right' },
    'collection-to-civilization',
    () => {
      const { civilization } = mode;
      screen.open({
        shows: 'civilization',
        civilization,
        stood: deckRowsOf(catalogue, campaignHeld(), civilization, cardName),
      });
    },
  );
  const name = addText(
    scene,
    sides.right.share.x + sides.right.share.width - HEAD_END,
    sides.right.head,
    civilizationName(mode.civilization),
    WORD_STYLE,
  )
    .setOrigin(1, 0.5)
    .setName('deck-civilization');
  const head = scene.add
    .container(0, 0, [paper.paper, paper.rule, ...back, ...onward, name])
    .setName('deck-editing-mode');
  root.add(head);

  const { cards } = sides.right;
  const readingOf = (now: Campaign): DeckReading => {
    const { civilization } = mode;
    const owned = now.civilizations[civilization];
    return {
      city: owned.city,
      deck: deckRowsOf(catalogue, now, civilization, cardName),
      counts: countsOf(owned),
      remove: (card) => {
        screen.edit((held) => removedFrom(catalogue, held, civilization, card), 'card-removed');
      },
      landing: landingOn(sides.left),
    };
  };
  const holder = scene.add.container(0, 0);
  const deckPanel = createDeckPanel(
    screen,
    holder,
    { left: cards.x + ROWS_IN, right: cards.x + cards.width - ROWS_IN, top: cards.y },
    readingOf(campaign),
  );
  const panel = panelOn(screen, sides.right, 'civilization-panel', [holder]);

  const lay = (now: Campaign): void => {
    const { civilization } = mode;
    const reading = readingOf(now);
    const { deck } = reading;
    side.lay(
      now,
      ({ id, copies }) => {
        const held = heldIn(deck, id);
        return { reads: text('collection.in-deck', { held, copies }), dimmed: held === copies };
      },
      {
        pressOf: ({ id, copies }) =>
          heldIn(deck, id) < copies
            ? () => {
                screen.edit((held) => addedTo(catalogue, held, civilization, id), 'card-added');
              }
            : undefined,
        landing: landingOn(sides.right),
      },
    );
    name.setText(civilizationName(civilization));
    const { held, foot } = deckPanel.read(reading);
    panel.place(cards, 0, foot, held);
  };

  return {
    parts: [side, showingOf(head), panel],
    panels: [side.panel, panel],
    open(now, opened) {
      mode = opened;
      side.stand(sides.left, across);
      lay(now);
      side.panel.toTop();
      panel.toTop();
    },
    lay,
    things: {
      civilization: () => sides.right.paper,
      collection: side.paper,
    },
  };
}

/** The civilization mode: the civilization alone, its deck's rows standing where the mode opened them. */
function civilizationViewOf(
  screen: Screen,
  root: Phaser.GameObjects.Container,
  first: ModeOf<'civilization'>,
  campaign: Campaign,
): ModeView<'civilization'> {
  const { scene, catalogue } = screen;
  const { right, across } = shapeOf('civilization');
  const place = placeOn(ROOM.x, right);
  const { share, cards } = place;
  let mode = first;
  const titleOf = (): string =>
    text('collection.civilization-title', { civilization: civilizationName(mode.civilization) });
  const title = wordOf(scene, titleOf(), share.x + share.width / 2, place).setName(
    'civilization-title',
  );
  const back = modeButtonOf(
    scene,
    text('collection.to-collection'),
    { x: share.x + HEAD_END, y: place.head, to: 'right' },
    'collection-to-deck-editing',
    () => {
      screen.open({ shows: 'deck editing', civilization: mode.civilization });
    },
  );
  const paper = paperOf(scene, place, 'civilization-mode-panel');
  const head = scene.add
    .container(0, 0, [paper.paper, paper.rule, title, ...back])
    .setName('civilization-mode');
  root.add(head);

  const readingOf = (now: Campaign): CivilizationReading => {
    const { civilization, stood } = mode;
    const owned = now.civilizations[civilization];
    return {
      city: owned.city,
      deck: standingIn(stood, deckRowsOf(catalogue, now, civilization, cardName)),
      counts: countsOf(owned),
      campaign: now,
      moves: {
        remove: (card) => {
          screen.edit((held) => removedFrom(catalogue, held, civilization, card), 'card-removed');
        },
        add: (card) => {
          screen.edit((held) => addedTo(catalogue, held, civilization, card), 'card-added');
        },
        buy: (card, priced) => {
          screen.buy(
            (held) => addedTo(catalogue, bought(catalogue, held, card), civilization, card),
            { ...priced, lights },
          );
        },
      },
    };
  };
  const holder = scene.add.container(0, 0);
  const lights = scene.add.container(0, 0);
  const civilizationPanel = createCivilizationPanel(
    screen,
    holder,
    { left: cards.x + (cards.width - spanOf(across)) / 2, top: cards.y, across },
    readingOf(campaign),
  );
  const panel = panelOn(screen, place, 'civilization-mode-panel', [holder, lights]);

  const lay = (now: Campaign): void => {
    title.setText(titleOf());
    const { held, foot } = civilizationPanel.read(readingOf(now));
    panel.place(cards, 0, foot, held);
  };

  return {
    parts: [showingOf(head), panel],
    panels: [panel],
    open(now, opened) {
      mode = opened;
      lay(now);
      panel.toTop();
    },
    lay,
  };
}

/**
 * The collection screen: the collection on the left and the civilizations on the right, each panel
 * under its word, or in the deck editing mode the collection beside the civilization being edited,
 * or in the civilization mode that civilization alone.
 */
export class CollectionScreen extends Phaser.Scene {
  constructor() {
    super('collection');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const { content, bubbles, tooltip, readInfluence, tickInfluence } = wearNavbar(
      this,
      'collection',
    );
    backLeavesForMainMenu(this);
    const marble = createMarble(this, MARBLE_REPEAT.collection, 'collection');
    groundLayer(this).add([...marble.pieces]);
    onResize(this, () => {
      marble.lay(groundBox(this.game));
    });
    const away = awayUnder(this);
    /** Whether either scrim stands over the screen, or a change of screen covers it. */
    let covered = false;
    const overlay = overlayOf(this);
    const {
      large,
      open: browse,
      tutor,
    } = standBrowse(overlay, CATALOGUE, (up) => {
      covered = away('overlay', up);
    });
    resetMenu(this, (under) => {
      covered = away('menu', under);
      if (under) overlay.input.emit(COVERED);
    });
    offerEntries(this, { seed: undefined, veiled: undefined, unit: undefined });
    /** The mode standing, and nothing before the first opens. */
    let shown: View | undefined;
    const laying = layingOf(this, CATALOGUE, UNSIGNED, {
      on: bubbles,
      smallOn: bubbles,
      footBubble: createFootBubble(tooltip),
      large,
      rising: () => {
        for (const panel of shown?.panels ?? []) panel.holdStill();
      },
    });
    const { inspecting } = laying;
    const root = this.add.container(0, 0).setName('collection');
    content.add(root);
    const panels = stratumOf(content, this.cameras.main);
    const carrier = createCarrier(this, panels);
    const flourishes = boughtFlourishes(this, panels, () => {
      shown?.lay(campaignHeld());
    });

    onScrollKeys(this, (way, delta) => {
      if (covered) return;
      for (const panel of shown?.panels ?? []) if (panel.pointed) panel.pan(way, delta);
    });
    onWheel(this, (by, over) => {
      for (const panel of shown?.panels ?? []) if (panel.under(over)) panel.wheel(by);
    });

    let side: CollectionSide | undefined;
    let deckEditingView: ReturnType<typeof deckEditingViewOf> | undefined;
    let civilizationView: ModeView<'civilization'> | undefined;
    const sideOn: SideOn = (place, across) => {
      side ??= collectionSideOf(screen, root, { place, across });
      return side;
    };
    /** The mode's view, made the first time it opens, opened in the mode. */
    const openedIn = (mode: Mode, campaign: Campaign): View => {
      switch (mode.shows) {
        case 'collection':
          collectionView.open(campaign, mode);
          return collectionView;
        case 'deck editing':
          deckEditingView ??= deckEditingViewOf(screen, root, sideOn, mode, campaign);
          deckEditingView.open(campaign, mode);
          return deckEditingView;
        case 'civilization':
          civilizationView ??= civilizationViewOf(screen, root, mode, campaign);
          civilizationView.open(campaign, mode);
          return civilizationView;
      }
    };

    /** The campaign moved and kept, and the mode standing as it now reads, its panels where they stood. */
    const moved = (move: (held: Campaign) => Campaign): void => {
      keepCampaign(move(campaignHeld()));
      inspecting.small.down();
      shown?.lay(campaignHeld());
    };
    const screen: Screen = {
      ...laying,
      on: panels,
      follow: () => {
        inspecting.small.follow();
        tooltip.follow();
      },
      carrier,
      open: (mode) => {
        inspecting.small.down();
        carrier.down();
        flourishes.end();
        readInfluence();
        const leaving = shown?.parts ?? [];
        const coming = openedIn(mode, campaignHeld());
        for (const part of leaving) if (!coming.parts.includes(part)) part.show(false);
        shown = coming;
        for (const part of coming.parts) if (!leaving.includes(part)) part.show(true);
        if (mode.shows === 'deck editing' && deckEditingView !== undefined) {
          const { things } = deckEditingView;
          tutorIfUnseen(tutor, 'deck', () => deckTutorialShown(things));
        }
      },
      edit: (move, heard) => {
        moved(move);
        playInPlaceOfPress(this.game, heard);
      },
      buy: (move, on) => {
        on.price.wait(true);
        moved(move);
        playInPlaceOfPress(this.game, 'copy-bought');
        flourishes.play(on);
        tickInfluence();
      },
      browse: (civilization) => {
        browse(campaignHeld(), civilization);
      },
    };

    const collectionView = collectionViewOf(screen, root, sideOn, campaignHeld());
    screen.open({ shows: 'collection' });
    tutorIfUnseen(tutor, 'collection', () => collectionTutorialShown(collectionView.things));
  }
}
