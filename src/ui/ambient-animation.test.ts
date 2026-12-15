import { describe, expect, it } from 'vitest';
import { ambientAnimationOf } from './ambient-animation';
import { serialiseSwitch } from './storage';

describe('Ambient animation', () => {
  it('reads what the system asks for while nothing is kept: off where it asks for less motion, on otherwise', () => {
    expect(ambientAnimationOf(null, true)).toBe(false);
    expect(ambientAnimationOf(null, false)).toBe(true);
  });

  it('once pressed, comes back as it was kept, whatever the system asks', () => {
    for (const on of [true, false]) {
      for (const lessAsked of [true, false]) {
        expect(ambientAnimationOf(serialiseSwitch(on), lessAsked)).toBe(on);
      }
    }
  });

  it('reads what the system asks for where what was kept is neither on nor off', () => {
    for (const kept of ['', 'true', 'On', '1', '{"on":false}']) {
      expect(ambientAnimationOf(kept, true)).toBe(false);
      expect(ambientAnimationOf(kept, false)).toBe(true);
    }
  });
});
