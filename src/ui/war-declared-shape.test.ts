import { expect, test } from 'vitest';
import { FLOURISH } from './flourish';
import { TURN_BANNER_LENGTH } from './turn-banner-shape';
import {
  BANNER_GLYPH,
  BANNER_STAMP,
  MAP_STAMP,
  mapStampLate,
  ringedStampAt,
} from './war-declared-shape';

test('the glyph over the banner is stamped 120 ms after the banner: nothing of it before, landing from 2.4 times its size over 220 ms as it comes from see-through over 60 ms, its ring opening from 32 to 90 and gone 490 ms in, its flare 205 across at its fullest, and the glyph whole for the rest of the banner', () => {
  const stamp = (ms: number): ReturnType<typeof ringedStampAt> =>
    ringedStampAt(ms, BANNER_GLYPH.late, BANNER_STAMP);

  expect(stamp(119).shown).toBe(false);
  const landing = stamp(120);
  expect(landing).toMatchObject({ shown: true, glyph: 0 });
  expect(landing.scale).toBeCloseTo(2.4);
  expect(landing.ring.radius).toBeCloseTo(32);
  expect(stamp(150).glyph).toBeCloseTo(0.5);
  expect(stamp(180).glyph).toBe(1);
  expect(stamp(340).scale).toBe(1);

  expect(stamp(120 + 490).ring).toMatchObject({ width: 3, strength: 0 });
  expect(stamp(120 + 490).ring.radius).toBeCloseTo(90);
  expect(stamp(120 + 105).flare.width).toBeCloseTo(205);

  expect(stamp(TURN_BANNER_LENGTH)).toMatchObject({ shown: true, glyph: 1, scale: 1 });
});

test('a stamp on the map starts 35 ms later for each tile’s width from the press, 245 at most, lands as the glyph over the banner does in the map’s own sizes, fades evenly over its last 210 ms and is gone 700 ms after it started, so the farthest has ended 945 ms in, inside the banner’s length', () => {
  expect(mapStampLate(0)).toBe(0);
  expect(mapStampLate(2)).toBe(70);
  expect(mapStampLate(7)).toBe(245);
  expect(mapStampLate(12)).toBe(245);

  const late = mapStampLate(2);
  const stamp = (ms: number): ReturnType<typeof ringedStampAt> =>
    ringedStampAt(ms, late, MAP_STAMP);
  expect(stamp(late - 1).shown).toBe(false);
  const landing = stamp(late);
  expect(landing).toMatchObject({ shown: true, glyph: 0 });
  expect(landing.scale).toBeCloseTo(2.4);
  expect(landing.ring).toMatchObject({ width: 0.034 });
  expect(landing.ring.radius).toBeCloseTo(0.14);
  expect(stamp(late + 28).glyph).toBeCloseTo(0.5);
  expect(stamp(late + 490).glyph).toBe(1);
  expect(stamp(late + 490).ring.radius).toBeCloseTo(0.8);
  expect(stamp(late + 105).flare.width).toBeCloseTo(1.5);
  expect(stamp(late + 595).glyph).toBeCloseTo(0.5);
  expect(stamp(late + 699).shown).toBe(true);
  expect(stamp(late + 700).shown).toBe(false);

  const farthest = mapStampLate(Number.POSITIVE_INFINITY) + FLOURISH.length;
  expect(farthest).toBe(945);
  expect(farthest).toBeLessThan(TURN_BANNER_LENGTH);
});
