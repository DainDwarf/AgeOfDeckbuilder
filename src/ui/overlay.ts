import type Phaser from 'phaser';
import { dealtCards } from '../rules/cards';
import type { Catalogue } from '../rules/catalogue';
import { answerCost, answerOf, answerRefusal, offered } from '../rules/schedule';
import { type Group, type Stage, walked } from '../rules/stages';
import {
  type Chronicle,
  type ChronicleCard,
  type Cost,
  capstoneLanded,
  type Deal,
  dealingCard,
  dealWaiting,
  type Ending,
  NO_REFUSAL,
  playable,
  type Refusal,
} from '../rules/state';
import { atWallClock, INTO_NOTHING, OUT_OF_NOTHING } from './animation-speed';
import {
  ANSWER_WIDTH,
  type AnswerPlate,
  createAnswerColumn,
  createAnswerPlate,
  createLitPanel,
} from './answer-plate';
import { balancedWrap } from './balanced-wrap';
import { type Bind, boundTo } from './bindings';
import {
  countedStackOf,
  type SetAside,
  type StandingTutorial,
  standBrowser,
  WINDOW_RIBBON,
} from './browse';
import { flightAt, PANEL_FLIGHT } from './capstone-landing-shape';
import { CARD_HEIGHT, createCardFace } from './card-face';
import { CARD_WIDTH } from './card-frames';
import { EASE, ended, stopMotion } from './card-motion';
import type { PileKind } from './cast';
import { createGlow } from './chrome';
import { CAPSTONE_GLOWS } from './chrome-kit';
import { pileStacksOf } from './collection-layout';
import {
  addText,
  type Box,
  boxAcross,
  DESIGN_WIDTH,
  MARGIN,
  ownBoxOf,
  placedWhileUp,
  type Stratum,
  screenSize,
  UI_FONT,
} from './design-space';
import { type EndingOf, type EndingShown, standEnding } from './ending-screen';
import { type AnswerShown, answerShown, capstoneShown, eventName } from './event-text';
import { cardFace, cardFaceAtStart, type Face, namedFace, type SignsRead } from './face';
import { css, LOOK } from './look';
import { capstoneLore, captureLore, eventLore } from './lore';
import { raiseMenu } from './menu';
import { createMinimizeButton, createMinimized } from './minimize';
import { playStinger } from './music';
import type { OverlayScene } from './overlay-scene';
import type { Filled, Held } from './panel';
import { nameOver, pileOf } from './piles';
import type { CapstoneLanding } from './pinned-achievement';
import { refused, type Said } from './refusal-lines';
import { createRefusalNote } from './refusal-note';
import type { Name } from './run-label';
import { playInPlaceOfPress, type SoundEffectName } from './sounds';
import { type Reactions, reactionsOf, reactionsOfNames } from './stack';
import { buildingName, cardName, text } from './text';
import { namedOnce, type Reference } from './text-run';
import type { Tooltip } from './tooltip';
import { raiseTutorial, type TutorialShown } from './tutorial';
import type { StandsIn, TutoredWindow } from './tutorials-met';
import { playRingedLight, type RingedStampMark, ringedStampMark } from './war-stamps';

const GRID_GAP = 26;

/** How far the capstone's panel reaches over the cards its text names, under them and past them. */
const AROUND_CARDS = 16;

/**
 * How far under the screen's top the middle of the ribbon a deal's title and the capstone's stand on
 * stands, the deal window's minimized or not.
 */
const DEAL_RIBBON_MIDDLE = 113 + WINDOW_RIBBON / 2;

/**
 * How far under the ribbon's foot a window's lore starts, how wide it is broken, and how far under
 * its foot the row starts.
 */
const LORE_UNDER_RIBBON = 24;
const LORE_WIDTH = 600;
const ROW_UNDER_LORE = 32;

export type Overlay = {
  browse(pile: PileKind, chronicle: Chronicle): void;
  inspect(chronicle: Chronicle, card: ChronicleCard): void;
  /** What a name names shown large, as a right click on a name shows it wherever the name stands. */
  inspectNamed(name: Name): void;
  /** The capstone's window raised over the chronicle as it stands, closing onto the screen as it stood. */
  raiseCapstone(chronicle: Chronicle): void;
  /**
   * The capstone's landing taken down at once: its window, rising or whole, standing whole with no
   * flash and closing as it stands; its panel's flight ended, the window gone with it.
   */
  takeDown(): void;
  /** Whether the deal window stands minimized. */
  minimized(): boolean;
  /** The minimized deal window brought back, whole at once and as it stood. */
  bringBack(): void;
  /**
   * The window standing whole on the scrim, a tutorial over it or not: the deal window, not
   * minimized, the one the capstone's landing raises, or the ending screen; nothing where none does.
   */
  windowWhole(): TutoredWindow | undefined;
  /** The deal window standing as the screen shows it. */
  dealShown(): DealShown;
  /** The ending screen raised as the screen shows it. */
  endingShown(): EndingShown;
  /** The capstone's panel in the window its landing raises, as the screen shows it. */
  landingPanel(): Box;
  /**
   * Raises the capstone's window on the first render; after it, the ending screen once the chronicle
   * has ended, else the deal window while it waits on a deal, else the next tutorial due; the
   * landing's window standing holds them back until it closes.
   */
  render(chronicle: Chronicle): void;
  /**
   * The next tutorial due raised: where nothing stands on the scrim, one whose thing stands on the
   * screen; over a window standing whole, one whose thing stands in it.
   */
  tutor(): void;
  /** The stages a play-out is about to play, read ahead for the capstone's landing among them. */
  hear(stages: readonly Stage[]): void;
  /** The play-out cut short: a capstone's landing it skipped raises its window as `takeDown` leaves one. */
  cutShort(): void;
  /**
   * Raises the capstone's window at the cue of the `capstone-landing` group, over the screen as it
   * stood before the landing, and holds the play-out until it has closed and landed into the ledger; raises the ending
   * screen on the stage that ends the chronicle.
   */
  play(stage: Stage): Promise<void> | undefined;
  /**
   * Whether a window rises on the stage: the capstone's at its landing, and the deal window at the
   * change that deals, which the render the play-out ends on raises.
   */
  raisesWindow(stage: Stage): boolean;
};

