import type Phaser from 'phaser';
import { type Tutorial, tutorialSeen } from '../rules/campaign';
import type { PreparedAs } from '../rules/enemies';
import { balancedWrap } from './balanced-wrap';
import type { Browser, Browsing, StandingTutorial } from './browse';
import type { CastSymbol } from './cast';
import { createChromeButton, createChromePanel, PANEL_RIMS, standChromePanel } from './chrome';
import { CLOSE_STYLE, HUNG_NAME_STYLE } from './city-panel';
import {
  addText,
  type Box,
  ownBoxOf,
  type Point,
  placedWhileUp,
  screenSize,
  UI_FONT,
} from './design-space';
import { endTurnSign } from './end-turn-button';
import type { CardStat } from './face';
import { glyphOf } from './glyphs';
import { type BarReading, css, LOOK } from './look';
import { onClick } from './pointer';
import { campaignHeld, keepCampaign } from './save-entry';
import { text } from './text';
import { type Arrow, arrowBetween, holeAbout, panelBeside } from './tutorial-layout';
import type { ChronicleTutorial, StandsIn, TutoredKind } from './tutorials-met';

/**
 * A tutorial as the screen shows it: the sign of what it talks about, its name, and its paragraphs in
 * their order, each with the box of the thing it talks about as the screen stands when it is asked,
 * or nothing where that thing stands nowhere.
 */
export type TutorialShown = {
  readonly sign: CastSymbol;
  readonly name: string;
  readonly paragraphs: readonly { readonly says: string; readonly about: () => Box | undefined }[];
};

/**
 * A paragraph as its tutorial tells it: what it says, and what it talks about, a thing read off the
 * screen as it stands or the first card of the hand of that kind.
 */
type Told = { readonly says: string } & (
  | { readonly about: () => Box | undefined }
  | { readonly card: TutoredKind }
);

