import { expect, test } from 'vitest';
import { BLOW_BITS, blowGlintAt, blowMarkOf, SLASH_BOX, slashAt, streakAt } from './blow-flourish';
import { bitsAt, DIRT_FILES, KILLED_BITS } from './killed-flourish';

const WIDTH = 40;

test('a blow from a unit whose range is one is a slash, and from a longer range a streak', () => {
  expect(blowMarkOf(1)).toBe('slash');
  expect(blowMarkOf(2)).toBe('streak');
  expect(blowMarkOf(3)).toBe('streak');
});

test('the slash stands whole from the blow, its mark eight tenths of a tile long at rest, growing to over that and fading, whole a fifth into the light and gone at its end', () => {
  const long = (share: number): number => slashAt(share, WIDTH).size * SLASH_BOX.tall;
  expect(long(0)).toBeCloseTo(0.8 * 0.8 * WIDTH);
  expect(long(0.5)).toBeGreaterThan(long(0.1));
  expect(long(1)).toBeCloseTo(1.1 * 0.8 * WIDTH);

  const strength = (share: number): number => slashAt(share, WIDTH).strength;
  expect(strength(0)).toBe(0);
  expect(strength(0.1)).toBeGreaterThan(0);
  expect(strength(0.2)).toBe(1);
  expect(strength(0.6)).toBeLessThan(1);
  expect(strength(1)).toBe(0);
});

test('the streak flies in from over half a tile short of where the blow lands, lands a third into the light at its whole strength, and has faded to nothing by two thirds of it', () => {
  expect(streakAt(0, WIDTH).short).toBeCloseTo(0.55 * WIDTH);
  expect(streakAt(0.2, WIDTH).short).toBeLessThan(streakAt(0.1, WIDTH).short);
  expect(streakAt(0.35, WIDTH).short).toBe(0);
  expect(streakAt(0.8, WIDTH).short).toBe(0);

  const strength = (share: number): number => streakAt(share, WIDTH).strength;
  expect(strength(0.05)).toBe(1);
  expect(strength(0.35)).toBe(1);
  expect(strength(0.5)).toBeGreaterThan(0);
  expect(strength(0.5)).toBeLessThan(1);
  expect(strength(0.65)).toBeCloseTo(0);
  expect(strength(0.8)).toBe(0);
});

test('the glint sparks on the place the blow lands from the blow with the slash and as the streak lands with the streak, whole a fifth into its own play, a little smaller with the streak, and gone at the light’s end', () => {
  const slash = (share: number) => blowGlintAt('slash', share, WIDTH);
  const streak = (share: number) => blowGlintAt('streak', share, WIDTH);
  expect([slash(0.3).x, slash(0.3).y]).toEqual([0, 0]);
  expect(slash(0.2).strength).toBe(1);
  expect(slash(0.2).width).toBeGreaterThan(slash(0.05).width);
  expect(slash(1).strength).toBe(0);

  expect(streak(0.25).strength).toBe(0);
  expect(streak(0.3).strength).toBeGreaterThan(0);
  expect(streak(0.4).strength).toBe(1);
  expect(streak(1).strength).toBe(0);
  expect(streak(1 - 1e-9).width).toBeLessThan(slash(1 - 1e-9).width);
});

test('a blow’s bits are five, Kenney’s three dirts in turn, thrown as a kill’s are, less far and smaller, at the strength a kill’s stand at', () => {
  expect(BLOW_BITS.dirts).toEqual([0, 1, 2, 0, 1].map((at) => DIRT_FILES[at].key));

  const across = (bits: readonly { x: number }[]): number =>
    Math.max(...bits.map(({ x }) => Math.abs(x)));
  for (const share of [0.1, 0.5, 0.9]) {
    const blow = bitsAt(BLOW_BITS, share, WIDTH);
    const killed = bitsAt(KILLED_BITS, share, WIDTH);
    expect(across(blow)).toBeLessThan(across(killed));
    blow.forEach((bit, at) => {
      expect(bit.width).toBeLessThan(killed[at].width);
      expect(bit.strength).toBe(killed[at].strength);
    });
  }
});
