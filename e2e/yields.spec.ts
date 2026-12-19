import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { claimable } from '../src/rules/city';
import { type Tile, tileKey } from '../src/rules/map';
import { RESOURCES, type Resource } from '../src/rules/resources';
import type { Chronicle } from '../src/rules/state';
import { text } from '../src/ui/text';
import {
  chronicleOf,
  click,
  drawnFaces,
  endTurn,
  inCityMode,
  LATCH_WELLS,
  latched,
  latchedIn,
  noGlyphs,
  onScreen,
  openSaved,
  reacted,
  readings,
  settledOn,
  standing,
  thresholdShown,
  tileOnScreen,
  tooltipLines,
  tooltipUp,
  watch,
  type YieldShown,
  yieldOwed,
  yieldShown,
} from './chronicle-screen';

/** What the map shows of the yield with nothing on the overlay: no glyph, and no patch. */
const NOTHING: YieldShown = { glyphs: noGlyphs(), patched: [] };

const BUTTON = 'yield-overlay-button';

/** Which readings the bar has latched down and whether the yield overlay button stands sunk, in one question to the page. */
async function pressedDown(page: Page): Promise<{ latched: Resource[]; sunk: boolean }> {
  const read = await readings(page, [...LATCH_WELLS, `${BUTTON}-well`]);
  return { latched: latchedIn(read), sunk: read(`${BUTTON}-well`).shows };
}

/** What the overlay would show with these resources on it, and nothing of every other. */
async function only(page: Page, ...resources: Resource[]): Promise<YieldShown> {
  const chronicle = await chronicleOf(page);
  return yieldOwed(chronicle, drawnFaces(chronicle), () => resources);
}

/**
 * What the map shows with these resources on the overlay while city mode is on: every tile inside
 * the border shows its whole yield, and every other tile the map draws what the overlay is asked for.
 */
function withCityMode(chronicle: Chronicle, resources: readonly Resource[]): YieldShown {
  const held = new Set(chronicle.held.map(tileKey));
  const asked = (face: Tile): readonly Resource[] =>
    held.has(tileKey(face)) ? RESOURCES : resources;
  return yieldOwed(chronicle, drawnFaces(chronicle), asked);
}

test('the yield key shows what every tile yields, each tile’s glyphs on a patch, and clears it again', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));
  expect(await yieldShown(page)).toEqual(NOTHING);

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([...RESOURCES]);
  const every = await only(page, ...RESOURCES);
  expect(every.patched.length).toBeGreaterThan(0);
  expect(await yieldShown(page)).toEqual(every);

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([]);
  expect(await yieldShown(page)).toEqual(NOTHING);

  expect(problems).toEqual([]);
});

test('a press on a reading shows that resource alone, on the tiles yielding it, and a second press takes it away', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));

  await click(page, 'reading-food');
  await expect.poll(() => latched(page)).toEqual(['food']);
  const food = await only(page, 'food');
  expect(food.patched).not.toEqual((await only(page, ...RESOURCES)).patched);
  expect(await yieldShown(page)).toEqual(food);

  await click(page, 'reading-production');
  await expect.poll(() => latched(page)).toEqual(['food', 'production']);
  expect(await yieldShown(page)).toEqual(await only(page, 'food', 'production'));

  await click(page, 'reading-food');
  await expect.poll(() => latched(page)).toEqual(['production']);
  expect(await yieldShown(page)).toEqual(await only(page, 'production'));

  await click(page, 'reading-production');
  await expect.poll(() => latched(page)).toEqual([]);
  expect(await yieldShown(page)).toEqual(NOTHING);

  expect(problems).toEqual([]);
});

test('the yield key clears an overlay a reading raised, and fills one from nothing', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));

  await click(page, 'reading-science');
  await expect.poll(() => latched(page)).toEqual(['science']);

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([]);
  expect(await yieldShown(page)).toEqual(NOTHING);

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([...RESOURCES]);

  expect(problems).toEqual([]);
});

