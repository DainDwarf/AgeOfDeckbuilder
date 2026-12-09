import { expect, test } from 'vitest';
import { BOUGHT_LENGTH, boughtAt } from './bought-shape';
import { BUILT_FLOURISH_LATE, BUILT_STAMP, builtLightAt } from './built-flourish';
import { FLOURISH } from './flourish';
import { ROW_GLINT_STARS } from './row-flourish';

const CARD = { width: 100, height: 140 };

test('the copy lands as a build’s stamp lands, from 1.7 times its size to its own, and is gone once its landing has ended', () => {
  expect(boughtAt(0, CARD).copy).toEqual({ scale: expect.closeTo(1.7), strength: 0 });
  expect(boughtAt(0.8 * BUILT_STAMP - 1, CARD).copy?.scale).toBeCloseTo(1, 3);
  expect(boughtAt(0.8 * BUILT_STAMP - 1, CARD).copy?.strength).toBe(1);
  expect(boughtAt(0.8 * BUILT_STAMP, CARD).copy).toBeUndefined();
});

test('the card’s own shape is lit as a building built’s is, from as late after the press as a build’s light after its stamp, and the price, waiting for the flourish’s length, never reacts while a light plays', () => {
  for (const ms of [-1, 0, 100, 300, 500, FLOURISH.length]) {
    expect(boughtAt(BUILT_FLOURISH_LATE + ms, CARD).light).toBe(builtLightAt(ms / FLOURISH.length));
  }
  const lit = (ms: number): boolean => {
    const at = boughtAt(ms, CARD);
    return at.light > 0 || at.glints.some(({ strength }) => strength > 0);
  };
  const litTimes = Array.from({ length: 2 * BOUGHT_LENGTH }, (_, ms) => ms).filter(lit);
  expect(litTimes.length).toBeGreaterThan(0);
  expect(Math.max(...litTimes)).toBeLessThan(BOUGHT_LENGTH);
});

test('the glints stand a unit inside the card’s two sides, one on each two by two, from four units over its foot to four under its top, the farther up playing later', () => {
  const firstShown = (at: number): number => {
    for (let ms = 0; ms <= BOUGHT_LENGTH; ms++) {
      if (boughtAt(ms, CARD).glints[at].strength > 0) return ms;
    }
    throw new Error(`glint ${at} never sparks`);
  };
  const sparks = ROW_GLINT_STARS.map((_, at) => firstShown(at));
  expect(Math.min(...sparks)).toBeGreaterThan(BUILT_FLOURISH_LATE);

  const glints = boughtAt(BUILT_FLOURISH_LATE + FLOURISH.length / 2, CARD).glints;
  for (let at = 0; at < glints.length; at += 2) {
    expect(glints[at].x).toBe(1);
    expect(glints[at + 1].x).toBe(CARD.width - 1);
    expect(glints[at + 1].y).toBe(glints[at].y);
    expect(sparks[at + 1]).toBe(sparks[at]);
    expect(glints[at].y).toBeLessThan(CARD.height - 4);
    expect(glints[at].y).toBeGreaterThan(4);
    if (at > 0) {
      expect(glints[at].y).toBeLessThan(glints[at - 2].y);
      expect(sparks[at]).toBeGreaterThan(sparks[at - 2]);
    }
  }
});