/**
 * The deal window as the screen shows it: the ribbon its title stands on, the box of each entry in
 * the order dealt, a stack's with its count, and its Minimize button.
 */
type DealShown = {
  readonly ribbon: Box;
  readonly entries: readonly Box[];
  readonly minimize: Box;
};

/**
 * One entry offered on the scrim — an answer, or copies of a card — what it costs the city, which its
 * note says, whether or not it wears a chip for it, what it is drawn refused by, and the number it
 * reacts to a press with.
 */
type Offered = {
  readonly costs: readonly Cost[];
  readonly refusal: Refusal;
  readonly at: number;
} & (
  | { readonly shows: 'answer'; readonly answer: AnswerShown }
  | { readonly shows: 'card'; readonly face: Face; readonly copies: number }
);

/** Copies of a card of the deck offered: nothing refuses them, and the face wears its own cost. */
function offeredCard(face: Face, at: number, copies: number): Offered {
  return { shows: 'card', face, copies, costs: face.costs, refusal: NO_REFUSAL, at };
}

/**
 * Where one offered entry was laid out: everything it draws, the box it reacts to the pointer over,
 * where a card says it lies, and how, and the box of the face or the answer itself, which a note
 * stands over.
 */
type Placed = Offered & {
  readonly part: Phaser.GameObjects.GameObject;
  readonly box: Box;
  readonly liesUnder?: (x: number, y: number) => boolean;
  readonly own: Box;
  readonly reactions: Reactions;
};

/**
 * An entry drawn and not yet laid: how wide and how tall it stands alone, and its laying from a top
 * left corner, as tall as its row.
 */
type Unlaid = {
  readonly width: number;
  readonly height: number;
  lay(left: number, top: number, height: number): Omit<Placed, keyof Offered>;
};

/** What a window on the scrim reads over what it holds: its title and its lore. */
type Titled = { readonly heading: string; readonly lore: string };

/** What the deal window reads: its title, its lore, and its entries in their order. */
type Dealt = Titled & { readonly entries: readonly Offered[] };

/** A pile's browse on the scrim, which selects nothing. */
type Browsing = { readonly stands: 'browse' };

/**
 * The deal window on the scrim: how the screen shows it, whether it has risen whole, and the window
 * set aside while it stands minimized. It closes on the take alone.
 */
type Dealing = {
  readonly stands: 'deal';
  readonly shown: () => DealShown;
  whole: boolean;
  minimized: SetAside | undefined;
};

/**
 * The capstone's window on the scrim: the chronicle it was raised over, whose turn picks its lore,
 * and what raised it, which says where it closes onto. It holds no selection.
 */
type Capstone = { readonly stands: 'capstone'; readonly on: Chronicle } & {
  [R in Raising]: { readonly raised: R } & RaisedWith[R];
}[Raising];

/**
 * What the capstone's window carries beside each raising: the landing's is told when it has closed
 * and landed, and carries its moment, its panel, flying and as shown, and the chronicle it closes
 * onto let go of, the one the screen last stood on under it.
 */
type RaisedWith = {
  readonly opening: object;
  readonly landing: {
    readonly closed: () => void;
    phase: LandingPhase;
    readonly panel: Flies;
    readonly shown: () => Box;
    onto: Chronicle;
  };
  readonly asked: object;
};

/**
 * Where the landing's window stands: rising out of nothing, standing whole, its panel leaving for the
 * ledger, or let go of with the play-out, closing as it stands.
 */
type LandingPhase = 'rising' | 'whole' | 'leaving' | 'let go';

/** What of the capstone's panel flies: its holder, the box it covers in it, and its light under the pointer put out. */
type Flies = {
  readonly holder: Phaser.GameObjects.Container;
  readonly size: { readonly width: number; readonly height: number };
  unlit(): void;
};

/** What raises the capstone's window: the screen opening, the capstone landing, or the player asking. */
type Raising = keyof RaisedWith;

/** The capstone's window its landing raises. */
type LandingWindow = Extract<Capstone, { readonly raised: 'landing' }>;

/** The ending screen on the scrim for good, and whether it stands whole: its payout whole and End chronicle reacting. */
type EndingOnScrim = { readonly stands: 'ending'; whole: boolean };

/** A window a tutorial is raised over once it stands whole. */
type Tutored = Dealing | LandingWindow | EndingOnScrim;

/**
 * A tutorial on the scrim, or over the window it stands over, which the back key steps on and a press
 * on the scrim or on the window leaves standing.
 */
type Tutoring = {
  readonly stands: 'tutorial';
  readonly tutorial: StandingTutorial;
  readonly over: Tutored | undefined;
};

/**
 * What the scrim carries: a pile's browse, the deal window, the capstone's window, a tutorial, or the
 * ending screen.
 */
type Carried = Browsing | Dealing | Capstone | Tutoring | EndingOnScrim;

/** A tutorial due: as the screen shows it, and told once it has been seen. */
export type DueTutorial = TutorialShown & { readonly seen: () => void };

/**
 * Where on the chronicle screen the deal window stands minimized, the bubble its button raises
 * there, and what is told each time the window is minimized or brought back.
 */
type Minimizing = {
  readonly on: Stratum;
  readonly tooltip: Tooltip;
  readonly switched: () => void;
};

