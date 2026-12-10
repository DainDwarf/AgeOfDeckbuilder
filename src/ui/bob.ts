import type Phaser from 'phaser';
import { ambientAnimation } from './ambient-animation';
import { atWallClock } from './animation-speed';
import { BOB_TO_REST, type Breath, breatheUnheld, UNIT_BOB } from './breath';

/** The share of one bob the unit of that number waits before each start of its bob, under one and its own. */
export function bobShare(unit: number): number {
  return ((unit * (Math.sqrt(5) - 1)) / 2) % 1;
}

/** A unit's bob, handing how high it stands, from 0 at rest to 1 at its top. */
export type Bob = {
  /**
   * Whether the unit may bob, Ambient animation on: it starts from rest its share of one bob after it
   * may and stands at rest, and comes to rest where it may not. Asked again every frame.
   */
  may(on: boolean): void;
  /** How high it stands handed again, whatever took the unit's parts since. */
  again(): void;
  /** Every motion of it stopped where it stands, nothing handed. */
  stop(): void;
};

/** The bob of the unit of that number, at rest, at the wall clock's pace. */
export function unitBob(scene: Phaser.Scene, unit: number, lifted: (height: number) => void): Bob {
  let mayBob = false;
  let waiting: Phaser.Tweens.Tween | undefined;
  let bobbing: Breath | undefined;
  let dying: Phaser.Tweens.Tween | undefined;
  /** How high the bob stands whole, and the share of that its dying away leaves. */
  const at = { deep: 0, left: 1 };
  const lift = (): void => {
    lifted(at.deep * at.left);
  };

  const start = (): void => {
    waiting = atWallClock(
      scene,
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: bobShare(unit) * UNIT_BOB,
        onComplete: () => {
          waiting = undefined;
          at.left = 1;
          bobbing = breatheUnheld(scene, UNIT_BOB, (deep) => {
            at.deep = deep;
            lift();
          });
        },
      }),
    );
  };

  const comeToRest = (): void => {
    dying = atWallClock(
      scene,
      scene.tweens.add({
        targets: at,
        left: 0,
        duration: BOB_TO_REST,
        ease: 'Sine.easeInOut',
        onUpdate: lift,
        onComplete: () => {
          dying = undefined;
          bobbing?.stop();
          bobbing = undefined;
          at.deep = 0;
          lift();
          if (mayBob) start();
        },
      }),
    );
  };

  return {
    may(asked: boolean): void {
      const on = asked && ambientAnimation();
      if (on === mayBob) return;
      mayBob = on;
      if (on) {
        if (waiting === undefined && bobbing === undefined) start();
      } else if (waiting !== undefined) {
        waiting.stop();
        waiting = undefined;
      } else if (bobbing !== undefined && dying === undefined) comeToRest();
    },
    again: lift,
    stop(): void {
      waiting?.stop();
      bobbing?.stop();
      dying?.stop();
    },
  };
}
