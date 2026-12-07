import { expect, test } from 'vitest';
import { DUST_FILES } from './built-flourish';
import { FLOURISH } from './flourish';
import {
  bitsAt,
  DIRT_FILES,
  KILLED_BITS,
  killedSkullAt,
  SMOKE_PUFFS,
  smokeAt,
} from './killed-flourish';
import { MAP_STAMP, ringedStampAt } from './war-declared-shape';

const WIDTH = 40;

test('the skull lands, comes in and fades over the flourish as war’s glyph does in a stamp on the map', () => {
  for (const ms of [0, 28, 110, 220, 400, 595, 699]) {
    const { shown, scale, glyph } = ringedStampAt(ms, 0, MAP_STAMP);
    expect(killedSkullAt(ms / FLOURISH.length)).toEqual({ shown, scale, glyph });
  }
});

test('the smoke is seven puffs, a build’s dust’s four in turn, held within a third of a tile across, rising a quarter of a tile as they grow, strongest 105 ms into the flourish at nine tenths of its strength and gone at its end', () => {
  expect(SMOKE_PUFFS).toEqual([0, 1, 2, 3, 0, 1, 2].map((at) => DUST_FILES[at].key));

  const early = smokeAt(0.1, WIDTH);
  const late = smokeAt(0.9, WIDTH);
  for (const puff of [...early, ...late]) expect(Math.abs(puff.x)).toBeLessThan(0.34 * WIDTH);
  early.forEach((puff, at) => {
    expect(late[at].width).toBeGreaterThan(puff.width);
    expect(late[at].turn).toBeGreaterThan(puff.turn);
  });
  const meanDown = (puffs: readonly { y: number }[]): number =>
    puffs.reduce((sum, { y }) => sum + y, 0) / puffs.length;
  expect(meanDown(early) - meanDown(late)).toBeGreaterThan(0.15 * WIDTH);

  const strength = (ms: number): number => smokeAt(ms / FLOURISH.length, WIDTH)[0].strength;
  expect(strength(0.15 * FLOURISH.length)).toBeCloseTo(0.9 * FLOURISH.strength);
  expect(strength(50)).toBeLessThan(strength(105));
  expect(strength(400)).toBeLessThan(strength(105));
  expect(strength(FLOURISH.length)).toBe(0);
});

test('the bits are nine, Kenney’s three dirts in turn, thrown out all round past the smoke, lifted then fallen back below where they started, shrinking, whole 70 ms into the flourish and each at the strength two draws at a quarter over the flourish’s strength make, gone at its end', () => {
  expect(KILLED_BITS.dirts).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2].map((at) => DIRT_FILES[at].key));

  const half = bitsAt(KILLED_BITS, 0.5, WIDTH);
  const across = half.map(({ x }) => x);
  expect(Math.min(...across)).toBeLessThan(-0.3 * WIDTH);
  expect(Math.max(...across)).toBeGreaterThan(0.3 * WIDTH);

  const meanDown = (progress: number): number =>
    bitsAt(KILLED_BITS, progress, WIDTH).reduce((sum, { y }) => sum + y, 0) /
    KILLED_BITS.dirts.length;
  expect(meanDown(0.3)).toBeLessThan(meanDown(0));
  expect(meanDown(1)).toBeGreaterThan(meanDown(0));

  const early = bitsAt(KILLED_BITS, 0.1, WIDTH);
  bitsAt(KILLED_BITS, 0.9, WIDTH).forEach((bit, at) => {
    expect(bit.width).toBeLessThan(early[at].width);
  });

  const strength = (ms: number): number =>
    bitsAt(KILLED_BITS, ms / FLOURISH.length, WIDTH)[0].strength;
  expect(strength(0.1 * FLOURISH.length)).toBe(1);
  const once = 1.25 * FLOURISH.strength * 0.5;
  expect(strength(0.55 * FLOURISH.length)).toBeCloseTo(1 - (1 - once) ** 2);
  expect(strength(FLOURISH.length)).toBe(0);
});
