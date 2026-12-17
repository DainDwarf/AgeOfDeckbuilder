import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import {
  beforeTheGrowth,
  chronicleOf,
  openSaved,
  playerCityTile,
  playing,
  readings,
  stoppedTurn,
  watch,
} from './chronicle-screen';

test('a city growing as its turn ends reads the population the rules give on its badge once the end of turn has played out, the hand live', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = beforeTheGrowth();
  const next = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  const number = `population-${tileKey(playerCityTile(chronicle))}-number`;

  await openSaved(page, chronicle);
  await stoppedTurn(page);
  expect(await playing(page)).toBe(false);
  expect(await chronicleOf(page)).toEqual(next);
  expect((await readings(page, [number]))(number).text).toBe(String(next.population));

  expect(problems).toEqual([]);
});
