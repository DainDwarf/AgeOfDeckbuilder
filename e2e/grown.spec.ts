import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { growthThreshold } from '../src/rules/city';
import { tileKey } from '../src/rules/map';
import { type Change, walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import {
  chronicleOf,
  endedTurn,
  firstSeed,
  openSaved,
  playerCityTile,
  playing,
  readings,
  settledOn,
  stoppedTurn,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/** Whether the player's city grows as the chronicle's turn ends, from short of its growth threshold. */
function grows(chronicle: Chronicle): boolean {
  if (chronicle.resources.food >= growthThreshold(chronicle, 'player')) return false;
  const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
  if (outcome(stages).ending !== undefined) return false;
  return [...walked(stages)].some((stage) => {
    if (stage.kind !== 'group' || stage.name !== 'grow') return false;
    const changes = stage.stages.filter((held): held is Change => held.kind === 'change');
    return (
      changes.some(
        ({ name, before, chronicle: after }) =>
          name === 'stock' && after.resources.food < before.resources.food,
      ) &&
      changes.some(
        ({ name, before, chronicle: after }) =>
          name === 'population' && after.population > before.population,
      )
    );
  });
}

test('a city growing as its turn ends reads the population the rules give on its badge once the end of turn has played out, the hand live', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = firstSeed(
    'grows the player’s city as a turn ends, from short of its threshold',
    (seed) => {
      let turn = settledOn(seed);
      for (let ended = 0; ended < 20 && turn.ending === undefined; ended++) {
        if (grows(turn)) return turn;
        turn = endedTurn(turn);
      }
      return undefined;
    },
  );
  const next = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  const number = `population-${tileKey(playerCityTile(chronicle))}-number`;

  await openSaved(page, chronicle);
  await stoppedTurn(page);
  expect(await playing(page)).toBe(false);
  expect(await chronicleOf(page)).toEqual(next);
  expect((await readings(page, [number]))(number).text).toBe(String(next.population));

  expect(problems).toEqual([]);
});
