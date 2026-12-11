import type Phaser from 'phaser';
import { ambientAnimation, onAmbientAnimation } from './ambient-animation';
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
 * The loop `play` starts, playing while Ambient animation is on and standing as `rest` leaves it
 * while it is off, turned as the setting turns, from its start again each time it is turned on.
 */
function held(scene: Phaser.Scene, play: () => Breath, rest: () => void): Breath {
  let playing: Breath | undefined;
  const heard = (on: boolean): void => {
    if (on) {
      playing ??= play();
      return;
    }
    playing?.stop();
    playing = undefined;
    rest();
  };
  heard(ambientAnimation());
  const unheard = onAmbientAnimation(heard);
  // `Phaser.Scenes.Events.SHUTDOWN`: the specs import this module, and Phaser cannot be imported there.
  scene.events.once('shutdown', unheard);
  return {
    again(): void {
      if (playing === undefined) rest();
      else playing.again();
    },
    stop(): void {
      playing?.stop();
      playing = undefined;
      unheard();
      scene.events.off('shutdown', unheard);
    },
  };
}

/** Cycles played one after another, as `cycle` plays them, held by nothing. */
function cycling(scene: Phaser.Scene, length: number, moved: (cycles: number) => void): Breath {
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
 * Cycles that long played one after another at the wall clock's pace, for ever, while Ambient
 * animation is on: `moved` is handed how many have passed, from 0 as they begin and at every step;
 * `still` stands them as they stand while it is off.
 */
export function cycle(
  scene: Phaser.Scene,
  length: number,
  moved: (cycles: number) => void,
  still: () => void,
): Breath {
  return held(scene, () => cycling(scene, length, moved), still);
}

// Long: a cycle's tween moves nothing on its first frame (`BaseTween.js:561`, `TweenData.js:264`),
// so each new cycle loses the clock a frame.
/** How long one cycle of a clock counting seconds runs, in milliseconds. */
const CLOCK_CYCLE = 60_000;

/**
 * Seconds counted at the wall clock's pace, for ever, held by nothing: `moved` is handed how many
 * have passed, from 0 as they begin and at every step.
 */
export function countSecondsUnheld(scene: Phaser.Scene, moved: (seconds: number) => void): Breath {
  return cycling(scene, CLOCK_CYCLE, (cycles) => moved((cycles * CLOCK_CYCLE) / 1000));
}

/**
 * Seconds counted as `countSecondsUnheld` counts them while Ambient animation is on, from 0 each time
 * it is turned on; `still` stands what they move as it stands while it is off.
 */
export function countSeconds(
  scene: Phaser.Scene,
  moved: (seconds: number) => void,
  still: () => void,
): Breath {
  return held(scene, () => countSecondsUnheld(scene, moved), still);
}

/**
 * A breath as `breathe` plays it, held by nothing: what plays it holds it still under Ambient
 * animation itself.
 */
export function breatheUnheld(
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

/**
 * A breath begun at rest at the wall clock's pace, out to its deepest and back, eased at both ends,
 * for ever while Ambient animation is on and at rest while it is off: `moved` is handed how deep it
 * stands, from 0 at rest to 1 at its deepest, as it begins and at every step.
 */
export function breathe(
  scene: Phaser.Scene,
  length: number,
  moved: (deep: number) => void,
): Breath {
  return held(
    scene,
    () => breatheUnheld(scene, length, moved),
    () => {
      moved(0);
    },
  );
}