/** What the chronicle screen's tutorials talk about, each read off the screen as it stands. */
export type ChronicleThings = {
  readonly settlePanel: () => Box;
  readonly hand: () => Box | undefined;
  readonly endTurn: () => Box;
  readonly exhaustPile: () => Box;
  readonly cityPanel: () => Box;
  /**
   * The player's city's own tile, as far as the screen shows it; nothing while it has none or the
   * screen shows none of it.
   */
  readonly cityTile: () => Box | undefined;
  /** Food's reading on city mode's panel. */
  readonly foodOnPanel: () => Box;
  /** A reading of the resource bar. */
  readonly reading: (key: BarReading) => Box;
  /** The resource bar's five core readings, one box round them. */
  readonly coreReadings: () => Box | undefined;
  /** The yield overlay button and the five core readings after it, one box round them. */
  readonly yieldOverlayButtonAndCoreReadings: () => Box | undefined;
  /** The first stock's reading on the resource bar, in its order, standing on its pill; nothing where none does. */
  readonly onPill: () => Box | undefined;
  /** The tiles the player's city may claim, as far as the screen shows them; nothing where it shows none. */
  readonly claimable: () => Box | undefined;
  /** The tile the map's selection stands on, a unit's or a tile's own, and nothing while nothing is selected. */
  readonly selectedTile: () => Box | undefined;
  /** The summary's panel. */
  readonly summary: () => Box;
  /** A stat's reading on the summary of the unit selected. */
  readonly onSummary: (stat: Extract<CardStat, 'move' | 'action'>) => Box;
  /**
   * The tile in fog nearest the player's city's own among those the screen shows, as far as it shows
   * it; nothing where it shows none.
   */
  readonly nearestInFog: () => Box | undefined;
  /**
   * The first card of that kind in the hand's order standing lifted out of the lane as a selected
   * card stands, and the box it stands lifted in; with no kind, or where the hand holds none, none
   * lifted and nothing answered. Every card it lifted before is let down.
   */
  readonly cardLifted: (kind: TutoredKind | undefined) => Box | undefined;
  /**
   * The tile of the first of the player's workers the screen shows, in the order they entered the
   * map, as far as the screen shows it; nothing where it shows none.
   */
  readonly firstWorker: () => Box | undefined;
  /**
   * The camp charted nearest the player's city among those the screen shows, as far as it shows it;
   * nothing where it shows none.
   */
  readonly nearestCamp: () => Box | undefined;
  /** The enemy in sight nearest the player's city among those the screen shows, as `nearestCamp` reads a camp. */
  readonly nearestEnemy: () => Box | undefined;
  /** The site charted nearest the player's city among those the screen shows, as `nearestCamp` reads a camp. */
  readonly nearestSite: () => Box | undefined;
  /**
   * The prepared enemy in sight nearest the player's city: what its prepare lands as, and its tile as
   * far as the screen shows it, nothing where it shows none of it.
   */
  readonly nearestPrepared: () => {
    readonly prepares: PreparedAs;
    readonly tile: () => Box | undefined;
  };
  /** The ribbon the deal window standing reads its title on, as far as the screen shows it. */
  readonly dealRibbon: () => Box | undefined;
  /** The row of the deal window standing, every entry with its count, as far as the screen shows it. */
  readonly dealtRow: () => Box | undefined;
  /** The Minimize button of the deal window standing, as far as the screen shows it. */
  readonly dealMinimize: () => Box | undefined;
  /**
   * The first trophy of the deal window standing in the order dealt, with its count, as far as the
   * screen shows it.
   */
  readonly firstTrophy: () => Box | undefined;
  /**
   * The first answer of the deal window standing whose text names a challenge, in the order dealt, as
   * far as the screen shows it.
   */
  readonly answerNamingChallenge: () => Box | undefined;
  /** The capstone's panel in the window the capstone's landing raises, as far as the screen shows it. */
  readonly capstonePanel: () => Box | undefined;
  /**
   * The payout of the ending screen standing, its rows and the influence paid in all, as far as the
   * screen shows it.
   */
  readonly payout: () => Box | undefined;
  /** The End chronicle button of the ending screen standing, as far as the screen shows it. */
  readonly endChronicle: () => Box | undefined;
};

/**
 * The tutorial as the chronicle screen shows it, talking about its things: a card of the hand stands
 * lifted while its paragraph is laid, and is let down as any other paragraph is.
 */
export function tutorialShown(tutorial: ChronicleTutorial, things: ChronicleThings): TutorialShown {
  const { sign, name, paragraphs } = told(tutorial, things);
  return {
    sign,
    name,
    paragraphs: paragraphs.map((paragraph) => ({
      says: paragraph.says,
      about: () => {
        if ('card' in paragraph) return things.cardLifted(paragraph.card);
        things.cardLifted(undefined);
        return paragraph.about();
      },
    })),
  };
}

/** What the launch screen's tutorial talks about, each read off the screen as it stands. */
export type LaunchThings = {
  /** The time arrow, every segment of it. */
  readonly timeArrow: () => Box | undefined;
  /** The regions' row, every round standing with its name. */
  readonly regions: () => Box | undefined;
  /** The civilizations' row, every pile with its name and its counts. */
  readonly civilizations: () => Box | undefined;
  readonly launch: () => Box;
};

/** The launch screen's tutorial as the launch screen shows it, talking about its things. */
export function launchTutorialShown(things: LaunchThings): TutorialShown {
  return {
    sign: endTurnSign('settle-phase'),
    name: text('navbar.chronicle'),
    paragraphs: [
      { says: text('tutorial.launch.age'), about: things.timeArrow },
      { says: text('tutorial.launch.region'), about: things.regions },
      { says: text('tutorial.launch.civilization'), about: things.civilizations },
      { says: text('tutorial.launch.launch'), about: things.launch },
    ],
  };
}

