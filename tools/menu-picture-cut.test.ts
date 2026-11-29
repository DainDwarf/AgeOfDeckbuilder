import { expect, test } from 'vitest';
import { plains } from '../src/rules/fixtures';
import { CENTRE, cornersOf, tileMiddle } from '../src/rules/map';
import type { Point } from '../src/ui/border-loops';
import { type Lattice, type PageBox, sidesOffTheMap } from './menu-picture-cut';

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
