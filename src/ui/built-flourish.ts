import type { Box, Point } from './design-space';
import {
  bell,
  clampedShare,
  easedInOut,
  easedOut,
  FLOURISH,
  landedScale,
  type ParticleAt,
  type StampLanding,
  scatter,
} from './flourish';
import type { WholeFile } from './sheet';
import type { SoundEffectName } from './sounds';

/**
 * What a build brings, the first of these among what is stamped: a city's own building, the settle's,
 * a building, or an improvement alone.
 */
export const BROUGHT = ['settle', 'building', 'improvement'] as const;

export type Brought = (typeof BROUGHT)[number];

/** The sound each is heard as, as its flourish starts. */
export const BUILT_SOUNDS: Readonly<Record<Brought, SoundEffectName>> = {
  settle: 'settle-stamp',
  building: 'building-stamp',
  improvement: 'improvement-stamp',
};

/** How long what a build brings takes to be stamped, at the designed speed. */
export const BUILT_STAMP = 350;

/** How long what a build brings takes to land, at the designed speed. */
export const BUILT_LANDED = 0.8 * BUILT_STAMP;

/** How what a build brings lands. */
const LANDING: StampLanding = { from: 1.7, length: BUILT_LANDED };

/** How far into the stamp what is stamped stands whole, and the patch under a building. */
const WHOLE_BY = 0.35 * BUILT_STAMP;
const PATCH_BY = 0.6 * BUILT_STAMP;

/** How far into the stamp its flourish starts, at the designed speed. */
export const BUILT_FLOURISH_LATE = 0.75 * BUILT_STAMP;

/**
 * What a build stamps that long into its stamp at the designed speed: how large against its own size
 * and how strong, and how strong the patch a building lies on.
 */
export function builtStampAt(elapsed: number): {
  readonly scale: number;
  readonly strength: number;
  readonly patch: number;
} {
  return {
    scale: landedScale(elapsed, LANDING),
    strength: clampedShare(elapsed / WHOLE_BY),
    patch: easedInOut(elapsed / PATCH_BY),
  };
}

/** How strong the light on what was built stands at a share of its flourish. */
export function builtLightAt(progress: number): number {
  return FLOURISH.strength * 0.75 * bell(progress / 0.8, 0.18);
}

/** Kenney's puffs the dust is thrown as, each a texture of its own whole. */
export const DUST_FILES: readonly WholeFile[] = [
  { key: 'dust-white-puff-00', file: 'store/kenney-smoke-particles/whitePuff00.png' },
  { key: 'dust-white-puff-08', file: 'store/kenney-smoke-particles/whitePuff08.png' },
  { key: 'dust-white-puff-17', file: 'store/kenney-smoke-particles/whitePuff17.png' },
  { key: 'dust-smoke-05', file: 'store/kenney-particle-pack/smoke_05.png' },
];

/** The puff each of the dust's is, in the order `puffsAt` answers them: the four in turn. */
export const PUFFS: readonly string[] = Array.from(
  { length: 8 },
  (_, at) => DUST_FILES[at % DUST_FILES.length].key,
);

/**
 * The dust's puffs at a share of the flourish, in `PUFFS`' order, about the foot they are thrown from
 * on a tile that wide: set round it, spreading low over the ground, rising a little and thinning.
 */
export function puffsAt(progress: number, width: number): ParticleAt[] {
  const spread = easedOut(progress);
  return PUFFS.map((_, at) => {
    const way = (2 * Math.PI * (at + 0.6 * scatter(at + 70))) / PUFFS.length;
    const far = width * (0.2 + (0.3 + 0.12 * scatter(at + 9)) * spread);
    return {
      x: Math.cos(way) * far,
      y: -0.05 * width + Math.sin(way) * far * 0.42 - 0.07 * width * progress,
      width: width * (0.24 + 0.26 * spread) * (0.8 + 0.4 * scatter(at + 31)),
      strength: FLOURISH.strength * 0.9 * bell(progress, 0.12),
      turn: 6 * scatter(at) + 0.7 * progress,
    };
  });
}

/**
 * Where a build's dust is thrown from, on a tile that wide standing at `middle`: the foot of what a
 * building fills, else of what an improvement lies in where it lies wide enough, else under the middle.
 */
export function builtFoot(
  middle: Point,
  width: number,
  building: Box | undefined,
  lying: Box | undefined,
): Point {
  if (building !== undefined) {
    return { x: building.x + building.width / 2, y: building.y + building.height };
  }
  if (lying !== undefined && lying.width >= 0.2 * width) {
    return {
      x: lying.x + lying.width / 2,
      y: Math.min(lying.y + lying.height, middle.y + 0.3 * width),
    };
  }
  return { x: middle.x, y: middle.y + 0.2 * width };
}
