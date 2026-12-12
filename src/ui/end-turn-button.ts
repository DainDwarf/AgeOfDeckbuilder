import type Phaser from 'phaser';
import type { Stage } from '../rules/stages';
import { type Chronicle, dealWaiting, onSettlePhase } from '../rules/state';
import { trayNow } from './band';
import { EASE, ended, stopMotion } from './card-motion';
import type { ButtonSign } from './cast';
import { createSignButton, createVeil, veilOverFitted } from './chrome';
import { STEEL } from './chrome-kit';
import { type Box, onResize, type Stratum } from './design-space';
import { countText, createCount, nameOver, onCount } from './piles';
import { onClick, onHover } from './pointer';
import { type TextKey, text } from './text';
import type { Tooltip } from './tooltip';

/** What End turn stands as: a turn's, the settle phase's, or a deal's waiting. */
export type EndTurnAs = 'turn' | 'settle-phase' | 'deal';

/** What End turn stands as on the chronicle: a deal waiting wins over the phase. */
function endTurnAs(chronicle: Chronicle): EndTurnAs {
  if (dealWaiting(chronicle)) return 'deal';
  return onSettlePhase(chronicle) ? 'settle-phase' : 'turn';
}

/** The sign End turn wears standing as that. */
export function endTurnSign(standsAs: EndTurnAs): ButtonSign {
  switch (standsAs) {
    case 'turn':
      return 'end-turn-button';
    case 'settle-phase':
      return 'end-settle-phase-button';
    case 'deal':
      return 'deal-waiting-button';
  }
}

/** The key of the name End turn's tooltip reads. */
function nameKeyOf(standsAs: EndTurnAs): TextKey {
  switch (standsAs) {
    case 'turn':
      return 'button.end-turn';
    case 'settle-phase':
      return 'button.end-settle-phase';
    case 'deal':
      return 'button.deal-waiting';
  }
}

/** Whether End turn reads the turn on its chip: a turn's alone does. */
function turnChipped(standsAs: EndTurnAs): boolean {
  switch (standsAs) {
    case 'turn':
      return true;
    case 'settle-phase':
    case 'deal':
      return false;
  }
}

export type EndTurnButton = {
  render(chronicle: Chronicle): void;
  play(stage: Stage): Promise<void> | undefined;
  live(on: boolean): void;
};

export function createEndTurnButton(
  scene: Phaser.Scene,
  on: Stratum,
  tooltip: Tooltip,
  presses: {
    readonly endTurn: () => void;
    /** Whether the deal window stands minimized, and the window brought back from there. */
    readonly minimized: () => boolean;
    readonly bringBack: () => void;
  },
): EndTurnButton {
  let box = trayNow().endTurn;
  /** The turn's chip, and nothing where the button wears none. */
  let counted: Box | undefined;

  let turn = 1;
  let standsAs: EndTurnAs = 'turn';

  /**
   * Whether the screen wants the button live, and whether the city it would end the turn of stands:
   * a deal's button is live under the minimized window alone, whether the city stands or not.
   */
  let wanted = true;
  let standing = false;
  const live = (): boolean => {
    if (!wanted) return false;
    switch (standsAs) {
      case 'turn':
      case 'settle-phase':
        return standing;
      case 'deal':
        return presses.minimized();
    }
  };
  // Interactive dead or live, so no press reaches the map under it.
  const button = createSignButton(scene, 'gold', endTurnSign(standsAs), box, 'end-turn', {
    live,
    steel: () => standsAs === 'deal' || !standing,
    reaches: (x, y) => counted !== undefined && onCount(counted, x, y),
  });
  const veil = createVeil(scene, 'end-turn-veil');
  const count = createCount(scene, 'end-turn-count');
  const leaving = countText(scene).setName('end-turn-leaving').setVisible(false);
  on.layer.add([button.face, veil, button.sign, count.chip, count.number, leaving]);

  /** The button and its chip laid where the screen puts them, the chip sized for the number it reads. */
  const lay = (): void => {
    box = trayNow().endTurn;
    button.place(box);
    veilOverFitted(veil, STEEL, box);
    count.number.setText(String(turn));
    const chipped = turnChipped(standsAs);
    counted = chipped ? count.lay(box, 'right') : undefined;
    count.chip.setVisible(chipped);
    count.number.setVisible(chipped);
  };
  onResize(scene, lay);

  const name = (): void => {
    nameOver(tooltip, button.face, text(nameKeyOf(standsAs)), box, counted);
  };
  /** The button's look read again, a deal's steel lighter under the pointer while it is live. */
  const dress = (): void => {
    button.dress();
    veil.setVisible(standsAs === 'deal' && hover.hovered && live());
  };
  const hover = onHover(
    button.face,
    () => {
      name();
      dress();
    },
    () => {
      tooltip.hide();
      dress();
    },
  );
  onClick(button.face, () => {
    if (!live()) return;
    switch (standsAs) {
      case 'turn':
      case 'settle-phase':
        presses.endTurn();
        return;
      case 'deal':
        presses.bringBack();
        return;
    }
    const unlisted: never = standsAs;
    throw new Error(`End turn stands as no ${JSON.stringify(unlisted)}`);
  });

  /** The button standing on the chronicle's turn and on what it stands as, a name standing under the pointer read again. */
  const stand = (chronicle: Chronicle): void => {
    const was = standsAs;
    turn = chronicle.turn;
    standsAs = endTurnAs(chronicle);
    lay();
    button.wear(endTurnSign(standsAs));
    dress();
    if (!hover.hovered || standsAs === was) return;
    tooltip.hide();
    name();
  };

  /** The roll in the air; a render owns it and takes it down. */
  let rolling: object | undefined;

  const render = (chronicle: Chronicle): void => {
    rolling = undefined;
    stopMotion(scene, [count.number, leaving]);
    leaving.setVisible(false);
    count.number.setAlpha(1);
    standing = chronicle.city !== undefined;
    stand(chronicle);
  };

  /** The turn rolling over: the number that stood rises out of the chip as the next rises in. */
  const roll = async (chronicle: Chronicle): Promise<void> => {
    const flight = {};
    rolling = flight;
    const stood = turnChipped(standsAs) ? count.number.text : undefined;
    stand(chronicle);
    const { x, y } = count.number;
    leaving
      .setText(stood ?? '')
      .setPosition(x, y)
      .setAlpha(1)
      .setVisible(stood !== undefined);
    count.number.setPosition(x, y + 12).setAlpha(0);

    const motion = { duration: 400, ease: EASE };
    await Promise.all([
      ended(scene.tweens.add({ targets: leaving, y: y - 12, alpha: 0, ...motion })),
      ended(scene.tweens.add({ targets: count.number, y, alpha: 1, ...motion })),
    ]);
    // A render while the roll was in the air took it down and painted the turn it stands on.
    if (rolling === flight) render(chronicle);
  };

  return {
    render,
    play(stage: Stage): Promise<void> | undefined {
      return stage.kind === 'group' && stage.name === 'turn' ? roll(stage.chronicle) : undefined;
    },
    live(on: boolean): void {
      wanted = on;
      dress();
    },
  };
}
