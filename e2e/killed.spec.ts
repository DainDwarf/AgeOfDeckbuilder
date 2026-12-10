import { expect, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome, type UnitCommand } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { unitAt } from '../src/rules/units';
import { glyphFileOf } from '../src/ui/cast';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { FLOURISH } from '../src/ui/flourish';
import { KILLED_FADE } from '../src/ui/killed-flourish';
import { CHECK_MARK_LANDING } from '../src/ui/row-flourish';
import {
  attackedOnHeldClock,
  type BarShown,
  bumping,
  chronicleOf,
  clockAhead,
  fading,
  framesUntil,
  handLive,
  noFlourish,
  warriorBesideAHurtEnemy,
  watch,
} from './chronicle-screen';

/** The health bar a unit killed wears: all of it the grey of health lost, the heart at its foot. */
const EMPTY: BarShown = { held: 0, removed: 0, glyph: glyphFileOf('health') };

/**
 * What the map shows of a unit killed on a tile: its marker's size and strength and its bar's, the
 * bar, whether the hand is dead, and the size of the kill's skull over the tile.
 */
type KillShown = {
  unit: { scale: number; alpha: number; barStrength: number } | undefined;
  bar: BarShown | undefined;
  dead: boolean;
  skull: number | undefined;
};

/** In the page: what the map shows of a unit killed on the tile of that key. */
function killShown(key: string): KillShown {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  const flourish = (window.shownIn?.('flourishes') ?? []).find(
    ({ name }) => name === `killed-flourish-${key}`,
  ) as Phaser.GameObjects.Layer | undefined;
  // The skull is the flourish's last mark (`killedFlourishMark` in `src/ui/map-flourish.ts`), and the
  // health bar the marker's last (`unitMarker` in `src/ui/map-marks.ts`).
  const skull = flourish?.list.at(-1) as Phaser.GameObjects.Container | undefined;
  const bar = marker?.list.at(-1) as Phaser.GameObjects.Container | undefined;
  return {
    unit:
      marker?.visible === true && bar !== undefined
        ? { scale: marker.scale, alpha: marker.alpha, barStrength: bar.alpha }
        : undefined,
    bar: window.unitMarkOn?.(key)?.bar,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
    skull: skull?.scale,
  };
}

test('an attack that kills shows the unit attacked whole with its bar empty and no skull, then partly faded at its full size under the skull larger than at rest with the hand dead, then gone with the hand live under the flourish, its skull at rest, then no flourish', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, warrior, enemy } = warriorBesideAHurtEnemy();
  const attack: UnitCommand = { type: 'attack', unit: warrior.id, tile: enemy.tile };
  const attacked = outcome(apply(CATALOGUE, chronicle, attack));
  if (unitAt(attacked.units, enemy.tile) !== undefined) throw new Error('the attack kills nothing');
  const key = tileKey(enemy.tile);

  await attackedOnHeldClock(page, chronicle, attack, warrior.tile);

  await framesUntil(page, bumping, 'the bump', key);
  expect(await page.evaluate(killShown, key)).toMatchObject({
    unit: { alpha: 1, barStrength: 1 },
    bar: EMPTY,
    skull: undefined,
  });

  await framesUntil(page, fading, 'the fade', key);
  const faded = await page.evaluate(killShown, key);
  expect(faded).toMatchObject({ unit: { scale: 1 }, dead: true });
  expect(faded.skull).toBeGreaterThan(1);

  await clockAhead(page, Math.max(KILLED_FADE, CHECK_MARK_LANDING.length));
  await framesUntil(page, handLive, 'the attack played out');
  expect(await page.evaluate(killShown, key)).toMatchObject({ unit: undefined, skull: 1 });
  expect(await chronicleOf(page)).toEqual(attacked);

  await clockAhead(page, FLOURISH.length);
  expect(await page.evaluate(noFlourish)).toBe(true);

  expect(problems).toEqual([]);
});
