import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import type { Campaign } from '../src/rules/campaign';
import { capstoneReading } from '../src/rules/schedule';
import { type Chronicle, capstoneLanded, cardsInPiles } from '../src/rules/state';
import { OUT_OF_NOTHING } from '../src/ui/animation-speed';
import { PANEL_FLIGHT } from '../src/ui/capstone-landing-shape';
import { capstoneName, capstoneText } from '../src/ui/event-text';
import { capstoneLore } from '../src/ui/lore';
import { ROW_TURN } from '../src/ui/row-flourish';
import { text } from '../src/ui/text';
import type { Reference } from '../src/ui/text-run';
import {
  beforeTheLanding,
  begun,
  capstoneClosed,
  cardOnFace,
  chronicleOf,
  cleared,
  click,
  clockAhead,
  FRAME,
  framesUntil,
  handLive,
  heldClock,
  idsOf,
  loreOf,
  namedIn,
  namedOnceIn,
  namedStanding,
  nameOnScreen,
  onDesignedSpeed,
  onScreen,
  openSaved,
  pieceOnScreenOf,
  playing,
  readings,
  rested,
  standing,
  stoppedTurn,
  titleOf,
  WIDE,
  watch,
  windowWhole,
  wonCampaign,
} from './chronicle-screen';

/** The capstone's row of the ledger, and its name, which a click on raises the capstone's window. */
const ROW = 'pinned-capstone';
const ROW_NAME = `${ROW}-name`;

/** What the capstone's window draws its row of things from: each one's face, and a stack's holder. */
const NAMED = 'capstone-named';

test('the capstone’s landing holds the end of turn on its window over the hand the turn drew, a right click on a card its text names shows that card large and one on its paper nothing, and the landing plays out once it closes', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );
  const capstone = before.timeline.capstone.id;
  const names = namedIn(capstoneText(capstone, capstoneReading(CATALOGUE, landed, capstone)));
  const naming = names.findIndex((reference) => reference.kind === 'card');
  if (naming === -1) throw new Error(`the text of the ${capstone} names no card`);
  const named = names[naming].id;

  await openSaved(page, before);
  expect(await standing(page, 'capstone')).toBe(false);

  await stoppedTurn(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await titleOf(page, 'capstone')).toBe(text('capstone.word'));
  expect(await loreOf(page, 'capstone')).toBe(capstoneLore(capstone, 'landing'));
  expect(await cardOnFace(page, 'capstone-card-0')).toBe(capstone);
  expect((await chronicleOf(page)).hand).toEqual(landed.hand);
  expect(await standing(page, `hand-${landed.hand.length - 1}`)).toBe(true);
  expect(await standing(page, `hand-${landed.hand.length}`)).toBe(false);

  await rested(page);
  const drawn = (await readings(page, ['capstone-card-0']))('capstone-card-0');
  const { x, y, width } = drawn.boundsOnScreen;
  const title = drawn.answerNameOnScreen;
  const paper = { x: x + width / 2, y: (y + title.y - title.height / 2) / 2 };
  await page.mouse.click(paper.x, paper.y, { button: 'right' });
  await rested(page);
  const offNames = await readings(page, ['inspection', 'capstone']);
  expect([offNames('inspection').standing, offNames('capstone').standing]).toEqual([false, true]);

  const name = await nameOnScreen(page, 'capstone-card-0', naming);
  await page.mouse.click(name.x, name.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(named);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  expect(await standing(page, 'capstone')).toBe(true);
  expect(await standing(page, `hand-${landed.hand.length - 1}`)).toBe(true);

  await capstoneClosed(page);
  await expect.poll(() => chronicleOf(page)).toEqual(landed);
  expect(await standing(page, `hand-${landed.hand.length - 1}`)).toBe(true);
  expect(await standing(page, `hand-${landed.hand.length}`)).toBe(false);

  await rested(page);
  expect(await standing(page, 'capstone')).toBe(false);
  expect(problems).toEqual([]);
});

/** What of the capstone's row says whether it has landed: its word, its glow, and what passes it. */
const ROW_READS = [`${ROW}-word`, `${ROW}-glow`, `${ROW}-goal-run`];

/** The capstone's row as it reads before the landing, and as it reads landed. */
const FIRST_READING = [true, false, false];
const LANDED_READING = [false, true, true];

/** Which of what says whether the capstone's row has landed stand. */
async function rowReads(page: Page): Promise<boolean[]> {
  const read = await readings(page, ROW_READS);
  return ROW_READS.map((name) => read(name).standing);
}

/** In the page: whether the object of that name stands no more. */
function goneFrom(name: string): boolean {
  return window.readName?.(name).standing !== true;
}

/** The ledger's panel, its tab, and the glow round the tab folded. */
const LEDGER = 'pinned-achievements';
const TAB = `${LEDGER}-tab`;
const TAB_GLOW = `${TAB}-glow`;

