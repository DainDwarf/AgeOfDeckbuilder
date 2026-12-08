import { expect, test } from 'vitest';
import { capstoneRowAt, flightAt, glowComingInAt } from './capstone-landing-shape';
import { FLOURISH } from './flourish';
import { ROW_TURN, rowTurnAt } from './row-flourish';

const FROM = { x: 400, y: 300, width: 480, height: 200 };
const TO = { x: 0, y: 60, width: 220, height: 36 };

test('the panel flies from its window to what it lands on eased at both ends, whole until past half its way and gone as it lands, its glow in by three tenths of the way, reaching two and a half times as far as it leaves and as far as the glow it lands in as it lands', () => {
  expect(flightAt(0, FROM, TO).box).toEqual(FROM);
  expect(flightAt(1, FROM, TO).box).toEqual(TO);
  const across = (share: number): number => flightAt(share, FROM, TO).box.x;
  expect(across(0) - across(0.1)).toBeLessThan(across(0.45) - across(0.55));
  expect(across(0.9) - across(1)).toBeLessThan(across(0.45) - across(0.55));

  expect(flightAt(0.55, FROM, TO).alpha).toBe(1);
  expect(flightAt(0.8, FROM, TO).alpha).toBeGreaterThan(0);
  expect(flightAt(0.8, FROM, TO).alpha).toBeLessThan(1);
  expect(flightAt(1, FROM, TO).alpha).toBe(0);

  expect(flightAt(0, FROM, TO).glow).toEqual({ strength: 0, reach: 2.5 });
  expect(flightAt(0.15, FROM, TO).glow.strength).toBeCloseTo(0.5);
  expect(flightAt(0.3, FROM, TO).glow.strength).toBe(1);
  expect(flightAt(1, FROM, TO).glow).toEqual({ strength: 1, reach: 1 });
});

test('a landed capstone’s glow comes in from nothing to one and a half times its strength and 1.3 times its reach over the first sixth of an achievement’s flourish, and settles to its own over the rest of it', () => {
  expect(glowComingInAt(0)).toEqual({ strength: 0, reach: 1 });
  const fullest = glowComingInAt(FLOURISH.length / 6);
  expect(fullest.strength).toBeCloseTo(1.5);
  expect(fullest.reach).toBeCloseTo(1.3);
  expect(glowComingInAt(FLOURISH.length / 12).strength).toBeLessThan(fullest.strength);
  const settling = glowComingInAt(FLOURISH.length / 2);
  expect(settling.strength).toBeGreaterThan(1);
  expect(settling.strength).toBeLessThan(fullest.strength);
  expect(glowComingInAt(FLOURISH.length)).toEqual({ strength: 1, reach: 1 });
  expect(glowComingInAt(2 * FLOURISH.length)).toEqual({ strength: 1, reach: 1 });
});

test('the capstone’s row opens as an achievement’s row closes, run the other way, its word gone before the rest has come in whole', () => {
  for (const elapsed of [0, 50, 150, 220, ROW_TURN]) {
    expect(capstoneRowAt(elapsed).closed).toBeCloseTo(rowTurnAt(ROW_TURN - elapsed, 'line').closed);
  }
  expect(capstoneRowAt(0)).toEqual({ closed: 1, word: 1, read: 0 });
  expect(capstoneRowAt(ROW_TURN)).toEqual({ closed: 0, word: 0, read: 1 });

  const steps = Array.from({ length: ROW_TURN + 1 }, (_, ms) => capstoneRowAt(ms));
  const goes = steps.findIndex(({ word }) => word < 1);
  const gone = steps.findIndex(({ word }) => word === 0);
  const comes = steps.findIndex(({ read }) => read > 0);
  const whole = steps.findIndex(({ read }) => read === 1);
  expect(goes).toBeGreaterThan(0);
  expect(comes).toBe(goes);
  expect(gone).toBeLessThan(whole);
});
