import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted, unitsToAct } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import type { Unit } from '../src/rules/units';
import { BOB_TO_REST, UNIT_BOB } from '../src/ui/breath';
import {
  begun,
  campaignWith,
  carriedBetween,
  chronicleOf,
  clockAhead,
  enemiesOf,
  FRAME,
  fiveUnits,
  HEAL,
  heldClock,
  idsOf,
  onDesignedSpeed,
  onScreen,
  openSaved,
  partsOn,
  playedOut,
  playersOf,
  playing,
  RISE_STEP,
  riseAtRest,
  tileOnScreen,
  watch,
} from './chronicle-screen';

/**
 * That each unit in `still` stands still and each in `bob` bobs: two readings of where its painting
 * stands, a stretch of the clock apart, that agree or that differ.
 */
async function swayed(page: Page, still: readonly Unit[], bob: readonly Unit[]): Promise<void> {
  const tiles = [...still, ...bob].map(({ tile }) => tile);
  const first = await partsOn(page, tiles);
  await clockAhead(page, RISE_STEP);
  const second = await partsOn(page, tiles);
  expect(first.map(({ painting }, at) => riseAtRest(second[at].painting - painting))).toEqual([
    ...still.map(() => true),
    ...bob.map(() => false),
  ]);
}

/** The units handed but those of the numbers of `but`. */
function besides(units: readonly Unit[], but: readonly Unit[]): Unit[] {
  const left = new Set(but.map(({ id }) => id));
  return units.filter(({ id }) => !left.has(id));
}

/** The clock moved on past a gesture's first frame and a whole bob, so every bob it stopped or let go of has done so. */
async function bobWaitedOut(page: Page): Promise<void> {
  await begun(page);
  await clockAhead(page, UNIT_BOB);
}

test('a dimmed unit of the player’s and an enemy do not bob; the unit selected, each unit a card being aimed admits, and a unit a held press carries stand still; a unit still to act that is none of those bobs', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, spent, stepper, to } = fiveUnits(campaign);
  const heal = aimOf(cardOf(CATALOGUE, HEAL));
  if (heal.aim !== 'unit') throw new Error(`${HEAL} is aimed at no unit`);
  const admits = new Set(admitted(CATALOGUE, chronicle, heal).map(tileKey));
  const players = playersOf(chronicle);
  const healed = players.filter(({ tile }) => admits.has(tileKey(tile)));
  expect(healed.length).toBeGreaterThan(1);
  expect(healed.map(({ id }) => id)).not.toContain(stepper.id);
  const [enemy] = enemiesOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  expect(lit.map(({ id }) => id)).not.toContain(spent[0].id);
  expect(besides(lit, [stepper]).length).toBeGreaterThan(0);
  const neverBob = [...spent, enemy];

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const card = await onScreen(page, `hand-${idsOf(chronicle.hand).indexOf(HEAL)}`);
  const home = await tileOnScreen(page, stepper.tile);
  const away = await tileOnScreen(page, to);
  await heldClock(page);

  await page.mouse.click(home.x, home.y);
  await bobWaitedOut(page);
  await swayed(page, [stepper, ...neverBob], besides(lit, [stepper]));

  await page.mouse.click(card.x, card.y);
  await bobWaitedOut(page);
  await swayed(page, [...healed, ...neverBob], besides(lit, healed));

  await page.keyboard.press('Escape');
  await carriedBetween(page, home, away);
  await bobWaitedOut(page);
  await swayed(page, [stepper, ...neverBob], besides(lit, [stepper]));

  await page.mouse.move(home.x, home.y, { steps: 5 });
  await page.mouse.up();
  await clockAhead(page, FRAME);
  expect(await chronicleOf(page)).toEqual(chronicle);

  expect(problems).toEqual([]);
});

test('every unit of the player’s stands still while city mode is on, and the units still to act bob once it has gone', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const players = playersOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  await heldClock(page);

  await page.keyboard.press('c');
  await bobWaitedOut(page);
  await swayed(page, players, []);

  await page.keyboard.press('c');
  await bobWaitedOut(page);
  await swayed(page, [], lit);

  expect(problems).toEqual([]);
});

test('every unit of the player’s stands still while the end of turn plays out, and the units still to act bob once it has ended', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const players = playersOf(chronicle);
  onDesignedSpeed(page);

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const button = await onScreen(page, 'end-turn');
  await heldClock(page);
  // A unit still waiting on its beat reads still whether or not the end of turn stops it.
  await clockAhead(page, UNIT_BOB);

  await page.mouse.click(button.x, button.y);
  await begun(page);
  await clockAhead(page, BOB_TO_REST);
  expect(await playing(page)).toBe(true);
  await swayed(page, players, []);
  expect(await playing(page)).toBe(true);

  await page.clock.resume();
  await playedOut(page);
  await heldClock(page);
  const next = await chronicleOf(page);
  const acting = playersOf(next).filter(({ id }) => unitsToAct(CATALOGUE, next).has(id));
  expect(acting.length).toBeGreaterThan(1);
  await clockAhead(page, UNIT_BOB);
  await swayed(page, [], acting);

  expect(problems).toEqual([]);
});
