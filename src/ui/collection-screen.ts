import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import {
  addedTo,
  bought,
  type Campaign,
  type CampaignCivilization,
  priceOf,
  removedFrom,
  unaffordableIn,
} from '../rules/campaign';
import { type CardId, NO_REFUSAL } from '../rules/state';
import { standBrowse } from './browse';
import { CARD_RISE, createCardFace, createFootBubble } from './card-face';
import { createChromeButton, createChromePanel, PANEL_RIMS, standChromePanel } from './chrome';
import { CLOSE_STYLE } from './city-panel';
import { CLOSE } from './city-panel-layout';
import { createPile, PILE_SPAN } from './civilization-pile';
import {
  type CollectionStack,
  countsOf,
  type DeckRows,
  deckRowsOf,
  heldIn,
  SCROLLBAR_INSET,
  SCROLLBAR_ROOM,
  stacksOf,
  standingIn,
} from './collection-layout';
import {
  type Cell,
  linesOf,
  priceButtonOf,
  type Reading,
  spanOf,
  stackOf,
} from './collection-stack';
import { offerEntries } from './debug-console';
import { civilizationPanelOf, deckPanelOf } from './deck-panel';
import {
  addText,
  awayUnder,
  type Box,
  COVERED,
  faintRule,
  holdDesignSpace,
  onClick,
  ownBoxOf,
  stratumOf,
  UI_FONT,
} from './design-space';
import { cardFaceAtStart, UNSIGNED } from './face';
import { onScrollKeys, onWheel } from './keys';
import { css, LOOK } from './look';
import { backLeavesForMainMenu } from './main-menu';
import { resetMenu } from './menu-scene';
import { ROOM, wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import {
  createCarrier,
  createPanel,
  type Filled,
  type Held,
  type Landing,
  type Panel,
  type PanelOf,
  type Surface,
} from './panel';
import { campaignHeld, keepCampaign } from './save-entry';
import { type Laying, layingOf } from './stack';
import { cardName, civilizationName, text } from './text';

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
function shapeOf(mode: Mode): { readonly right: number; readonly across: number } {
  switch (mode.shows) {
    case 'collection':
      return { right: 188, across: 7 };
    case 'deck editing':
      return { right: 400, across: 5 };
    case 'civilization':
      return { right: ROOM.width, across: 8 };
  }
}

/** What a mode of the collection screen is laid with: what its pieces are laid with, and the surface its panels stand on. */
type Screen = Laying &
  Surface & {
    /** The screen laid in the mode, its panels at the offsets handed, in order, or at their tops. */
    readonly lay: (mode: Mode, offsets?: readonly number[]) => void;
    /** The campaign moved and kept, and the screen laid again in the mode, its panels where they stood. */
    readonly edit: (mode: Mode, move: (held: Campaign) => Campaign) => void;
    /** The browse of the campaign's civilization of that name raised. */
    readonly browse: (civilization: string) => void;
  };

/** A mode as it stands: its head, and its panels in order. */
type Laid = { readonly head: Phaser.GameObjects.Container; readonly panels: readonly Panel[] };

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

/** The panel's paper on its place, and the faint rule under its head, named from the panel's name. */
function paperOf(
  scene: Phaser.Scene,
  { paper }: Place,
  name: string,
): Phaser.GameObjects.GameObject[] {
  return [
    standChromePanel(createChromePanel(scene, PANEL_RIMS.strip), paper).setName(`${name}-paper`),
    faintRule(scene, paper.x + RULE_IN, paper.y + HEAD - 1, paper.width - 2 * RULE_IN).setName(
      `${name}-rule`,
    ),
  ];
}

/** A panel cut at its place's cards, its scrollbar standing where the screen's do. */
function panelOn(
  screen: Screen,
  { cards }: Place,
  of: Omit<PanelOf, 'frame' | 'scrollbarInset'>,
  offset: number | undefined,
): Panel {
  return createPanel(screen, { ...of, frame: cards, scrollbarInset: SCROLLBAR_INSET }, offset);
}

/** Where a card carried onto a place's side of the room lands, its dashed edge inside its cards, clear of its scrollbar. */
function landingOn({ share, cards }: Place): Landing {
  return { lands: share, edge: { ...cards, width: cards.width - SCROLLBAR_ROOM } };
}

/** What a stack of the collection reacts to a left click with, and where a press held on it lands. */
type StackMoves = {
  readonly pressOf: (stack: CollectionStack) => (() => void) | undefined;
  readonly landing: Landing;
};

/**
 * The campaign's collection as stacks in the cards' room handed, `across` to a line, a full line
 * centred in it, each reading what `readingOf` says and moving where `moves` are handed, its price a
 * button; an affordable price runs `buy`.
 */
function collectionOf(
  laying: Laying,
  campaign: Campaign,
  { cards, across }: { cards: Box; across: number },
  readingOf: (stack: CollectionStack) => Reading,
  moves: StackMoves | undefined,
  buy: (card: CardId) => void,
): Filled {
  const { scene, catalogue } = laying;
  const stacks = stacksOf(catalogue, campaign.collection, cardName);
  const cells = stacks.map(
    (stack): Cell =>
      ({ left, top }) => {
        const { id } = stack;
        const laid = stackOf(laying, {
          stack,
          city: undefined,
          left,
          top,
          name: 'collection',
          reading: readingOf(stack),
        });
        const price = priceButtonOf(scene, laid, {
          name: `collection-card-${id}`,
          price: priceOf(catalogue, campaign, id),
          buy: unaffordableIn(catalogue, campaign, id)
            ? undefined
            : () => {
                buy(id);
              },
        });
        const { box } = laid.face;
        const face: Held =
          moves === undefined
            ? laid.face
            : {
                ...laid.face,
                press: moves.pressOf(stack),
                carry: {
                  copy: () =>
                    createCardFace(scene, cardFaceAtStart(catalogue, id, undefined), NO_REFUSAL)
                      .root.setPosition(box.x + box.width / 2, box.y + box.height)
                      .setName('carried-card'),
                  ...moves.landing,
                },
              };
        return { parts: [laid.root], held: [face, price], bottom: laid.bottom };
      },
  );
  return linesOf(cells, {
    left: cards.x + (cards.width - spanOf(across)) / 2,
    top: cards.y,
    across,
  });
}

/**
 * The campaign's civilizations top down in the cards' room handed, under its top by the room a card's
 * rising parts take, each its pile at rest in the middle of the room the scrollbar leaves; a press on
 * a pile opens its civilization, a right click raises its browse.
 */
function civilizationsOf(
  laying: Laying,
  civilizations: Readonly<Record<string, CampaignCivilization>>,
  cards: Box,
  {
    open,
    browse,
  }: { open: (civilization: string) => void; browse: (civilization: string) => void },
): Filled {
  const { scene } = laying;
  const left = cards.x + (cards.width - SCROLLBAR_ROOM - PILE_SPAN) / 2;
  const parts: Phaser.GameObjects.Container[] = [];
  const held: Held[] = [];
  let pileTop = cards.y + CARD_RISE;
  let foot = cards.y;
  for (const [id, owned] of Object.entries(civilizations)) {
    const name = `collection-civilization-${id}`;
    const pile = createPile(laying, owned, { left, top: pileTop, stands: 'at rest' }, name, () => {
      browse(id);
    });
    parts.push(scene.add.container(0, 0, [...pile.parts]).setName(name));
    held.push({
      box: pile.box,
      liesUnder: pile.liesUnder,
      reactions: pile.reactions,
      press: () => open(id),
    });
    foot = pile.bottom;
    pileTop = pile.bottom + PILES_APART;
  }
  return { parts, held, foot };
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
): { face: Phaser.GameObjects.NineSlice; parts: Phaser.GameObjects.GameObject[] } {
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
  return { face, parts: [face, words] };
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

/** The collection's paper and its word over it, centred on its share. */
function collectionHeadOf(scene: Phaser.Scene, place: Place): Phaser.GameObjects.GameObject[] {
  const { share } = place;
  return [
    ...paperOf(scene, place, 'collection-panel'),
    wordOf(scene, text('collection.collection'), share.x + share.width / 2, place),
  ];
}

/** What an affordable price in the collection panel runs: the card bought, the screen laid again in the mode. */
function buyIn(screen: Screen, mode: Mode): (card: CardId) => void {
  return (card) => {
    screen.edit(mode, (held) => bought(screen.catalogue, held, card));
  };
}

/** The collection mode: the collection on the left and the civilizations on the right, each panel under its word. */
function collectionModeOf(
  screen: Screen,
  mode: ModeOf<'collection'>,
  campaign: Campaign,
  [leftOffset, rightOffset]: readonly number[],
): Laid {
  const { scene } = screen;
  const { right, across } = shapeOf(mode);
  const sides = sidesOf(right);
  const { share } = sides.right;
  const head = scene.add
    .container(0, 0, [
      ...collectionHeadOf(scene, sides.left),
      ...paperOf(scene, sides.right, 'civilizations-panel'),
      wordOf(scene, text('collection.civilizations'), share.x + share.width / 2, sides.right),
    ])
    .setName('collection-mode');
  const reading = ({ copies }: CollectionStack): Reading => ({
    reads: text('collection.copies', { copies }),
    dimmed: false,
  });
  return {
    head,
    panels: [
      panelOn(
        screen,
        sides.left,
        {
          name: 'collection-panel',
          ...collectionOf(
            screen,
            campaign,
            { cards: sides.left.cards, across },
            reading,
            undefined,
            buyIn(screen, mode),
          ),
        },
        leftOffset,
      ),
      panelOn(
        screen,
        sides.right,
        {
          name: 'civilizations-panel',
          ...civilizationsOf(screen, campaign.civilizations, sides.right.cards, {
            open: (civilization) => {
              screen.lay({ shows: 'deck editing', civilization });
            },
            browse: screen.browse,
          }),
        },
        rightOffset,
      ),
    ],
  };
}

/**
 * The deck editing mode's head over its sides, a mode button at each panel's end nearest the other:
 * the way back to the collection, the way on to the civilization mode carrying the deck's rows as they
 * stand; and the civilization's name at the civilization's other end.
 */
function deckEditingHeadOf(
  screen: Screen,
  { civilization, deck }: { readonly civilization: string; readonly deck: DeckRows },
  sides: { readonly left: Place; readonly right: Place },
): Phaser.GameObjects.Container {
  const { scene } = screen;
  const { left, right } = sides;
  const back = modeButtonOf(
    scene,
    text('collection.to-collection'),
    { x: left.share.x + left.share.width - HEAD_END, y: left.head, to: 'left' },
    'collection-to-collection',
  );
  onClick(back.face, () => {
    screen.lay({ shows: 'collection' });
  });
  const onward = modeButtonOf(
    scene,
    text('collection.to-civilization'),
    { x: right.share.x + HEAD_END, y: right.head, to: 'right' },
    'collection-to-civilization',
  );
  onClick(onward.face, () => {
    screen.lay({ shows: 'civilization', civilization, stood: deck });
  });
  const name = addText(
    scene,
    right.share.x + right.share.width - HEAD_END,
    right.head,
    civilizationName(civilization),
    WORD_STYLE,
  )
    .setOrigin(1, 0.5)
    .setName('deck-civilization');
  return scene.add
    .container(0, 0, [
      ...collectionHeadOf(scene, left),
      ...paperOf(scene, right, 'civilization-panel'),
      ...back.parts,
      ...onward.parts,
      name,
    ])
    .setName('deck-editing-mode');
}

/** The deck editing mode: the collection beside the civilization being edited. */
function deckEditingModeOf(
  screen: Screen,
  mode: ModeOf<'deck editing'>,
  campaign: Campaign,
  [leftOffset, rightOffset]: readonly number[],
): Laid {
  const { catalogue } = screen;
  const { civilization } = mode;
  const { right, across } = shapeOf(mode);
  const sides = sidesOf(right);
  const deck = deckRowsOf(catalogue, campaign, civilization, cardName);
  const head = deckEditingHeadOf(screen, { civilization, deck }, sides);
  const reading = ({ id, copies }: CollectionStack): Reading => {
    const held = heldIn(deck, id);
    return { reads: text('collection.in-deck', { held, copies }), dimmed: held === copies };
  };
  const add = ({ id, copies }: CollectionStack): (() => void) | undefined =>
    heldIn(deck, id) < copies
      ? () => {
          screen.edit(mode, (held) => addedTo(catalogue, held, civilization, id));
        }
      : undefined;
  const remove = (card: CardId): void => {
    screen.edit(mode, (held) => removedFrom(catalogue, held, civilization, card));
  };
  const owned = campaign.civilizations[civilization];
  const { cards } = sides.right;
  return {
    head,
    panels: [
      panelOn(
        screen,
        sides.left,
        {
          name: 'collection-panel',
          ...collectionOf(
            screen,
            campaign,
            { cards: sides.left.cards, across },
            reading,
            { pressOf: add, landing: landingOn(sides.right) },
            buyIn(screen, mode),
          ),
        },
        leftOffset,
      ),
      panelOn(
        screen,
        sides.right,
        {
          name: 'civilization-panel',
          ...deckPanelOf(
            screen,
            {
              city: owned.city,
              deck,
              counts: countsOf(owned),
              remove,
              landing: landingOn(sides.left),
            },
            {
              left: cards.x + ROWS_IN,
              right: cards.x + cards.width - ROWS_IN,
              top: cards.y,
            },
          ),
        },
        rightOffset,
      ),
    ],
  };
}

/** The civilization mode: the civilization alone, its deck's rows standing where the mode opened them. */
function civilizationModeOf(
  screen: Screen,
  mode: ModeOf<'civilization'>,
  campaign: Campaign,
  [offset]: readonly number[],
): Laid {
  const { scene, catalogue } = screen;
  const { civilization, stood } = mode;
  const { right, across } = shapeOf(mode);
  const place = placeOn(ROOM.x, right);
  const { share, cards } = place;
  const title = wordOf(
    scene,
    text('collection.civilization-title', { civilization: civilizationName(civilization) }),
    share.x + share.width / 2,
    place,
  ).setName('civilization-title');
  const back = modeButtonOf(
    scene,
    text('collection.to-collection'),
    { x: share.x + HEAD_END, y: place.head, to: 'right' },
    'collection-to-deck-editing',
  );
  onClick(back.face, () => {
    screen.lay({ shows: 'deck editing', civilization });
  });
  const head = scene.add
    .container(0, 0, [...paperOf(scene, place, 'civilization-mode-panel'), title, ...back.parts])
    .setName('civilization-mode');
  const owned = campaign.civilizations[civilization];
  return {
    head,
    panels: [
      panelOn(
        screen,
        place,
        {
          name: 'civilization-mode-panel',
          ...civilizationPanelOf(
            screen,
            {
              city: owned.city,
              deck: standingIn(stood, deckRowsOf(catalogue, campaign, civilization, cardName)),
              counts: countsOf(owned),
              campaign,
              moves: {
                remove: (card) => {
                  screen.edit(mode, (held) => removedFrom(catalogue, held, civilization, card));
                },
                add: (card) => {
                  screen.edit(mode, (held) => addedTo(catalogue, held, civilization, card));
                },
                buy: (card) => {
                  screen.edit(mode, (held) =>
                    addedTo(catalogue, bought(catalogue, held, card), civilization, card),
                  );
                },
              },
            },
            {
              left: cards.x + (cards.width - spanOf(across)) / 2,
              top: cards.y,
              across,
            },
          ),
        },
        offset,
      ),
    ],
  };
}

/** The mode laid on the campaign handed, its panels at the offsets handed. */
function modeLaid(
  screen: Screen,
  mode: Mode,
  campaign: Campaign,
  offsets: readonly number[],
): Laid {
  switch (mode.shows) {
    case 'collection':
      return collectionModeOf(screen, mode, campaign, offsets);
    case 'deck editing':
      return deckEditingModeOf(screen, mode, campaign, offsets);
    case 'civilization':
      return civilizationModeOf(screen, mode, campaign, offsets);
  }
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
    const { content, bubbles, tooltip, readInfluence } = wearNavbar(this, 'collection');
    backLeavesForMainMenu(this);
    const away = awayUnder(this);
    const overlay = overlayOf(this);
    const { large, open: browse } = standBrowse(overlay, CATALOGUE, (up) => {
      away('overlay', up);
    });
    resetMenu(this, (under) => {
      away('menu', under);
      if (under) overlay.input.emit(COVERED);
    });
    offerEntries(this, { seed: undefined, veiled: undefined, unit: undefined });
    let laid: Laid | undefined;
    const laying = layingOf(this, CATALOGUE, UNSIGNED, {
      on: bubbles,
      smallOn: bubbles,
      footBubble: createFootBubble(tooltip),
      large,
      rising: () => {
        for (const panel of laid?.panels ?? []) panel.holdStill();
      },
    });
    const { inspecting } = laying;
    const root = this.add.container(0, 0).setName('collection');
    content.add(root);
    const panels = stratumOf(content, this.cameras.main);
    const carrier = createCarrier(this, panels);

    onScrollKeys(this, (way, delta) => {
      for (const panel of laid?.panels ?? []) if (panel.pointed) panel.pan(way, delta);
    });
    onWheel(this, (by, over) => {
      for (const panel of laid?.panels ?? []) if (panel.under(over)) panel.wheel(by);
    });

    const screen: Screen = {
      ...laying,
      on: panels,
      follow: () => {
        inspecting.small.follow();
        tooltip.follow();
      },
      carrier,
      lay: (mode, offsets = []) => {
        inspecting.small.down();
        carrier.down();
        if (laid !== undefined) {
          for (const panel of laid.panels) panel.down();
          laid.head.destroy();
        }
        readInfluence();
        laid = modeLaid(screen, mode, campaignHeld(), offsets);
        root.add(laid.head);
      },
      edit: (mode, move) => {
        keepCampaign(move(campaignHeld()));
        screen.lay(
          mode,
          laid?.panels.map(({ offset }) => offset),
        );
      },
      browse: (civilization) => {
        browse(campaignHeld(), civilization);
      },
    };

    screen.lay({ shows: 'collection' });
  }
}
