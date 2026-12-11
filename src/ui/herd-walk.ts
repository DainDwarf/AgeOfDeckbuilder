import type { Point } from './design-space';
import { easedInOut } from './flourish';
import type { HerdCopy } from './marks';

/** How far either side of its tile's middle an animal of a herd may stand, across and up or down. */
export const HERD_PATCH = { x: 18, y: 7 };

/** How long an animal rests between two steps, in seconds; its first rest is drawn from nothing. */
const REST = { shortest: 4, longest: 10 };

/**
 * An animal's step: how far round its own spot the point it goes to is drawn, across, and how much
 * less up or down; how near and how far from where it stands that point may lie; and how many points
 * it draws before it rests again instead.
 */
const STEP = { reach: 6, flat: 0.45, shortest: 3, longest: 8, draws: 24 };

/** How fast an animal walks, in the map's units a second. */
const PACE = 2.5;

/** The longest an animal met at its own spot stands there before it has walked a step off it, in seconds. */
export const FIRST_STEP_TAKEN = REST.longest + STEP.longest / PACE;

/**
 * An animal's grazing: how far it turns its head down, in radians, on a rest longer than `longer`,
 * easing in from `after` seconds into the rest over `over`, and out to end `after` before it ends.
 */
const GRAZE = { dip: (8 * Math.PI) / 180, longer: 1.6, after: 0.5, over: 0.45 };

/**
 * Where an animal of a herd stands about its tile's middle, whether its painting is mirrored, and how
 * far it is turned about its feet, in radians.
 */
export type HerdPose = HerdCopy & { readonly turn: number };

/**
 * What an animal of a herd is doing: resting where it stands, or stepping from there to another
 * point; facing as it set off, since when on the wander's clock and for how long, in seconds.
 */
export type HerdWalk = {
  readonly at: Point;
  readonly flipped: boolean;
  readonly since: number;
  readonly length: number;
} & ({ readonly kind: 'rest' } | { readonly kind: 'step'; readonly to: Point });

/** An animal standing at its own spot, as the map lays it. */
export function atSpot(spot: HerdCopy): HerdPose {
  return { ...spot, turn: 0 };
}

function drawnBetween(random: () => number, low: number, high: number): number {
  return low + random() * (high - low);
}

function rest(at: Point, flipped: boolean, since: number, length: number): HerdWalk {
  return { kind: 'rest', at: { x: at.x, y: at.y }, flipped, since, length };
}

/** An animal met at its own spot then, resting there first for a time drawn from nothing to the longest rest. */
export function herdWalkBegun(spot: HerdCopy, now: number, random: () => number): HerdWalk {
  return rest(spot, spot.flipped, now, drawnBetween(random, 0, REST.longest));
}

/** An animal resting there from then, for a time drawn from the shortest rest to the longest. */
function restedAgain(at: Point, flipped: boolean, since: number, random: () => number): HerdWalk {
  return rest(at, flipped, since, drawnBetween(random, REST.shortest, REST.longest));
}

/** An animal resting afresh where it stands then, facing as it does. */
export function restedAfresh(pose: HerdPose, now: number, random: () => number): HerdWalk {
  return restedAgain(pose, pose.flipped, now, random);
}

/** The point an animal standing there steps to round its own spot, inside its patch; none where no draw lies a step away. */
function stepTo(at: Point, spot: Point, random: () => number): Point | undefined {
  const inside = (value: number, reach: number): number => Math.max(-reach, Math.min(reach, value));
  for (let draw = 0; draw < STEP.draws; draw += 1) {
    const way = random() * 2 * Math.PI;
    const far = Math.sqrt(random()) * STEP.reach;
    const to = {
      x: inside(spot.x + Math.cos(way) * far, HERD_PATCH.x),
      y: inside(spot.y + Math.sin(way) * far * STEP.flat, HERD_PATCH.y),
    };
    const length = Math.hypot(to.x - at.x, to.y - at.y);
    if (length >= STEP.shortest && length <= STEP.longest) return to;
  }
  return undefined;
}

/**
 * The walk gone on to that time: each rest ending in a step round the animal's own spot, or in another
 * rest where it draws none, and each step in a rest where it ends.
 */
export function herdWalkedOn(
  walk: HerdWalk,
  spot: Point,
  now: number,
  random: () => number,
): HerdWalk {
  let on = walk;
  while (now >= on.since + on.length) {
    const since = on.since + on.length;
    switch (on.kind) {
      case 'rest': {
        const to = stepTo(on.at, spot, random);
        on =
          to === undefined
            ? restedAgain(on.at, on.flipped, since, random)
            : {
                kind: 'step',
                at: on.at,
                to,
                flipped: to.x > on.at.x,
                since,
                length: Math.hypot(to.x - on.at.x, to.y - on.at.y) / PACE,
              };
        break;
      }
      case 'step':
        on = restedAgain(on.to, on.flipped, since, random);
        break;
    }
  }
  return on;
}

/** How far into its grazing an animal stands that far into a rest that long, from 0 head up to 1 head down. */
function grazed(length: number, into: number): number {
  if (length <= GRAZE.longer) return 0;
  const share = Math.min(
    (into - GRAZE.after) / GRAZE.over,
    (length - into - GRAZE.after) / GRAZE.over,
    1,
  );
  return share <= 0 ? 0 : share * share * (3 - 2 * share);
}

/** Where an animal stands on its walk then, and how it is turned. */
export function poseOf(walk: HerdWalk, now: number): HerdPose {
  const into = now - walk.since;
  switch (walk.kind) {
    case 'step': {
      const eased = easedInOut(into / walk.length);
      return {
        x: walk.at.x + (walk.to.x - walk.at.x) * eased,
        y: walk.at.y + (walk.to.y - walk.at.y) * eased,
        flipped: walk.flipped,
        turn: 0,
      };
    }
    case 'rest':
      // His painting faces left, so its head goes down anticlockwise, and clockwise mirrored.
      return {
        ...walk.at,
        flipped: walk.flipped,
        turn: (walk.flipped ? 1 : -1) * GRAZE.dip * grazed(walk.length, into),
      };
  }
}

/** An animal that share of its way from one pose to another, facing as it will stand there. */
export function poseBetween(from: HerdPose, to: HerdPose, share: number): HerdPose {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    flipped: to.flipped,
    turn: from.turn + (to.turn - from.turn) * share,
  };
}
