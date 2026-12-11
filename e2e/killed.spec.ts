import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome, type UnitCommand } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { unitAt } from '../src/rules/units';
import { KILLED_FADE } from '../src/ui/killed-flourish';
import {
  attackedOnHeldClock,
  chronicleOf,
  clockAhead,
  framesUntil,
  playedOut,
  playing,
  readings,
  warriorBesideAHurtEnemy,
  watch,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

/** In the page: whether the flourish of a unit killed on the tile of that key shows. */
function killedOn(key: string): boolean {
  return (window.shownIn?.('flourishes') ?? []).some(
    ({ name }) => name === `killed-flourish-${key}`,
  );
}

ownBoot(
  'an attack that kills holds the hand dead while the unit attacked is killed, and the hand is live once the unit has gone from the map',
  async ({ page }) => {
    const problems = watch(page);
    const { chronicle, warrior, enemy } = warriorBesideAHurtEnemy();
    const attack: UnitCommand = { type: 'attack', unit: warrior.id, tile: enemy.tile };
    const attacked = outcome(apply(CATALOGUE, chronicle, attack));
    if (unitAt(attacked.units, enemy.tile) !== undefined)
      throw new Error('the attack kills nothing');
    const key = tileKey(enemy.tile);
    const mark = `unit-${key}`;

    await attackedOnHeldClock(page, chronicle, attack, warrior.tile);
    await framesUntil(page, killedOn, 'the unit killed', key);
    await clockAhead(page, KILLED_FADE / 2);
    expect(await playing(page)).toBe(true);
    expect((await readings(page, [mark]))(mark).standing).toBe(true);

    await page.clock.resume();
    await playedOut(page);
    expect((await readings(page, [mark]))(mark).standing).toBe(false);
    expect(await chronicleOf(page)).toEqual(attacked);

    expect(problems).toEqual([]);
  },
);
