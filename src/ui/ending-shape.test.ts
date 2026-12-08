import { expect, test } from 'vitest';
import {
  PAYOUT_ROW,
  payoutRowAt,
  payoutRowStart,
  payoutTotalAt,
  payoutWholeAfter,
  ribbonGlintsAt,
  STANDING_GLINT,
  standingGlintsAt,
} from './ending-shape';
import { rowGlintsAt, rowPaths } from './row-flourish';

const RIBBON = { width: 300, height: 76 };

test('the payout’s rows start from the screen standing whole, 400 ms apart, and closer where there are more than six, the last starting 2000 ms after the first, the gaps even', () => {
  expect([0, 1, 2].map((at) => payoutRowStart(at, 3))).toEqual([0, 400, 800]);
  expect(payoutRowStart(5, 6)).toBe(2000);
  const many = Array.from({ length: 9 }, (_, at) => payoutRowStart(at, 9));
  expect(many.at(-1)).toBe(2000);
  for (let at = 1; at < many.length; at++) {
    expect(many[at] - many[at - 1]).toBeCloseTo(2000 / 8);
  }
});

test('the payout stands whole once the last row’s influence has ticked in: at once with no row, 600 ms after the screen stands whole with one, 2600 with seven or more', () => {
  expect(payoutWholeAfter(0)).toBe(0);
  expect(payoutWholeAfter(1)).toBe(600);
  expect(payoutWholeAfter(3)).toBe(800 + 600);
  expect(payoutWholeAfter(7)).toBe(2600);
  expect(payoutWholeAfter(12)).toBe(2600);
});

test('a row comes out of see-through over 200 ms rising into its place from 6 under it, its check mark landing from 2.4 times its size over 220 ms out of see-through over 60, and stands at rest once both have', () => {
  expect(payoutRowAt(-1)).toMatchObject({ shown: false, strength: 0, rested: false });
  expect(payoutRowAt(0)).toMatchObject({ shown: true, strength: 0, under: PAYOUT_ROW.under });
  expect(payoutRowAt(100).strength).toBeCloseTo(0.5);
  expect(payoutRowAt(100).under).toBeLessThan(PAYOUT_ROW.under / 2);
  expect(payoutRowAt(200)).toMatchObject({ strength: 1, under: 0, rested: false });

  expect(payoutRowAt(0).check.scale).toBeCloseTo(2.4);
  expect(payoutRowAt(30).check.glyph).toBeCloseTo(0.5);
  expect(payoutRowAt(60).check.glyph).toBe(1);
  expect(payoutRowAt(219).check.scale).toBeGreaterThan(1);
  expect(payoutRowAt(220)).toMatchObject({ check: { scale: 1, glyph: 1 }, rested: true });
});

test('the influence paid in all reads 0 until the first row that paid has come, then ticks up by each one’s influence as it comes, a row kept unpaid adding nothing, a tick still running going on to the newer sum', () => {
  const added = [3, 0, 5];
  const ticked = (row: number): number => payoutRowStart(row, added.length) + PAYOUT_ROW.length;
  expect(payoutTotalAt(-1, added)).toBe(0);
  expect(payoutTotalAt(ticked(0) - 1, added)).toBe(0);
  expect(payoutTotalAt(ticked(0) + 400, added)).toBe(3);
  expect(payoutTotalAt(ticked(2) - 1, added)).toBe(3);
  expect(payoutTotalAt(ticked(2) + 400, added)).toBe(8);
  expect(payoutTotalAt(payoutWholeAfter(added.length), added)).toBe(8);

  const close = Array.from({ length: 9 }, () => 10);
  const readings = Array.from({ length: 300 }, (_, step) => payoutTotalAt(step * 10, close));
  for (let at = 1; at < readings.length; at++) {
    expect(readings[at]).toBeGreaterThanOrEqual(readings[at - 1]);
  }
  expect(payoutTotalAt(payoutWholeAfter(close.length), close)).toBe(90);
});

test('a victory’s first glints spark two by two along the ribbon’s top and its foot, the nearer its left end first, twice as wide as an achievement row’s', () => {
  const row = rowGlintsAt(rowPaths(200, 40), 0.5);
  const glints = ribbonGlintsAt(RIBBON, 0.5);
  for (const [at, glint] of glints.entries()) {
    expect(glint.width).toBeCloseTo(2 * row[at].width);
    expect(glint.y).toBe(at % 2 === 0 ? glints[0].y : glints[1].y);
    if (at >= 2) expect(glint.x).toBeGreaterThan(glints[at - 2].x);
  }
  expect(glints[0].y).toBeLessThan(0);
  expect(glints[1].y).toBeGreaterThan(0);
  for (const glint of glints) expect(Math.abs(glint.x)).toBeLessThan(RIBBON.width / 2);
});

test('the glints that stay each spark over the first three tenths of its own cycle, at a new place along the ribbon on each, on the top and the foot by turns, never wider nor stronger than their most', () => {
  const steps = 200;
  const seen = Array.from({ length: 3 * steps }, (_, step) =>
    standingGlintsAt(RIBBON, step / steps),
  );
  for (let at = 0; at < 8; at++) {
    const shown = seen.map((glints) => glints[at]).filter(({ strength }) => strength > 0);
    expect(shown.length / seen.length).toBeLessThanOrEqual(STANDING_GLINT.shows + 0.01);
    expect(shown.length / seen.length).toBeGreaterThan(STANDING_GLINT.shows - 0.02);
    for (const glint of shown) {
      expect(glint.width).toBeLessThanOrEqual(STANDING_GLINT.width);
      expect(glint.strength).toBeLessThanOrEqual(STANDING_GLINT.strength);
      expect(Math.sign(glint.y)).toBe(at % 2 === 0 ? -1 : 1);
    }
    expect(new Set(shown.map(({ x }) => x)).size).toBeGreaterThanOrEqual(2);
  }
});
