import type Phaser from 'phaser';
import type { Stage } from '../rules/stages';
import { createLargeRibbon, LARGE_RIBBON_HEIGHT } from './chrome';
import { onResize, type Stratum, screenSize } from './design-space';
import { asGlyph } from './glyphs';
import { LOOK } from './look';
import { playSound } from './sounds';
import { text } from './text';
import { TURN_BANNER_LENGTH, turnBannerAt } from './turn-banner-shape';
import { BANNER_GLYPH, BANNER_STAMP, ringedStampAt } from './war-declared-shape';
import { drawRingedStamp, ringedStampMark } from './war-stamps';

export type TurnBanner = {
  /**
   * The banner landed, heard, reading the turn the `turn` group opens; answers once it has gone or been
   * taken down, and nothing for any other stage.
   */
  holds(stage: Stage): Promise<void> | undefined;
  /**
   * The banner landed reading the words, the Hostile glyph stamped over it where `stamped`, the one
   * standing taken down; answers once it has gone or been taken down.
   */
  land(reads: string, stamped: boolean): Promise<void>;
  /** The banner standing taken down at once. */
  takeDown(): void;
};

/**
 * The turn's banner, on the larger ribbon, in the middle of the screen's width and a quarter down
 * its height, and the stamp over its top edge, the flare under the ring and the glyph, which keeps
 * its own size as the banner lands; see-through, since nothing of either takes the pointer.
 */
export function createTurnBanner(scene: Phaser.Scene, on: Stratum): TurnBanner {
  const words = createLargeRibbon(scene, '', 'turn-banner');
  const banner = scene.add
    .container(0, 0, [words.ribbon, words.title])
    .setName('turn-banner')
    .setVisible(false);
  const stamp = ringedStampMark(scene);
  asGlyph(stamp.glyph, 'hostile', BANNER_GLYPH.width, { colour: LOOK.charcoalInk, outlined: true });
  stamp.root.setName('turn-banner-stamp');
  on.layer.add([banner, stamp.root]);
  onResize(scene, () => {
    const { width, height } = screenSize();
    banner.setPosition(width / 2, height / 4);
    stamp.root.setPosition(width / 2, height / 4 - LARGE_RIBBON_HEIGHT / 2 - BANNER_GLYPH.over);
  });

  /** The banner standing: its motion, and its end, which hides it and answers whoever waits on it. */
  let standing: { readonly motion: Phaser.Tweens.Tween; readonly end: () => void } | undefined;

  const takeDown = (): void => {
    const was = standing;
    if (was === undefined) return;
    was.end();
    was.motion.stop();
  };

  const shownAt = (elapsed: number, stamped: boolean): void => {
    const { scale, alpha, unfaded } = turnBannerAt(elapsed);
    banner.setScale(scale).setAlpha(alpha);
    if (!stamped) return;
    drawRingedStamp(
      stamp,
      ringedStampAt(elapsed, BANNER_GLYPH.late, BANNER_STAMP),
      1,
      LOOK.warLight,
    );
    stamp.root.setAlpha(unfaded);
  };

  const land = (reads: string, stamped: boolean): Promise<void> => {
    takeDown();
    words.title.setText(reads);
    words.place(0, 0);
    return new Promise((gone) => {
      const end = (): void => {
        if (standing?.end !== end) return;
        standing = undefined;
        banner.setVisible(false);
        stamp.root.setVisible(false);
        gone();
      };
      // On the tween manager's time, so the stay follows the Animation speed as the landing and the
      // fade do; the scene's clock follows no speed (docs/PHASER.md).
      const motion = scene.tweens.addCounter({
        from: 0,
        to: TURN_BANNER_LENGTH,
        duration: TURN_BANNER_LENGTH,
        onUpdate: (counter) => {
          shownAt(counter.getValue() ?? 0, stamped);
        },
        onComplete: end,
        onStop: end,
      });
      standing = { motion, end };
      shownAt(0, stamped);
      banner.setVisible(true);
    });
  };

  return {
    holds(stage) {
      if (stage.kind !== 'group' || stage.name !== 'turn') return undefined;
      playSound(scene.game, 'turn-banner-landed');
      return land(text('chronicle.turn', { turn: stage.chronicle.turn }), false);
    },
    land,
    takeDown,
  };
}
