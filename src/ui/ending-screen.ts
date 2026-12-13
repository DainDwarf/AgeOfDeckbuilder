import Phaser from 'phaser';
import type { Payment } from '../rules/campaign';
import type { Catalogue } from '../rules/catalogue';
import { type Chronicle, type DefeatCause, type Ending, onSettlePhase } from '../rules/state';
import { type Breath, cycle } from './breath';
import type { Browser } from './browse';
import { EASE, ended } from './card-motion';
import { createLargeRibbon, type GlowShown } from './chrome';
import type { RibbonPiece } from './chrome-kit';
import {
  addText,
  type Box,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  offMiddle,
  type Point,
  placedWhileUp,
  type SizedStyle,
  UI_FONT,
} from './design-space';
import {
  ENDING_RISE,
  type PayoutRowAt,
  payoutRowAt,
  payoutRowStart,
  payoutTotalAt,
  payoutWholeAfter,
  type RibbonSize,
  ribbonGlintsAt,
  STANDING_GLINT,
  standingGlintsAt,
  VICTORY_GLOW,
  VICTORY_GLOW_FILE,
  VICTORY_LIGHT_FROM,
} from './ending-shape';
import { drawParticles, FLOURISH } from './flourish';
import { goldLight } from './learned-flourish';
import { css, LOOK } from './look';
import { BUTTON_HEIGHT, createButton } from './menu';
import {
  type DrawnPayout,
  type DrawnPayoutRow,
  drawPayout,
  type Positioned,
  payoutOf,
} from './payout';
import { ROW_GLINT_STARS } from './row-flourish';
import { achievementReached, defeatLine, text, victoryLine } from './text';
import { addedLight, playRingedLight, type RingedStampMark, ringedStampMark } from './war-stamps';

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
   * little low, in its outcome's dress, `whole` told once its payout stands whole and its button
   * reacts; settles once it has risen, however the rise ended, its payout coming from there.
   */
  raise(chronicle: Chronicle, ending: Ending, whole: () => void): Promise<void>;
  /**
   * The rise cut short and the screen stood at its end, its payout whole and its button reacting; a
   * screen that has risen is left as it stands.
   */
  stand(): void;
  /** The screen raised as it shows its payout and its button. */
  shown(): EndingShown;
};

/** The ending screen as it shows its payout, its rows and the influence paid in all, and End chronicle. */
export type EndingShown = { readonly payout: Box; readonly endChronicle: Box };

/**
 * What of an ended chronicle its ending screen reads: how it ended, the capstone it was on, and what
 * it paid, its achievements read in its age.
 */
type Ended = Pick<Chronicle, 'timeline' | 'age'> & {
  readonly ending: Ending;
  readonly payment: Payment;
};

/**
 * What a victory's screen wears in its block: the glints along its ribbon, the ring of light behind
 * it, the ribbon's size, and its middle in the block.
 */
type VictoryDress = {
  readonly glints: readonly Phaser.GameObjects.Image[];
  readonly flash: RingedStampMark;
  readonly ribbon: RibbonSize;
  readonly middle: Point;
};

/**
 * The ending screen drawn: its block, its button, its payout coming, a victory's dress, and the boxes
 * of its payout and its button in the block.
 */
type Drawn = {
  readonly screen: Phaser.GameObjects.Container;
  readonly button: Phaser.GameObjects.NineSlice;
  readonly payout: PayoutComing;
  readonly victory: VictoryDress | undefined;
  readonly boxes: EndingShown;
};

/** A victory's dress playing: its light and its first glints, then the glints that stay while Ambient animation is on. */
type VictoryPlaying = {
  /** The light and the first glints taken down unplayed, the glints that stay standing from here. */
  stand(): void;
  stop(): void;
};

/**
 * The screen still rising: what it rises by, the edges' glow a defeat rises under, a victory's dress,
 * and what is told once it stands whole.
 */
