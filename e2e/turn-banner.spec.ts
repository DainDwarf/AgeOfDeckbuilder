import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { CENTRE } from '../src/rules/map';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { text } from '../src/ui/text';
import { TURN_BANNER_LENGTH } from '../src/ui/turn-banner-shape';
import {
  beforeTheDeal,
  chronicleOf,
  click,
  clockAhead,
  FRAME,
  firstSeed,
  framesUntil,
  heldClock,
  launchedAs,
  onDesignedSpeed,
  openSaved,
  playedOn,
  readings,
  settledOn,
  watch,
} from './chronicle-screen';

const BANNER = 'turn-banner';
const WORDS = 'turn-banner-title';

/** The chronicle the end of turn leaves, and whether it lands the capstone on its way. */
function endedOn(chronicle: Chronicle): { next: Chronicle; landing: boolean } {
  const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
  const landing = [...walked(stages)].some(
    (stage) => stage.kind === 'group' && stage.name === 'capstone-landing',
  );
  return { next: outcome(stages), landing };
}

/** In the page: whether the turn's banner stands. */
function bannerStanding(): boolean {
  return window.readName?.('turn-banner').standing === true;
}

/** In the page: whether the turn's banner has gone. */
function bannerGone(): boolean {
  return window.readName?.('turn-banner').standing === false;
}

/** In the page: whether the end of turn has played out, the hand live, with the turn's banner standing over it. */
function liveUnderBanner(): boolean {
  const scene = window.game?.scene.getScene<ChronicleScene>('ui');
  return scene?.playing === false && window.readName?.('turn-banner').standing === true;
}

/** In the page: whether the turn's banner stands, and whether the deal's window does. */
function bannerAndDeal(): { banner: boolean; deal: boolean } {
  return {
    banner: window.readName?.('turn-banner').standing === true,
    deal: window.readName?.('deal').standing === true,
  };
}

/** The chronicle opened on the designed speed and on the page's clock, the clock held there, and the turn ended. */
async function endedOnHeldClock(page: Page, chronicle: Chronicle): Promise<void> {
  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle);
  await heldClock(page);
  await click(page, 'end-turn');
}

/** What the turn's banner reads, standing. */
async function bannerReads(page: Page): Promise<string | undefined> {
  const read = await readings(page, [BANNER, WORDS]);
  expect(read(BANNER).standing).toBe(true);
  return read(WORDS).text;
}

test('a turn ended onto a turn that opens on no window lands the banner reading that turn, the hand live under it, and the banner is gone once its length has passed', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = firstSeed('opens its next turn on no window', (seed) => {
    const settled = settledOn(seed);
    const { next, landing } = endedOn(settled);
    return !landing && next.deals.length === 0 && next.ending === undefined ? settled : undefined;
  });
  const { next } = endedOn(opened);

  await endedOnHeldClock(page, opened);
  await framesUntil(page, bannerStanding, 'the banner');
  const live = await framesUntil(page, liveUnderBanner, 'the hand live under the banner');
  expect(await chronicleOf(page)).toEqual(next);
  expect(await bannerReads(page)).toBe(text('chronicle.turn', { turn: next.turn }));

  const stood = live + (await framesUntil(page, bannerGone, 'the banner gone'));
  expect(stood).toBeGreaterThanOrEqual(TURN_BANNER_LENGTH - 2 * FRAME);
  expect(stood).toBeLessThanOrEqual(TURN_BANNER_LENGTH + 2 * FRAME);

  expect(problems).toEqual([]);
});

test('a turn ended onto a deal lands the banner reading that turn with no deal’s window, and the deal’s window stands once the banner has gone', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = firstSeed('ends a turn onto its first deal, landing no capstone', (seed) => {
    const before = beforeTheDeal(settledOn(seed));
    const { next, landing } = endedOn(before);
    return !landing && next.deals.length > 0 && next.ending === undefined ? before : undefined;
  });
  const { next } = endedOn(opened);

  await endedOnHeldClock(page, opened);
  await framesUntil(page, bannerStanding, 'the banner');
  expect(await bannerReads(page)).toBe(text('chronicle.turn', { turn: next.turn }));

  let seen = await page.evaluate(bannerAndDeal);
  for (let took = 0; seen.banner; took += FRAME) {
    expect(seen.deal).toBe(false);
    if (took > TURN_BANNER_LENGTH + 4 * FRAME) throw new Error('the banner never went');
    await clockAhead(page, FRAME);
    seen = await page.evaluate(bannerAndDeal);
  }
  expect(seen.deal).toBe(true);
  expect(await chronicleOf(page)).toEqual(next);

  expect(problems).toEqual([]);
});

test('the settle phase ended lands the banner reading the first turn', async ({ page }) => {
  const problems = watch(page);
  const settling = playedOn(launchedAs(1), 0, CENTRE);
  const { next } = endedOn(settling);

  await endedOnHeldClock(page, settling);
  await framesUntil(page, bannerStanding, 'the banner');
  expect(await bannerReads(page)).toBe(text('chronicle.turn', { turn: next.turn }));

  expect(problems).toEqual([]);
});
