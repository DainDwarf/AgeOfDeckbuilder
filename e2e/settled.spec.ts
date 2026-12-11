import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted } from '../src/rules/chronicle';
import { CENTRE, tileKey } from '../src/rules/map';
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
  watch,
  wornAsDrawn,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

ownBoot(
  'the settle card played holds the hand dead until the settle’s flourishes are gone, and the hand is live after them, the border, the bars and the badge whole',
  async ({ page }) => {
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
  },
);
