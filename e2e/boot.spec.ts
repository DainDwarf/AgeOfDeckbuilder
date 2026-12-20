import { expect, type Page, test } from '@playwright/test';
import { capstoneLore } from '../src/ui/lore';
import { text } from '../src/ui/text';
import {
  bootLineShare,
  cardOnFace,
  chronicleOf,
  click,
  consoleKey,
  failedWords,
  fromMainMenu,
  launchedAs,
  launchedFromScreen,
  launchedThroughWarning,
  loreOf,
  mainMenuShown,
  plantCampaign,
  readNames,
  rested,
  shows,
  standing,
  titleOf,
  tutoredCampaign,
  watch,
} from './chronicle-screen';

/** What the address names past the path: nothing on the bare address. */
function named(page: Page): string {
  return new URL(page.url()).search;
}

/** The face's regular weight, as the boot asks for it. */
const REGULAR_FACE = '**/SourceSans3-Regular.ttf.woff2';

test('the bare address with no save boots the main menu, and logs nothing', async ({ page }) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');

  await mainMenuShown(page);
  expect(
    await page.evaluate(() =>
      ['ui', 'campaign', 'launch', 'collection'].map((key) => window.game?.scene.isActive(key)),
    ),
  ).toEqual([false, false, false, false]);
  // Not `document.fonts.check`: it answers true for a family the set does not hold.
  const faces = await page.evaluate(() =>
    [...document.fonts].map((face) => `${face.family} ${face.weight} ${face.status}`),
  );
  expect(faces.sort()).toEqual(['"Source Sans 3" 400 loaded', '"Source Sans 3" 700 loaded']);

  expect(problems).toEqual([]);
});

test("while a file of the boot is held back the line along the window's bottom edge stands short of the window, and nothing of it is left once the main menu stands", async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  let release: () => void = () => undefined;
  const held = new Promise<void>((done) => {
    release = done;
  });
  await page.route(REGULAR_FACE, async (route) => {
    await held;
    await route.continue();
  });

  // Not to the load: the page's load waits on the face held back.
  await page.goto('/', { waitUntil: 'commit' });

  await expect.poll(() => page.evaluate(bootLineShare)).toBeGreaterThan(0);
  expect(await page.evaluate(bootLineShare)).toBeLessThan(1);

  release();
  await mainMenuShown(page);
  await expect.poll(() => page.evaluate(bootLineShare)).toBeUndefined();

  expect(problems).toEqual([]);
});

test("a face that cannot be loaded says the game could not start, in the error's own words, and no line stands", async ({
  page,
}) => {
  const problems = watch(page);
  await page.route(REGULAR_FACE, (route) => route.abort());

  await page.goto('/');

  const words = await failedWords(page);

  await expect.poll(() => problems).toContain(`page: ${await words.textContent()}`);
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(await page.evaluate(bootLineShare)).toBeUndefined();
});

test('Enter on the launch screen launches nothing, the back key under the console closes the console and raises no menu, and the next one leaves for the main menu', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await plantCampaign(page, tutoredCampaign());

  await page.goto('/');
  await fromMainMenu(page, 'launch');

  await page.keyboard.press('Enter');
  await rested(page);
  expect(await page.evaluate(() => window.game?.scene.isActive('ui'))).toBe(false);
  expect(await standing(page, 'launch-button')).toBe(true);

  await consoleKey(page);
  expect(await shows(page, 'console')).toBe(true);
  await page.keyboard.press('Escape');
  await rested(page);
  expect(await shows(page, 'console')).toBe(false);
  expect(await standing(page, 'menu')).toBe(false);
  expect(await standing(page, 'launch-button')).toBe(true);

  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  expect(await standing(page, 'menu')).toBe(false);

  expect(problems).toEqual([]);
});

test('Launch opens the chronicle on the firsts under its capstone’s window, which a press on the Menu button closes, and the address stays bare through Chronicle, Launch, Main menu, Chronicle and Launch again through its warning', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await plantCampaign(page, tutoredCampaign());

  await page.goto('/');
  await fromMainMenu(page, 'launch');
  expect(named(page)).toBe('');
  await launchedFromScreen(page);

  const launched = await chronicleOf(page);
  expect(named(page)).toBe('');
  expect(launched).toEqual(launchedAs(launched.seed));

  const capstone = launched.timeline.capstone.id;
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await titleOf(page, 'capstone')).toBe(text('capstone.word'));
  expect(await loreOf(page, 'capstone')).toBe(capstoneLore(capstone, 'opening'));
  expect(await cardOnFace(page, 'capstone-card-0')).toBe(capstone);

  await expect.poll(() => standing(page, 'menu-button')).toBe(true);
  await rested(page);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  expect(await standing(page, 'menu')).toBe(false);

  await rested(page);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  expect(named(page)).toBe('');
  await fromMainMenu(page, 'launch');
  expect(named(page)).toBe('');
  await launchedThroughWarning(page);
  await expect.poll(async () => (await chronicleOf(page)).seed).not.toBe(launched.seed);
  expect(named(page)).toBe('');

  expect(problems).toEqual([]);
});
