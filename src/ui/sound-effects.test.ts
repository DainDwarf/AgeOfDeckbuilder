import { describe, expect, it } from 'vitest';
import { LOUDNESSES, loudnessAfter, parseLoudness, serialiseLoudness } from './sound-effects';

describe('the sound effects’ loudness kept in the browser', () => {
  it('comes back as it was left', () => {
    for (const loudness of LOUDNESSES) {
      expect(parseLoudness(serialiseLoudness(loudness))).toBe(loudness);
    }
  });

  it('stands at 50% when nothing was kept', () => {
    expect(parseLoudness(null)).toBe(50);
  });

  it('stands at 50% when what was kept is not one of the loudnesses', () => {
    for (const kept of [
      '',
      '10',
      '60',
      '101',
      '-25',
      '25.5',
      '0.5',
      'loud',
      '[]',
      '{"loudness":0}',
    ]) {
      expect(parseLoudness(kept)).toBe(50);
    }
  });
});

describe('a press on the sound effects’ loudness', () => {
  it('moves it to the next loudness, and 100% back to 0%', () => {
    expect(loudnessAfter(0)).toBe(25);
    expect(loudnessAfter(25)).toBe(50);
    expect(loudnessAfter(50)).toBe(75);
    expect(loudnessAfter(75)).toBe(100);
    expect(loudnessAfter(100)).toBe(0);
  });
});
