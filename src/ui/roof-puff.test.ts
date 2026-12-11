import { expect, test } from 'vitest';
import { drawsFrom } from '../rules/fixtures';
import { PUFF_LIFE, puffShare, type RoofSmoke, roofPuffAt, roofSmokedOn, UNLIT } from './roof-puff';

/** How often the smoke is read, in seconds. */
const READ_EVERY = 0.05;

/** A roof's smoke from the seed, smoking from `lit` until `out`, as it stands at each read until `to`. */
function smokedBetween(
  seed: number,
  { lit, out, to }: { lit: number; out: number; to: number },
): { now: number; smoke: RoofSmoke }[] {
  const random = drawsFrom(seed);
  let smoke = UNLIT;
  const read: { now: number; smoke: RoofSmoke }[] = [];
  for (let now = 0; now < to; now += READ_EVERY) {
    smoke = roofSmokedOn(smoke, now, now >= lit && now < out ? lit : undefined, random);
    read.push({ now, smoke });
  }
  return read;
}

const SHARES = Array.from({ length: 41 }, (_, at) => at / 40);

test('a puff only rises, and thins to nothing as its life ends', () => {
  const [{ smoke }] = smokedBetween(1, { lit: 0, out: Infinity, to: 10 }).slice(-1);
  expect(smoke.puffs.length).toBeGreaterThan(0);
  for (const puff of smoke.puffs) {
    const heights = SHARES.map((share) => roofPuffAt(puff, share).y);
    heights.slice(1).forEach((y, at) => {
      expect(y).toBeLessThan(heights[at]);
    });
    expect(roofPuffAt(puff, 1).strength).toBe(0);
  }
});

test('a roof smoking stands a column whose every puff is younger than a life, low ones and high ones at once', () => {
  const read = smokedBetween(2, { lit: 0, out: Infinity, to: 30 }).filter(
    ({ now }) => now >= PUFF_LIFE,
  );
  for (const { now, smoke } of read) {
    const shares = smoke.puffs.map((puff) => puffShare(puff, now));
    expect(shares.every((share) => share >= 0 && share < 1)).toBe(true);
    expect(shares.some((share) => share < 0.5)).toBe(true);
    expect(shares.some((share) => share >= 0.5)).toBe(true);
  }
});

test('a roof that stops smoking gives no puff from then, and stands none once a life has passed', () => {
  const out = 12;
  const read = smokedBetween(3, { lit: 0, out, to: out + PUFF_LIFE + 1 });
  const born = new Set(read.flatMap(({ smoke }) => smoke.puffs.map(({ born }) => born)));
  expect([...born].filter((time) => time > out)).toEqual([]);
  const [{ smoke }] = read.slice(-1);
  expect(smoke.puffs).toEqual([]);
});

test('a roof that starts smoking grows its column from the roof: no puff has lived longer than the roof has smoked', () => {
  const lit = 20;
  const read = smokedBetween(4, { lit, out: Infinity, to: lit + PUFF_LIFE });
  expect(read.some(({ smoke }) => smoke.puffs.length > 0)).toBe(true);
  for (const { now, smoke } of read) {
    for (const puff of smoke.puffs) {
      expect(puffShare(puff, now)).toBeLessThanOrEqual((now - lit) / PUFF_LIFE);
    }
  }
});
