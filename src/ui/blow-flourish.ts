import { bell, easedOut, FLOURISH, type ParticleAt } from './flourish';
import { type Bits, dirtsInTurn } from './killed-flourish';
import type { WholeFile } from './sheet';
import type { SoundEffectName } from './sounds';

/** How long a blow's light and its bits play, at the designed speed. */
export const BLOW = { light: 260, bits: 390 } as const;

/** The mark a blow is laid as. */
export type BlowMark = 'slash' | 'streak';

/** The mark a blow from a unit of that range is: the slash from a range of one, the streak from a longer one. */
export function blowMarkOf(range: number): BlowMark {
  return range > 1 ? 'streak' : 'slash';
}

/** Kenney's slash, trace and star a blow is marked with, each a texture of its own whole. */
export const BLOW_FILES = {
  slash: { key: 'blow-slash-03', file: 'store/kenney-particle-pack/slash_03.png' },
  streak: { key: 'blow-trace-01', file: 'store/kenney-particle-pack/trace_01.png' },
  glint: { key: 'glint-star-08', file: 'store/kenney-particle-pack/star_08.png' },
} as const satisfies Record<BlowMark | 'glint', WholeFile>;

/** The sound a blow laid as each mark is heard as. */
export const BLOW_SOUNDS: Readonly<Record<BlowMark, SoundEffectName>> = {
  slash: 'near-blow',
  streak: 'far-blow',
};

/** The box the slash's mark fills in its file, as shares of the file's side: its middle, and how tall it stands. */
export const SLASH_BOX = { x: 0.558, y: 0.501, tall: 0.615 } as const;

/** A blow's bits. */
export const BLOW_BITS: Bits = { dirts: dirtsInTurn(5), far: 0.2, wide: 0.22 };

/** How strong a blow's light stands at the top of its play. */
const LIGHT = 1.25 * FLOURISH.strength;

/** A mark of light laid at a moment: how wide its file is drawn, and how strong it stands. */
export type LaidAt = { readonly size: number; readonly strength: number };

/**
 * The slash at a share of the blow's light, on a tile that wide: whole from the start and growing a
 * little, under a bell, at the strength of its first draw.
 */
export function slashAt(share: number, width: number): LaidAt {
  const long = 0.8 * width * (0.8 + 0.3 * easedOut(share));
  return { size: long / SLASH_BOX.tall, strength: Math.min(1, LIGHT * bell(share, 0.2)) };
}

/**
 * The streak at a share of the blow's light, on a tile that wide: how far back along the blow its
 * file's middle stands from where the blow lands, the trace itself standing ahead of that middle.
 */
export function streakAt(share: number, width: number): LaidAt & { readonly short: number } {
  const flying = 0.35;
  const shown = share <= 0 || share >= 1 ? 0 : Math.max(0, Math.min(1, 1 - (share - flying) / 0.3));
  return {
    short: 0.55 * width * (1 - easedOut(share / flying)),
    size: 1.29 * width,
    strength: Math.min(1, LIGHT * shown),
  };
}

/** How late into the blow's light the glint starts with each mark, as a share of it, and how wide it stands, in tile widths. */
const GLINT: Record<BlowMark, { readonly late: number; readonly wide: number }> = {
  slash: { late: 0, wide: 0.6 },
  streak: { late: 0.25, wide: 0.56 },
};

/** The glint where the blow lands with that mark at a share of the blow's light, on a tile that wide. */
export function blowGlintAt(mark: BlowMark, share: number, width: number): ParticleAt {
  const { late, wide } = GLINT[mark];
  const own = (share - late) / (1 - late);
  return {
    x: 0,
    y: 0,
    width: wide * width * (0.5 + 0.5 * easedOut(own / 0.3)),
    strength: Math.min(1, LIGHT * bell(own, 0.2)),
    turn: 0.4,
  };
}