/**
 * The chronicle opened on the designed speed and on the page's clock, the ledger folded where
 * `folded`, the clock held, and the turn that lands the capstone ended by a press on End turn.
 */
async function endedOnHeldClock(page: Page, before: Chronicle, folded: boolean): Promise<void> {
  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, before);
  if (folded) {
    await click(page, TAB);
    await expect.poll(() => standing(page, LEDGER)).toBe(false);
  }
  await heldClock(page);
  await click(page, 'end-turn');
}

/**
 * The window the capstone's landing raises risen whole on the held clock, over the chronicle it has
 * landed on, a left click on the capstone as it rises closing nothing.
 */
async function landingWhole(page: Page): Promise<void> {
  await framesUntil(page, namedStanding, 'the capstone’s window', 'capstone');
  expect(capstoneLanded(await chronicleOf(page))).toBe(true);
  await click(page, 'capstone-card-0');
  await begun(page);
  expect(await page.evaluate(windowWhole, 'capstone')).toBe(false);
  await framesUntil(page, windowWhole, 'the capstone’s window whole', 'capstone');
}

test('a capstone landing on an End turn press keeps its row on its first reading under the turn’s banner and under the window the landing raises, which takes no press until it stands whole; closed, the window goes and the row reads its landing under its glow only once the panel has flown to it, and the hand takes a press once the row stands open', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );

  await endedOnHeldClock(page, before, false);
  await framesUntil(page, namedStanding, 'the turn’s banner', 'turn-banner');
  expect(await rowReads(page)).toEqual(FIRST_READING);

  await landingWhole(page);
  expect(await rowReads(page)).toEqual(FIRST_READING);

  await click(page, 'capstone-card-0');
  const down = await framesUntil(page, goneFrom, 'the capstone’s window gone', 'capstone');
  expect(await rowReads(page)).toEqual(FIRST_READING);
  const flown = down + (await framesUntil(page, namedStanding, 'the row’s glow', `${ROW}-glow`));
  expect(flown).toBeGreaterThanOrEqual(PANEL_FLIGHT);
  expect(flown).toBeLessThanOrEqual(PANEL_FLIGHT + 4 * FRAME);
  expect(await playing(page)).toBe(true);
  expect(await chronicleOf(page)).not.toEqual(landed);

  const opened = await framesUntil(page, handLive, 'the hand live');
  expect(opened).toBeGreaterThanOrEqual(ROW_TURN - 3 * FRAME);
  expect(await rowReads(page)).toEqual(LANDED_READING);
  expect(await chronicleOf(page)).toEqual(landed);
  expect(problems).toEqual([]);
});

test('with the ledger folded, the glow round its tab comes in only as the panel of the window the capstone’s landing raises lands on it, and the landing plays out from there', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );

  await endedOnHeldClock(page, before, true);
  await landingWhole(page);
  expect(await standing(page, TAB_GLOW)).toBe(false);
  await click(page, 'capstone-card-0');
  const flown = await framesUntil(page, namedStanding, 'the tab’s glow', TAB_GLOW);
  expect(flown).toBeGreaterThanOrEqual(PANEL_FLIGHT);
  expect(flown).toBeLessThanOrEqual(PANEL_FLIGHT + 4 * FRAME);
  expect(await standing(page, LEDGER)).toBe(false);

  await framesUntil(page, handLive, 'the hand live');
  expect(await chronicleOf(page)).toEqual(landed);
  expect(problems).toEqual([]);
});

/** What says how the window the capstone's landing raises stands let go of: its flash, the edges' glow, the row. */
const LET_GO_READS = ['capstone-flash', 'capstone-edges-glow', ...ROW_READS];

/**
 * The window's shape changed under the end of turn landing the capstone: its window whole at once and
 * through a rise's length; closed by a left click on the capstone, gone with no flight.
 */
async function letGoByShape(page: Page, landed: Chronicle): Promise<void> {
  await page.setViewportSize(WIDE);
  await framesUntil(page, handLive, 'the play-out let go of');
  expect(await chronicleOf(page)).toEqual(landed);
  for (const span of [0, OUT_OF_NOTHING]) {
    await clockAhead(page, span);
    expect(await page.evaluate(windowWhole, 'capstone')).toBe(true);
    const read = await readings(page, LET_GO_READS);
    expect(LET_GO_READS.map((name) => read(name).standing)).toEqual([
      false,
      true,
      ...LANDED_READING,
    ]);
  }

  await click(page, 'capstone-card-0');
  await clockAhead(page, FRAME);
  const closed = ['capstone', 'capstone-flight-glow', ...ROW_READS];
  const read = await readings(page, closed);
  expect(closed.map((name) => read(name).standing)).toEqual([false, false, ...LANDED_READING]);
}

test('an end of turn landing the capstone let go of under the turn’s banner by a change of the window’s shape stands the capstone’s window whole at once under the edges’ glow with no flash, the row landed; closed, the window goes with no flight', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );

  await endedOnHeldClock(page, before, false);
  await framesUntil(page, namedStanding, 'the turn’s banner', 'turn-banner');
  expect(await standing(page, 'capstone')).toBe(false);
  await letGoByShape(page, landed);
  expect(problems).toEqual([]);
});

