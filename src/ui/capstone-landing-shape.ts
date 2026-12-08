import type { Box } from './design-space';
import { clampedShare, easedInOut, easedOut, FLOURISH } from './flourish';
import { rowTurnAt } from './row-flourish';

/** How long the capstone's panel takes to fly from its window to the ledger, at the designed speed. */
export const PANEL_FLIGHT = 450;

/** How far into its way the flying panel starts to fade out, and by how far its glow has come in. */
const FADING_FROM = 0.55;
const GLOW_IN_BY = 0.3;

/** How many times the reach of the glow it lands in the flying panel's glow reaches as it leaves. */
const LEAVING_REACH = 2.5;

/**
 * The capstone's panel flying from `from` to `to` at a share of its way: the box it stands on, eased
 * at both ends; how strong it is drawn; and the glow it wears inside its edge, how many times the
 * strength and the reach of the glow it lands in.
 */
export function flightAt(
  share: number,
  from: Box,
  to: Box,
): {
  readonly box: Box;
  readonly alpha: number;
  readonly glow: { readonly strength: number; readonly reach: number };
} {
  const way = easedInOut(share);
  const mixed = (start: number, end: number): number => start + (end - start) * way;
  return {
    box: {
      x: mixed(from.x, to.x),
      y: mixed(from.y, to.y),
      width: mixed(from.width, to.width),
      height: mixed(from.height, to.height),
    },
    alpha: 1 - clampedShare((share - FADING_FROM) / (1 - FADING_FROM)),
    glow: { strength: clampedShare(share / GLOW_IN_BY), reach: mixed(LEAVING_REACH, 1) },
  };
}

/** A glow coming in: how many times its own strength and its own reach it stands at. */
export type GlowComingIn = { readonly strength: number; readonly reach: number };

/** How many times its own strength and reach a landed capstone's glow comes in at, at its fullest. */
const PAST_ITS_OWN: GlowComingIn = { strength: 1.5, reach: 1.3 };

/** How long a landed capstone's glow takes to come in to its fullest, at the designed speed. */
const GLOW_RISE = FLOURISH.length / 6;

/**
 * A landed capstone's glow that long after the panel lands at the designed speed: rising past its own
 * strength and reach, then settling to them by the end of an achievement reached's flourish.
 */
export function glowComingInAt(elapsed: number): GlowComingIn {
  const risen = clampedShare(elapsed / GLOW_RISE);
  const past = risen * (1 - easedOut((elapsed - GLOW_RISE) / (FLOURISH.length - GLOW_RISE)));
  return {
    strength: risen * (1 + (PAST_ITS_OWN.strength - 1) * past),
    reach: 1 + (PAST_ITS_OWN.reach - 1) * past,
  };
}

/** How many times faster the capstone's word gives way than the rest of its row comes in. */
const WORD_GOES = 3;

/**
 * The capstone's row that long after the panel lands on it at the designed speed, opening as an
 * achievement's row closes: how far it stands closed, how strong its word stands, and how strong what
 * it reads past its name.
 */
export function capstoneRowAt(elapsed: number): {
  readonly closed: number;
  readonly word: number;
  readonly read: number;
} {
  const { closed, faded } = rowTurnAt(elapsed, 'open');
  const read = 1 - faded;
  return { closed, word: clampedShare(1 - WORD_GOES * read), read };
}
