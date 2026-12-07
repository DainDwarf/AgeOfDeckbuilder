import type { CastSymbol } from './cast';
import { clampedShare, FLOURISH } from './flourish';
import { checkMarkScale, type StampSizes, stampAt } from './row-flourish';

/**
 * How a glyph is stamped as war declared stamps the Hostile glyph: how long it takes to come from
 * see-through, at the designed speed, and whether it fades as its stamp ends, where the check mark
 * stays.
 */
export type GlyphStamp = { readonly comingIn: number; readonly fades: boolean };

/**
 * How a glyph is stamped with a ring of light opening round it over its flare, with the stamp's
 * sizes, in the units of what it is stamped on.
 */
export type RingedStamp = GlyphStamp & { readonly sizes: StampSizes };

/** The glyph stamped over the banner, in the UI's units. */
export const BANNER_STAMP: RingedStamp = {
  sizes: { ring: { from: 32, to: 90, width: 3 }, flare: 205 },
  comingIn: 60,
  fades: false,
};

/**
 * How wide the glyph over the banner stands once landed, how far over the ribbon's top edge its
 * middle stands, and how long after the banner its stamp starts at the designed speed.
 */
export const BANNER_GLYPH = { width: 64, over: 30, late: 120 } as const;

/** A stamp on the map, in tile widths. */
export const MAP_STAMP: RingedStamp = {
  sizes: { ring: { from: 0.14, to: 0.8, width: 0.034 }, flare: 1.5 },
  comingIn: 56,
  fades: true,
};

/**
 * A glyph a stamp on the map stamps: its symbol, how wide it stands once landed and how far over its
 * tile's middle, in tile widths, and whether it is light added to what it passes over.
 */
export type MapGlyph = {
  readonly symbol: CastSymbol;
  readonly width: number;
  readonly raised: number;
  readonly added: boolean;
};

/** The Hostile glyph war declared stamps on the map. */
export const MAP_GLYPH: MapGlyph = { symbol: 'hostile', width: 0.6, raised: 0.04, added: true };

/** How long a glyph that fades takes to, at its stamp's end, at the designed speed. */
const GLYPH_FADE = 210;

/**
 * How much later a stamp on the map starts than the declaration, at the designed speed, for a tile
 * standing that many tile widths from the press: 35 more for each, 245 at most.
 */
export function mapStampLate(distance: number): number {
  return Math.min(245, 35 * distance);
}

/**
 * A glyph stamped, at a moment: whether it stands, how large it stands against its own size, and how
 * strong.
 */
export type StampedGlyphAt = {
  readonly shown: boolean;
  readonly scale: number;
  readonly glyph: number;
};

/** A glyph stamped `late` after its stamp's start, that long after it at the designed speed. */
export function stampedGlyphAt(
  elapsed: number,
  late: number,
  { comingIn, fades }: GlyphStamp,
): StampedGlyphAt {
  const since = elapsed - late;
  const faded = fades ? clampedShare((since - (FLOURISH.length - GLYPH_FADE)) / GLYPH_FADE) : 0;
  return {
    shown: since >= 0 && !(fades && since >= FLOURISH.length),
    scale: checkMarkScale(clampedShare(since / FLOURISH.length)),
    glyph: clampedShare(since / comingIn) * (1 - faded),
  };
}

/** A ringed stamp at a moment: its glyph as `stampedGlyphAt` answers it, and its ring and its flare as `stampAt` does. */
export type RingedStampAt = StampedGlyphAt & {
  readonly ring: { readonly radius: number; readonly width: number; readonly strength: number };
  readonly flare: { readonly width: number; readonly strength: number };
};

/** A ringed stamp starting `late` after what stamps it, that long after it at the designed speed. */
export function ringedStampAt(elapsed: number, late: number, stamp: RingedStamp): RingedStampAt {
  const { ring, flare } = stampAt(clampedShare((elapsed - late) / FLOURISH.length), stamp.sizes);
  return { ...stampedGlyphAt(elapsed, late, stamp), ring, flare };
}
