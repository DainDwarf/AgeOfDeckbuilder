import { expect, test } from 'vitest';
import { nextRng, type Rng, seedRng } from '../rules/rng';
import {
  atSpot,
  HERD_PATCH,
  type HerdPose,
  type HerdWalk,
  herdWalkBegun,
  herdWalkedOn,
  poseBetween,
  poseOf,
} from './herd-walk';
import type { HerdCopy } from './marks';

/** Draws in [0, 1) from the seed, as `Math.random` would hand them. */
function drawsFrom(seed: number): () => number {
  let rng: Rng = seedRng(seed);
  return () => {
    const next = nextRng(rng);
    rng = next.rng;
    return next.value;
  };
}

/** Spots at the middle and in the corners of the patch, facing either way. */
const SPOTS: readonly HerdCopy[] = [
  { x: 0, y: 0, flipped: false },
  { x: HERD_PATCH.x, y: HERD_PATCH.y, flipped: true },
  { x: -HERD_PATCH.x, y: -HERD_PATCH.y, flipped: false },
  { x: -HERD_PATCH.x, y: HERD_PATCH.y, flipped: true },
];

/** How often the walk is read, in seconds, and for how long. */
const READ_EVERY = 0.1;
const READ_FOR = 300;

/** The poses an animal of the spot stands in, read at every beat of a long while from the seed. */
function posesOf(spot: HerdCopy, seed: number): HerdPose[] {
  const random = drawsFrom(seed);
  let walk: HerdWalk = herdWalkBegun(spot, 0, random);
  const poses: HerdPose[] = [];
  for (let now = 0; now < READ_FOR; now += READ_EVERY) {
    walk = herdWalkedOn(walk, spot, now, random);
    poses.push(poseOf(walk, now));
  }
  return poses;
}

/** Every spot's poses from two seeds each. */
const WALKED = SPOTS.flatMap((spot, at) => [posesOf(spot, 2 * at + 1), posesOf(spot, 2 * at + 2)]);

/** Each read beside the next, of every walk. */
const BEATS: [HerdPose, HerdPose][][] = WALKED.map((poses) =>
  poses.slice(1).map((next, at) => [poses[at], next]),
);

function moved([one, next]: [HerdPose, HerdPose]): boolean {
  return next.x !== one.x || next.y !== one.y;
}

test('an animal of a herd walks now and then and never leaves its patch, wherever its own spot lies', () => {
  expect(BEATS.map((beats) => beats.some(moved))).toEqual(WALKED.map(() => true));
  const outside = WALKED.flat().filter(
    ({ x, y }) => Math.abs(x) > HERD_PATCH.x || Math.abs(y) > HERD_PATCH.y,
  );
  expect(outside).toEqual([]);
});

test('an animal rests longer than it walks', () => {
  for (const beats of BEATS) expect(beats.filter(moved).length).toBeLessThan(beats.length / 2);
});

test('an animal faces the way it walks, mirrored where it walks right, from the moment it sets off', () => {
  const facingAway = BEATS.flat().filter(
    ([one, next]) => next.x !== one.x && next.flipped !== next.x > one.x,
  );
  expect(facingAway).toEqual([]);
});

test('an animal grazes only while it rests, its head going down the way it faces, and raises it again before it walks on', () => {
  expect(WALKED.map((poses) => poses.some(({ turn }) => turn !== 0))).toEqual(
    WALKED.map(() => true),
  );
  const beats = BEATS.flat();
  const grazingAstray = beats.filter(
    ([one, next]) =>
      next.turn !== 0 && (moved([one, next]) || Math.sign(next.turn) !== (next.flipped ? 1 : -1)),
  );
  expect(grazingAstray).toEqual([]);
  expect(beats.filter((beat) => moved(beat) && beat[0].turn !== 0)).toEqual([]);
});

test('an animal walking back to its own spot faces as the map lays it from the moment it sets off, nearing its spot as its head comes up', () => {
  const grazing = WALKED.flat().find(({ turn }) => turn !== 0);
  if (grazing === undefined) throw new Error('no animal ever grazed');
  const spot = atSpot({ x: grazing.x - 6, y: grazing.y + 2, flipped: !grazing.flipped });
  const shares = [0.1, 0.4, 0.7, 0.9];
  const back = shares.map((share) => poseBetween(grazing, spot, share));
  expect(back.map(({ flipped }) => flipped)).toEqual(shares.map(() => spot.flipped));
  const far = (pose: HerdPose): number => Math.hypot(pose.x - spot.x, pose.y - spot.y);
  back.forEach((pose, at) => {
    const before = at === 0 ? grazing : back[at - 1];
    expect(far(pose)).toBeLessThan(far(before));
    expect(Math.abs(pose.turn)).toBeLessThan(Math.abs(before.turn));
  });
});
