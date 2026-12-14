import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { text } from '../src/ui/text';
import {
  beforeTheDeal,
  chronicleOf,
  endedOnHeldClock,
  FRAME,
  firstSeed,
  framesUntil,
  readings,
  settledOn,
  watch,
} from './chronicle-screen';

const BANNER = 'turn-banner';
const WORDS = 'turn-banner-title';

/**
 * The stride the play-out under the banner is followed at: it ends a few frames before the banner's
 * fade does, and a longer stride carries it past the fade.
 */
const UNDER_BANNER = FRAME;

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

/** In the page: whether the turn's banner has gone, or the deal's window stands. */
function bannerGoneOrDeal(): boolean {
  return (
    window.readName?.('turn-banner').standing !== true ||
    window.readName?.('deal').standing === true
  );
}

/** What the turn's banner reads, standing. */
async function bannerReads(page: Page): Promise<string | undefined> {
  const read = await readings(page, [BANNER, WORDS]);
  expect(read(BANNER).standing).toBe(true);
  return read(WORDS).text;
}

test('a turn ended onto a turn that opens on no window lands the banner reading that turn, the hand live under it', async ({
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
  await framesUntil(
    page,
    liveUnderBanner,
    'the hand live under the banner',
    undefined,
    UNDER_BANNER,
  );
  expect(await chronicleOf(page)).toEqual(next);
  expect(await bannerReads(page)).toBe(text('chronicle.turn', { turn: next.turn }));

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

  await framesUntil(page, bannerGoneOrDeal, 'the banner gone', undefined, UNDER_BANNER);
  expect(await page.evaluate(bannerAndDeal)).toEqual({ banner: false, deal: true });
  expect(await chronicleOf(page)).toEqual(next);

  expect(problems).toEqual([]);
});
