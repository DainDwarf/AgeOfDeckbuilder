import { expect, test } from 'vitest';
import { newCampaign } from '../rules/campaign';
import { firstRegion } from '../rules/catalogue';
import {
  AGE,
  CATALOGUE,
  CIVILIZATION_ID,
  CLEARING,
  GRANARY,
  QUIET,
  REGION,
  regionsUnlocked,
  SLICES,
} from '../rules/fixtures';
import { ARROW, boxRound, CHOICES, paintingLaid, segmentOf, withAge } from './launch-layout';

test('selecting another age keeps the region where that age holds one of its name', () => {
  const choices = { age: AGE, region: CLEARING, civilization: CIVILIZATION_ID };
  const campaign = newCampaign(CATALOGUE, CIVILIZATION_ID);

  expect(firstRegion(CATALOGUE, QUIET)).not.toBe(CLEARING);
  expect(withAge(CATALOGUE, campaign, choices, QUIET)).toEqual({ ...choices, age: QUIET });
});

test('selecting another age takes the first region of it the campaign has reached where it holds none of the selected one’s name', () => {
  const [first, second] = SLICES;
  const { regions } = second.owns;
  const slices = [
    first,
    {
      ...second,
      owns: { ...second.owns, regions: { glen: regions[REGION], dell: regions[CLEARING] } },
    },
    ...SLICES.slice(2),
  ];
  const catalogue = regionsUnlocked({ [GRANARY]: 'glen' }, slices);
  const campaign = newCampaign(catalogue, CIVILIZATION_ID);
  const choices = { age: AGE, region: CLEARING, civilization: CIVILIZATION_ID };

  expect(withAge(catalogue, campaign, choices, second.id)).toEqual({
    ...choices,
    age: second.id,
    region: 'dell',
  });
});

test('a painting covers a room wider than its shape across its whole width, the share of the height that does not fit cut off its top and the rest off its foot', () => {
  const painting = { width: 200, height: 100, cutOffLeft: 0.3, cutOffTop: 0.6 };
  const room = { x: 10, y: 20, width: 400, height: 150 };

  expect(paintingLaid(painting, room)).toEqual({ x: 10, y: -10, width: 400, height: 200 });
});

test('a painting covers a room taller than its shape down its whole height, the share of the width that does not fit cut off its left and the rest off its right', () => {
  const painting = { width: 200, height: 100, cutOffLeft: 0.3, cutOffTop: 0.6 };
  const room = { x: 0, y: 30, width: 100, height: 100 };

  expect(paintingLaid(painting, room)).toEqual({ x: -30, y: 30, width: 200, height: 100 });
});

test('the time arrow’s segments run across the choices’ width, each from where the one before it ends and notched there, the last one’s point on the right edge; a grown one reaches as far above as below', () => {
  const count = 3;
  const segments = Array.from({ length: count }, (_, at) => segmentOf(at, count, false));

  expect(segments[0][0].x).toBe(CHOICES.left);
  expect(segments[0]).toHaveLength(5);
  for (let at = 1; at < count; at++) {
    expect(segments[at][0].x).toBeCloseTo(segments[at - 1][1].x);
    expect(segments[at]).toHaveLength(6);
  }
  expect(segments[count - 1][2].x).toBeCloseTo(CHOICES.right);

  const shown = boxRound(segmentOf(1, count, false));
  const grown = boxRound(segmentOf(1, count, true));
  expect(grown.height).toBeCloseTo(shown.height + 2 * ARROW.growth);
  expect(grown.y + grown.height / 2).toBeCloseTo(shown.y + shown.height / 2);
});
