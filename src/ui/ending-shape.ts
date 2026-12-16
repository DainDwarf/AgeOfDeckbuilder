import { READING_TICK } from './bar-layout';
import type { Point } from './design-space';
import {
  bell,
  clampedShare,
  easedInOut,
  easedOut,
  GLINT_RISE,
  glintTurn,
  type ParticleAt,
  scatter,
} from './flourish';
import { CHECK_MARK_LANDING, glintsAlong, ROW_GLINT_STARS } from './row-flourish';
import type { WholeFile } from './sheet';
import { type GlyphStamp, type StampedGlyphAt, stampedGlyphAt } from './war-declared-shape';

/** How long the ending screen takes to rise, at the designed speed, and from how far under its place. */
export const ENDING_RISE = { length: 1200, under: 12 } as const;

/** How far into the rise a victory's light opens and its first glints spark, at the designed speed. */
export const VICTORY_LIGHT_FROM = 1000;

/** Kenney's burst, the glow a victory's ribbon stands in, a texture of its own whole. */
export const VICTORY_GLOW_FILE: WholeFile = {
  key: 'glow-star-09',
  file: 'store/kenney-particle-pack/star_09.png',
};

/** How wide the glow behind a victory's ribbon stands, and how strong. */
export const VICTORY_GLOW = { width: 560, strength: 0.35 } as const;

/**
 * How glints spark along a ribbon: how many times as wide as an achievement row's, and how far in
 * from the ribbon's ends and from its top and its foot.
 */
export type RibbonGlints = {
  readonly size: number;
  readonly inset: { readonly end: number; readonly edge: number };
};

/** A victory's glints along its ribbon. */
const VICTORY_RIBBON_GLINTS: RibbonGlints = { size: 2, inset: { end: 23, edge: 2 } };

/**
 * The glints that stay on a victory's ribbon: how long each one's cycle lasts at the wall clock's
 * pace, over what share of it the glint shows, and how wide and how strong it stands at its most.
 */
export const STANDING_GLINT = { cycle: 2600, shows: 0.3, width: 52, strength: 0.65 } as const;

/**
 * How the payout's rows come: how far apart two start at the most, how long after the first the last
 * starts at the latest, how long one takes to come, and from how far under its place.
 */
export const PAYOUT_ROW = { apart: 400, within: 2000, length: 200, under: 6 } as const;

/** How an achievement's check mark lands on its row of the payout: out of see-through that quickly, never fading. */
const PAYOUT_CHECK_MARK: GlyphStamp = { comingIn: 60, fades: false };

/** What lands as an achievement's check mark lands on the payout, that long after it started to, at the designed speed. */
export function payoutCheckMarkAt(since: number): StampedGlyphAt {
  return stampedGlyphAt(since, 0, PAYOUT_CHECK_MARK);
}

/** How long after the screen stands whole the row at that place among `count` rows starts to come, at the designed speed. */
export function payoutRowStart(at: number, count: number): number {
  const apart =
    count > 1 ? Math.min(PAYOUT_ROW.apart, PAYOUT_ROW.within / (count - 1)) : PAYOUT_ROW.apart;
  return at * apart;
}

/**
 * How long after the screen stands whole a payout of `count` rows stands whole, at the designed
 * speed: once the last row's tick has ended, at once where it holds none.
 */
export function payoutWholeAfter(count: number): number {
  return count === 0 ? 0 : payoutRowStart(count - 1, count) + PAYOUT_ROW.length + READING_TICK;
}

/** A row of the payout as it comes: how strong it stands, how far under its place, and its check mark landing. */
export type PayoutRowAt = {
  readonly shown: boolean;
  readonly strength: number;
  readonly under: number;
  readonly check: StampedGlyphAt;
  readonly rested: boolean;
};

/** A row of the payout that long after it started to come, at the designed speed. */
export function payoutRowAt(since: number): PayoutRowAt {
  const come = clampedShare(since / PAYOUT_ROW.length);
  return {
    shown: since >= 0,
    strength: come,
    under: PAYOUT_ROW.under * (1 - easedOut(come)),
    check: payoutCheckMarkAt(since),
    rested: since >= Math.max(PAYOUT_ROW.length, CHECK_MARK_LANDING.length),
  };
}

/**
 * The influence paid in all as it reads that long after the screen stands whole, at the designed
 * speed, under rows adding `added` each, in their order: 0, then up by a row's once it has come, as
 * a reading ticks, a tick still running going on to the newer sum.
 */
export function payoutTotalAt(elapsed: number, added: readonly number[]): number {
  const ticks: { readonly from: number; readonly to: number }[] = [];
  let sum = 0;
  for (const [at, adds] of added.entries()) {
    if (adds === 0) continue;
    sum += adds;
    ticks.push({ from: payoutRowStart(at, added.length) + PAYOUT_ROW.length, to: sum });
  }
  let reads = 0;
  for (const [at, { from, to }] of ticks.entries()) {
    if (elapsed < from) break;
    const until = Math.min(elapsed, ticks[at + 1]?.from ?? elapsed);
    reads += (to - reads) * easedInOut((until - from) / READING_TICK);
  }
  return Math.round(reads);
}

/** A ribbon's size, which its glints spark along. */
export type RibbonSize = { readonly width: number; readonly height: number };

/**
 * Where a glint that far along a ribbon's top, 0, or its foot, 1, sparks, that far in, about the
 * ribbon's middle.
 */
function ribbonGlintPlace(
  { width, height }: RibbonSize,
  { end, edge: off }: RibbonGlints['inset'],
  far: number,
  edge: number,
): Point {
  return {
    x: -width / 2 + end + (width - 2 * end) * far,
    y: edge === 0 ? -height / 2 + off : height / 2 - off,
  };
}

/** Glints sparking along a ribbon as a victory's first do, at a share of their flourish, about the ribbon's middle. */
export function glintsOnRibbon(
  ribbon: RibbonSize,
  progress: number,
  { size, inset }: RibbonGlints,
): ParticleAt[] {
  return glintsAlong((far, edge) => ribbonGlintPlace(ribbon, inset, far, edge), progress, size);
}

/** A victory's first glints along its ribbon at a share of their flourish, about the ribbon's middle. */
export function ribbonGlintsAt(ribbon: RibbonSize, progress: number): ParticleAt[] {
  return glintsOnRibbon(ribbon, progress, VICTORY_RIBBON_GLINTS);
}

/**
 * The glints that stay on a ribbon `cycles` of their cycles after they began, about its middle, in
 * `ROW_GLINT_STARS`' order: each on a cycle of its own, at a new place along the ribbon on each, on
 * the top and the foot by turns.
 */
export function standingGlintsAt(ribbon: RibbonSize, cycles: number): ParticleAt[] {
  return ROW_GLINT_STARS.map((_, at) => {
    const into = cycles + scatter(at + 11);
    const own = bell((into % 1) / STANDING_GLINT.shows, GLINT_RISE);
    const { x, y } = ribbonGlintPlace(
      ribbon,
      VICTORY_RIBBON_GLINTS.inset,
      scatter(at + 31 + Math.floor(into)),
      at % 2,
    );
    return {
      x,
      y,
      width: STANDING_GLINT.width * own,
      strength: STANDING_GLINT.strength * own,
      turn: glintTurn(at),
    };
  });
}
