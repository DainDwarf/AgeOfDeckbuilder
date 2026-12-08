import type Phaser from 'phaser';
import { atWallClock } from './animation-speed';

/** How long one breath of the selection's marks takes, one of an aim's, and one of a landed capstone's glow. */
export const SELECTION_BREATH = 2000;
export const AIM_BREATH = 1000;
export const CAPSTONE_BREATH = 3200;

/** A breath under way, moving its marks until it is stopped. */
export type Breath = {
  /** Its marks set again where the breath stands, whatever took them since. */
  again(): void;
  stop(): void;
};

/**
 * A breath begun at rest and played at the wall clock's pace, out to its deepest and back, easing in
 * and out at both ends, for ever: `moved` is handed how deep it stands, from 0 at rest to 1 at its
 * deepest, as it begins and at every step.
 */
export function breathe(
  scene: Phaser.Scene,
  length: number,
  moved: (deep: number) => void,
): Breath {
  const at = { deep: 0 };
  moved(at.deep);
  const tween = atWallClock(
    scene,
    scene.tweens.add({
      targets: at,
      deep: 1,
      duration: length / 2,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      onUpdate: () => moved(at.deep),
    }),
  );
  return {
    again(): void {
      moved(at.deep);
    },
    stop(): void {
      tween.stop();
    },
  };
}
