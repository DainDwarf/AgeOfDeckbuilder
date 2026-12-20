import { expect, test } from 'vitest';
import { type BundledFile, limitsPassed } from './itch-limits';

const MB = 1_000_000;

/** That many files weighing nothing, under paths of their own. */
function weightless(count: number): BundledFile[] {
  return Array.from({ length: count }, (_, at) => ({ path: `assets/${at}.png`, bytes: 0 }));
}

/** Two files weighing 150 MB each. */
const RESTS: readonly BundledFile[] = [
  { path: 'assets/rest-1.ogg', bytes: 150 * MB },
  { path: 'assets/rest-2.ogg', bytes: 150 * MB },
];

test("a build at each of itch's limits passes", () => {
  const bundle: BundledFile[] = [
    { path: `assets/${'a'.repeat(229)}.png`, bytes: 0 },
    { path: 'assets/heavy.ogg', bytes: 200 * MB },
    ...RESTS,
    ...weightless(996),
  ];

  expect(limitsPassed(bundle)).toEqual([]);
});

test("a build past itch's limits is refused, one line to each limit passed, naming the number", () => {
  const long = `assets/${'a'.repeat(234)}`;
  const bundle: BundledFile[] = [
    { path: long, bytes: 1 },
    { path: 'assets/heavy.ogg', bytes: 200 * MB + 1 },
    ...RESTS,
    ...weightless(997),
  ];

  expect(limitsPassed(bundle)).toEqual([
    'the build holds 1,001 files, itch takes 1,000',
    'the build weighs 500.1 MB, itch takes 500',
    'assets/heavy.ogg weighs 200.1 MB, itch takes 200 a file',
    `${long} is 241 characters long, itch takes 240`,
  ]);
});
