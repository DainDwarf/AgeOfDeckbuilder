import { clampedShare, easedOut } from './flourish';
import { CHECK_MARK_LANDING } from './row-flourish';

/** How much larger than it stands the turn's banner lands from. */
const FROM = 1.12;

/** How long the turn's banner stays once landed, at the designed speed. */
const STAY = 600;

/** How long the turn's banner takes to fade, at the designed speed. */
const FADE = 350;

/** How long the turn's banner stands, from its landing to its fade's end, at the designed speed. */
export const TURN_BANNER_LENGTH = CHECK_MARK_LANDING + STAY + FADE;

/**
 * The turn's banner that long after it began at the designed speed: how large it stands against its
 * own size, and how strong.
 */
export function turnBannerAt(elapsed: number): { readonly scale: number; readonly alpha: number } {
  const landed = easedOut(elapsed / CHECK_MARK_LANDING);
  const faded = clampedShare((elapsed - CHECK_MARK_LANDING - STAY) / FADE);
  return { scale: FROM - (FROM - 1) * landed, alpha: landed * (1 - faded) };
}
