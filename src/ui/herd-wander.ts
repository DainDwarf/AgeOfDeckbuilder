import type Phaser from 'phaser';
import { type FeatureId, type TileCoords, tileKey } from '../rules/map';
import { atWallClock } from './animation-speed';
import { BOB_TO_REST, cycle } from './breath';
import { EASE } from './card-motion';
import {
  atSpot,
  type HerdPose,
  type HerdWalk,
  herdWalkBegun,
  herdWalkedOn,
  poseBetween,
  poseOf,
  restedAfresh,
} from './herd-walk';
import { asPosed } from './map-own-marks';
import { featureDressOf, herdOn } from './marks';

// Long: a cycle's tween moves nothing on its first frame (`BaseTween.js:561`, `TweenData.js:264`),
// so each new cycle loses the clock a frame.
/** How long one cycle of the wander's clock runs, in milliseconds. */
const CLOCK_CYCLE = 60_000;

/**
 * A herd the map draws: its tile, each animal's spot and name by its copy, the images the map last
 * painted it on, and whether the paint under way has painted it.
 */
type Herd = {
  readonly tile: TileCoords;
  readonly spots: readonly HerdPose[];
  readonly names: readonly string[];
  images: readonly Phaser.GameObjects.Image[];
  laid: boolean;
  /** Each animal's walk, by its copy; none while each stands at its spot. */
  walks: HerdWalk[] | undefined;
  /** Where each animal stood as its tile left sight; nothing while its tile is in sight. */
  held: HerdPose[] | undefined;
  /** Where each animal stood as Ambient animation went off; nothing while none walks back to its spot. */
  back: HerdPose[] | undefined;
};

/** The herds the map draws, each animal wandering about its own spot while its tile is in sight. */
export type HerdWander = {
  /**
   * The images a paint has just painted a feature's lying marks on, on its tile: where the feature is
   * a herd, each set where its animal stands, back to front.
   */
  laid(feature: FeatureId, tile: TileCoords, images: readonly Phaser.GameObjects.Image[]): void;
  /** Every tile painted again by `paint`, each herd it does not paint forgotten. */
  relaid(paint: () => void): void;
};

/**
 * The herds of a map whose lying marks stand in `on`, wandering at the wall clock's pace while
 * Ambient animation is on, a herd held still while `inSight` says its tile is not.
 */
export function herdWander(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  inSight: (tile: TileCoords) => boolean,
): HerdWander {
  const herds = new Map<string, Herd>();
  /** The wander's clock, in seconds since Ambient animation was last turned on. */
  let now = 0;
  /** Whether Ambient animation has gone off since the clock last moved. */
  let stilled = false;
  /** How far the animals walking back to their spots have come, from 0 to 1. */
  let backShare = 0;
  let walkingBack: Phaser.Tweens.Tween | undefined;

  const poseNow = (herd: Herd, copy: number): HerdPose => {
    if (herd.back !== undefined) return poseBetween(herd.back[copy], herd.spots[copy], backShare);
    if (herd.held !== undefined) return herd.held[copy];
    if (herd.walks !== undefined) return poseOf(herd.walks[copy], now);
    return herd.spots[copy];
  };

  /** Each animal set on the herd's images where it stands, the one standing lowest on the image drawn last. */
  const posed = (herd: Herd): void => {
    const animals = herd.spots.map((_, copy) => ({ copy, pose: poseNow(herd, copy) }));
    animals.sort((one, other) => one.pose.y - other.pose.y);
    const images = [...herd.images].sort((one, other) => on.getIndex(one) - on.getIndex(other));
    animals.forEach(({ copy, pose }, at) => {
      asPosed(images[at], herd.tile, pose).setName(herd.names[copy]);
    });
  };

  /** Whether a tile's change is moving the herd's images, which the wander leaves to it. */
  const changing = (herd: Herd): boolean =>
    herd.images.some((image) => scene.tweens.isTweening(image));

  const wandered = (seconds: number): void => {
    now = seconds;
    if (stilled) {
      stilled = false;
      walkingBack?.stop();
      walkingBack = undefined;
      for (const herd of herds.values()) {
        herd.walks = herd.spots.map((_, copy) =>
          restedAfresh(poseNow(herd, copy), now, Math.random),
        );
        herd.back = undefined;
      }
    }
    for (const herd of herds.values()) {
      if (changing(herd)) continue;
      if (!inSight(herd.tile)) {
        herd.held ??= herd.spots.map((_, copy) => poseNow(herd, copy));
        continue;
      }
      const from =
        herd.held?.map((pose) => restedAfresh(pose, now, Math.random)) ??
        herd.walks ??
        herd.spots.map((spot) => herdWalkBegun(spot, now, Math.random));
      herd.held = undefined;
      herd.walks = from.map((walk, copy) => herdWalkedOn(walk, herd.spots[copy], now, Math.random));
      posed(herd);
    }
  };

  const walkedBack = (share: number): void => {
    backShare = share;
    for (const herd of herds.values()) {
      if (!changing(herd)) posed(herd);
    }
  };

  const stood = (): void => {
    stilled = true;
    for (const herd of herds.values()) {
      herd.back = herd.spots.map((_, copy) => poseNow(herd, copy));
      herd.walks = undefined;
      herd.held = undefined;
    }
    walkingBack?.stop();
    walkedBack(0);
    walkingBack = atWallClock(
      scene,
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: BOB_TO_REST,
        ease: EASE,
        onUpdate: (counter) => walkedBack(counter.getValue() ?? 0),
        onComplete: () => {
          walkingBack = undefined;
          for (const herd of herds.values()) herd.back = undefined;
          walkedBack(1);
        },
      }),
    );
  };

  cycle(scene, CLOCK_CYCLE, (cycles) => wandered((cycles * CLOCK_CYCLE) / 1000), stood);

  return {
    laid(feature, tile, images): void {
      if (featureDressOf(feature).kind !== 'herd') return;
      const key = `${feature}:${tileKey(tile)}`;
      const herd: Herd = herds.get(key) ?? {
        tile,
        spots: herdOn(tile).map(atSpot),
        names: images.map(({ name }) => name),
        images,
        laid: true,
        walks: undefined,
        held: undefined,
        back: undefined,
      };
      herd.images = images;
      herd.laid = true;
      herds.set(key, herd);
      posed(herd);
    },

    relaid(paint): void {
      for (const herd of herds.values()) herd.laid = false;
      paint();
      for (const [key, herd] of herds) {
        if (!herd.laid) herds.delete(key);
      }
    },
  };
}