/** What the campaign screen's tutorial talks about, each read off the screen as it stands. */
export type CampaignThings = {
  /** The tree, every medallion the room shows. */
  readonly tree: () => Box | undefined;
  /**
   * The first available technology the room shows, in the tree's order: its medallion, with its
   * reading where it stands; nothing where the room shows none.
   */
  readonly available: () => Box | undefined;
  /** That technology's round, where its pin's edge and badge stand, worn or not; nothing where the room shows none. */
  readonly round: () => Box | undefined;
  /** That technology's reading standing beside its round as the pointer raises it, or down. */
  readonly reading: (raised: boolean) => void;
};

/**
 * The campaign screen's tutorial as the campaign screen shows it, talking about its things: the first
 * available technology's reading stands while its paragraph is laid, and goes down as any other is.
 */
export function campaignTutorialShown(things: CampaignThings): TutorialShown {
  const paragraphs = [
    { says: text('tutorial.campaign.tree'), about: things.tree, reading: false },
    { says: text('tutorial.campaign.available'), about: things.available, reading: true },
    { says: text('tutorial.campaign.pin'), about: things.round, reading: false },
  ];
  return {
    sign: 'campaign-screen',
    name: text('navbar.campaign'),
    paragraphs: paragraphs.map(({ says, about, reading }) => ({
      says,
      about: () => {
        things.reading(reading);
        return about();
      },
    })),
  };
}

/** What the collection's tutorial talks about, each read off the screen as it stands. */
export type CollectionThings = {
  readonly collection: () => Box;
  /** The price of the collection's first card, as far as the screen shows it. */
  readonly firstPrice: () => Box | undefined;
  readonly civilizations: () => Box;
};

/** The collection's tutorial as the collection screen shows it, talking about its things. */
export function collectionTutorialShown(things: CollectionThings): TutorialShown {
  return {
    sign: 'unlocked-card',
    name: text('navbar.collection'),
    paragraphs: [
      { says: text('tutorial.collection.collection'), about: things.collection },
      { says: text('tutorial.collection.price'), about: things.firstPrice },
      { says: text('tutorial.collection.civilizations'), about: things.civilizations },
    ],
  };
}

/** What the deck's tutorial talks about, each read off the screen as it stands. */
export type DeckThings = {
  readonly civilization: () => Box;
  readonly collection: () => Box;
};

/** The deck's tutorial as the deck editing mode shows it, talking about its things. */
export function deckTutorialShown(things: DeckThings): TutorialShown {
  return {
    sign: 'draw-pile',
    name: text('collection.deck'),
    paragraphs: [
      { says: text('tutorial.deck.civilization'), about: things.civilization },
      { says: text('tutorial.deck.collection'), about: things.collection },
    ],
  };
}

