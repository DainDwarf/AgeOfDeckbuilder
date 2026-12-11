import { expect, test } from 'vitest';
import { plains } from '../src/rules/fixtures';
import { CENTRE, cornersOf, tileMiddle } from '../src/rules/map';
import type { Point } from '../src/ui/design-space';
import {
  cutAboutMiddle,
  cutOnPage,
  type Lattice,
  type PageBox,
  sidesOffTheMap,
} from './menu-picture-cut';

test("a picture cut inside the map is admitted, and one reaching past the map's last tile anywhere along a side is refused, naming each side that does", () => {
  const tiles = plains(4);
  const lattice: Lattice = {
    middle: tileMiddle(CENTRE),
    alongQ: tileMiddle({ q: CENTRE.q + 1, r: CENTRE.r }),
    alongR: tileMiddle({ q: CENTRE.q, r: CENTRE.r + 1 }),
  };
  const rows = tiles.map(({ r }) => r);
  const ends = (row: number): [Point, Point] => {
    const middles = tiles
      .filter(({ r }) => r === row)
      .map(tileMiddle)
      .sort((one, other) => one.x - other.x);
    return [middles[0], middles[middles.length - 1]];
  };
  const [topLeft, topRight] = ends(Math.min(...rows));
  const [bottomLeft] = ends(Math.max(...rows));
  const inside: PageBox = {
    x: topLeft.x,
    y: topLeft.y,
    width: topRight.x - topLeft.x,
    height: bottomLeft.y - topLeft.y,
  };
  expect(sidesOffTheMap(tiles, lattice, inside)).toEqual([]);

  const point = lattice.middle.y - Math.min(...cornersOf(CENTRE).map(({ y }) => y));
  const intoTheNotches = (point * 3) / 4;
  expect(
    sidesOffTheMap(tiles, lattice, {
      ...inside,
      y: inside.y - intoTheNotches,
      height: inside.height + intoTheNotches,
    }),
  ).toEqual(['top']);

  const west = Math.min(...tiles.flatMap(cornersOf).map(({ x }) => x));
  const sliver = (lattice.alongQ.x - lattice.middle.x) / 20;
  expect(
    sidesOffTheMap(tiles, lattice, {
      ...inside,
      x: west - sliver,
      width: inside.x + inside.width - west + sliver,
    }),
  ).toEqual(['left', 'top', 'bottom']);
});

test("a picture is cut about the map's middle tile in whole map units, and stands on the page in whole pixels of it wherever that tile stands and however large", () => {
  const cut = cutAboutMiddle({ width: 1331, height: 667 }, 0.5);
  expect(Object.values(cut).every(Number.isInteger)).toBe(true);
  expect(Math.abs(cut.x + cut.width / 2)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(cut.y + cut.height / 2)).toBeLessThanOrEqual(0.5);

  const unit = 2.7;
  const middle = { x: 611.37, y: 352.81 };
  const box = cutOnPage(cut, middle, unit);
  expect(Object.values(box).every(Number.isInteger)).toBe(true);
  expect(Math.abs(box.x - (middle.x + cut.x * unit))).toBeLessThanOrEqual(0.5);
  expect(Math.abs(box.y - (middle.y + cut.y * unit))).toBeLessThanOrEqual(0.5);
  expect(Math.abs(box.width - cut.width * unit)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(box.height - cut.height * unit)).toBeLessThanOrEqual(0.5);
});
