import { BUILT_FLOURISH_LATE, BUILT_LANDED, builtLightAt, builtStampAt } from './built-flourish';
import { FLOURISH, type ParticleAt } from './flourish';
import { glintsAlong } from './row-flourish';

/** How long after the press a copy bought plays, its price waiting, at the wall clock's pace. */
export const BOUGHT_LENGTH = BUILT_FLOURISH_LATE + FLOURISH.length;

/** How far inside a card's sides its glints stand, and how far over its foot and under its top they start and end. */
const GLINTS_IN = 1;
const GLINTS_OFF = 4;

/**
 * A copy bought that long after the press, on a card that wide and tall: the copy landing, none once
 * landed; the light on the card's own shape; and the glints up its sides, about its top left corner.
 */
export type BoughtAt = {
  readonly copy: { readonly scale: number; readonly strength: number } | undefined;
  readonly light: number;
  readonly glints: readonly ParticleAt[];
};

export function boughtAt(
  since: number,
  card: { readonly width: number; readonly height: number },
): BoughtAt {
  const { scale, strength } = builtStampAt(since);
  const progress = (since - BUILT_FLOURISH_LATE) / FLOURISH.length;
  const climb = card.height - 2 * GLINTS_OFF;
  return {
    copy: since < BUILT_LANDED ? { scale, strength } : undefined,
    light: builtLightAt(progress),
    glints: glintsAlong(
      (far, edge) => ({
        x: edge === 0 ? GLINTS_IN : card.width - GLINTS_IN,
        y: card.height - GLINTS_OFF - climb * far,
      }),
      progress,
    ),
  };
}
