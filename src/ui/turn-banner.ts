import type Phaser from 'phaser';
import type { Stage } from '../rules/stages';
import { createLargeRibbon } from './chrome';
import { onResize, type Stratum, screenSize } from './design-space';
import { text } from './text';
import { TURN_BANNER_LENGTH, turnBannerAt } from './turn-banner-shape';

export type TurnBanner = {
  /**
   * The banner landed reading the turn the `turn` group opens, the one standing taken down; answers
   * once it has gone or been taken down, and nothing for any other stage.
   */
  holds(stage: Stage): Promise<void> | undefined;
  /** The banner standing taken down at once. */
  takeDown(): void;
};

/**
 * The turn's banner, on the larger ribbon, in the middle of the screen's width and a quarter down
 * its height; see-through, since nothing of it takes the pointer.
 */
export function createTurnBanner(scene: Phaser.Scene, on: Stratum): TurnBanner {
  const words = createLargeRibbon(scene, '', 'turn-banner');
  const banner = scene.add
    .container(0, 0, [words.ribbon, words.title])
    .setName('turn-banner')
    .setVisible(false);
  on.layer.add(banner);
  onResize(scene, () => {
    const { width, height } = screenSize();
    banner.setPosition(width / 2, height / 4);
  });

  /** The banner standing: its motion, and its end, which hides it and answers whoever waits on it. */
  let standing: { readonly motion: Phaser.Tweens.Tween; readonly end: () => void } | undefined;

  const takeDown = (): void => {
    const was = standing;
    if (was === undefined) return;
    was.end();
    was.motion.stop();
  };

  const shownAt = (elapsed: number): void => {
    const { scale, alpha } = turnBannerAt(elapsed);
    banner.setScale(scale).setAlpha(alpha);
  };

  const land = (turn: number): Promise<void> => {
    takeDown();
    words.title.setText(text('chronicle.turn', { turn }));
    words.place(0, 0);
    return new Promise((gone) => {
      const end = (): void => {
        if (standing?.end !== end) return;
        standing = undefined;
        banner.setVisible(false);
        gone();
      };
      // On the tween manager's time, so the stay follows the Animation speed as the landing and the
      // fade do; the scene's clock follows no speed (docs/PHASER.md).
      const motion = scene.tweens.addCounter({
        from: 0,
        to: TURN_BANNER_LENGTH,
        duration: TURN_BANNER_LENGTH,
        onUpdate: (counter) => {
          shownAt(counter.getValue() ?? 0);
        },
        onComplete: end,
        onStop: end,
      });
      standing = { motion, end };
      shownAt(0);
      banner.setVisible(true);
    });
  };

  return {
    holds(stage) {
      return stage.kind === 'group' && stage.name === 'turn'
        ? land(stage.chronicle.turn)
        : undefined;
    },
    takeDown,
  };
}
