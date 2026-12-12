import { expect, test } from 'vitest';
import { FLOURISH } from './flourish';
import {
  CHECK_MARK_STAMP,
  checkMarkScale,
  ROW_AT_REST,
  ROW_GLINT_STARS,
  rowChangeAt,
  rowGlintsAt,
  rowPaths,
  stampAt,
  UNCHECKING,
  uncheckedAt,
} from './row-flourish';

const [WIDTH, HEIGHT] = [200, 50];
const HEIGHTS = { open: 60, reached: 30 };

test('the line runs from the screen’s edge along the row’s top and along its foot, each turning at the row’s far end to meet in the middle of it', () => {
  const [top, foot] = rowPaths(WIDTH, HEIGHT);
  expect(top[0].x).toBe(0);
  expect(foot[0].x).toBe(0);
  expect(top[0].y).toBeLessThan(HEIGHT / 2);
  expect(foot[0].y).toBeGreaterThan(HEIGHT / 2);
  for (const path of [top, foot]) {
    expect(path[1].y).toBe(path[0].y);
    expect(path[2].x).toBe(path[1].x);
    expect(path[1].x).toBeLessThan(WIDTH);
    expect(path[1].x).toBeGreaterThan(WIDTH / 2);
  }
  expect(top.at(-1)).toEqual({ x: top[1].x, y: HEIGHT / 2 });
  expect(foot.at(-1)).toEqual(top.at(-1));
});

test('the glints spark two by two, one on each edge, the nearer the screen’s edge first, each pair two of one star, all within half the flourish and gone at its end', () => {
  const paths = rowPaths(WIDTH, HEIGHT);
  const firstShown = (at: number): number => {
    for (let step = 0; step <= 100; step++) {
      if (rowGlintsAt(paths, step / 100)[at].strength > 0) return step;
    }
    throw new Error(`glint ${at} never sparks`);
  };
  const sparks = ROW_GLINT_STARS.map((_, at) => firstShown(at));
  for (let at = 0; at < sparks.length; at += 2) {
    expect(sparks[at]).toBe(sparks[at + 1]);
    expect(ROW_GLINT_STARS[at]).toBe(ROW_GLINT_STARS[at + 1]);
    if (at > 0) expect(sparks[at]).toBeGreaterThan(sparks[at - 2]);
  }
  expect(new Set(ROW_GLINT_STARS).size).toBe(2);
  expect(Math.max(...sparks)).toBeLessThanOrEqual(50);
  for (const glint of rowGlintsAt(paths, 1)) expect(glint.strength).toBe(0);

  const glints = rowGlintsAt(paths, 0.5);
  for (let at = 0; at < glints.length; at += 2) {
    expect(glints[at].y).toBe(paths[0][0].y);
    expect(glints[at + 1].y).toBe(paths[1][0].y);
    if (at > 0) expect(glints[at].x).toBeGreaterThan(glints[at - 2].x);
  }
});

test('the check mark lands from 2.4 times its size to its size over the first 220 ms, its ring opening as it fades out by seven tenths of the flourish, its flare fullest at fifteen hundredths and gone by half', () => {
  const at = (ms: number): number => ms / FLOURISH.length;
  const stamped = (progress: number): ReturnType<typeof stampAt> =>
    stampAt(progress, CHECK_MARK_STAMP);
  expect(checkMarkScale(0)).toBeCloseTo(2.4);
  expect(checkMarkScale(at(110))).toBeLessThan(1.4 * 0.5 + 1);
  expect(checkMarkScale(at(220))).toBe(1);
  expect(checkMarkScale(1)).toBe(1);

  expect(stamped(0.35).ring.radius).toBeGreaterThan(stamped(0.1).ring.radius);
  expect(stamped(0.35).ring.strength).toBeLessThan(stamped(0.1).ring.strength);
  expect(stamped(0.7).ring.strength).toBe(0);

  expect(stamped(0.15).flare.width).toBeCloseTo(46);
  expect(stamped(0.15).flare.strength).toBeCloseTo(0.8 * FLOURISH.strength);
  expect(stamped(0.1).flare.width).toBeLessThan(stamped(0.15).flare.width);
  expect(stamped(0.5).flare.strength).toBe(0);
});

test('a row closes to its name line over 300 ms eased in and out, its goal and count gone by six tenths of the closing, the check mark in over 150 ms, the name turning to the reached ink over the 300 ms after the flourish, and at rest after that', () => {
  const start = rowChangeAt(0, HEIGHTS);
  expect(start).toEqual({ progress: 0, height: HEIGHTS.open, faded: 0, came: 0, inked: 0 });
  expect(rowChangeAt(150, HEIGHTS).height).toBeCloseTo((HEIGHTS.open + HEIGHTS.reached) / 2);
  expect(rowChangeAt(30, HEIGHTS).height).toBeGreaterThan(
    HEIGHTS.open - (HEIGHTS.open - HEIGHTS.reached) * 0.1,
  );
  expect(rowChangeAt(300, HEIGHTS).height).toBe(HEIGHTS.reached);

  expect(rowChangeAt(100, HEIGHTS).faded).toBeGreaterThan(0);
  expect(rowChangeAt(100, HEIGHTS).faded).toBeLessThan(1);
  const gone = Array.from({ length: 301 }, (_, ms) => ms).find(
    (ms) => rowChangeAt(ms, HEIGHTS).faded === 1,
  );
  const closedThen = gone === undefined ? undefined : rowChangeAt(gone, HEIGHTS).height;
  expect(closedThen).toBeCloseTo(HEIGHTS.open - (HEIGHTS.open - HEIGHTS.reached) * 0.6, 0);

  expect(rowChangeAt(75, HEIGHTS).came).toBeGreaterThan(0.5);
  expect(rowChangeAt(150, HEIGHTS).came).toBe(1);

  expect(rowChangeAt(FLOURISH.length, HEIGHTS)).toMatchObject({ progress: 1, inked: 0 });
  expect(rowChangeAt((FLOURISH.length + ROW_AT_REST) / 2, HEIGHTS).inked).toBeCloseTo(0.5);
  expect(rowChangeAt(ROW_AT_REST, HEIGHTS).inked).toBe(1);
});

test('a subgoal no longer met has its check mark fade back to the bullet and its words turn back to the pale ink together, over as long as a reached name takes to turn, eased in and out', () => {
  expect(UNCHECKING).toBe(ROW_AT_REST - FLOURISH.length);
  expect(uncheckedAt(0)).toEqual({ came: 1, inked: 1 });
  expect(uncheckedAt(UNCHECKING / 2)).toEqual({ came: 0.5, inked: 0.5 });
  expect(uncheckedAt(UNCHECKING / 10).came).toBeGreaterThan(0.9);
  expect(uncheckedAt(UNCHECKING)).toEqual({ came: 0, inked: 0 });
});
