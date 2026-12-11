import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { reckoned } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { FLOURISH } from '../src/ui/flourish';
import {
  click,
  clockAhead,
  clockInstalled,
  endedTurn,
  FRAME,
  firstSeed,
  framesUntil,
  hazardsAdded,
  heldClock,
  onDesignedSpeed,
  openSaved,
  playerCityTile,
  settledOn,
  strikesInHand,
  watch,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

/** What the map shows of a population taken from the player's city on its tile. */
type LossShown = {
  /** What of the badge's red stands shown: its shape, a Graphics, and its number's copy, a Text. */
  red: string[];
};

/** In the page: what the map shows of a population taken on the tile of that key. */
function lossIn(key: string): LossShown {
  return {
    red: (window.shownIn?.(`taken-flourish-${key}`) ?? []).map(({ type }) => type),
  };
}

/** What the map shows of a population taken from the player's city, read in one question to the page. */
function lossShown(page: Page, key: string): Promise<LossShown> {
  return page.evaluate(lossIn, key);
}

/** In the page: whether the ending screen has been raised over the chronicle screen, risen or rising. */
function endingRaised(): boolean {
  return window.readName?.('defeat').standing === true;
}

/**
 * In the page: whether the ending screen has been raised, or the red of a population taken on the
 * tile of that key shows no more.
 */
function endingOrNoRed(key: string): boolean {
  return (
    window.readName?.('defeat').standing === true ||
    (window.shownIn?.(`taken-flourish-${key}`) ?? []).length === 0
  );
}

ownBoot(
  'a city’s last population taken by a strike as the turn ends raises no ending while its red plays, and the ending once it has',
  async ({ page }) => {
    const problems = watch(page);
    const struck = firstSeed('draws a strike past its food on its one population', (seed) => {
      const settled = settledOn(seed);
      if (settled.population !== 1) return undefined;
      const earned = reckoned(CATALOGUE, endedTurn(settled));
      if (earned === undefined) return undefined;
      const past = endedTurn(settled).resources.food + earned.stocks.food + 1;
      const drawn = endedTurn(hazardsAdded(settled, [past]));
      if (drawn.population !== 1 || !strikesInHand(drawn)) return undefined;
      const { ending } = endedTurn(drawn);
      return ending?.outcome === 'defeat' && ending.cause === 'population' ? drawn : undefined;
    });
    const key = tileKey(playerCityTile(struck));

    onDesignedSpeed(page);
    await clockInstalled(page);
    await openSaved(page, struck);
    await heldClock(page);
    await click(page, 'end-turn');

    await framesUntil(
      page,
      (number) => window.readName?.(number).text === '0',
      'the badge reading 0',
      `population-${key}-number`,
    );
    expect(await page.evaluate(endingRaised)).toBe(false);
    // A frame at a time: a tween's start frame drops its delta, however long the frame (`BaseTween.js:561-562`).
    for (let held = 0; held < FLOURISH.length / 2; held += FRAME) await clockAhead(page, FRAME);
    expect(await page.evaluate(endingRaised)).toBe(false);
    expect((await lossShown(page, key)).red).not.toEqual([]);

    await framesUntil(page, endingOrNoRed, 'the red ending', key);
    expect((await lossShown(page, key)).red).toEqual([]);
    await framesUntil(page, endingRaised, 'the ending');

    expect(problems).toEqual([]);
  },
);