/** What the chronicle screen hands its overlay. */
type OverlayOf = EndingOf & {
  readonly scene: OverlayScene;
  readonly catalogue: Catalogue;
  readonly signs: SignsRead;
  readonly covering: (covered: boolean) => void;
  readonly take: (at: number) => void;
  readonly minimizing: Minimizing;
  /** The capstone's row the landing's panel flies to, asked for as it leaves. */
  readonly capstoneLanding: () => CapstoneLanding;
  /**
   * The next tutorial due whose thing stands where it is asked for, taken off those waiting; nothing
   * where none is, nor, for one on the screen, while something plays out there.
   */
  readonly tutorialDue: (on: StandsIn) => DueTutorial | undefined;
  /** Told as a window has risen whole, ahead of the tutorial due over it. */
  readonly windowRisen: () => void;
};

/**
 * The scrim and what stands on it, on the overlay scene: nothing beneath reacts to a pointer while
 * anything stands, and `covering` is told as the scrim goes up and comes down. The ending screen
 * reads what `paid` answers once the chronicle has ended, and its button leaves through `leave`.
 */
export function createOverlay({
  scene,
  catalogue,
  signs,
  covering,
  take,
  paid,
  leave,
  minimizing,
  capstoneLanding,
  tutorialDue,
  windowRisen,
}: OverlayOf): Overlay {
  const note = createRefusalNote(scene, scene.strata.note);
  /** What stands on the scrim, and nothing while the scrim is down. */
  let carried: Carried | undefined;
  /** The deal standing, so no render raises its window twice; the take lets it go. */
  let standingDeal: Dealing | undefined;
  /** Whether the first render has opened the screen on the capstone's window. */
  let opened = false;
  /** What takes the capstone's landing down at once while it plays, and nothing while none does. */
  let landingDown: (() => void) | undefined;
  /** The capstone's landing among the stages of the play-out heard that it has not played yet. */
  let landingAhead: Group | undefined;

  const browser = standBrowser(scene, catalogue, signs, {
    covering,
    takes: (press) => takes(press),
    back: () => {
      back();
    },
    down: () => {
      note.hide();
    },
    risingLarge: () => {
      note.hide();
    },
  });
  const { inspecting, carries } = browser;
  const endingScreen = standEnding(browser, catalogue, { paid, leave });

  const close = (): void => {
    browser.close();
    carried = undefined;
  };

  /** What the scrim carries replaced, the scrim up for what is raised on it. */
  const raiseOnScrim = (what: Carried): void => {
    carried = what;
    void browser.raise();
  };

  /** What a name names, shown large on top of the stack, over whatever stands. */
  const inspectNamed = (name: Name): void => {
    inspecting.large.named(name);
  };

  /** What its names react with, and lighter under the pointer, as an answer is. */
  const litReactions = (plate: Pick<AnswerPlate, 'nameAt' | 'spotOf' | 'pointed'>): Reactions => {
    const names = reactionsOfNames(plate, inspecting);
    return {
      point(at) {
        names.point(at);
        plate.pointed(at !== undefined);
      },
      rests(at) {
        return names.rests(at);
      },
      inspect(at) {
        names.inspect(at);
      },
    };
  };

  /**
   * An answer's reactions: lit as `litReactions` has it, and, refused, what the note says of it in
   * the tooltip over it after a rest off its names.
   */
  const answerReactions = (plate: AnswerPlate, said: Said): Reactions => {
    const names = litReactions(plate);
    let saying = false;
    return {
      point(at) {
        names.point(at);
        const says = said.length > 0 && at !== undefined && !names.rests(at);
        if (says === saying) return;
        saying = says;
        if (says) nameOver(browser.tooltip, plate.root, said.join('\n'), plate.boxOnSurface());
        else browser.tooltip.hide();
      },
      rests(at) {
        return said.length > 0 || names.rests(at);
      },
      inspect(at) {
        browser.tooltip.hide();
        names.inspect(at);
      },
    };
  };

  /**
   * An entry drawn, named `<name>-card-<n>` after its window and its place `n`, carrying what it
   * stands and the number it was offered as in its data: an answer as its plate, a card as its face,
   * several copies stacked.
   */
  const unlaidOf = (offered: Offered, name: string, index: number): Unlaid => {
    const named = `${name}-card-${index}`;
    switch (offered.shows) {
      case 'answer': {
        const plate = createAnswerPlate(scene, offered.answer, offered.refusal);
        plate.root.setName(named).setData('at', offered.at);
        return {
          width: ANSWER_WIDTH,
          height: plate.height,
          lay(left, top, height) {
            plate.root.setPosition(left, top);
            plate.standTall(height);
            const box = { x: left, y: top, width: ANSWER_WIDTH, height };
            return {
              part: plate.root,
              box,
              own: box,
              reactions: answerReactions(plate, refused(offered.costs, offered.refusal)),
            };
          },
        };
      }
      case 'card':
        return {
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          lay(left, top) {
            if (offered.copies > 1) {
              const { stacked, root, box, liesUnder, reactions } = countedStackOf(
                { scene, inspecting },
                {
                  shown: offered.face,
                  copies: offered.copies,
                  left,
                  top,
                  name: named,
                  holder: `${name}-stack-${index}`,
                  refusal: offered.refusal,
                },
              );
              stacked.card.root.setData('at', offered.at);
              return { part: root, box, liesUnder, own: stacked.face, reactions };
            }
            const drawn = createCardFace(scene, offered.face, offered.refusal);
            drawn.root
              .setPosition(left + CARD_WIDTH / 2, top + CARD_HEIGHT)
              .setName(named)
              .setData('at', offered.at);
            const box = { x: left, y: top, width: CARD_WIDTH, height: CARD_HEIGHT };
            return {
              part: drawn.root,
              box,
              liesUnder: drawn.cardAt,
              own: box,
              reactions: reactionsOf(drawn, offered.face, inspecting),
            };
          },
        };
    }
  };

  /**
   * An entry laid, a left click on it running `press` where it answers one, heard as `sound`; where the
   * rules refuse the entry, which darkens an answer, that click is refused and heard as nothing.
   */
  const heldOf = (
    entry: Placed,
    press: () => (() => void) | undefined,
    sound?: SoundEffectName,
  ): Held => ({
    box: entry.box,
    liesUnder: entry.liesUnder,
    reactions: entry.reactions,
    get press() {
      return press();
    },
    sound: playable(entry.refusal) ? sound : undefined,
    refused: () => press() !== undefined && !playable(entry.refusal),
  });

  /**
   * A window laid from its title down: its title on the kit's ribbon, its lore, then what `body`
   * lays from the top it is handed; the lore stands over what scrolls under it. Answers a box of the
   * panel's as the screen shows it, across and scrolled, the ribbon's box, and what `body` laid.
   */
  const layWindow = <Laid extends Filled>(
    name: string,
    { heading, lore }: Titled,
    body: (top: number) => Laid,
  ): {
    readonly asShown: (box: Box) => Box;
    readonly ribbon: () => Box;
    readonly laid: Laid;
  } => {
    const { foot: ribbonFoot, ribbon } = browser
      .raiseTitle(name, heading)
      .standAt(DEAL_RIBBON_MIDDLE);
    const told = addText(scene, 0, 0, lore, {
      fontFamily: UI_FONT,
      fontSize: '20px',
      color: css(LOOK.paleInk),
      align: 'center',
      wordWrap: balancedWrap(LORE_WIDTH),
    })
      .setName(`${name}-lore`)
      .setOrigin(0.5, 0);
    told.setY(ribbonFoot + LORE_UNDER_RIBBON + told.y - ownBoxOf(told).y);

    const laid = body(told.y + told.height + ROW_UNDER_LORE);
    const panel = browser.lay({
      name,
      top: ribbonFoot + MARGIN,
      parts: laid.parts,
      held: laid.held,
      foot: laid.foot,
    });
    carries(
      placedWhileUp(told, () => {
        told.setX(screenSize().width / 2);
      }),
    );
    const asShown = (box: Box): Box => ({
      ...box,
      x: box.x + panel.across,
      y: box.y - panel.offset,
    });
    return { asShown, ribbon, laid };
  };

  /**
   * The window's entries in centred rows from `top`, each as tall as its tallest, reacting to the
   * pointer only while `live` holds, a left click on one then running `pressed`.
   */
  const rowsOf = (
    name: string,
    entries: readonly Offered[],
    top: number,
    pressed: (entry: Placed) => void,
    live: () => boolean,
  ): Filled => {
    const room = DESIGN_WIDTH - 2 * MARGIN;
    const unlaid = entries.map((offered, index) => unlaidOf(offered, name, index));
    const width = Math.max(...unlaid.map((each) => each.width));
    const columns = Math.max(1, Math.floor((room + GRID_GAP) / (width + GRID_GAP)));

    const placed: Placed[] = [];
    let rowTop = top;
    for (let first = 0; first < entries.length; first += columns) {
      const row = unlaid.slice(first, first + columns);
      const height = Math.max(...row.map((each) => each.height));
      const spanX = row.length * width + (row.length - 1) * GRID_GAP;
      for (const [column, each] of row.entries()) {
        const left = (DESIGN_WIDTH - spanX) / 2 + column * (width + GRID_GAP);
        placed.push({ ...entries[first + column], ...each.lay(left, rowTop, height) });
      }
      rowTop += height + GRID_GAP;
    }
    return {
      parts: placed.map(({ part }) => part),
      held: placed.map((entry) =>
        heldOf(
          { ...entry, reactions: reactingWhile(live, entry.reactions) },
          () =>
            live()
              ? () => {
                  pressed(entry);
                }
              : undefined,
          'press',
        ),
      ),
      foot: rowTop - GRID_GAP,
    };
  };

  /**
   * The capstone on one panel from `top`, its column beside a card to each thing its text names, a
   * left click anywhere on the panel running `closing`, and nothing of it reacting to the pointer once
   * it no longer `stays` in its window; what of it flies, and the box it covers in the window's panel.
   */
  const capstoneOnPanel = (
    shown: AnswerShown,
    top: number,
    closing: () => void,
    stays: () => boolean,
  ): Filled & { readonly flies: Flies; readonly box: Box } => {
    const column = createAnswerColumn(scene, shown, NO_REFUSAL);
    column.root.setName('capstone-card-0');
    const placed = namedOnce(column.named).map(({ reference, number }, at): Placed => {
      const face = namedFace(catalogue, reference, shown.reading, signs());
      const offered = offeredCard(face, at, copiesOf(reference, number));
      const left = ANSWER_WIDTH + GRID_GAP + at * (CARD_WIDTH + GRID_GAP);
      return {
        ...offered,
        ...unlaidOf(offered, 'capstone-named', at).lay(left, AROUND_CARDS, CARD_HEIGHT),
      };
    });
    const width =
      placed.length === 0
        ? ANSWER_WIDTH
        : Math.max(...placed.map(({ box }) => box.x + box.width)) + AROUND_CARDS;
    const height = Math.max(
      column.height,
      placed.length === 0 ? 0 : CARD_HEIGHT + 2 * AROUND_CARDS,
    );
    column.root.setY((height - column.height) / 2);
    const lit = createLitPanel(scene, 0xffffff);
    lit.panel.setName('capstone-plate');
    lit.stand({ x: 0, y: 0, width, height });

    const left = (DESIGN_WIDTH - width) / 2;
    const holder = scene.add.container(left, top, [
      lit.panel,
      lit.veil,
      column.root,
      ...placed.map(({ part }) => part),
    ]);
    const onPanel = (box: Box): Box => ({ ...box, x: left + box.x, y: top + box.y });
    const whole: Held = {
      box: onPanel({ x: 0, y: 0, width, height }),
      reactions: reactingWhile(
        stays,
        litReactions({
          nameAt: column.nameAt,
          spotOf: column.spotOf,
          pointed(on) {
            lit.veil.setVisible(on);
          },
        }),
      ),
      press: closing,
    };
    return {
      parts: [holder],
      held: [
        ...placed.map((entry) =>
          heldOf(
            { ...entry, box: onPanel(entry.box), reactions: reactingWhile(stays, entry.reactions) },
            () => closing,
          ),
        ),
        whole,
      ],
      foot: top + height,
      box: whole.box,
      flies: {
        holder,
        size: { width, height },
        unlit() {
          lit.veil.setVisible(false);
        },
      },
    };
  };

  /** A pile's browse raised, laid out as the civilization's browse lays out a civilization. */
  const showBrowse = (pile: PileKind, chronicle: Chronicle): void => {
    const cards = pileOf(chronicle, pile);
    carried = { stands: 'browse' };
    browser.browse({
      name: 'browse',
      heading: text(`browse.${pile}`, { count: cards.length }),
      stacks: pileStacksOf(catalogue, cards, cardName).map(({ card, copies }) => ({
        shown: cardFace(catalogue, card, chronicle.citySection.building),
        copies,
        edged: false,
      })),
    });
  };

  /**
   * A window rising out of nothing, everything the scrim's stratum holds fading in together at the
   * wall clock's pace; answers once the fade has ended.
   */
  const riseWhole = (): Promise<void> => {
    const { layer } = scene.strata.scrim;
    stopMotion(scene, layer);
    const fade = atWallClock(
      scene,
      scene.tweens.add({
        targets: layer.setAlpha(0),
        alpha: 1,
        duration: OUT_OF_NOTHING,
        ease: EASE,
      }),
    );
    return ended(fade);
  };

  /**
   * The window of the deal standing first on the chronicle raised, rising out of nothing, taking a
   * left click on an entry and on its Minimize button once it stands whole, the next tutorial due over
   * it raised then. It closes on the take alone, and the landing plays out under the caller.
   */
  const showDeal = (on: Chronicle, deal: Deal): void => {
    playInPlaceOfPress(scene.game, 'deal-rising');
    void browser.raise();
    const { entries, ...titled } = dealt(catalogue, on, deal);
    /** Whether the window hears the pointer: once it stands whole, and while nothing stands over it. */
    const live = (): boolean => dealing.whole && carried === dealing;
    const { asShown, ribbon, laid } = layWindow('deal', titled, (top) =>
      rowsOf(
        'deal',
        entries,
        top,
        ({ costs, refusal, own, at }) => {
          if (!playable(refusal)) {
            const { x, y, width } = asShown(own);
            browser.tooltip.hide();
            note.overCard(refused(costs, refusal), x + width / 2, y);
            return;
          }
          standingDeal = undefined;
          close();
          take(at);
        },
        live,
      ),
    );
    const dealing: Dealing = {
      stands: 'deal',
      shown: () => ({
        ribbon: ribbon(),
        entries: laid.held.map(({ box }) => asShown(box)),
        minimize: button.laid(),
      }),
      whole: false,
      minimized: undefined,
    };
    carried = dealing;
    standingDeal = dealing;
    const button = createMinimizeButton(
      scene,
      scene.strata.scrim,
      browser.tooltip,
      { name: 'deal-minimize', ribbon, sunk: false, live },
      () => {
        browser.tooltip.hide();
        dealing.minimized = browser.setAside();
        carried = undefined;
        minimizedDeal.show(titled.heading);
        minimizing.switched();
        tutor();
      },
    );
    carries(button.face);
    carries(button.sign);
    void riseWhole().then(() => {
      dealing.whole = true;
      // An ending raised mid-rise has wiped the window, its button with it.
      if (standingDeal !== dealing) return;
      button.dress();
      risen();
    });
  };

  const bringBack = (): void => {
    const dealing = standingDeal;
    const aside = dealing?.minimized;
    if (dealing === undefined || aside === undefined) {
      throw new Error('no deal window stands minimized');
    }
    dealing.minimized = undefined;
    minimizedDeal.hide();
    minimizing.switched();
    carried = dealing;
    aside.standAgain();
  };

  const minimizedDeal = createMinimized(
    minimizing.on,
    minimizing.tooltip,
    DEAL_RIBBON_MIDDLE,
    bringBack,
  );

  /** The tutorial raised in the place of what stands; seen once it closes, onto the next due. */
  const showTutorial = (due: DueTutorial): void => {
    void browser.raise();
    carried = {
      stands: 'tutorial',
      tutorial: raiseTutorial(browser, due, 'screen', () => {
        due.seen();
        replace(tutor);
      }),
      over: undefined,
    };
  };

  /**
   * The tutorial raised over the window, which stands under it as it stood and hears nothing; seen
   * once it closes, the window standing live again, onto the next due over it.
   */
  const showTutorialOver = (over: Tutored, due: DueTutorial): void => {
    const takeDown = browser.raiseOver();
    carried = {
      stands: 'tutorial',
      tutorial: raiseTutorial(browser, due, 'window', () => {
        takeDown();
        due.seen();
        carried = over;
        tutor();
      }),
      over,
    };
  };

  /** What stands on the scrim under the tutorial raised over it, else what the scrim carries. */
  const beneath = (): Carried | undefined =>
    carried?.stands === 'tutorial' && carried.over !== undefined ? carried.over : carried;

  /** What stands on the scrim, where it is a window standing whole a tutorial is raised over. */
  const wholeWindow = (standing: Carried | undefined): Tutored | undefined => {
    switch (standing?.stands) {
      case 'deal':
        return standing.whole ? standing : undefined;
      case 'capstone':
        return standing.raised === 'landing' && landingWhole(standing) ? standing : undefined;
      case 'ending':
        return standing.whole ? standing : undefined;
      case undefined:
      case 'browse':
      case 'tutorial':
        return undefined;
    }
  };

  const tutor = (): void => {
    if (carried === undefined) {
      const due = tutorialDue('screen');
      if (due !== undefined) showTutorial(due);
      return;
    }
    const over = wholeWindow(carried);
    if (over === undefined) return;
    const due = tutorialDue('window');
    if (due !== undefined) showTutorialOver(over, due);
  };

  /** A window risen whole: what it meets read, and the next tutorial due over it raised. */
  const risen = (): void => {
    windowRisen();
    tutor();
  };

  /**
   * What stands taken down, whatever `next` raises standing in its place, the scrim standing on
   * between the two; the scrim down where it raises nothing.
   */
  const replace = (next: () => void): void => {
    carried = undefined;
    next();
    if (carried === undefined) close();
  };

  /** Whether a window of the chronicle's own stands on the scrim, a deal's or its ending's. */
  const dealOrEndingStands = (): boolean => {
    switch (carried?.stands) {
      case 'deal':
      case 'ending':
        return true;
      case undefined:
      case 'browse':
      case 'capstone':
      case 'tutorial':
        return false;
    }
  };

  /** The capstone's window, closed, heard going where no deal and no ending has risen in its place. */
  const capstoneHeardGoing = (): void => {
    if (!dealOrEndingStands()) playInPlaceOfPress(scene.game, 'window-going');
  };

  /**
   * The capstone's window closed: the opening's closes onto the screen as the chronicle stands, the
   * landing's takes no press until it stands whole and then leaves for the ledger, and the one the
   * player asked for closes onto the screen as it stood.
   */
  const closeCapstone = (closing: Capstone): void => {
    switch (closing.raised) {
      case 'opening':
        replace(() => {
          standAs(closing.on);
        });
        capstoneHeardGoing();
        return;
      case 'landing':
        switch (closing.phase) {
          case 'rising':
          case 'leaving':
            return;
          case 'whole':
            leaveForLedger(closing);
            capstoneHeardGoing();
            return;
          case 'let go':
            close();
            closing.closed();
            standAs(closing.onto);
            capstoneHeardGoing();
            return;
        }
        return;
      case 'asked':
        replace(tutor);
        capstoneHeardGoing();
        return;
    }
    const unlisted: never = closing;
    throw new Error(`no raising is ${JSON.stringify(unlisted)}`);
  };

  /**
   * The landing's window leaving for the ledger, told it closed once the row has opened; a ledger no
   * longer waiting for the panel takes it all down at once.
   */
  const leaveForLedger = (closing: LandingWindow): void => {
    const lands = capstoneLanding();
    if (lands.target() === undefined) {
      close();
      closing.closed();
      return;
    }
    closing.phase = 'leaving';
    lands.flies();
    browser.tooltip.hide();
    inspecting.small.down();
    const { holder, size, unlit } = closing.panel;
    unlit();

    const { tx, ty } = holder.getWorldTransformMatrix();
    const from = { x: tx, y: ty, ...size };
    holder.parentContainer?.remove(holder);
    const { leaving } = scene.strata;
    leaving.layer.add(holder.setPosition(from.x, from.y));
    const glow = createGlow(scene, CAPSTONE_GLOWS.row, 'capstone-flight-glow');
    leaving.layer.add([...glow.slices]);

    const { layer } = scene.strata.scrim;
    /** The window's last, once its fade has ended or its landing is taken down. */
    const gone = (): void => {
      if (carried === closing) close();
      layer.setAlpha(1);
    };
    const fade = scene.tweens.add({
      targets: layer,
      alpha: 0,
      duration: INTO_NOTHING,
      ease: EASE,
      onComplete: gone,
    });
    const end = (): void => {
      landingDown = undefined;
      flight.stop();
      fade.stop();
      gone();
      holder.destroy();
      for (const slice of glow.slices) slice.destroy();
    };
    const fly = (share: number): void => {
      const target = lands.target();
      if (target === undefined) {
        end();
        closing.closed();
        return;
      }
      const at = flightAt(share, from, boxAcross(target, leaving.at));
      holder
        .setPosition(at.box.x, at.box.y)
        .setScale(at.box.width / from.width, at.box.height / from.height)
        .setAlpha(at.alpha);
      glow.stand(at.box, at.glow.reach);
      glow.strength(at.glow.strength * at.alpha);
    };
    const flight = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: PANEL_FLIGHT,
      onUpdate: (counter) => {
        fly(counter.getValue() ?? 0);
      },
      onComplete: () => {
        end();
        void lands.land().then(closing.closed);
      },
    });
    landingDown = () => {
      end();
      closing.closed();
    };
    fly(0);
  };

  /**
   * The light the landing's window rises under, carried ahead of the window so it stands under it: the
   * screen's edges glowing in the capstone's red, and the ring of light over its flare about the
   * ribbon's middle, drawing nothing until it plays.
   */
  const landingLight = (): { readonly flash: RingedStampMark } => {
    browser.raiseEdges('capstone-edges-glow').strength(1);
    const flash = ringedStampMark(scene);
    carries(flash.root.setName('capstone-flash'));
    placedWhileUp(flash.root, () => {
      flash.root.setPosition(screenSize().width / 2, DEAL_RIBBON_MIDDLE);
    });
    return { flash };
  };

  /**
   * The landing's window rising out of nothing under its light, as a deal's does, and standing whole
   * as the flash plays, the next tutorial due over it raised then; a play-out let go of stands it
   * whole at once, with no flash, closing as it stands.
   */
  const riseLanding = (
    landing: LandingWindow,
    { flash }: { readonly flash: RingedStampMark },
  ): void => {
    let flashing: Phaser.Tweens.Tween | undefined;
    const letGo = (): void => {
      landingDown = undefined;
      landing.phase = 'let go';
      stopMotion(scene, scene.strata.scrim.layer);
      scene.strata.scrim.layer.setAlpha(1);
      flashing?.stop();
      risen();
    };
    landingDown = letGo;
    void riseWhole().then(() => {
      if (landing.phase !== 'rising') return;
      if (carried !== landing) {
        if (landingDown === letGo) landingDown = undefined;
        return;
      }
      landing.phase = 'whole';
      flashing = playRingedLight(scene, flash, LOOK.capstone);
      risen();
    });
  };

  /**
   * The capstone's window laid on the scrim over the chronicle, reading the lore of the moment, a left
   * press on its panel running `closing` and its panel reacting while it `stays`; what of the panel
   * flies, and its box as the screen shows it.
   */
  const layCapstone = (
    on: Chronicle,
    closing: () => void,
    stays: () => boolean,
  ): { readonly flies: Flies; readonly shown: () => Box } => {
    const shown = capstoneShown(catalogue, on);
    const titled: Titled = {
      heading: text('capstone.word'),
      lore: capstoneLore(shown.id, capstoneLanded(on) ? 'landing' : 'opening'),
    };
    const { asShown, laid } = layWindow('capstone', titled, (top) =>
      capstoneOnPanel(shown, top, closing, stays),
    );
    return { flies: laid.flies, shown: () => asShown(laid.box) };
  };

  /**
   * The capstone's window the screen's opening or the player raises. A left press on its panel closes
   * the window, as a press beside it does.
   */
  const showCapstone = (
    announcement: Extract<Capstone, { readonly raised: 'opening' | 'asked' }>,
  ): void => {
    playInPlaceOfPress(scene.game, 'window-coming');
    raiseOnScrim(announcement);
    layCapstone(
      announcement.on,
      () => {
        closeCapstone(announcement);
      },
      () => true,
    );
  };

  /**
   * The capstone's window its landing raises over the chronicle, under its light, told `closed` once
   * it has closed and landed into the ledger; its panel reacts to nothing while a tutorial stands
   * over it, nor once it leaves.
   */
  const showLanding = (on: Chronicle, closed: () => void): void => {
    void browser.raise();
    const light = landingLight();
    const { flies, shown } = layCapstone(
      on,
      () => {
        closeCapstone(landing);
      },
      () => carried === landing && landing.phase !== 'leaving',
    );
    const landing: LandingWindow = {
      stands: 'capstone',
      on,
      raised: 'landing',
      closed,
      phase: 'rising',
      panel: flies,
      shown,
      onto: on,
    };
    carried = landing;
    riseLanding(landing, light);
  };

  /** The capstone's landing played, answering once its window has closed and landed into the ledger. */
  const playLanding = (landing: Group): Promise<void> => {
    landingAhead = undefined;
    return new Promise((closed) => {
      showLanding(landing.chronicle, closed);
    });
  };

  /**
   * The ending screen raised as the chronicle ends, in the place of the deal it was waiting on, the
   * deal's window minimized or not: it stands on the scrim for good, the next tutorial due over it
   * raised once it stands whole.
   */
  const raiseEnding = (chronicle: Chronicle, ending: Ending): Promise<void> => {
    if (standingDeal?.minimized !== undefined) minimizedDeal.hide();
    standingDeal = undefined;
    const screen: EndingOnScrim = { stands: 'ending', whole: false };
    carried = screen;
    playStinger(chronicle.age, ending.outcome);
    return endingScreen.raise(chronicle, ending, () => {
      screen.whole = true;
      risen();
    });
  };

  /** Whether the landing's window stands on the scrim, rising, whole or let go of, and not leaving it. */
  const landingStands = (landing: LandingWindow): boolean => {
    switch (landing.phase) {
      case 'rising':
      case 'whole':
      case 'let go':
        return true;
      case 'leaving':
        return false;
    }
  };

  /** Whether the landing's window stands whole on the scrim, its rise ended or let go of, and not leaving it. */
  const landingWhole = (landing: LandingWindow): boolean => {
    switch (landing.phase) {
      case 'whole':
      case 'let go':
        return true;
      case 'rising':
      case 'leaving':
        return false;
    }
  };

  /**
   * What stands over the chronicle as it stands: its ending screen, else the deal it waits on, else
   * the next tutorial due; under the landing's window standing, a tutorial over it or not, nothing
   * until it closes onto the chronicle.
   */
  const standAs = (chronicle: Chronicle): void => {
    const standing = beneath();
    if (
      standing?.stands === 'capstone' &&
      standing.raised === 'landing' &&
      landingStands(standing)
    ) {
      standing.onto = chronicle;
      return;
    }
    const { ending } = chronicle;
    if (ending !== undefined) {
      if (endingScreen.raised) endingScreen.stand();
      else void raiseEnding(chronicle, ending);
    } else if (chronicle.deals[0] !== undefined && standingDeal === undefined)
      showDeal(chronicle, chronicle.deals[0]);
    else tutor();
  };

  const back = (): boolean => {
    if (carried === undefined) return false;
    switch (carried.stands) {
      case 'browse':
        playInPlaceOfPress(scene.game, 'window-going');
        replace(tutor);
        return true;
      case 'capstone':
        closeCapstone(carried);
        return true;
      case 'tutorial':
        return true;
      case 'deal':
      case 'ending':
        return false;
    }
  };

  const grouped = (stage: Group): Promise<void> | undefined => {
    switch (stage.name) {
      case 'capstone-landing':
        playStinger(stage.chronicle.age, 'capstone-landed');
        return playLanding(stage);
      case 'capstone-continued':
      case 'played':
      case 'refused':
      case 'assign':
      case 'claim':
      case 'neutral-played':
      case 'strike':
      case 'income':
      case 'grow':
      case 'turn':
      case 'enemy-phase':
      case 'deal':
      case 'answer':
      case 'reward':
      case 'choice':
      case 'attack':
      case 'capture':
        return undefined;
    }
  };

  /**
   * Every press the scrim holds while anything stands on it and no card stands large over it: the
   * back key steps a tutorial on, walks anything else back and raises the menu where it has nothing
   * left to walk, and every other key is swallowed.
   */
  const takes = (press: Bind): boolean => {
    if (carried === undefined) return false;
    if (!boundTo(press, 'back')) return true;
    if (carried.stands === 'tutorial') carried.tutorial.step();
    else if (!back()) raiseMenu(scene);
    return true;
  };

  return {
    browse: showBrowse,
    inspect(chronicle: Chronicle, card: ChronicleCard): void {
      inspecting.large.show(cardFace(catalogue, card, chronicle.citySection.building));
    },
    inspectNamed,
    raiseCapstone(chronicle: Chronicle): void {
      showCapstone({ stands: 'capstone', on: chronicle, raised: 'asked' });
    },
    takeDown(): void {
      landingDown?.();
    },
    minimized(): boolean {
      return standingDeal?.minimized !== undefined;
    },
    bringBack,
    windowWhole(): TutoredWindow | undefined {
      const whole = wholeWindow(beneath());
      switch (whole?.stands) {
        case 'deal':
          return 'deal';
        case 'capstone':
          return 'landing';
        case 'ending':
          return 'ending';
        case undefined:
          return undefined;
      }
    },
    endingShown: () => endingScreen.shown(),
    dealShown(): DealShown {
      if (standingDeal === undefined) throw new Error('no deal window stands');
      return standingDeal.shown();
    },
    landingPanel(): Box {
      const standing = beneath();
      if (standing?.stands !== 'capstone' || standing.raised !== 'landing') {
        throw new Error('no window the capstone’s landing raises stands');
      }
      return standing.shown();
    },
    render(chronicle: Chronicle): void {
      if (opened) {
        standAs(chronicle);
        return;
      }
      opened = true;
      showCapstone({ stands: 'capstone', on: chronicle, raised: 'opening' });
    },
    tutor,
    hear(stages) {
      landingAhead = [...walked(stages)].find(
        (stage): stage is Group => stage.kind === 'group' && stage.name === 'capstone-landing',
      );
    },
    cutShort() {
      if (landingAhead === undefined) return;
      void playLanding(landingAhead);
      landingDown?.();
    },
    play(stage: Stage): Promise<void> | undefined {
      switch (stage.kind) {
        case 'change':
          break;
        case 'group':
          if (stage.stages.length > 0) return grouped(stage);
          break;
      }
      const { ending } = stage.chronicle;
      if (ending !== undefined && !endingScreen.raised) return raiseEnding(stage.chronicle, ending);
      // A deal stands before its play-out ends — a capture's before the captures after it resolve, a
      // card's before what its play reads — so the window waits for the render the play-out ends
      // on, which a render of this stage would pre-empt.
      return dealWaiting(stage.chronicle) ? Promise.resolve() : undefined;
    },
    raisesWindow(stage: Stage): boolean {
      switch (stage.kind) {
        case 'change':
          return dealWaiting(stage.chronicle) && !dealWaiting(stage.before);
        case 'group':
          return stage.name === 'capstone-landing';
      }
    },
  };
}

