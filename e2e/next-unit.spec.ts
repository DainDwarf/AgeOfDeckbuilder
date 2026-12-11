import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { unitsToAct } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import type { Unit } from '../src/rules/units';
import {
  aimed,
  campaignWith,
  chronicleOf,
  click,
  fiveUnits,
  HEAL,
  idsOf,
  inCityMode,
  inspected,
  intoControls,
  litFor,
  middleOnScreen,
  offTheFrameMiddle,
  onScreen,
  openSaved,
  outOfControls,
  rested,
  ringedAndLit,
  ringedTile,
  shownCard,
  slotReads,
  standing,
  tileOnScreen,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

const CAMPAIGN = campaignWith([HEAL]);

/** The count's button. */
const BUTTON = 'units-to-act';

/** The units of the player's that can still act, in the order they entered the map: by number. */
function toActByNumber(chronicle: Chronicle): Unit[] {
  const acting = unitsToAct(CATALOGUE, chronicle);
  return chronicle.units.filter(({ id }) => acting.has(id)).sort((one, other) => one.id - other.id);
}

/** The unit selected, ringed and lit as the rules light it on the chronicle, and the map centred on its tile. */
async function selectedAndCentred(page: Page, chronicle: Chronicle, unit: Unit): Promise<void> {
  const key = tileKey(unit.tile);
  await expect.poll(() => ringedTile(page)).toBe(key);
  expect(await ringedAndLit(page)).toEqual({
    selected: key,
    rings: [key],
    ...litFor(chronicle, unit.tile),
  });
  const { unit: size } = await middleOnScreen(page, [unit.tile]);
  await expect.poll(() => offTheFrameMiddle(page, [unit.tile])).toBeLessThan(size / 10);
}

test('a left click on the button with nothing selected selects the first unit of the player’s that can still act by number, lit, the map centring on it; the next-unit key then selects the next, past the spent ones, the first again after the last, and the first after a spent unit selected', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, spent } = fiveUnits(CAMPAIGN);
  const acting = toActByNumber(chronicle);
  const [first] = acting;
  const [counted] = spent;
  const afterSpent = acting.find(({ id }) => id > counted.id);
  if (afterSpent === undefined || afterSpent.id === first.id) {
    throw new Error('no unit that can still act comes by number between the spent and the first');
  }

  await openSaved(page, chronicle, CAMPAIGN);
  await click(page, BUTTON);
  await selectedAndCentred(page, chronicle, first);

  for (const unit of [...acting.slice(1), first]) {
    await page.keyboard.press('e');
    await selectedAndCentred(page, chronicle, unit);
  }

  await click(page, `tile-${tileKey(counted.tile)}`);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(counted.tile));
  await page.keyboard.press('e');
  await selectedAndCentred(page, chronicle, afterSpent);

  expect(await chronicleOf(page)).toEqual(chronicle);
  expect(problems).toEqual([]);
});

test('a left click on the button lets go of the card being aimed, plays nothing and leaves the inspection standing, and the right click on it changes nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, spent } = fiveUnits(CAMPAIGN);
  const [first] = toActByNumber(chronicle);

  await openSaved(page, chronicle, CAMPAIGN);
  await click(page, `hand-${idsOf(chronicle.hand).indexOf(HEAL)}`);
  await aimed(page);
  await inspected(page, spent[0].tile);

  const button = await onScreen(page, BUTTON);
  await page.mouse.click(button.x, button.y, { button: 'right' });
  await rested(page);
  await rested(page);
  expect(await standing(page, 'aim')).toBe(true);
  expect(await ringedTile(page)).toBeUndefined();

  await page.mouse.click(button.x, button.y);
  await expect.poll(() => standing(page, 'aim')).toBe(false);
  await selectedAndCentred(page, chronicle, first);
  expect(await shownCard(page)).toBe('unit');

  expect(await chronicleOf(page)).toEqual(chronicle);
  expect(problems).toEqual([]);
});

test('in city mode the button is down from the press that enters it, and the next-unit key selects nothing and pans nothing; the press that leaves it brings the button back', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle } = fiveUnits(CAMPAIGN);
  const [, second] = toActByNumber(chronicle);

  await openSaved(page, chronicle, CAMPAIGN);
  await page.keyboard.press('c');
  await rested(page);
  expect(await standing(page, BUTTON)).toBe(false);
  expect(await inCityMode(page)).toBe(true);

  const stood = await tileOnScreen(page, second.tile);
  await page.keyboard.press('e');
  await rested(page);
  await rested(page);
  expect(await ringedTile(page)).toBeUndefined();
  expect(await tileOnScreen(page, second.tile)).toEqual(stood);

  await page.keyboard.press('c');
  await rested(page);
  expect(await standing(page, BUTTON)).toBe(true);
  expect(await inCityMode(page)).toBe(false);

  expect(problems).toEqual([]);
});

test('the next-unit key rebound in Controls selects from the key it was moved to, and E no more', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle } = fiveUnits(CAMPAIGN);
  const [first] = toActByNumber(chronicle);

  await openSaved(page, chronicle, CAMPAIGN);
  await intoControls(page);
  await click(page, 'controls-next-unit-0');
  await expect.poll(() => slotReads(page, 'next-unit', 0)).toBe('Press a key');
  await page.keyboard.press('k');
  await expect.poll(() => slotReads(page, 'next-unit', 0)).toBe('K');
  await outOfControls(page);

  await page.keyboard.press('e');
  await rested(page);
  await rested(page);
  expect(await ringedTile(page)).toBeUndefined();

  await page.keyboard.press('k');
  await selectedAndCentred(page, chronicle, first);

  expect(problems).toEqual([]);
});
