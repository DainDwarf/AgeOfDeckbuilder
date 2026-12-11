import { expect, test } from 'vitest';
import { type Along, type Slide, slidAt, slideTimeAt } from './main-menu-picture';

const SLIDE: Slide = { pace: 4, ease: 3 };

/** How often the slide is read, in seconds. */
const READ_EVERY = 0.01;

/** The slide on a way that long, read from `from` to `to` seconds after it set off east from the west end. */
function readBetween(length: number, from: number, to: number): { time: number; at: Along }[] {
  const read: { time: number; at: Along }[] = [];
  for (let time = from; time <= to; time += READ_EVERY) {
    read.push({ time, at: slidAt(SLIDE, length, time) });
  }
  return read;
}

/** How far the slide goes between each read and the next. */
function speedsOf(read: readonly { at: Along }[]): number[] {
  return read
    .slice(1)
    .map(({ at }, index) => Math.abs(at.along - read[index].at.along) / READ_EVERY);
}

test('a slide never leaves its way, going east then west and east again, turning at each end', () => {
  const length = 100;
  const way = length / SLIDE.pace + SLIDE.ease;
  const read = readBetween(length, 0, 3.5 * way);
  for (const { at } of read) {
    expect(at.along).toBeGreaterThanOrEqual(0);
    expect(at.along).toBeLessThanOrEqual(length);
  }
  const turns = read.slice(1).filter(({ at }, index) => at.east !== read[index].at.east);
  expect(turns.map(({ at }) => at.east)).toEqual([false, true, false]);
  expect(slidAt(SLIDE, length, way).along).toBeCloseTo(length, 9);
  expect(slidAt(SLIDE, length, 2 * way).along).toBeCloseTo(0, 9);
});

test('one way takes its length at the pace and the ease besides, at the pace between its ends', () => {
  const length = 100;
  const way = length / SLIDE.pace + SLIDE.ease;
  expect(slidAt(SLIDE, length, way - READ_EVERY).east).toBe(true);
  expect(slidAt(SLIDE, length, way + READ_EVERY).east).toBe(false);
  const middle = speedsOf(readBetween(length, SLIDE.ease, way - SLIDE.ease));
  for (const speed of middle) expect(speed).toBeCloseTo(SLIDE.pace, 6);
});

test('a slide slows into each end of its way and picks up out of it, at rest on the end itself', () => {
  const length = 100;
  const way = length / SLIDE.pace + SLIDE.ease;
  const into = speedsOf(readBetween(length, way - SLIDE.ease, way));
  into.slice(1).forEach((speed, index) => {
    expect(speed).toBeLessThan(into[index]);
  });
  const outOf = speedsOf(readBetween(length, way, way + SLIDE.ease));
  outOf.slice(1).forEach((speed, index) => {
    expect(speed).toBeGreaterThan(outOf[index]);
  });
  expect(into[into.length - 1]).toBeLessThan(SLIDE.pace / 100);
  expect(outOf[0]).toBeLessThan(SLIDE.pace / 100);
});

test('on a way shorter than the pace covers over the ease, the ease shortens to the time the pace takes over the way', () => {
  const length = 6;
  const shortened = length / SLIDE.pace;
  const way = length / SLIDE.pace + shortened;
  expect(slidAt(SLIDE, length, way - READ_EVERY).east).toBe(true);
  expect(slidAt(SLIDE, length, way + READ_EVERY).east).toBe(false);
  expect(slidAt(SLIDE, length, way).along).toBeCloseTo(length, 9);
  expect(slidAt(SLIDE, length, way / 2).along).toBeCloseTo(length / 2, 9);
});

test('a slide stood anywhere on its way, either way, is found there at the time it first stands there', () => {
  for (const length of [100, 6]) {
    for (const along of [0, 0.5, 3, 11, 50, 97, length]) {
      if (along > length) continue;
      for (const east of [true, false]) {
        const at = slidAt(SLIDE, length, slideTimeAt(SLIDE, length, { along, east }));
        expect(at.along).toBeCloseTo(along, 9);
        if (along > 0 && along < length) expect(at.east).toBe(east);
      }
    }
  }
});
