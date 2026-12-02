import { expect, test } from 'vitest';
import type { TileCoords } from '../rules/map';
import { strengthsOn, walkLength } from './map-walk';

test('a walk of one or two steps takes as long as two, and each step past them adds as long as one', () => {
  const step = walkLength(3) - walkLength(2);
  expect(step).toBeGreaterThan(0);
  expect(walkLength(1)).toBe(walkLength(2));
  expect(walkLength(2)).toBe(2 * step);
  expect(walkLength(4)).toBe(walkLength(3) + step);
});

test('a walk is drawn whole on the tiles in sight and not at all on the tiles out of it', () => {
  const path: TileCoords[] = [
    { q: 0, r: 0 },
    { q: 1, r: 0 },
    { q: 2, r: 0 },
    { q: 3, r: 0 },
    { q: 4, r: 0 },
  ];
  expect(strengthsOn(path, () => true)).toEqual([1, 1, 1, 1, 1]);
  expect(strengthsOn(path, ({ q }) => q < 2)).toEqual([1, 1, 0, 0, 0]);
  expect(strengthsOn(path, ({ q }) => q === 4)).toEqual([0, 0, 0, 0, 1]);
});
