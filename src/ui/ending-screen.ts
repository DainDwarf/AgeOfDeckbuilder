import type Phaser from 'phaser';
import type { Payment } from '../rules/campaign';
import type { Catalogue } from '../rules/catalogue';
import { type Chronicle, type DefeatCause, type Ending, onSettlePhase } from '../rules/state';
import type { Browser } from './browse';
import { EASE, ended, stopMotion } from './card-motion';
import { createLargeRibbon } from './chrome';
import {
  addText,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  offMiddle,
  placedWhileUp,
  type SizedStyle,
  UI_FONT,
} from './design-space';
import { css, LOOK } from './look';
import { BUTTON_HEIGHT, createButton } from './menu';
import { drawPaymentLedger, type Positioned, paymentLedgerOf } from './payment-ledger';
import { defeatLine, text, victoryLine } from './text';

/** What the ending screen is handed: what the chronicle paid once it has ended, and the way out. */
export type EndingOf = {
  readonly paid: () => Payment | undefined;
  readonly leave: () => void;
};

/** The ending screen of the chronicle screen, standing on the browser's scrim. */
export type EndingScreen = {
  /** Whether it has been raised: a chronicle raises it once and no more. */
  readonly raised: boolean;
  /**
   * The screen raised over the chronicle that has ended, rising with the scrim out of nothing and a
   * little low; settles once it has risen, however the rise ended.
   */
  raise(chronicle: Chronicle, ending: Ending): Promise<void>;
  /** The rise cut short and stood up where it was going. */
  stand(): void;
};

/**
 * What of an ended chronicle its ending screen reads: how it ended, the capstone it was on, and what
 * it paid, its achievements read in its age.
 */
type Ended = Pick<Chronicle, 'timeline' | 'age'> & {
  readonly ending: Ending;
  readonly payment: Payment;
};

/** The ending screen drawn, and its button. */
type Drawn = {
  readonly screen: Phaser.GameObjects.Container;
  readonly button: Phaser.GameObjects.NineSlice;
};

/** The ending screen on the browser: its button dead until it has risen. */
export function standEnding(
  browser: Browser,
  catalogue: Catalogue,
  { paid, leave }: EndingOf,
): EndingScreen {
  const { scene } = browser;
  let raisedYet = false;
  /** The screen still coming up, its button dead until `risen`. */
  let rising: Drawn | undefined;

  /** The rise over, however it ended: the button reacts from here. */
  const risen = (): void => {
    const drawn = rising;
    if (drawn === undefined) return;
    rising = undefined;
    drawn.button.setInteractive();
  };

  const endedOf = (chronicle: Chronicle, ending: Ending): Ended => {
    const payment = paid();
    if (payment === undefined) throw new Error('the chronicle ended with no payment held');
    return { ending, timeline: chronicle.timeline, age: chronicle.age, payment };
  };

  return {
    get raised() {
      return raisedYet;
    },
    raise(chronicle, ending) {
      const on = endedOf(chronicle, ending);
      const climb = { duration: 1200, ease: EASE };
      const scrimRisen = browser.raise(climb);
      raisedYet = true;
      const drawn = drawEnding(scene, catalogue, on, leave);
      const centred = scene.add.container(0, 0, [drawn.screen.setAlpha(0).setY(12)]);
      browser.carries(
        placedWhileUp(centred, () => {
          const { x, y } = offMiddle();
          centred.setPosition(x, y);
        }),
      );
      rising = drawn;
      // A wipe destroys the screen mid-rise, and a destroyed button throws at `setInteractive`.
      drawn.screen.once('destroy', () => {
        if (rising === drawn) rising = undefined;
      });
      return Promise.all([
        scrimRisen,
        ended(scene.tweens.add({ targets: drawn.screen, alpha: 1, y: 0, ...climb })),
      ]).then(() => {
        if (rising === drawn) risen();
      });
    },
    stand() {
      const drawn = rising;
      if (drawn === undefined) return;
      browser.standWhole();
      stopMotion(scene, drawn.screen);
      drawn.screen.setAlpha(1).setY(0);
      risen();
    },
  };
}

const STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '22px',
  fontStyle: 'normal',
  color: css(LOOK.paleInk),
};

/** How tall the room the outcome stands in is, its ribbon centred in it. */
const OUTCOME_ROOM = 82;

/**
 * The chronicle ended, on the screen that says so: the outcome on its ribbon, under it the ledger of
 * what it paid and under that its button, one block centred on the screen. The button is drawn dead.
 */
function drawEnding(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  on: Ended,
  leave: () => void,
): Drawn {
  const said = says(on);
  const gap = 44;
  const outcome = createLargeRibbon(scene, said.title, 'ending');
  outcome.place(DESIGN_WIDTH / 2, OUTCOME_ROOM / 2);
  const line = addText(scene, DESIGN_WIDTH / 2, OUTCOME_ROOM + 24, said.line, STYLE);
  line.setOrigin(0.5, 0).setName('ending-line');
  const ledger = drawPaymentLedger(
    scene,
    paymentLedgerOf(catalogue, on.age, on.payment),
    { style: STYLE, pitch: 34 },
    'ending',
    line.y + line.height + gap,
  );

  const buttonY = ledger.totalBottom + gap + BUTTON_HEIGHT / 2;
  const button = createButton(
    scene,
    'gold',
    DESIGN_WIDTH / 2,
    buttonY,
    'end-chronicle',
    text('ending.end-chronicle'),
    leave,
  );
  button.face.disableInteractive();
  const parts: Positioned[] = [
    outcome.ribbon,
    outcome.title,
    line,
    ...ledger.parts,
    button.face,
    button.label,
  ];

  const lowered = (DESIGN_HEIGHT - (buttonY + BUTTON_HEIGHT / 2)) / 2;
  for (const part of parts) part.y += lowered;
  const screen = scene.add.container(0, 0, parts).setName(on.ending.outcome);
  return { screen, button: button.face };
}

/** What the ending screen reads: its outcome, and the one line under it. */
function says({ ending, timeline }: Ended): { title: string; line: string } {
  switch (ending.outcome) {
    case 'victory':
      return { title: text('victory.title'), line: victoryLine(timeline.capstone.id) };
    case 'defeat':
      return { title: text('defeat.title'), line: defeatSaid(ending, timeline.capstone.id) };
  }
}

/**
 * The line the defeat screen reads: its cause's, the capstone's where its trial was failed, and the
 * settle phase's for a chronicle abandoned before its first turn.
 */
function defeatSaid(
  ending: { readonly cause: DefeatCause; readonly turn: number },
  capstone: string,
): string {
  const { cause, turn } = ending;
  switch (cause) {
    case 'capture':
    case 'population':
    case 'removal':
      return text(`defeat.${cause}`, { turn });
    case 'capstone':
      return defeatLine(capstone, turn);
    case 'abandon':
      return onSettlePhase(ending)
        ? text('defeat.abandon-settle-phase')
        : text('defeat.abandon', { turn });
  }
}
