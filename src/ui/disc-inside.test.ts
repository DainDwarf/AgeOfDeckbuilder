import { describe, expect, it } from 'vitest';
import type { Box, Point } from './design-space';
import { beyondBoxes, boxNear, insideBoxes } from './disc-inside';

const SIZE = 24;
const SQUASH = 0.75 / (Math.sqrt(3) / 2);

/** An upright hexagon of the lattice at that place, its corners clockwise from the top right. */
function hexagonAt(q: number, r: number): Point[] {
  const middle = { x: SIZE * Math.sqrt(3) * (q + r / 2), y: 1.5 * SIZE * r * SQUASH };
  return [-30, 30, 90, 150, 210, 270].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return {
      x: middle.x + SIZE * Math.cos(angle),
      y: middle.y + SIZE * Math.sin(angle) * SQUASH,
    };
  });
}

/** Every hexagon of a disc that wide about the lattice's origin. */
function discOf(radius: number): Point[][] {
  const hexagons: Point[][] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      if (Math.abs(q + r) <= radius) hexagons.push(hexagonAt(q, r));
    }
  }
  return hexagons;
}

/** Whether the point stands inside the convex polygon or on its edge. */
function within(point: Point, corners: readonly Point[]): boolean {
  return corners.every((from, index) => {
    const to = corners[(index + 1) % corners.length];
    return (to.x - from.x) * (point.y - from.y) - (to.y - from.y) * (point.x - from.x) >= -1e-9;
  });
}

function area(boxes: readonly Box[]): number {
  return boxes.reduce((sum, { width, height }) => sum + width * height, 0);
}

function overlapping(a: Box, b: Box): boolean {
  return (
    Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) &&
    Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y)
  );
}

describe('the boxes over the inside of a disc', () => {
  const hexagons = discOf(8);
  const boxes = insideBoxes(hexagons);

  it('stand on whole units, top to bottom and touching', () => {
    expect(boxes.length).toBeGreaterThan(1);
    for (const { x, y, width, height } of boxes) {
      expect([x, y, width, height].every(Number.isInteger)).toBe(true);
    }
    boxes.slice(1).forEach((box, index) => {
      const over = boxes[index];
      expect(box.y).toBe(over.y + over.height);
    });
  });

  it('stand wholly over the hexagons, and cover more than half of the disc', () => {
    for (const { x, y, width, height } of boxes) {
      for (let across = 0; across <= 20; across++) {
        for (let down = 0; down <= 20; down++) {
          const point = { x: x + (width * across) / 20, y: y + (height * down) / 20 };
          expect(hexagons.some((corners) => within(point, corners))).toBe(true);
        }
      }
    }
    const disc = hexagons.length * ((3 * Math.sqrt(3)) / 2) * SIZE * SIZE * SQUASH;
    expect(area(boxes) / disc).toBeGreaterThan(0.5);
  });

  it('are none over no hexagon', () => {
    expect(insideBoxes([])).toEqual([]);
  });
});

describe('what of a box stands within reach of hexagons', () => {
  const hexagons = discOf(2);

  it('is cut across to the hexagons’ reach on whole units, its height kept', () => {
    const near = boxNear({ x: -1000, y: -10, width: 2000, height: 20 }, hexagons, 30);
    const reach = 2 * SIZE * Math.sqrt(3) + (SIZE * Math.sqrt(3)) / 2 + 30;
    expect(near).toEqual({
      x: Math.floor(-reach),
      y: -10,
      width: Math.ceil(reach) - Math.floor(-reach),
      height: 20,
    });
  });

  it('is nothing out of their reach', () => {
    expect(boxNear({ x: -50, y: 400, width: 100, height: 20 }, hexagons, 30)).toBeUndefined();
  });
});

describe('what of a box stands beyond boxes inside it', () => {
  const box = { x: -500, y: -300, width: 1000, height: 600 };

  it('is the box whole beyond none', () => {
    expect(beyondBoxes(box, [])).toEqual([box]);
  });

  it('meets the boxes edge to edge, each spot of the box covered once', () => {
    const inside = insideBoxes(discOf(8));
    const pieces = beyondBoxes(box, inside);
    expect(pieces).toHaveLength(2 * inside.length + 2);
    const all = [...pieces, ...inside].filter(({ width, height }) => width > 0 && height > 0);
    expect(area(all)).toBeCloseTo(area([box]), 6);
    all.forEach((one, index) => {
      for (const other of all.slice(index + 1)) expect(overlapping(one, other)).toBe(false);
    });
  });

  it('cuts every piece to the box, a box reaching past it leaving pieces empty', () => {
    const pieces = beyondBoxes(box, [{ x: -600, y: -400, width: 1200, height: 900 }]);
    expect(pieces.every(({ width, height }) => width === 0 || height === 0)).toBe(true);
  });
});
