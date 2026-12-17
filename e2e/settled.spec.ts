import { expect, test } from '@playwright/test';
import { FLOURISH } from '../src/ui/flourish';
import {
  borderColours,
  borderStretches,
  chronicleOf,
  cityWearing,
  clockAhead,
  flourishing,
  framesUntil,
  handLive,
  launchedAs,
  noFlourish,
  playedOn,
  playedOnHeldClock,
  playing,
  readings,
  settleTile,
  watch,
  wornAsDrawn,
} from './chronicle-screen';

test('the settle card played holds the hand dead until the settle’s flourishes are gone, and the hand is live after them, the border, the bars and the badge whole', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = launchedAs(1);
  const tile = settleTile(opened);
  const settled = playedOn(opened, 0, tile);

  await playedOnHeldClock(page, { chronicle: opened, index: 0, tile });
  await framesUntil(page, flourishing, 'the settle’s flourishes');
  await clockAhead(page, FLOURISH.length / 2);
  expect(await playing(page)).toBe(true);
  expect(await page.evaluate(flourishing)).toBe(true);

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