test('the yield overlay button stands first on the resource bar, left of food’s reading, naming itself on the rest under it; a press shows every resource and sinks it, a second clears the overlay and stands it again, and a press after a reading’s clears what the reading raised', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));
  expect(await pressedDown(page)).toEqual({ latched: [], sunk: false });
  const seen = await readings(page, ['resource-bar', BUTTON, 'reading-food']);
  const bar = seen('resource-bar').boundsOnScreen;
  const button = seen(BUTTON).boundsOnScreen;
  expect(button.x).toBeGreaterThan(bar.x);
  expect(button.x + button.width).toBeLessThan(seen('reading-food').boundsOnScreen.x);

  const at = await onScreen(page, BUTTON);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => tooltipUp(page, 'tooltip-ui')).toBe(true);
  expect(await tooltipLines(page, 'tooltip-ui')).toEqual([
    { text: text('button.yield-overlay'), bold: false },
  ]);
  const bubble = (await readings(page, ['tooltip-ui']))('tooltip-ui').boundsOnScreen;
  expect(bubble.y).toBeGreaterThan(button.y + button.height);

  await click(page, BUTTON);
  await expect.poll(() => pressedDown(page)).toEqual({ latched: [...RESOURCES], sunk: true });
  expect(await yieldShown(page)).toEqual(await only(page, ...RESOURCES));

  await click(page, BUTTON);
  await expect.poll(() => pressedDown(page)).toEqual({ latched: [], sunk: false });
  expect(await yieldShown(page)).toEqual(NOTHING);

  await click(page, 'reading-science');
  await expect.poll(() => pressedDown(page)).toEqual({ latched: ['science'], sunk: true });

  await click(page, BUTTON);
  await expect.poll(() => pressedDown(page)).toEqual({ latched: [], sunk: false });
  expect(await yieldShown(page)).toEqual(NOTHING);

  expect(problems).toEqual([]);
});

test('the overlay is a display, not a mode: city mode and the back key leave it standing', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([...RESOURCES]);
  const shown = await yieldShown(page);

  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  expect(await latched(page)).toEqual([...RESOURCES]);
  expect(await yieldShown(page)).toEqual(shown);

  await page.keyboard.press('Escape');
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await latched(page)).toEqual([...RESOURCES]);
  expect(await yieldShown(page)).toEqual(shown);

  await page.keyboard.press('Escape');
  await reacted(page);
  expect(await latched(page)).toEqual([...RESOURCES]);
  expect(await yieldShown(page)).toEqual(shown);

  expect(problems).toEqual([]);
});

test('a tile inside the border shows its whole yield on its patch while city mode stands, with the overlay or without it, and the culture threshold a marked tile wears under the pointer hides none of it', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));
  const chronicle = await chronicleOf(page);

  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  const inside = withCityMode(chronicle, []);
  expect(await yieldShown(page)).toEqual(inside);

  await click(page, 'reading-food');
  await expect.poll(() => latched(page)).toEqual(['food']);
  const withFood = withCityMode(chronicle, ['food']);
  expect(withFood).not.toEqual(inside);
  expect(await yieldShown(page)).toEqual(withFood);

  const near = claimable(CATALOGUE, chronicle, 'player').find((tile) =>
    withFood.patched.includes(tileKey(tile)),
  );
  if (near === undefined) throw new Error('no tile the city may claim shows a glyph');
  await click(page, 'city-mode-culture');
  const at = await tileOnScreen(page, near);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => thresholdShown(page)).toBeDefined();
  expect(await yieldShown(page)).toEqual(withFood);

  await page.keyboard.press('Escape');
  await expect.poll(() => thresholdShown(page)).toBeUndefined();
  expect(await yieldShown(page)).toEqual(withFood);

  await page.keyboard.press('Escape');
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await yieldShown(page)).toEqual(await only(page, 'food'));

  expect(problems).toEqual([]);
});

test('the overlay stands on the turn the map stands on, with no glyph and no patch left over', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));

  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([...RESOURCES]);

  await endTurn(page);
  await reacted(page);

  expect(await yieldShown(page)).toEqual(await only(page, ...RESOURCES));

  expect(problems).toEqual([]);
});

test('a window standing over the chronicle screen takes the yield key', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));

  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);

  await page.keyboard.press('Tab');
  await reacted(page);
  expect(await latched(page)).toEqual([]);
  expect(await yieldShown(page)).toEqual(NOTHING);
  expect(await standing(page, 'menu')).toBe(true);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);
  await page.keyboard.press('Tab');
  await expect.poll(() => latched(page)).toEqual([...RESOURCES]);

  expect(problems).toEqual([]);
});