type Rising = {
  readonly drawn: Drawn;
  readonly motions: readonly Phaser.Tweens.Tween[];
  readonly edges: GlowShown | undefined;
  readonly victory: VictoryPlaying | undefined;
  readonly whole: () => void;
};

/** The ending screen on the browser: its button dead until its payout stands whole. */
export function standEnding(
  browser: Browser,
  catalogue: Catalogue,
  { paid, leave }: EndingOf,
): EndingScreen {
  const { scene } = browser;
  let raisedYet = false;
  let rising: Rising | undefined;
  /** The screen raised, drawn and centred on the screen; nothing until it is. */
  let standing:
    | { readonly drawn: Drawn; readonly centred: Phaser.GameObjects.Container }
    | undefined;

  /** End chronicle reacting, the payout standing whole: the screen stands whole, `whole` told. */
  const reacting = (button: Phaser.GameObjects.NineSlice, whole: () => void): void => {
    button.setInteractive();
    whole();
  };

  /** The payout coming from the screen standing whole, End chronicle reacting once it stands whole. */
  const payOut = ({ screen, button, payout }: Drawn, whole: () => void): void => {
    const length = payoutWholeAfter(payout.count);
    if (length === 0) {
      reacting(button, whole);
      return;
    }
    const coming = scene.tweens.addCounter({
      from: 0,
      to: length,
      duration: length,
      onUpdate: (counter) => {
        payout.at(counter.getValue() ?? 0);
      },
      onComplete: () => {
        reacting(button, whole);
      },
    });
    screen.once(Phaser.GameObjects.Events.DESTROY, () => {
      coming.stop();
    });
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
    raise(chronicle, ending, whole) {
      const on = endedOf(chronicle, ending);
      const climb = { duration: ENDING_RISE.length, ease: EASE };
      const scrimRisen = browser.raise(climb);
      raisedYet = true;
      const edges =
        ending.outcome === 'defeat' ? browser.raiseEdges('ending-edges-glow') : undefined;
      const drawn = drawEnding(scene, catalogue, on, leave);
      drawn.payout.at(Number.NEGATIVE_INFINITY);
      const centred = scene.add.container(0, 0, [drawn.screen.setAlpha(0).setY(ENDING_RISE.under)]);
      standing = { drawn, centred };
      browser.carries(
        placedWhileUp(centred, () => {
          const { x, y } = offMiddle();
          centred.setPosition(x, y);
        }),
      );
      const rise = scene.tweens.add({ targets: drawn.screen, alpha: 1, y: 0, ...climb });
      const motions = [rise];
      if (edges !== undefined) {
        edges.strength(0);
        motions.push(
          scene.tweens.addCounter({
            from: 0,
            to: 1,
            ...climb,
            onUpdate: (counter) => {
              edges.strength(counter.getValue() ?? 0);
            },
          }),
        );
      }
      const victory = drawn.victory === undefined ? undefined : playVictory(scene, drawn.victory);
      const state: Rising = { drawn, motions, edges, victory, whole };
      rising = state;
      // A wipe destroys the screen mid-rise, and a destroyed button throws at `setInteractive`.
      drawn.screen.once(Phaser.GameObjects.Events.DESTROY, () => {
        if (rising === state) rising = undefined;
        if (standing?.drawn === drawn) standing = undefined;
        victory?.stop();
      });
      return Promise.all([scrimRisen, ended(rise)]).then(() => {
        if (rising !== state) return;
        rising = undefined;
        payOut(drawn, whole);
      });
    },
    stand() {
      const state = rising;
      if (state === undefined) return;
      rising = undefined;
      const { drawn, motions, edges, victory } = state;
      browser.standWhole();
      for (const motion of motions) motion.stop();
      drawn.screen.setAlpha(1).setY(0);
      edges?.strength(1);
      victory?.stand();
      drawn.payout.at(Number.POSITIVE_INFINITY);
      reacting(drawn.button, state.whole);
    },
    shown() {
      if (standing === undefined) throw new Error('no ending screen stands');
      const { drawn, centred } = standing;
      const at = (box: Box): Box => ({
        ...box,
        x: box.x + centred.x,
        y: box.y + centred.y + drawn.screen.y,
      });
      return { payout: at(drawn.boxes.payout), endChronicle: at(drawn.boxes.endChronicle) };
    },
  };
}

