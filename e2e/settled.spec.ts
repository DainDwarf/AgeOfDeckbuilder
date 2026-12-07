import { expect, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted } from '../src/rules/chronicle';
import { CENTRE, tileKey } from '../src/rules/map';
import { BUILT_STAMP, PUFFS } from '../src/ui/built-flourish';
import { LOOK } from '../src/ui/look';
import {
  type BuildReading,
  borderColours,
  borderStretches,
  buildShown,
  chronicleOf,
  cityWearing,
  clockAhead,
  comingIn,
  flourishesShown,
  flourishOn,
  flourishStanding,
  framesUntil,
  handLive,
  launchedAs,
  noFlourish,
  playedOn,
  playedOnHeldClock,
  readings,
  watch,
  wornAsDrawn,
} from './chronicle-screen';

/** In the page: whether the build's mark stands at its own size, whole in strength. */
function atRest(reading: BuildReading): boolean {
  const object = window.named?.(reading.mark)?.object as Phaser.GameObjects.Container | undefined;
  return object?.visible === true && object.alpha === 1 && object.scale === 1;
}

test('the settle card played stamps the city’s building, larger than at rest with the hand dead, then at rest under a building built’s flourish and its tile lit in the player’s border’s colour with the hand still dead, then the hand live once the flourishes are gone, the border, the bars and the badge whole', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = launchedAs(1);
  const settle = aimOf(cardOf(CATALOGUE, opened.hand[0].id));
  if (settle.aim !== 'tile') throw new Error(`${opened.hand[0].id} is aimed at no tile`);
  const centre = new Set(opened.centre.map(tileKey));
  // The middle of the centre part stands under the settle phase's panel, which a press there lands on.
  const tile = admitted(CATALOGUE, opened, settle).find(
    (coord) => centre.has(tileKey(coord)) && tileKey(coord) !== tileKey(CENTRE),
  );
  if (tile === undefined) throw new Error('the settle admits no tile of the centre part');
  const settled = playedOn(opened, 0, tile);
  const key = tileKey(tile);
  const reading: BuildReading = { mark: `building-pieces-${key}`, key, puffs: PUFFS };

  await playedOnHeldClock(page, { chronicle: opened, index: 0, tile });
  await framesUntil(page, comingIn, 'the stamp', reading);
  const landing = await page.evaluate(buildShown, reading);
  expect(landing.mark?.scale).toBeGreaterThan(1);
  expect(landing.dead).toBe(true);

  await clockAhead(page, BUILT_STAMP);
  await framesUntil(page, atRest, 'the building at rest', reading);
  const landed = await page.evaluate(buildShown, reading);
  expect(landed.dead).toBe(true);
  flourishStanding(landed);
  expect(flourishOn(await flourishesShown(page), tile, LOOK.civilization)).toBe(true);

  await framesUntil(page, handLive, 'the hand live');
  expect(await chronicleOf(page)).toEqual(settled);
  expect(await page.evaluate(noFlourish)).toBe(true);
  expect(await borderColours(page)).toEqual(borderStretches(wornAsDrawn(settled)));
  const wearing = cityWearing(tile);
  const read = await readings(page, wearing);
  for (const name of wearing) {
    expect({ name, standing: read(name).standing, scale: read(name).scale }).toEqual({
      name,
      standing: true,
      scale: 1,
    });
  }

  expect(problems).toEqual([]);
});
