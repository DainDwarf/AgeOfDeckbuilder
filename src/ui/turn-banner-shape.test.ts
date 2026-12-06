import { expect, test } from 'vitest';
import { TURN_BANNER_LENGTH, turnBannerAt } from './turn-banner-shape';

test('the turn’s banner lands from 1.12 times its size over 220 ms as it comes whole, both eased out, stays whole 600 ms, then fades evenly over 350 ms, 1170 ms in all', () => {
  expect(turnBannerAt(0)).toEqual({ scale: 1.12, alpha: 0, unfaded: 1 });
  const midway = turnBannerAt(110);
  expect(midway.alpha).toBeCloseTo(0.75);
  expect(midway.scale).toBeCloseTo(1.12 - 0.12 * 0.75);
  expect(midway.unfaded).toBe(1);
  expect(turnBannerAt(220)).toEqual({ scale: 1, alpha: 1, unfaded: 1 });

  expect(turnBannerAt(520)).toEqual({ scale: 1, alpha: 1, unfaded: 1 });
  expect(turnBannerAt(820)).toEqual({ scale: 1, alpha: 1, unfaded: 1 });
  expect(turnBannerAt(820 + 350 / 4).alpha).toBeCloseTo(0.75);
  expect(turnBannerAt(820 + 350 / 2).alpha).toBeCloseTo(0.5);
  expect(turnBannerAt(820 + 350 / 2).unfaded).toBeCloseTo(0.5);
  expect(turnBannerAt(1170)).toEqual({ scale: 1, alpha: 0, unfaded: 0 });
  expect(TURN_BANNER_LENGTH).toBe(1170);
});
