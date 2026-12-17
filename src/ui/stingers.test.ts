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

  it('falls to nothing under an ending’s and never comes back', () => {
    for (const ending of ['victory', 'defeat'] as const) {
      expect(loweredUnder(ending, 4)).toEqual([{ at: 0.3, to: 0 }]);
    }
  });

  it('has fallen to nothing before it starts back, under every stinger of every age', () => {
    for (const stingers of Object.values(STINGERS)) {
      for (const [moment, name] of Object.entries(stingers)) {
        const times = loweredUnder(moment as StingerMoment, SOUNDS[name].end).map(({ at }) => at);
        expect(times).toEqual([...new Set(times)].sort((one, other) => one - other));
      }
    }
  });
});
