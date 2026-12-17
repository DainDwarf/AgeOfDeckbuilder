import { describe, expect, it } from 'vitest';
import { SOUNDS } from './sounds';
import { loweredUnder, STINGERS, type StingerMoment } from './stingers';

describe('the music under a stinger', () => {
  it('falls to nothing as the stinger starts, starts back just ahead of its end and comes back whole', () => {
    expect(loweredUnder('war-declared', 4)).toEqual([
      { at: 0.3, to: 0 },
      { at: 3.5, to: 0 },
      { at: 5, to: 1 },
    ]);
  });

  it('falls to nothing at an ending, its stinger heard or not, and never comes back', () => {
    for (const ending of ['victory', 'defeat'] as const) {
      for (const end of [4, undefined]) {
        expect(loweredUnder(ending, end)).toEqual([{ at: 0.3, to: 0 }]);
      }
    }
  });

  it('stands as it was at every other moment whose stinger is not heard', () => {
    for (const moment of ['war-declared', 'settle-phase-ended', 'capstone-landed'] as const) {
      expect(loweredUnder(moment, undefined)).toBeUndefined();
    }
  });

  it('has fallen to nothing before it starts back, under every stinger of every age', () => {
    for (const stingers of Object.values(STINGERS)) {
      for (const [moment, name] of Object.entries(stingers)) {
        const points = loweredUnder(moment as StingerMoment, SOUNDS[name].end) ?? [];
        const times = points.map(({ at }) => at);
        expect(times).not.toEqual([]);
        expect(times).toEqual([...new Set(times)].sort((one, other) => one - other));
      }
    }
  });
});
