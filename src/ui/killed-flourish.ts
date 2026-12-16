import { DUST_FILES } from './built-flourish';
import { bell, easedOut, FLOURISH, type ParticleAt, scatter } from './flourish';
import type { WholeFile } from './sheet';
import { MAP_STAMP, type StampedGlyphAt, stampedGlyphAt } from './war-declared-shape';

/** How long a unit killed takes to fade off the map, at the designed speed. */
export const KILLED_FADE = 200;

/** How wide the skull stamped where a unit was killed stands once landed, in tile widths. */
export const KILLED_SKULL = 0.45;

/** The skull stamped where a unit was killed at a share of its flourish, as war's glyph is stamped on the map. */
export function killedSkullAt(progress: number): StampedGlyphAt {
  return stampedGlyphAt(progress * FLOURISH.length, 0, MAP_STAMP);
}

/** The puff each of the smoke's is, in the order `smokeAt` answers them: a build's dust's four in turn. */
export const SMOKE_PUFFS: readonly string[] = Array.from(
  { length: 7 },
  (_, at) => DUST_FILES[at % DUST_FILES.length].key,
);

/**
 * The smoke's puffs at a share of the flourish, in `SMOKE_PUFFS`' order, about the place they rise
 * from on a tile that wide: held close round it, rising, growing and thinning.
 */
export function smokeAt(progress: number, width: number): ParticleAt[] {
  const spread = easedOut(progress);
  return SMOKE_PUFFS.map((_, at) => {
    const way = (2 * Math.PI * (at + 0.6 * scatter(at + 70))) / SMOKE_PUFFS.length;
    const far = width * (0.05 + (0.2 + 0.08 * scatter(at + 9)) * spread);
    return {
      x: Math.cos(way) * far,
      y: Math.sin(way) * far * 0.6 - 0.26 * width * progress,
      width: width * (0.3 + 0.3 * spread) * (0.8 + 0.4 * scatter(at + 31)),
      strength: FLOURISH.strength * 0.9 * bell(progress, 0.15),
      turn: 6 * scatter(at) + 0.7 * progress,
    };
  });
}

/** Kenney's dirt the bits are thrown as, each a texture of its own whole. */
export const DIRT_FILES: readonly WholeFile[] = [
  { key: 'bits-dirt-01', file: 'store/kenney-particle-pack/dirt_01.png' },
  { key: 'bits-dirt-02', file: 'store/kenney-particle-pack/dirt_02.png' },
  { key: 'bits-dirt-03', file: 'store/kenney-particle-pack/dirt_03.png' },
];

/**
 * Bits thrown out: the dirt each is, the three in turn, and how far they are thrown and how wide they
 * stand, in tile widths.
 */
export type Bits = {
  readonly dirts: readonly string[];
  readonly far: number;
  readonly wide: number;
};

/** That many of Kenney's dirts, the three in turn. */
export function dirtsInTurn(count: number): readonly string[] {
  return Array.from({ length: count }, (_, at) => DIRT_FILES[at % DIRT_FILES.length].key);
}

/** A kill's bits. */
export const KILLED_BITS: Bits = { dirts: dirtsInTurn(9), far: 0.36, wide: 0.34 };

/**
 * The bits at a share of their throw, in their dirts' order, about the place they are thrown from on
 * a tile that wide: thrown out all round, lifted and falling back, shrinking as they thin. Each stands
 * at the strength two draws of Kenney's thin dirt at its own make together.
 */
export function bitsAt(bits: Bits, progress: number, width: number): ParticleAt[] {
  const spread = easedOut(progress);
  const drawn = Math.min(1, 1.25 * FLOURISH.strength * bell(progress, 0.1));
  const count = bits.dirts.length;
  return bits.dirts.map((_, at) => {
    const way = (2 * Math.PI * (at + 0.7 * scatter(at + 40))) / count;
    const far = width * (0.1 + (bits.far + 0.2 * scatter(at + 17)) * spread);
    return {
      x: Math.cos(way) * far,
      y:
        Math.sin(way) * far * 0.7 -
        0.12 * width * Math.sin(Math.PI * progress) +
        0.16 * width * progress ** 2,
      width: width * bits.wide * (0.7 + 0.6 * scatter(at + 3)) * (1 - 0.4 * progress),
      strength: 1 - (1 - drawn) ** 2,
      turn: 6 * scatter(at + 8) + 2 * progress,
    };
  });
}
