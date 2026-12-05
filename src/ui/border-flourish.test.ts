import { expect, test } from 'vitest';
import { cornerKey, cornersOf, neighbours, sameTile, type TileCoords } from '../rules/map';
import {
  BORDER_FLOURISH,
  drawnTo,
  flourishPaths,
  flourishStart,
  GLINT_STARS,
  glintsAt,
  lineAt,
  litAt,
} from './border-flourish';
import type { Point } from './border-loops';
import { TILE_SIZE } from './marks';

const TILE: TileCoords = { q: 2, r: -1 };

/** Whether a tile is among those handed. */
function among(tiles: readonly TileCoords[]): (tile: TileCoords) => boolean {
  return (tile) => tiles.some((one) => sameTile(one, tile));
}

/** The keys of a tile's corners. */
function cornerKeysOf(tile: TileCoords): string[] {
  return cornersOf(tile).map(cornerKey);
}

/** A point by its coordinates, to the thousandth. */
function pointKey({ x, y }: Point): string {
  return `${x.toFixed(3)},${y.toFixed(3)}`;
}

test('a tile entering a border beside one tile it held starts its flourish on a corner the two share, whichever side that tile stands', () => {
  for (const beside of neighbours(TILE)) {
    const start = flourishStart(TILE, among([beside]));
    expect(cornerKeysOf(beside)).toContain(cornerKeysOf(TILE)[start]);
  }
});

test('beside two tiles it held that touch each other, the flourish starts on the corner the three tiles share', () => {
  const around = neighbours(TILE);
  around.forEach((one, at) => {
    const other = around[(at + 1) % around.length];
    const start = flourishStart(TILE, among([one, other]));
    const corner = cornerKeysOf(TILE)[start];
    expect(cornerKeysOf(one)).toContain(corner);
    expect(cornerKeysOf(other)).toContain(corner);
  });
});

test('the line runs from its corner both ways round the tile to the opposite corner, each way along three edges, every edge once', () => {
  const [one, other] = flourishPaths(4);
  expect(one).toHaveLength(4);
  expect(other).toHaveLength(4);
  expect(pointKey(one[0])).toBe(pointKey(other[0]));
  expect(pointKey(one[3])).toBe(pointKey(other[3]));
  const edges = [one, other].flatMap((path) =>
    path.slice(1).map((to, at) => [pointKey(path[at]), pointKey(to)].sort().join(' ')),
  );
  expect(new Set(edges).size).toBe(6);
  expect(new Set([...one, ...other].map(pointKey)).size).toBe(6);
});

test('a path drawn out to half its length ends halfway along it, and drawn whole ends on its last corner', () => {
  const path = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 4 },
  ];
  expect(drawnTo(path, 0.5)).toEqual([
    { x: 0, y: 0 },
    { x: 4, y: 0 },
  ]);
  expect(drawnTo(path, 0.25)).toEqual([
    { x: 0, y: 0 },
    { x: 2, y: 0 },
  ]);
  expect(drawnTo(path, 1).at(-1)).toEqual({ x: 4, y: 4 });
});

test('the line is drawn out quickly then slowly over six tenths of the flourish, whole after, and stands whole until then, fading evenly to nothing at the end', () => {
  expect(lineAt(0).drawn).toBe(0);
  expect(lineAt(0.3).drawn).toBeCloseTo(0.75);
  expect(lineAt(0.6).drawn).toBe(1);
  expect(lineAt(0.9).drawn).toBe(1);
  expect(lineAt(0.3).strength).toBe(1);
  expect(lineAt(0.8).strength).toBeCloseTo(0.5);
  expect(lineAt(1).strength).toBe(0);
});

test('the tile lit rises to its full strength over a fifth of the flourish and falls evenly to nothing at the end, laid twice as strong as it is added', () => {
  expect(litAt(0)).toEqual({ laid: 0, added: 0 });
  expect(litAt(0.2).laid).toBeCloseTo(BORDER_FLOURISH.strength / 2);
  expect(litAt(0.1).laid).toBeCloseTo(litAt(0.2).laid / 2);
  expect(litAt(0.6).laid).toBeCloseTo(litAt(0.2).laid / 2);
  expect(litAt(0.6).added).toBeCloseTo(litAt(0.6).laid / 2);
  expect(litAt(1)).toEqual({ laid: 0, added: 0 });
});

test('the glints nearest the start corner spark first, the rest in turn round both ways, each over half the flourish, all gone at its end', () => {
  const start = 2;
  const firstShown = (at: number): number => {
    for (let step = 0; step <= 100; step++) {
      if (glintsAt(start, step / 100)[at].strength > 0) return step;
    }
    throw new Error(`glint ${at} never sparks`);
  };
  const sparks = GLINT_STARS.map((_, at) => firstShown(at));
  const count = GLINT_STARS.length;
  for (let at = 0; at < count / 2 - 1; at++) {
    expect(sparks[at]).toBeLessThan(sparks[at + 1]);
    expect(sparks[count - 1 - at]).toBeLessThan(sparks[count - 2 - at]);
  }
  expect(sparks[0]).toBe(sparks[count - 1]);
  expect(Math.max(...sparks)).toBeLessThanOrEqual(50);
  for (const glint of glintsAt(start, 1)) expect(glint.strength).toBe(0);
  const first = sparks[0] / 100;
  expect(glintsAt(start, first + 0.5)[0].strength).toBe(0);
  expect(glintsAt(start, first + 0.45)[0].strength).toBeGreaterThan(0);

  const near = Array.from({ length: 101 }, (_, step) => glintsAt(start, step / 100)[0]).reduce(
    (strongest, glint) => (glint.strength > strongest.strength ? glint : strongest),
  );
  expect(near.strength).toBeCloseTo(BORDER_FLOURISH.strength);
  const wide = Math.sqrt(3) * TILE_SIZE;
  expect(near.width).toBeGreaterThanOrEqual(0.42 * wide);
  expect(near.width).toBeLessThanOrEqual(0.62 * wide);
});

test('the first and the last glints stand either side of the start corner, on the edge', () => {
  const start = 5;
  const corner = flourishPaths(start)[0][0];
  const glints = glintsAt(start, 0.25);
  const [first, last] = [glints[0], glints[glints.length - 1]];
  const off = (glint: Point): number => Math.hypot(glint.x - corner.x, glint.y - corner.y);
  expect(off(first)).toBeCloseTo(off(last), 6);
  const nearest = Math.min(...glints.map(off));
  expect(off(first)).toBe(nearest);
});