test('the window the capstone’s landing raises, let go of standing whole by a change of the window’s shape, stays whole with no flash, the row landed; closed, it goes with no flight', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );

  await endedOnHeldClock(page, before, false);
  await framesUntil(page, windowWhole, 'the capstone’s window whole', 'capstone');
  await letGoByShape(page, landed);
  expect(problems).toEqual([]);
});

/** How many copies of the card the chronicle holds more than the one before it did. */
function addedTo(before: Chronicle, after: Chronicle, card: string): number {
  const copies = (chronicle: Chronicle): number =>
    idsOf(cardsInPiles(chronicle)).filter((id) => id === card).length;
  return copies(after) - copies(before);
}

/**
 * The first seed's open turn before its capstone lands, from the campaign, whose landing adds several
 * copies of a card the capstone's text names and deals nothing; its end of turn, what the text names,
 * the place among them of that card, and the copies the landing adds.
 */
function stackedLanding(campaign: Campaign): {
  readonly before: Chronicle;
  readonly landed: Chronicle;
  readonly names: readonly Reference[];
  readonly stacked: number;
  readonly copies: number;
} {
  return beforeTheLanding(
    'lands a capstone adding several copies of a card its text names, dealing nothing',
    (before, landed) => {
      if (landed.deals.length > 0) return undefined;
      const { id } = before.timeline.capstone;
      const names = namedOnceIn(capstoneText(id, capstoneReading(CATALOGUE, before, id)));
      const stacked = names.findIndex(
        ({ kind, id: card }) => kind === 'card' && addedTo(before, landed, card) > 1,
      );
      if (stacked === -1) return undefined;
      const copies = addedTo(before, landed, names[stacked].id);
      return { before, landed, names, stacked, copies };
    },
    { campaign, readied: cleared },
  );
}

/** Raises the capstone's window by a click of that button on the ledger's row, and rests. */
async function raisedFromRow(page: Page, button: 'left' | 'right'): Promise<void> {
  const at = await onScreen(page, ROW_NAME);
  await page.mouse.click(at.x, at.y, { button });
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
}

test('a left click and a right click on the capstone’s row each raise its window, the promise read before the landing and the landing’s lore after it, the capstone on one panel beside everything its text names, a card the landing adds several copies of as one stack of them, and a left click on a card of the row closes the window onto the chronicle as it stood', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { before, landed, names, stacked, copies } = stackedLanding(campaign);
  const capstone = before.timeline.capstone.id;
  const faces = names.map((_, at) => `${NAMED}-card-${at}`);
  const past = `${NAMED}-card-${names.length}`;
  const stack = `${NAMED}-stack-${stacked}`;
  const count = `${faces[stacked]}-copies`;

  await openSaved(page, before, campaign);
  const row = await readings(page, [ROW_NAME, `${ROW}-word`]);
  expect([row(ROW_NAME).text, row(`${ROW}-word`).text]).toEqual([
    capstoneName(capstone),
    text('capstone.word'),
  ]);

  await raisedFromRow(page, 'left');
  const seen = await readings(page, [
    'capstone-lore',
    'capstone-card-0',
    'capstone-plate',
    ...faces,
    past,
    stack,
    count,
  ]);
  expect([seen('capstone-lore').text, seen('capstone-card-0').card]).toEqual([
    capstoneLore(capstone, 'opening'),
    capstone,
  ]);
  expect(faces.map((face) => seen(face).card)).toEqual(names.map(({ id }) => id));
  expect([seen(past).standing, seen(stack).standing]).toEqual([false, true]);
  expect(seen(count).text).toBe(text('collection.row-copies', { copies }));
  const plate = pieceOnScreenOf(seen('capstone-plate'));
  for (const drawn of ['capstone-card-0', ...faces, count].map((name) => seen(name))) {
    const { x, width } = drawn.boundsOnScreen;
    expect(x).toBeGreaterThan(plate.x);
    expect(x + width).toBeLessThan(plate.x + plate.width);
  }

  await click(page, faces[stacked]);
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  await rested(page);
  expect(await standing(page, 'deal')).toBe(false);
  expect(await chronicleOf(page)).toEqual(before);

  await raisedFromRow(page, 'right');
  expect(await loreOf(page, 'capstone')).toBe(capstoneLore(capstone, 'opening'));
  await capstoneClosed(page);
  expect(await chronicleOf(page)).toEqual(before);

  await openSaved(page, landed, campaign);
  await raisedFromRow(page, 'left');
  expect(await loreOf(page, 'capstone')).toBe(capstoneLore(capstone, 'landing'));
  await click(page, faces[stacked]);
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  await rested(page);
  expect(await standing(page, 'deal')).toBe(false);
  expect(await chronicleOf(page)).toEqual(landed);

  expect(problems).toEqual([]);
});
