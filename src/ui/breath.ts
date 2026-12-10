import type Phaser from 'phaser';
import { atWallClock } from './animation-speed';

/**
 * How long one breath of the selection's marks takes, one of an aim's, one of a landed capstone's
 * glow, and one bob of a unit.
 */
export const SELECTION_BREATH = 2000;
export const AIM_BREATH = 1000;
export const CAPSTONE_BREATH = 3200;
export const UNIT_BOB = 3600;

/** How long a unit's bob takes to die away as it comes to rest. */
export const BOB_TO_REST = 400;

/** A breath under way, moving its marks until it is stopped. */
export type Breath = {
  /** Its marks set again where the breath stands, whatever took them since. */
  again(): void;
  stop(): void;
};

/**
 * Cycles that long played one after another at the wall clock's pace, for ever: `moved` is handed how
 * many have passed, from 0 as they begin and at every step.
 */
export function cycle(
  scene: Phaser.Scene,
  length: number,
  moved: (cycles: number) => void,
): Breath {
  let passed = 0;
  let at = 0;
  let tween: Phaser.Tweens.Tween;
  // A repeat hands its update the end it wrapped from, a whole cycle on (`TweenData.js:326-359`).
  const next = (): void => {
    tween = atWallClock(
      scene,
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: length,
        onUpdate: (counter) => {
          at = counter.getValue() ?? 0;
          moved(passed + at);
        },
        onComplete: () => {
          passed += 1;
          at = 0;
          next();
        },
      }),
    );
  };
  moved(0);
  next();
  return {
    again(): void {
      moved(passed + at);
    },
    stop(): void {
      tween.stop();
    },
  };
}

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
