import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted, unitsToAct } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import type { Unit } from '../src/rules/units';
import { BOB_TO_REST, UNIT_BOB } from '../src/ui/breath';
import {
  bobbing,
  campaignWith,
  carriedBetween,
  chronicleOf,
  cityModeChanged,
  clockAhead,
  enemiesOf,
  fiveUnits,
  framesUntil,
  HEAL,
  handLive,
  heldClock,
  idsOf,
  onScreen,
  openSaved,
  playersOf,
  RISE_STEP,
  restOf,
  restsFrom,
  riseAtRest,
  risesNow,
  risesOf,
  risesOver,
  startsOnItsBeat,
  tileOnScreen,
  watch,
} from './chronicle-screen';

/**
 * The clock moved on a step at a time until `done` answers in the page, each unit handed at rest at
 * every step from `from` on.
 */
async function stillUntil(
  page: Page,
  units: readonly Unit[],
  rest: number,
  done: () => boolean,
  from: number,
): Promise<void> {
  let took = 0;
  do {
    if (took > 20_000) throw new Error('what holds the units still never ended');
    await clockAhead(page, RISE_STEP);
    took += RISE_STEP;
    if (took >= from) expect((await risesNow(page, units, rest)).every(riseAtRest)).toBe(true);
  } while (!(await page.evaluate(done)));
}

/** In the page: whether the mark of the unit on that tile has ended every motion of its own. */
function homeSlid(key: string): boolean {
  const mark = window.named?.(`unit-${key}`)?.object;
  return mark !== undefined && window.game?.scene.getScene('map').tweens.isTweening(mark) === false;
}

test('a dimmed unit of the player’s and an enemy never bob, and the unit selected and each unit a card being aimed admits come to rest within the coming to rest and stand still, each bobbing again from rest on its beat once that has left it', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, spent, stepper } = fiveUnits(campaign);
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
  const neverBob = [...spent, enemy];
  const watched = [...players, enemy];

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const card = await onScreen(page, `hand-${idsOf(chronicle.hand).indexOf(HEAL)}`);
  const at = await tileOnScreen(page, stepper.tile);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, neverBob, rest);

  await page.mouse.click(at.x, at.y);
  const selected = await risesOver(page, watched, rest, BOB_TO_REST + UNIT_BOB / 2);
  restsFrom(selected, stepper, BOB_TO_REST);
  for (const unit of healed) expect(risesOf(selected, unit).every(riseAtRest)).toBe(false);

  await page.mouse.click(card.x, card.y);
  const aimed = await risesOver(page, watched, rest, UNIT_BOB + 4 * RISE_STEP);
  for (const unit of healed) restsFrom(aimed, unit, BOB_TO_REST);
  startsOnItsBeat(aimed, stepper);

  await page.keyboard.press('Escape');
  const letGo = await risesOver(page, watched, rest, UNIT_BOB + 4 * RISE_STEP);
  for (const unit of healed) startsOnItsBeat(letGo, unit);

  for (const read of [selected, aimed, letGo]) {
    for (const unit of neverBob) restsFrom(read, unit, 0);
  }

  expect(problems).toEqual([]);
});

test('a unit of the player’s a held press carries comes to rest within the coming to rest and stands still while it is carried, the units still to act bobbing on, and bobs again from rest on its beat once it is let go on its own tile', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, stepper, to } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const lit = playersOf(chronicle).filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  const others = lit.filter(({ id }) => id !== stepper.id);
  expect(others.length).toBeGreaterThan(0);

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const home = await tileOnScreen(page, stepper.tile);
  const away = await tileOnScreen(page, to);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await carriedBetween(page, home, away);
  const carried = await risesOver(page, lit, rest, BOB_TO_REST + UNIT_BOB);
  restsFrom(carried, stepper, BOB_TO_REST);
  for (const unit of others) expect(risesOf(carried, unit).every(riseAtRest)).toBe(false);

  await page.mouse.move(home.x, home.y, { steps: 5 });
  await page.mouse.up();
  await framesUntil(page, homeSlid, 'the slide home’s end', tileKey(stepper.tile));
  const letGo = await risesOver(page, [stepper], rest, UNIT_BOB + 4 * RISE_STEP);
  startsOnItsBeat(letGo, stepper);
  expect(await chronicleOf(page)).toEqual(chronicle);

  expect(problems).toEqual([]);
});

test('every unit of the player’s comes to rest as city mode comes in and stands still until the mode has gone, each bobbing again from rest on its beat after', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const players = playersOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await page.keyboard.press('c');
  const inMode = await risesOver(page, players, rest, BOB_TO_REST + UNIT_BOB / 2);
  for (const unit of players) restsFrom(inMode, unit, BOB_TO_REST);

  await page.keyboard.press('c');
  await stillUntil(page, players, rest, cityModeChanged, 0);

  const after = await risesOver(page, players, rest, UNIT_BOB + 4 * RISE_STEP);
  for (const unit of lit) startsOnItsBeat(after, unit);

  expect(problems).toEqual([]);
});

test('every unit of the player’s comes to rest as End turn is pressed and stands still while the end of turn plays out, each bobbing again from rest on its beat once it has ended', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const players = playersOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const button = await onScreen(page, 'end-turn');
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await page.mouse.click(button.x, button.y);
  await stillUntil(page, players, rest, handLive, BOB_TO_REST + RISE_STEP);

  const next = await chronicleOf(page);
  const acting = playersOf(next).filter(({ id }) => unitsToAct(CATALOGUE, next).has(id));
  expect(acting.length).toBeGreaterThan(1);
  const after = await risesOver(page, acting, rest, UNIT_BOB + 4 * RISE_STEP);
  for (const unit of acting) startsOnItsBeat(after, unit);

  expect(problems).toEqual([]);
});
