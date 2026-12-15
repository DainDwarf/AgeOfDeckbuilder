import { describe, expect, it } from 'vitest';
import {
  LOUDNESSES,
  loudnessAt,
  parseLoudness,
  serialiseLoudness,
  switchedOf,
} from './sound-settings';
import { serialiseSwitch } from './storage';

describe('a loudness kept in the browser', () => {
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
      '12',
      '62',
      '05',
      '101',
      '105',
      '-5',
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

describe('a place along a loudness’s slider', () => {
  it('stands for 0% at its start, 100% at its end, and the nearest step of 5% between', () => {
    expect(loudnessAt(0)).toBe(0);
    expect(loudnessAt(1)).toBe(100);
    expect(loudnessAt(0.5)).toBe(50);
    expect(loudnessAt(0.26)).toBe(25);
    expect(loudnessAt(0.28)).toBe(30);
    expect(loudnessAt(0.02)).toBe(0);
    expect(loudnessAt(0.98)).toBe(100);
  });

  it('stands for 0% before its start and 100% past its end, however far', () => {
    expect(loudnessAt(-0.01)).toBe(0);
    expect(loudnessAt(-40)).toBe(0);
    expect(loudnessAt(1.01)).toBe(100);
    expect(loudnessAt(40)).toBe(100);
  });
});

describe('Mute in background and Streamer mode kept in the browser', () => {
  it('read On and Off until the player turns them, and where what was kept is neither on nor off', () => {
    for (const kept of [null, '', 'true', 'On', '1', '{"on":false}']) {
      expect(switchedOf('mute-in-background', kept)).toBe(true);
      expect(switchedOf('streamer-mode', kept)).toBe(false);
    }
  });

  it('come back as they were turned', () => {
    for (const on of [true, false]) {
      expect(switchedOf('mute-in-background', serialiseSwitch(on))).toBe(on);
      expect(switchedOf('streamer-mode', serialiseSwitch(on))).toBe(on);
    }
  });
});