/** The tutorial as its paragraphs tell it. */
function told(
  tutorial: ChronicleTutorial,
  things: ChronicleThings,
): { readonly sign: CastSymbol; readonly name: string; readonly paragraphs: readonly Told[] } {
  switch (tutorial) {
    case 'settle-phase':
      return {
        sign: endTurnSign('settle-phase'),
        name: text('settle-panel.name'),
        paragraphs: [
          { says: text('tutorial.settle-phase.opens'), about: things.settlePanel },
          { says: text('tutorial.settle-phase.hand'), about: things.hand },
          { says: text('tutorial.settle-phase.end'), about: things.endTurn },
        ],
      };
    case 'city-mode':
      return {
        sign: 'player',
        name: text('tutorial.city-mode.name'),
        paragraphs: [
          { says: text('tutorial.city-mode.panel'), about: things.cityPanel },
          { says: text('tutorial.city-mode.tile'), about: things.cityTile },
          { says: text('tutorial.city-mode.food'), about: things.foodOnPanel },
        ],
      };
    case 'claim':
      return {
        sign: 'culture',
        name: text('tutorial.claim.name'),
        paragraphs: [
          { says: text('tutorial.claim.culture'), about: () => things.reading('culture') },
          { says: text('tutorial.claim.tiles'), about: things.claimable },
        ],
      };
    case 'stock':
      return {
        sign: 'population',
        name: text('tutorial.stock.name'),
        paragraphs: [
          { says: text('tutorial.stock.pill'), about: things.onPill },
          { says: text('tutorial.stock.idle'), about: () => things.reading('idle') },
        ],
      };
    case 'tile':
      return {
        sign: 'hex-grid-button',
        name: text('tutorial.tile.name'),
        paragraphs: [
          { says: text('tutorial.tile.selected'), about: things.selectedTile },
          { says: text('tutorial.tile.summary'), about: things.summary },
          {
            says: text('tutorial.tile.readings'),
            about: things.yieldOverlayButtonAndCoreReadings,
          },
        ],
      };
    case 'unit':
      return {
        sign: 'units',
        name: text('tutorial.unit.name'),
        paragraphs: [
          { says: text('tutorial.unit.selected'), about: things.selectedTile },
          { says: text('tutorial.unit.move'), about: () => things.onSummary('move') },
          { says: text('tutorial.unit.action'), about: () => things.onSummary('action') },
        ],
      };
    case 'fog':
      return {
        sign: 'sight',
        name: text('tutorial.fog.name'),
        paragraphs: [
          { says: text('tutorial.fog.city'), about: things.cityTile },
          { says: text('tutorial.fog.tile'), about: things.nearestInFog },
        ],
      };
    case 'unit-card':
      return {
        sign: 'units',
        name: text('tutorial.unit-card.name'),
        paragraphs: [
          { says: text('tutorial.unit-card.card'), card: 'unit' },
          { says: text('tutorial.unit-card.idle'), about: () => things.reading('idle') },
          { says: text('tutorial.unit-card.exhausted'), about: things.exhaustPile },
        ],
      };
    case 'worker-action':
      return {
        sign: 'action',
        name: text('tutorial.worker-action.name'),
        paragraphs: [
          { says: text('tutorial.worker-action.card'), card: 'action' },
          { says: text('tutorial.worker-action.worker'), about: things.firstWorker },
        ],
      };
    case 'camp':
      return {
        sign: 'enemy',
        name: text('tutorial.camp.name'),
        paragraphs: [{ says: text('tutorial.camp.camp'), about: things.nearestCamp }],
      };
    case 'enemy':
      return {
        sign: 'enemy',
        name: text('tutorial.enemy.name'),
        paragraphs: [{ says: text('tutorial.enemy.enemy'), about: things.nearestEnemy }],
      };
    case 'site':
      return {
        sign: 'site',
        name: text('tutorial.site.name'),
        paragraphs: [{ says: text('tutorial.site.site'), about: things.nearestSite }],
      };
    case 'prepare': {
      const { prepares, tile } = things.nearestPrepared();
      return {
        sign: prepares,
        name: text('tutorial.prepare.name'),
        paragraphs: [{ says: text('tutorial.prepare.enemy'), about: tile }],
      };
    }
    case 'trophy':
      return {
        sign: 'capture',
        name: text('tutorial.trophy.name'),
        paragraphs: [
          { says: text('tutorial.trophy.rewards'), about: things.dealtRow },
          { says: text('tutorial.trophy.trophy'), about: things.firstTrophy },
        ],
      };
    case 'event':
      return {
        sign: endTurnSign('deal'),
        name: text('tutorial.event.name'),
        paragraphs: [
          { says: text('tutorial.event.title'), about: things.dealRibbon },
          { says: text('tutorial.event.answers'), about: things.dealtRow },
          { says: text('tutorial.event.minimize'), about: things.dealMinimize },
        ],
      };
    case 'challenge':
      return {
        sign: 'influence',
        name: text('tutorial.challenge.name'),
        paragraphs: [
          { says: text('tutorial.challenge.answer'), about: things.answerNamingChallenge },
        ],
      };
    case 'hazard':
      return {
        sign: 'hazard',
        name: text('tutorial.hazard.name'),
        paragraphs: [
          { says: text('tutorial.hazard.card'), card: 'hazard' },
          { says: text('tutorial.hazard.readings'), about: things.coreReadings },
        ],
      };
    case 'capstone':
      return {
        sign: 'capstone',
        name: text('capstone.word'),
        paragraphs: [{ says: text('tutorial.capstone.panel'), about: things.capstonePanel }],
      };
    case 'ending':
      return {
        sign: 'influence',
        name: text('tutorial.ending.name'),
        paragraphs: [
          { says: text('tutorial.ending.payout'), about: things.payout },
          { says: text('tutorial.ending.end-chronicle'), about: things.endChronicle },
        ],
      };
  }
}

