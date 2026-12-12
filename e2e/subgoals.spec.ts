import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { gained } from '../src/rules/cards';
import { apply, outcome, subgoalsOn } from '../src/rules/chronicle';
import { claimable } from '../src/rules/city';
import type { TileCoords } from '../src/rules/map';
import { charted } from '../src/rules/sight';
import type { Chronicle } from '../src/rules/state';
import { css, LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  begun,
  chronicleOf,
  claimedOnScreen,
  clockInstalled,
  cultureGained,
  dragOut,
  endedTurn,
  firstSeed,
  framesUntil,
  heldClock,
  idsOf,
  onDesignedSpeed,
  openSaved,
  pinnedAchievement,
  playedAtNothing,
  readings,
  rightmost,
  rowOf,
  settledOn,
  watch,
  withOnTop,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

/** The technology whose achievement declares subgoals: building the Shelter. */
const SETTLEMENT = 'settlement';
const ROW = pinnedAchievement(SETTLEMENT);

/** The trophy whose play gains production, and the hazard played for its production. */
const [STORES, HUNGER] = ['stores', 'hunger'];

/** The subgoal asking the stock to hold what the Shelter costs. */
const STOCK = 'production-stocked';

/** Settlement's subgoals on the chronicle, as the rules read them. */
function subgoalsRead(chronicle: Chronicle): ReturnType<typeof subgoalsOn> {
  return subgoalsOn(CATALOGUE, chronicle, rowOf(chronicle, SETTLEMENT));
}

/** The name a subgoal's line stands under in the ledger. */
function lineOf(subgoal: string): string {
  return `${ROW}-subgoal-${subgoal}`;
}

/** In the page: the names of the flourishes shown over the ledger. */
function flourishesShown(): string[] {
  return (window.shownIn?.('pinned-flourishes') ?? []).map(({ name }) => name);
}

/** What Settlement's row reads of its subgoals: its count, and each line's bullet, check mark and ink. */
type Checks = {
  readonly count: string | undefined;
  readonly lines: readonly { bullet: boolean; check: boolean; ink: string | undefined }[];
};

/** In the page: whether the flourish of that name shows over the ledger. */
function flourishing(name: string): boolean {
  return (window.shownIn?.('pinned-flourishes') ?? []).some((shown) => shown.name === name);
}

/** What Settlement's row reads of its subgoals at rest on the chronicle, as the rules give it. */
function checksOn(chronicle: Chronicle): Checks {
  const read = subgoalsRead(chronicle);
  return {
    count: text('achievement.count', {
      count: read.filter(({ met }) => met).length,
      need: read.length,
    }),
    lines: read.map(({ met }) => ({
      bullet: !met,
      check: met,
      ink: css(met ? LOOK.reachedAchievementInk : LOOK.charcoalInk),
    })),
  };
}

/** What Settlement's row reads of its subgoals on the page. */
async function checksShown(page: Page, chronicle: Chronicle): Promise<Checks> {
  const lines = subgoalsRead(chronicle).map(({ id }) => lineOf(id));
  const seen = await readings(page, [
    `${ROW}-count`,
    ...lines.flatMap((line) => [line, `${line}-bullet`, `${line}-check`]),
  ]);
  return {
    count: seen(`${ROW}-count`).text,
    lines: lines.map((line) => ({
      bullet: seen(`${line}-bullet`).standing,
      check: seen(`${line}-check`).standing,
      ink: seen(line).ink,
    })),
  };
}

/** The subgoals met on `after` that were not on `before`. */
function metBetween(before: Chronicle, after: Chronicle): string[] {
  const was = subgoalsRead(before);
  return subgoalsRead(after)
    .filter(({ met }, at) => met && !was[at].met)
    .map(({ id }) => id);
}

/**
 * The first seed's turn 2 with the stores and a hunger drawn, its production one under what the stock
 * subgoal needs and a claim's culture gained; the tile its claim takes, and the chronicles that claim,
 * the stores played after it and the hunger played after them leave.
 */
function oneUnderTheStock(): {
  chronicle: Chronicle;
  tile: TileCoords;
  claimed: Chronicle;
  stocked: Chronicle;
  hungry: Chronicle;
} {
  return firstSeed('draws the stores and a hunger, its production under the stock', (seed) => {
    const drawn = endedTurn(withOnTop(settledOn(seed), [STORES, HUNGER]));
    const stock = subgoalsRead(drawn).find(({ id }) => id === STOCK);
    const short = (stock?.need ?? 0) - 1 - drawn.resources.production;
    const hand = idsOf(drawn.hand);
    if (stock === undefined || short < 0 || !hand.includes(STORES) || !hand.includes(HUNGER)) {
      return undefined;
    }
    const chronicle = charted(
      CATALOGUE,
      cultureGained(gained(drawn, { production: short }).chronicle),
    );
    const tile = rightmost(claimable(CATALOGUE, chronicle, 'player'));
    const claimed = outcome(apply(CATALOGUE, chronicle, { type: 'claim', tile }));
    const stocked = playedAtNothing(claimed, idsOf(claimed.hand).indexOf(STORES));
    const hungry = playedAtNothing(stocked, idsOf(stocked.hand).indexOf(HUNGER));
    return { chronicle, tile, claimed, stocked, hungry };
  });
}

ownBoot(
  'Settlement’s row reads its three subgoals under its goal, each checked under a flourish as it comes to be met and the stock’s unchecked as it falls back under, and a chronicle opened from a save reads its checks at rest',
  async ({ page }) => {
    const problems = watch(page);
    const { chronicle, tile, claimed, stocked, hungry } = oneUnderTheStock();
    const claims = metBetween(chronicle, claimed);
    expect(claims).toHaveLength(1);
    const [claim] = claims;
    expect(metBetween(claimed, stocked)).toEqual([STOCK]);
    expect(metBetween(stocked, hungry)).toEqual([]);
    expect(checksOn(hungry)).toEqual(checksOn(claimed));
    onDesignedSpeed(page);
    await clockInstalled(page);

    await openSaved(page, stocked);
    expect(await checksShown(page, stocked)).toEqual(checksOn(stocked));
    expect(await page.evaluate(flourishesShown)).toEqual([]);

    await openSaved(page, chronicle);
    expect(subgoalsRead(chronicle).every(({ met }) => !met)).toBe(true);
    expect(await checksShown(page, chronicle)).toEqual(checksOn(chronicle));
    const lines = subgoalsRead(chronicle).map(({ id }) => lineOf(id));
    const laid = await readings(page, [`${ROW}-goal`, ...lines]);
    const tops = [`${ROW}-goal`, ...lines].map((name) => laid(name).boundsOnScreen.y);
    expect(tops).toEqual([...tops].sort((one, other) => one - other));
    for (const line of lines) {
      expect(laid(line).boundsOnScreen.x).toBeGreaterThan(laid(`${ROW}-goal`).boundsOnScreen.x);
    }

    await heldClock(page);
    await claimedOnScreen(page, tile);
    await framesUntil(page, flourishing, 'the claim’s flourish', `flourish-${lineOf(claim)}`);
    await begun(page);
    const playing = await readings(page, [`${ROW}-count`, `${lineOf(claim)}-check`]);
    expect(playing(`${ROW}-count`).text).toBe(checksOn(claimed).count);
    expect(playing(`${lineOf(claim)}-check`).standing).toBe(true);

    await page.clock.resume();
    await expect.poll(() => checksShown(page, claimed)).toEqual(checksOn(claimed));
    expect(await chronicleOf(page)).toEqual(claimed);

    await dragOut(page, idsOf(claimed.hand).indexOf(STORES));
    await expect.poll(() => checksShown(page, stocked)).toEqual(checksOn(stocked));

    await dragOut(page, idsOf(stocked.hand).indexOf(HUNGER));
    expect(await page.evaluate(flourishesShown)).toEqual([]);
    await expect.poll(() => checksShown(page, hungry)).toEqual(checksOn(hungry));
    expect(await chronicleOf(page)).toEqual(hungry);

    expect(problems).toEqual([]);
  },
);
