import { clampedShare, easedOut, landedScale, type StampLanding } from './flourish';
import { CHECK_MARK_LANDING } from './row-flourish';

/** How the turn's banner lands: a little larger than it stands, as long as the check mark takes. */
const LANDING: StampLanding = { from: 1.12, length: CHECK_MARK_LANDING.length };

/** How long the turn's banner stays once landed, at the designed speed. */
const STAY = 600;

/** How long the turn's banner takes to fade, at the designed speed. */
const FADE = 350;

/** How long the turn's banner stands, from its landing to its fade's end, at the designed speed. */
export const TURN_BANNER_LENGTH = LANDING.length + STAY + FADE;

/**
 * The turn's banner that long after it began at the designed speed: how large it stands against its
 * own size, how strong, and how much of it its fade has left.
 */
export function turnBannerAt(elapsed: number): {
  readonly scale: number;
  readonly alpha: number;
  readonly unfaded: number;
} {
  const landed = easedOut(elapsed / LANDING.length);
  const unfaded = 1 - clampedShare((elapsed - LANDING.length - STAY) / FADE);
  return { scale: landedScale(elapsed, LANDING), alpha: landed * unfaded, unfaded };
}