/**
 * A screen of the meta's tutorial raised through its browse's door where the campaign the save holds
 * has not seen it, and kept seen in the save once it closes.
 */
export function tutorIfUnseen(
  tutor: Browsing['tutor'],
  tutorial: Tutorial,
  shown: () => TutorialShown,
): void {
  if (campaignHeld().tutorialsSeen.includes(tutorial)) return;
  tutor(
    (browser, closed) => raiseTutorial(browser, shown(), 'screen', closed),
    () => {
      keepCampaign(tutorialSeen(campaignHeld(), tutorial));
    },
  );
}

/**
 * The panel: how wide, how far in from its rim its words stand, how tall its first line stands, how
 * wide its sign is and how far under the line's top, how far after the sign's left edge the name
 * starts, how far under the line the paragraph starts, and how far apart its lines stand.
 */
const WIDTH = 300;
const INNER = 16;
const LINE = 26;
const SIGN = 22;
const SIGN_DOWN = 2;
const NAME_AFTER = 30;
const PARAGRAPH_UNDER = 8;
const PITCH = 20;

/** The button: its size, and how far under the paragraph it stands. */
const BUTTON = { width: 96, height: 30 };
const BUTTON_UNDER = 12;

/**
 * The arrow: how thick its line, how thick the outline under it, how far its head reaches to each
 * side and how long it is, each a share of the line's thickness, and how thick the head's outline.
 */
const ARROW_LINE = 3;
const ARROW_OUTLINE = 5.5;
const HEAD_SIDE = 3.2;
const HEAD_LONG = 1.6;
const HEAD_OUTLINE = 1.5;

const NAME_STYLE = { ...HUNG_NAME_STYLE, fontSize: '20px' };
const PLACE_STYLE = { fontFamily: UI_FONT, fontSize: '14px', color: css(LOOK.panelPalerInk) };
const PARAGRAPH_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '16px',
  color: css(LOOK.charcoalInk),
  align: 'center',
  wordWrap: balancedWrap(WIDTH - 2 * INNER),
};

/**
 * The tutorial raised on its first paragraph, named `tutorial`, the scrim cut about its thing where
 * that stands on the screen: Next and the back key take the next, and Got it, or either on the last
 * paragraph, calls `closed`; laid out again after every change of window.
 */
