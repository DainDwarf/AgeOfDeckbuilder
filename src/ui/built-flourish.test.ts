import { expect, test } from 'vitest';
import {
  BUILT_STAMP,
  builtFoot,
  builtLightAt,
  builtStampAt,
  PUFFS,
  puffsAt,
} from './built-flourish';
import type { Point } from './design-space';
import { FLOURISH } from './flourish';

const WIDTH = 40;
const MIDDLE = { x: 100, y: 200 };

test('what a build stamps lands over its stamp from 1.7 times its size, eased out and at rest from 280 ms on, coming evenly from see-through over 35 hundredths of the stamp, and the patch under it fading in eased over six tenths of it', () => {
  expect(builtStampAt(0)).toEqual({ scale: expect.closeTo(1.7), strength: 0, patch: 0 });
  expect(builtStampAt(140).scale).toBeLessThan(1 + 0.7 / 2);
  expect(builtStampAt(140).scale).toBeGreaterThan(1);
  expect(builtStampAt(280).scale).toBe(1);
  expect(builtStampAt(BUILT_STAMP)).toEqual({ scale: 1, strength: 1, patch: 1 });

  expect(builtStampAt(0.35 * BUILT_STAMP * 0.5).strength).toBeCloseTo(0.5);
  expect(builtStampAt(0.35 * BUILT_STAMP).strength).toBe(1);

  expect(builtStampAt(0.6 * BUILT_STAMP * 0.1).patch).toBeLessThan(0.1);
  expect(builtStampAt(0.6 * BUILT_STAMP * 0.5).patch).toBeCloseTo(0.5);
  expect(builtStampAt(0.6 * BUILT_STAMP).patch).toBe(1);
});

test('the light on what was built stands strongest 101 ms into the flourish, at three quarters of the flourish’s strength, and is gone 560 ms in', () => {
  const at = (ms: number): number => builtLightAt(ms / FLOURISH.length);
  expect(at(0)).toBe(0);
  expect(at(0.8 * 0.18 * FLOURISH.length)).toBeCloseTo(0.75 * FLOURISH.strength);
  expect(at(50)).toBeLessThan(at(100));
  expect(at(300)).toBeLessThan(at(101));
  expect(at(560)).toBe(0);
  expect(at(FLOURISH.length)).toBe(0);
});

test('the dust is eight puffs, the four in turn, thrown all round the foot, spreading out low over the ground and growing as they thin, strongest 84 ms into the flourish and gone at its end', () => {
  expect(PUFFS).toHaveLength(8);
  expect(new Set(PUFFS).size).toBe(4);
  for (let at = 0; at < 4; at++) expect(PUFFS[at + 4]).toBe(PUFFS[at]);

  const early = puffsAt(0.1, WIDTH);
  const late = puffsAt(0.9, WIDTH);
  const off = ({ x, y }: Point, progress: number): number =>
    Math.hypot(x, y + 0.05 * WIDTH + 0.07 * WIDTH * progress);
  early.forEach((puff, at) => {
    expect(off(late[at], 0.9)).toBeGreaterThan(off(puff, 0.1));
    expect(late[at].width).toBeGreaterThan(puff.width);
    expect(late[at].turn).toBeGreaterThan(puff.turn);
  });

  const half = puffsAt(0.5, WIDTH);
  const across = half.map(({ x }) => x);
  const down = half.map(({ y }) => y);
  expect(Math.min(...across)).toBeLessThan(0);
  expect(Math.max(...across)).toBeGreaterThan(0);
  expect(Math.max(...down) - Math.min(...down)).toBeLessThan(
    (Math.max(...across) - Math.min(...across)) / 2,
  );
  const meanDown = (puffs: readonly { y: number }[]): number =>
    puffs.reduce((sum, { y }) => sum + y, 0) / puffs.length;
  expect(meanDown(late)).toBeLessThan(meanDown(early));

  const strength = (ms: number): number => puffsAt(ms / FLOURISH.length, WIDTH)[0].strength;
  expect(strength(0.12 * FLOURISH.length)).toBeCloseTo(0.9 * FLOURISH.strength);
  expect(strength(40)).toBeLessThan(strength(84));
  expect(strength(400)).toBeLessThan(strength(84));
  expect(strength(FLOURISH.length)).toBe(0);
});

test('the dust is thrown from the middle of the foot of what a building fills; with none, from the middle across of what an improvement lies in, at its foot but no lower than three tenths of a tile under the tile’s middle, where it lies at least a fifth of a tile wide; and otherwise from a fifth of a tile under the tile’s middle', () => {
  const building = { x: 80, y: 170, width: 30, height: 36 };
  const wide = { x: 90, y: 190, width: 0.2 * WIDTH, height: 10 };
  const low = { ...wide, height: 40 };
  const narrow = { ...wide, width: 0.2 * WIDTH - 1 };

  expect(builtFoot(MIDDLE, WIDTH, building, wide)).toEqual({ x: 95, y: 206 });
  expect(builtFoot(MIDDLE, WIDTH, undefined, wide)).toEqual({ x: 90 + 0.1 * WIDTH, y: 200 });
  expect(builtFoot(MIDDLE, WIDTH, undefined, low)).toEqual({
    x: 90 + 0.1 * WIDTH,
    y: MIDDLE.y + 0.3 * WIDTH,
  });
  expect(builtFoot(MIDDLE, WIDTH, undefined, narrow)).toEqual({
    x: MIDDLE.x,
    y: MIDDLE.y + 0.2 * WIDTH,
  });
  expect(builtFoot(MIDDLE, WIDTH, undefined, undefined)).toEqual({
    x: MIDDLE.x,
    y: MIDDLE.y + 0.2 * WIDTH,
  });
});
