import { expect } from '@playwright/test';
import { tileKey } from '../src/rules/map';
import { text } from '../src/ui/text';
import {
  admittedBeside,
  aimed,
  browse,
  campaignWith,
  chronicleOf,
  click,
  dragOut,
  idsOf,
  marksIn,
  openSaved,
  playedOn,
  playedOut,
  readings,
  rested,
  textOf,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/** The card that builds the farm. */
const FARM = 'farm';

const CAMPAIGN = campaignWith([FARM]);

test('the farm played at the tile inside the border its worker stands on builds a farm there, and is exhausted: the exhaust pile counts it and its browse shows it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, tile, index } = admittedBeside(FARM, CAMPAIGN);
  const built = playedOn(chronicle, index, tile);
  const label = (cards: readonly unknown[]): string => String(cards.length);

  await openSaved(page, chronicle, CAMPAIGN);
  const before = await marksIn(page, 'buildings');
  expect(await textOf(page, 'exhaust-pile-count')).toBe(label(chronicle.exhaustPile));
  await dragOut(page, index);
  await aimed(page);
  await click(page, `tile-${tileKey(tile)}`);
  await playedOut(page);

  await expect.poll(() => chronicleOf(page)).toEqual(built);
  expect(await marksIn(page, 'buildings')).toBe(before + 1);
  expect(idsOf(built.exhaustPile)).toEqual([FARM]);
  expect(await textOf(page, 'exhaust-pile-count')).toBe(label(built.exhaustPile));

  await browse(page, 'exhaust-pile');
  await rested(page);
  const browsed = await readings(page, ['browse-title', 'browse-card-0']);
  expect(browsed('browse-title').text).toBe(
    text('browse.exhaust-pile', { count: built.exhaustPile.length }),
  );
  expect(browsed('browse-card-0').card).toBe(FARM);
  expect(problems).toEqual([]);
});
