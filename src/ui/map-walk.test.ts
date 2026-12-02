import { expect, test } from 'vitest';
import type { TileCoords } from '../rules/map';
import { alongWalk, strengthsOn, walkLength } from './map-walk';

/** A place along a walk through these points at a progress. */
function placeAt(
  points: readonly { x: number; y: number }[],
  progress: number,
): { x: number; y: number } {
  return {
    x: alongWalk(
      points.map(({ x }) => x),
      progress,
    ),
    y: alongWalk(
      points.map(({ y }) => y),
      progress,
    ),
  };
}

test('a walk of one step runs straight from the tile it leaves to the one it reaches', () => {
  const step = [
    { x: 10, y: 20 },
    { x: 50, y: 0 },
  ];
  expect(placeAt(step, 0)).toEqual({ x: 10, y: 20 });
  expect(placeAt(step, 0.25)).toEqual({ x: 20, y: 15 });
  expect(placeAt(step, 0.5)).toEqual({ x: 30, y: 10 });
  expect(placeAt(step, 1)).toEqual({ x: 50, y: 0 });
});

test('a bent walk passes through the middle of each tile in turn, each step taking an equal share of it', () => {
  const bent = [
    { x: 0, y: 0 },
    { x: 40, y: 0 },
    { x: 40, y: 40 },
    { x: 0, y: 40 },
    { x: 0, y: 80 },
  ];
  expect([0, 0.25, 0.5, 0.75, 1].map((progress) => placeAt(bent, progress))).toEqual(bent);
  expect([0.125, 0.375, 0.625, 0.875].map((progress) => placeAt(bent, progress))).toEqual([
    { x: 20, y: 0 },
    { x: 40, y: 20 },
    { x: 20, y: 40 },
    { x: 0, y: 60 },
  ]);
});

test('a walk of one or two steps takes as long as two, and each step past them adds as long as one', () => {
  const step = walkLength(3) - walkLength(2);
  expect(step).toBeGreaterThan(0);
  expect(walkLength(1)).toBe(walkLength(2));
  expect(walkLength(2)).toBe(2 * step);
  expect(walkLength(4)).toBe(walkLength(3) + step);
});

test('a walk all in sight is drawn whole, and one crossing the edge of sight fades across the step that crosses it', () => {
  const path: TileCoords[] = [
    { q: 0, r: 0 },
    { q: 1, r: 0 },
    { q: 2, r: 0 },
    { q: 3, r: 0 },
    { q: 4, r: 0 },
  ];
  const seen = strengthsOn(path, () => true);
  expect([0, 0.2, 0.5, 0.9, 1].map((progress) => alongWalk(seen, progress))).toEqual([
    1, 1, 1, 1, 1,
  ]);

  const leaving = strengthsOn(path, ({ q }) => q < 2);
  expect(alongWalk(leaving, 0.25)).toBe(1);
  expect(alongWalk(leaving, 0.375)).toBe(0.5);
  expect(alongWalk(leaving, 0.5)).toBe(0);
  expect(alongWalk(leaving, 0.75)).toBe(0);

  const coming = strengthsOn(path, ({ q }) => q === 4);
  expect(alongWalk(coming, 0.5)).toBe(0);
  expect(alongWalk(coming, 0.75)).toBe(0);
  expect(alongWalk(coming, 0.875)).toBe(0.5);
  expect(alongWalk(coming, 1)).toBe(1);
});