/** What reacts with those reactions while `live` holds, and reacts with nothing once it does not. */
function reactingWhile(live: () => boolean, reactions: Reactions): Reactions {
  return {
    point(at) {
      reactions.point(live() ? at : undefined);
    },
    rests: (at) => live() && reactions.rests(at),
    inspect(at) {
      if (live()) reactions.inspect(at);
    },
  };
}

/** The copies a name stands for: a card's the number written before it, one where none is; anything else's one. */
function copiesOf(reference: Reference, number: string | undefined): number {
  return reference.kind === 'card' && number !== undefined ? Number(number) : 1;
}

/**
 * What the deal window reads of a deal: its title, what stands where the lore does, and its entries
 * in the order dealt — an answer as it reads on the chronicle, with what refuses it there, a reward as
 * the card of the deck it is, in its copies, a card dealt as the card of the pile it is.
 */
function dealt(catalogue: Catalogue, chronicle: Chronicle, deal: Deal): Dealt {
  const { building } = chronicle.citySection;
  switch (deal.of) {
    case 'event':
      return {
        heading: eventName(deal.event),
        lore: eventLore(deal.event),
        entries: offered(catalogue, chronicle, deal).map(
          (id, at): Offered => ({
            shows: 'answer',
            answer: answerShown(catalogue, chronicle, deal.event, id),
            costs: answerCost(catalogue, chronicle, answerOf(catalogue, deal.event, id)),
            refusal: answerRefusal(catalogue, chronicle, deal.event, id),
            at,
          }),
        ),
      };
    case 'capture':
      return {
        heading: buildingName(deal.building),
        lore: captureLore(deal.building),
        entries: offered(catalogue, chronicle, deal).map((id, at) =>
          offeredCard(cardFaceAtStart(catalogue, id, building), at, deal.rewards[id]),
        ),
      };
    case 'card':
      return {
        heading: cardName(dealingCard(chronicle, deal).id),
        lore: text('deal.card'),
        entries: dealtCards(catalogue, chronicle, deal).map((card, at) =>
          offeredCard(cardFace(catalogue, card, building), at, 1),
        ),
      };
  }
}