/**
 * A victory's dress playing from the rise: its light and its first glints from a while into it, at
 * the speed set, then the glints that stay, at the wall clock's pace, none while Ambient animation is off.
 */
function playVictory(scene: Phaser.Scene, dress: VictoryDress): VictoryPlaying {
  const { glints, middle, ribbon } = dress;
  let staying: Breath | undefined;
  const stay = (): void => {
    staying ??= cycle(
      scene,
      STANDING_GLINT.cycle,
      (cycles) => {
        drawParticles(glints, middle, standingGlintsAt(ribbon, cycles));
      },
      () => {
        for (const glint of glints) glint.setVisible(false);
      },
    );
  };
  const light = playRingedLight(scene, dress.flash, LOOK.influence, VICTORY_LIGHT_FROM);
  const sparking = scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: FLOURISH.length,
    delay: VICTORY_LIGHT_FROM,
    onUpdate: (counter) => {
      drawParticles(glints, middle, ribbonGlintsAt(ribbon, counter.getValue() ?? 0));
    },
    onComplete: stay,
  });
  return {
    stand() {
      light.stop();
      sparking.stop();
      stay();
    },
    stop() {
      light.stop();
      sparking.stop();
      staying?.stop();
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
 * The chronicle ended, on the screen that says so: the outcome on its ribbon, under it its payout and
 * under that its button, one block centred on the screen, in the outcome's dress. The button is drawn
 * dead.
 */
function drawEnding(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  on: Ended,
  leave: () => void,
): Drawn {
  const said = says(on);
  const gap = 44;
  const outcome = createLargeRibbon(scene, said.title, 'ending', ribbonOf(on.ending));
  const middle = { x: DESIGN_WIDTH / 2, y: OUTCOME_ROOM / 2 };
  outcome.place(middle.x, middle.y);
  const line = addText(scene, DESIGN_WIDTH / 2, OUTCOME_ROOM + 24, said.line, STYLE);
  line.setOrigin(0.5, 0).setName('ending-line');
  const payout = drawPayout(
    scene,
    payoutOf(catalogue, on.age, on.payment),
    { style: STYLE, pitch: 34 },
    'ending',
    line.y + line.height + gap,
  );

  const buttonY = payout.box.y + payout.box.height + gap + BUTTON_HEIGHT / 2;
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
  const victory = on.ending.outcome === 'victory' ? victoryParts(scene, middle) : undefined;
  const parts: Positioned[] = [
    ...(victory?.under ?? []),
    outcome.ribbon,
    outcome.title,
    line,
    ...payout.parts,
    button.face,
    button.label,
    ...(victory?.glints ?? []),
  ];

  const lowered = (DESIGN_HEIGHT - (buttonY + BUTTON_HEIGHT / 2)) / 2;
  for (const part of parts) part.y += lowered;
  const screen = scene.add.container(0, 0, parts).setName(on.ending.outcome);
  const coming = payoutComing(scene, payout);
  screen.add([...coming.checks]);
  const { width, height } = outcome.boxAt(middle.x, middle.y);
  return {
    screen,
    button: button.face,
    payout: coming,
    boxes: {
      payout: { ...payout.box, y: payout.box.y + lowered },
      endChronicle: { ...button.box, y: button.box.y + lowered },
    },
    victory:
      victory === undefined
        ? undefined
        : {
            glints: victory.glints,
            flash: victory.flash,
            ribbon: { width, height },
            middle: { x: middle.x, y: middle.y + lowered },
          },
  };
}

/** The ribbon an outcome stands on: a victory's gold, a defeat's steel. */
function ribbonOf(ending: Ending): RibbonPiece {
  switch (ending.outcome) {
    case 'victory':
      return 'gold';
    case 'defeat':
      return 'steel';
  }
}

/**
 * A victory's dress about its ribbon's middle: under the ribbon its glow, still, and the ring of
 * light over its flare, drawing nothing until it plays; over the block its glints, hidden.
 */
function victoryParts(
  scene: Phaser.Scene,
  { x, y }: Point,
): {
  readonly under: readonly Positioned[];
  readonly flash: RingedStampMark;
  readonly glints: readonly Phaser.GameObjects.Image[];
} {
  const glow = addedLight(scene, VICTORY_GLOW_FILE.key)
    .setPosition(x, y)
    .setDisplaySize(VICTORY_GLOW.width, VICTORY_GLOW.width)
    .setTint(LOOK.influence)
    .setAlpha(VICTORY_GLOW.strength)
    .setName('ending-glow');
  const flash = ringedStampMark(scene);
  flash.root.setPosition(x, y).setName('ending-flash');
  const glints = ROW_GLINT_STARS.map((star) => goldLight(scene, star).setName('ending-glint'));
  return { under: [glow, flash.root], flash, glints };
}

/**
 * The payout's rows coming one after another, a check mark landing on an achievement's, and the
 * influence paid in all counting up with them: how many rows it holds, and its check marks.
 */
type PayoutComing = {
  readonly count: number;
  readonly checks: readonly Phaser.GameObjects.Text[];
  /**
   * Everything of it as it stands that long after the screen stands whole, at the designed speed:
   * every row's place empty before it, everything standing after its end.
   */
  at(elapsed: number): void;
};

/** A payout drawn, its rows and its total driven as they come. */
function payoutComing(scene: Phaser.Scene, { rows, total }: DrawnPayout): PayoutComing {
  const coming = rows.map((row) => rowComing(scene, row));
  const added = rows.map(({ row }) => (row.unpaid ? 0 : row.influence));
  return {
    count: rows.length,
    checks: coming.flatMap(({ check }) => (check === undefined ? [] : [check])),
    at(elapsed) {
      for (const [at, row] of coming.entries()) row.at(elapsed - payoutRowStart(at, rows.length));
      total.setText(String(payoutTotalAt(elapsed, added)));
    },
  };
}

/** A row of the payout drawn as it comes, `since` its start, and an achievement's check mark. */
function rowComing(
  scene: Phaser.Scene,
  { row, parts, words }: DrawnPayoutRow,
): { readonly check?: Phaser.GameObjects.Text; at(since: number): void } {
  const places = parts.map(({ y }) => y);
  const landing =
    row.achievement === undefined ? undefined : checkMarkLanding(scene, words, row.achievement);
  return {
    check: landing?.check,
    at(since) {
      const now = payoutRowAt(since);
      for (const [at, part] of parts.entries()) {
        part
          .setY(places[at] + now.under)
          .setAlpha(now.strength)
          .setVisible(now.shown);
      }
      landing?.at(now);
    },
  };
}

/**
 * An achievement's check mark landing before its name on the row's words, which read the name alone
 * where it will stand while the mark lands, and the whole line once it has.
 */
function checkMarkLanding(
  scene: Phaser.Scene,
  words: Phaser.GameObjects.Text,
  achievement: string,
): { readonly check: Phaser.GameObjects.Text; at(now: PayoutRowAt): void } {
  const { line, check: mark } = achievementReached(achievement);
  const left = words.x;
  const step = words.width - words.setText(achievement).width;
  words.setText(line);
  const check = addText(scene, 0, words.y + words.height / 2, mark, STYLE)
    .setOrigin(0.5)
    .setVisible(false)
    .setName(`${words.name}-check`);
  check.setX(left + check.width / 2);
  return {
    check,
    at({ shown, rested, check: landed }) {
      const apart = shown && !rested;
      words.setText(apart ? achievement : line).setX(apart ? left + step : left);
      check
        .setVisible(apart && landed.shown)
        .setAlpha(landed.glyph)
        .setScale(landed.scale);
    },
  };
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
