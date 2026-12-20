import { describe, expect, it } from 'vitest';
import { shareArrived } from './boot-fetches';

describe('the share of the boot arrived', () => {
  it('reads the bytes arrived of the bytes asked where a build sized the files', () => {
    expect(shareArrived({ asked: 4, arrived: 3 }, { asked: 2000, arrived: 500 }, 0)).toBe(0.25);
  });

  it('reads the files arrived of the files asked where no build sized them', () => {
    expect(shareArrived({ asked: 4, arrived: 3 }, undefined, 0)).toBe(0.75);
  });

  it('never stands past full', () => {
    expect(shareArrived({ asked: 4, arrived: 4 }, { asked: 2000, arrived: 2400 }, 0)).toBe(1);
  });

  it('never goes back, more asked for than had arrived', () => {
    expect(shareArrived({ asked: 8, arrived: 3 }, undefined, 0.75)).toBe(0.75);
  });
});