export function raiseTutorial(
  browser: Browser,
  shown: TutorialShown,
  on: StandsIn,
  closed: () => void,
): StandingTutorial {
  const { scene } = browser;
  const middle = INNER + LINE / 2;
  const panel = createChromePanel(scene, PANEL_RIMS.plate).setName('tutorial-panel');
  const sign = glyphOf(scene, shown.sign, SIGN, { outlined: false, colour: LOOK.charcoalInk })
    .setPosition(INNER + SIGN / 2, INNER + SIGN_DOWN + SIGN / 2)
    .setName('tutorial-sign');
  const name = addText(scene, INNER + NAME_AFTER, middle, shown.name, NAME_STYLE)
    .setOrigin(0, 0.5)
    .setName('tutorial-name');
  const place = addText(scene, WIDTH - INNER, middle, '', PLACE_STYLE)
    .setOrigin(1, 0.5)
    .setName('tutorial-place');
  const paragraph = addText(scene, WIDTH / 2, 0, '', PARAGRAPH_STYLE)
    .setOrigin(0.5, 0)
    .setName('tutorial-paragraph');
  paragraph.setLineSpacing(PITCH - paragraph.getTextMetrics().fontSize);
  const button = createChromeButton(scene, 'gold', { x: 0, y: 0, ...BUTTON }, 'tutorial-button');
  const label = addText(scene, 0, 0, '', CLOSE_STYLE)
    .setOrigin(0.5)
    .setName('tutorial-button-label');
  const arrow = browser.carries(scene.add.graphics().setName('tutorial-arrow'));
  const holder = browser.carries(
    scene.add
      .container(0, 0, [panel, sign, name, place, paragraph, button.face, label])
      .setName('tutorial'),
  );

  const count = shown.paragraphs.length;
  let at = 0;

  const lay = (): void => {
    const { says, about } = shown.paragraphs[at];
    place.setText(text('tutorial.place', { at: at + 1, of: count }));
    paragraph.setText(says);
    const top = INNER + LINE + PARAGRAPH_UNDER;
    paragraph.setY(top + paragraph.y - ownBoxOf(paragraph).y);
    const height = top + ownBoxOf(paragraph).height + BUTTON_UNDER + BUTTON.height + INNER;
    standChromePanel(panel, { x: 0, y: 0, width: WIDTH, height });
    const pressed = {
      x: WIDTH - INNER - BUTTON.width,
      y: height - INNER - BUTTON.height,
      ...BUTTON,
    };
    button.place(pressed);
    label
      .setText(text(at === count - 1 ? 'tutorial.got-it' : 'tutorial.next'))
      .setPosition(pressed.x + pressed.width / 2, pressed.y + pressed.height / 2);

    const thing = about();
    const corner = panelBeside(thing, { width: WIDTH, height }, screenSize());
    holder.setPosition(corner.x, corner.y);
    const hole = thing === undefined ? undefined : holeAbout(thing);
    if (on === 'screen') browser.cutAbout(hole);
    drawArrow(
      arrow,
      hole === undefined ? undefined : arrowBetween({ ...corner, width: WIDTH, height }, hole.box),
    );
  };

  const step = (): void => {
    if (at === count - 1) {
      closed();
      return;
    }
    at += 1;
    lay();
  };
  onClick(button.face, step);
  placedWhileUp(holder, lay);
  return { step };
}

/**
 * The arrow drawn, or nothing: its line over its outline, from a little inside the panel, which stands
 * over its start, to its head's base, the head over both.
 */
function drawArrow(drawn: Phaser.GameObjects.Graphics, arrow: Arrow | undefined): void {
  drawn.clear();
  if (arrow === undefined) return;
  const { from, to } = arrow;
  const long = Math.hypot(to.x - from.x, to.y - from.y);
  const along = { x: (to.x - from.x) / long, y: (to.y - from.y) / long };
  const side = ARROW_LINE * HEAD_SIDE;
  const at = (point: Point, ahead: number, aside = 0): Point => ({
    x: point.x + along.x * ahead - along.y * aside,
    y: point.y + along.y * ahead + along.x * aside,
  });
  const start = at(from, -ARROW_OUTLINE);
  const neck = at(to, -side * HEAD_LONG);
  const [left, right] = [at(neck, 0, side), at(neck, 0, -side)];
  drawn
    .lineStyle(ARROW_OUTLINE, LOOK.tutorialArrowOutline)
    .lineBetween(start.x, start.y, neck.x, neck.y);
  drawn.fillStyle(LOOK.paleInk).fillTriangle(to.x, to.y, left.x, left.y, right.x, right.y);
  drawn
    .lineStyle(HEAD_OUTLINE, LOOK.tutorialArrowOutline)
    .strokeTriangle(to.x, to.y, left.x, left.y, right.x, right.y);
  drawn.lineStyle(ARROW_LINE, LOOK.paleInk).lineBetween(start.x, start.y, neck.x, neck.y);
}
